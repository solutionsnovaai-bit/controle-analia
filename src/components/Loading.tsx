const a = (f: string) => `${import.meta.env.BASE_URL}${f}`

export default function Loading({ saindo }: { saindo: boolean }) {
  return (
    <div role="status" aria-live="polite" className={`fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-[#C8061A] transition-[opacity,visibility] duration-700 ${saindo ? 'invisible opacity-0' : ''}`}>
      <img src={a('embracon-3d.webp')} alt="" className="h-[56vh] max-h-[540px] rounded-[32px] object-cover" />
      <div className="w-60">
        <div className="h-1.5 overflow-hidden rounded-full bg-white/25"><div className="barra h-full rounded-full bg-white" /></div>
        <p className="mt-3 text-center text-sm font-medium text-white">Carregando suas vendas</p>
      </div>
      <img src={a('embracon-logo.png')} alt="Consórcio Embracon" className="h-14 w-14 rounded-2xl bg-white object-contain" />
    </div>
  )
}
