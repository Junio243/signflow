type SignatureMetadata = { reason: string; contactInfo: string; name: string; location: string }
export function addP12Placeholder(bytes: Buffer, metadata: SignatureMetadata): Promise<Buffer>
export function signWithP12(placeholder: Buffer, certificate: Buffer, passphrase: string): Promise<Buffer>
