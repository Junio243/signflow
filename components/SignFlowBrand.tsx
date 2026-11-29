import Image from 'next/image'

export default function SignFlowBrand({ onDark = false }: { onDark?: boolean }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-2.5 ${onDark ? 'text-white' : 'text-[#172c25]'}`}>
      <Image src="/brand/signflow-mark.png" alt="" width={40} height={40} unoptimized />
      <span className="text-[26px] font-semibold leading-none tracking-[-0.055em]">
        Sign<span className={onDark ? 'text-[#b9ddc8]' : 'text-[#2a644c]'}>Flow</span>
      </span>
    </span>
  )
}
