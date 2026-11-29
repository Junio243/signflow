import { describe, expect, it } from 'vitest'
import { createHash } from 'node:crypto'
import forge from 'node-forge'
import { PDFDocument } from 'pdf-lib'
import { addP12Placeholder, signWithP12 } from '@/lib/p12-pdf.mjs'

const metadata = { name: 'SignFlow Test', location: '', contactInfo: '', reason: 'Teste' }

describe('assinatura PDF com PKCS#12', () => {
  it('gera CMS com resumo correto e assinatura RSA verificável para todo o ByteRange', async () => {
    const keys = forge.pki.rsa.generateKeyPair(2048)
    const certificate = forge.pki.createCertificate()
    certificate.publicKey = keys.publicKey
    certificate.serialNumber = '01'
    certificate.validity.notBefore = new Date('2026-01-01')
    certificate.validity.notAfter = new Date('2030-01-01')
    const subject = [{ name: 'commonName', value: 'SignFlow Test' }]
    certificate.setSubject(subject)
    certificate.setIssuer(subject)
    certificate.sign(keys.privateKey, forge.md.sha256.create())
    const p12 = forge.pkcs12.toPkcs12Asn1(keys.privateKey, [certificate], 'test-only', { algorithm: '3des' })
    const pkcs12 = Buffer.from(forge.asn1.toDer(p12).getBytes(), 'binary')
    const pdf = await PDFDocument.create()
    pdf.addPage()
    const placeholder = await addP12Placeholder(Buffer.from(await pdf.save()), metadata)
    const signed = await signWithP12(placeholder, pkcs12, 'test-only')
    const match = signed.toString('binary').match(/\/ByteRange\s*\[0\s+(\d+)\s+(\d+)\s+(\d+)\s*\]/)
    expect(match).toBeTruthy()
    const [, firstLength, secondOffset, secondLength] = match!.map(Number)
    expect(secondOffset + secondLength).toBe(signed.length)
    const covered = Buffer.concat([signed.subarray(0, firstLength), signed.subarray(secondOffset)])
    const hex = signed.subarray(firstLength + 1, secondOffset - 1).toString('ascii')
    const cms = forge.asn1.fromDer(Buffer.from(hex, 'hex').toString('binary'), { parseAllBytes: false })
    const nodes = (node: forge.asn1.Asn1) => node.value as forge.asn1.Asn1[]
    const signedData = nodes(nodes(cms)[1])[0]
    const signerInfo = nodes(nodes(signedData).at(-1)!)[0]
    const attributes = nodes(signerInfo)[3]
    const digestAttribute = nodes(attributes).find(attr => forge.asn1.derToOid(String(nodes(attr)[0].value)) === '1.2.840.113549.1.9.4')!
    const digest = String(nodes(nodes(digestAttribute)[1])[0].value)
    expect(Buffer.from(digest, 'binary')).toEqual(createHash('sha256').update(covered).digest())
    const signedSet = forge.asn1.create(forge.asn1.Class.UNIVERSAL, forge.asn1.Type.SET, true, nodes(attributes))
    const attributeHash = forge.md.sha256.create().update(forge.asn1.toDer(signedSet).getBytes()).digest().getBytes()
    const signature = String(nodes(signerInfo)[5].value)
    expect(keys.publicKey.verify(attributeHash, signature)).toBe(true)
    await expect(addP12Placeholder(signed, metadata)).rejects.toThrow(/já contém/)
  }, 15_000)
})
