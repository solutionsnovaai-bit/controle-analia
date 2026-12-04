import { useEffect, useState } from 'react'

// Mesmo comportamento do loader da landing: sai com fade e é removido da tela em 700 ms.
export default function Loading({ saindo }: { saindo: boolean }) {
  const [fora, setFora] = useState(false)
  useEffect(() => { if (!saindo) return; const t = setTimeout(() => setFora(true), 700); return () => clearTimeout(t) }, [saindo])
  if (fora) return null
  return (
    <div role="status" aria-live="polite" className={`carregador fixed inset-0 z-50 flex flex-col items-center justify-center ${saindo ? 'saindo' : ''}`}>
      <img src={`${import.meta.env.BASE_URL}embracon-mark-branca.png`} alt="" className="mao h-24 w-auto" />
      <div className="mt-9 h-px w-28 overflow-hidden bg-white/25"><div className="fio h-full bg-white" /></div>
      <p className="mt-5 text-sm font-semibold text-white">Controle de vendas</p>
      <p className="mt-0.5 text-xs text-white/65">Unidade Anália Franco</p>
    </div>
  )
}
