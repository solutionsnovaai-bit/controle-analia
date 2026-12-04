import { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, RefreshCw } from 'lucide-react'
import { CONFIG } from './config'
import { carregar, CATEGORIAS, type Categoria, type Venda } from './lib/sheet'
import Loading from './components/Loading'

const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const brl2 = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const ym = (d: Date | null) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` : 'sem-data')
const mesLabel = (m: string) => (m === 'sem-data' ? 'Sem data' : new Date(m + '-15T12:00').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }))
const soma = (l: Venda[]) => l.reduce((a, v) => a + v.valor, 0)
const asset = (f: string) => `${import.meta.env.BASE_URL}${f}`
const rotuloCat = (c: Categoria | null) => CATEGORIAS.find(x => x.chave === c)?.rotulo ?? 'Sem categoria'

const tile = 'rounded-3xl bg-white p-6 ring-1 ring-black/5'
type Situacao = 'Todos' | 'A cobrar' | 'Recebido'

export default function App() {
  const [vendas, setVendas] = useState<Venda[]>([])
  const [erro, setErro] = useState(false)
  const [em, setEm] = useState<Date | null>(null)
  const [girando, setGirando] = useState(false)
  const [minimo, setMinimo] = useState(false)
  const [forca, setForca] = useState(false)
  const [primeira, setPrimeira] = useState(!CONFIG.sheetUrl)
  const [periodo, setPeriodo] = useState('tudo')
  const [situacao, setSituacao] = useState<Situacao>('Todos')

  const atualizar = useCallback(async () => {
    if (!CONFIG.sheetUrl) return
    setGirando(true)
    try { setVendas(await carregar(CONFIG.sheetUrl)); setErro(false); setEm(new Date()) }
    catch { setErro(true) }
    finally { setPrimeira(true); setGirando(false) }
  }, [])
  useEffect(() => { atualizar(); const t = setInterval(atualizar, CONFIG.refreshMs); return () => clearInterval(t) }, [atualizar])
  useEffect(() => {
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const a = setTimeout(() => setMinimo(true), reduzido ? 100 : 1500)
    const b = setTimeout(() => setForca(true), 4000) // à prova de planilha lenta
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [])

  const meses = useMemo(() => [...new Set(vendas.map(v => ym(v.data)))].sort().reverse(), [vendas])
  const vista = periodo === 'tudo' ? vendas : vendas.filter(v => ym(v.data) === periodo)
  const total = soma(vista)
  const pendente = soma(vista.filter(v => !v.recebido))
  const aCobrar = (pendente * CONFIG.pctMinha) / 100
  const recebido = ((total - pendente) * CONFIG.pctMinha) / 100

  const consultores = useMemo(() => {
    const mapa = new Map<string, { cat: Partial<Record<Categoria, number>>; total: number; pendente: number }>()
    vista.forEach(v => {
      const k = v.consultor || 'Sem consultor'
      const r = mapa.get(k) ?? { cat: {}, total: 0, pendente: 0 }
      if (v.categoria) r.cat[v.categoria] = (r.cat[v.categoria] ?? 0) + v.valor
      r.total += v.valor; if (!v.recebido) r.pendente += v.valor
      mapa.set(k, r)
    })
    return [...mapa.entries()].map(([nome, r]) => ({ nome, ...r })).sort((a, b) => b.total - a.total)
  }, [vista])

  const linhas = useMemo(() => vista
    .filter(v => situacao === 'Todos' || (situacao === 'Recebido') === v.recebido)
    .sort((a, b) => (b.data?.getTime() ?? 0) - (a.data?.getTime() ?? 0)), [vista, situacao])

  return (
    <>
      <Loading saindo={forca || (minimo && primeira)} />
      <div className="mx-auto max-w-[1100px] p-4 sm:p-6">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="grid size-14 place-items-center rounded-2xl bg-[#C8061A]"><img src={asset('embracon-mark-branca.png')} alt="Embracon" className="h-7 w-auto" /></span>
            <div>
              <h1 className="text-2xl font-extrabold leading-tight tracking-tight">Controle de vendas</h1>
              <p className="text-sm text-suave">Unidade Anália Franco</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <select aria-label="Período" value={periodo} onChange={e => setPeriodo(e.target.value)} className="rounded-full bg-white px-4 py-2 text-sm font-medium capitalize ring-1 ring-black/5">
              <option value="tudo">Todo o período</option>
              {meses.map(m => <option key={m} value={m}>{mesLabel(m)}</option>)}
            </select>
            <button onClick={atualizar} className="flex items-center gap-2 rounded-full bg-vermelho px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-vinho">
              <RefreshCw size={15} className={girando ? 'animate-spin' : ''} />
              {em ? `Atualizado ${em.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : 'Atualizar'}
            </button>
          </div>
        </header>

        {!CONFIG.sheetUrl && <p className="mb-4 rounded-2xl bg-rosa p-4 text-sm text-vinho">Planilha não conectada. Cole o link CSV em <b>VITE_SHEET_CSV_URL</b> no arquivo .env e reinicie. O passo a passo está no README.</p>}
        {erro && <p className="mb-4 rounded-2xl bg-rosa p-4 text-sm text-vinho">Não consegui ler a planilha. Confira se ela está publicada na web em CSV e se o link no .env está completo.</p>}

        <main className="grid grid-cols-1 gap-3 lg:grid-cols-12">
          <section className="relative min-h-[270px] overflow-hidden rounded-3xl bg-[#C8061A] p-7 text-white lg:col-span-7">
            <img src={asset('embracon-3d.webp')} alt="" className="absolute inset-y-0 right-0 h-full w-auto max-w-[58%] object-cover [-webkit-mask-image:linear-gradient(to_right,transparent,#000_40%)] [mask-image:linear-gradient(to_right,transparent,#000_40%)]" />
            <div className="relative flex h-full min-h-[214px] flex-col justify-between">
              <p className="text-sm font-medium text-white/80">A cobrar</p>
              <div>
                <p className="text-5xl font-extrabold tracking-tight sm:text-6xl">{brl2(aCobrar)}</p>
                <p className="mt-2 max-w-[22rem] text-sm text-white/80">{CONFIG.pctMinha > 0 ? `${CONFIG.pctMinha.toLocaleString('pt-BR')}% sobre ${brl(pendente)} ainda não cobrados` : 'Defina VITE_PCT_MINHA no .env para calcular sua comissão'}</p>
              </div>
              <p className="text-sm text-white/80">Já recebi {brl2(recebido)}</p>
            </div>
          </section>

          <div className="grid gap-3 lg:col-span-5">
            <section className={tile}>
              <p className="text-sm font-medium text-suave">Vendido</p>
              <p className="mt-1 text-4xl font-extrabold tracking-tight">{brl(total)}</p>
              <p className="mt-1 text-sm text-suave">{vista.length} {vista.length === 1 ? 'venda' : 'vendas'}</p>
            </section>
            <section className={tile + ' !p-5'}>
              <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                {CATEGORIAS.map(c => (
                  <div key={c.chave}>
                    <p className="text-sm text-suave">{c.rotulo}</p>
                    <p className="text-xl font-bold">{brl(soma(vista.filter(v => v.categoria === c.chave)))}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className={tile + ' lg:col-span-12'}>
            <h2 className="text-lg font-bold">Quem vendeu</h2>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="text-suave">
                  <tr className="border-b border-linha">
                    <th className="py-2.5 pr-3 font-medium">Consultor</th>
                    {CATEGORIAS.map(c => <th key={c.chave} className="px-3 text-right font-medium">{c.rotulo}</th>)}
                    <th className="px-3 text-right font-medium">Total</th><th className="pl-3 text-right font-medium">A cobrar</th>
                  </tr>
                </thead>
                <tbody>
                  {consultores.length === 0 && <tr><td colSpan={7} className="py-10 text-center text-suave">Nenhuma venda ainda. Preencha a aba Vendas da planilha e clique em Atualizar.</td></tr>}
                  {consultores.map(c => (
                    <tr key={c.nome} className="border-b border-linha/60 last:border-0">
                      <td className="py-3 pr-3 font-semibold">{c.nome}</td>
                      {CATEGORIAS.map(k => <td key={k.chave} className="px-3 text-right">{c.cat[k.chave] ? brl(c.cat[k.chave]!) : <span className="text-linha">-</span>}</td>)}
                      <td className="px-3 text-right font-bold">{brl(c.total)}</td>
                      <td className="pl-3 text-right font-semibold text-vermelho">{brl2((c.pendente * CONFIG.pctMinha) / 100)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className={tile + ' lg:col-span-12'}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Lançamentos</h2>
              <div className="flex gap-2">
                {(['Todos', 'A cobrar', 'Recebido'] as const).map(s => (
                  <button key={s} onClick={() => setSituacao(s)} aria-pressed={situacao === s} className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${situacao === s ? 'bg-tinta text-white' : 'bg-fundo text-suave hover:text-tinta'}`}>{s}</button>
                ))}
              </div>
            </div>
            <div className="mt-3 max-h-[440px] overflow-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead className="sticky top-0 bg-white text-suave">
                  <tr className="border-b border-linha"><th className="py-2.5 pr-3 font-medium">Data</th><th className="pr-3 font-medium">Consultor</th><th className="pr-3 font-medium">Categoria</th><th className="pr-3 text-right font-medium">Valor</th><th className="pl-3 font-medium">Situação</th></tr>
                </thead>
                <tbody>
                  {linhas.length === 0 && <tr><td colSpan={5} className="py-10 text-center text-suave">Nada por aqui.</td></tr>}
                  {linhas.map((v, i) => (
                    <tr key={i} className="border-b border-linha/60 last:border-0">
                      <td className="py-3 pr-3 text-suave">{v.data ? v.data.toLocaleDateString('pt-BR') : '-'}</td>
                      <td className="pr-3 font-semibold">{v.consultor || '-'}</td>
                      <td className="pr-3">{rotuloCat(v.categoria)}</td>
                      <td className="pr-3 text-right font-semibold">{brl(v.valor)}</td>
                      <td className="pl-3">{v.recebido
                        ? <span className="inline-flex items-center gap-1 text-suave"><Check size={14} />Recebido</span>
                        : <span className="rounded-full bg-rosa px-2.5 py-1 text-xs font-semibold text-vinho">A cobrar</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>

        <footer className="mt-8 flex justify-center"><img src={asset('embracon-logo.png')} alt="Consórcio Embracon" className="h-14 w-14 rounded-xl bg-white object-contain ring-1 ring-black/5" /></footer>
      </div>
    </>
  )
}
