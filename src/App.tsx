import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { motion, type Variants } from 'motion/react'
import NumberFlow from '@number-flow/react'
import { Building2, Car, Check, Clock, RefreshCw, Search, Target, Truck, Wrench, type LucideIcon } from 'lucide-react'
import { CONFIG } from './config'
import { carregar, CATEGORIAS, type Categoria, type Status, type Venda } from './lib/sheet'
import Loading from './components/Loading'
import Mensal from './components/Mensal'

const F0 = { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 } as const
const F2 = { style: 'currency', currency: 'BRL' } as const
const brl = (n: number) => n.toLocaleString('pt-BR', F0)
const ym = (d: Date | null) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}` : 'sem-data')
const mesLabel = (m: string) => (m === 'sem-data' ? 'Sem data' : new Date(m + '-15T12:00').toLocaleDateString('pt-BR', { month: 'short', year: '2-digit' }).replace('.', ''))
const soma = (l: Venda[]) => l.reduce((a, v) => a + v.credito, 0)
const asset = (f: string) => `${import.meta.env.BASE_URL}${f}`
const ICONES: Record<Categoria, LucideIcon> = { AUTO: Car, IMOVEL: Building2, PESADOS: Truck, SERVICOS: Wrench }

const lista: Variants = { oculto: {}, visivel: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } }
const item: Variants = { oculto: { opacity: 0, scale: 0.97 }, visivel: { opacity: 1, scale: 1, transition: { duration: 0.45, ease: 'easeOut' } } }

function Tile({ className = '', children }: { className?: string; children: ReactNode }) {
  return <motion.section variants={item} className={`rounded-3xl ring-1 ring-black/5 ${className}`}>{children}</motion.section>
}
const Rotulo = ({ children, className = '' }: { children: ReactNode; className?: string }) => <p className={`text-sm font-medium ${className}`}>{children}</p>

type Estado = 'carregando' | 'ok' | 'erro' | 'semConfig'

export default function App() {
  const [vendas, setVendas] = useState<Venda[]>([])
  const [estado, setEstado] = useState<Estado>(CONFIG.sheetUrl ? 'carregando' : 'semConfig')
  const [em, setEm] = useState<Date | null>(null)
  const [girando, setGirando] = useState(false)
  const [minimo, setMinimo] = useState(false)
  const [primeira, setPrimeira] = useState(!CONFIG.sheetUrl)
  const [filtro, setFiltro] = useState('tudo')
  const [busca, setBusca] = useState('')
  const [statusF, setStatusF] = useState<'Todos' | Status>('Todos')

  const atualizar = useCallback(async () => {
    if (!CONFIG.sheetUrl) return
    setGirando(true)
    try { setVendas(await carregar(CONFIG.sheetUrl)); setEstado('ok'); setEm(new Date()) }
    catch { setEstado('erro') }
    finally { setPrimeira(true); setGirando(false) }
  }, [])
  useEffect(() => { atualizar(); const t = setInterval(atualizar, CONFIG.refreshMs); return () => clearInterval(t) }, [atualizar])
  useEffect(() => { const t = setTimeout(() => setMinimo(true), 2000); return () => clearTimeout(t) }, [])

  const meses = useMemo(() => [...new Set(vendas.map(v => ym(v.data)))].sort().reverse(), [vendas])
  const vista = filtro === 'tudo' ? vendas : vendas.filter(v => ym(v.data) === filtro)
  const assinadas = vista.filter(v => v.status === 'Assinado')
  const propostas = vista.filter(v => v.status === 'Proposta')
  const credito = soma(assinadas)
  const minhaTotal = (credito * CONFIG.pctMinha) / 100
  const minhaRecebida = (soma(assinadas.filter(v => v.recebido)) * CONFIG.pctMinha) / 100
  const totalAssinadas = vendas.filter(v => v.status === 'Assinado').length
  const conversao = CONFIG.leads > 0 ? (totalAssinadas / CONFIG.leads) * 100 : 0
  const pctRecebido = minhaTotal ? (minhaRecebida / minhaTotal) * 100 : 0

  const porCat = CATEGORIAS.map(c => { const l = assinadas.filter(v => v.categoria === c.chave); return { ...c, n: l.length, valor: soma(l) } })
  const serie = useMemo(() => {
    const m = [...new Set(vendas.filter(v => v.data).map(v => ym(v.data)))].sort().slice(-6)
    return m.map(k => ({ mes: mesLabel(k), valor: soma(vendas.filter(v => v.status === 'Assinado' && ym(v.data) === k)) }))
  }, [vendas])
  const ranking = useMemo(() => {
    const mapa = new Map<string, { n: number; valor: number }>()
    assinadas.forEach(v => { const k = v.consultor || 'Sem consultor'; const r = mapa.get(k) ?? { n: 0, valor: 0 }; r.n++; r.valor += v.credito; mapa.set(k, r) })
    return [...mapa.entries()].map(([nome, r]) => ({ nome, ...r })).sort((a, b) => b.valor - a.valor)
  }, [assinadas])
  const linhas = useMemo(() => {
    const q = busca.trim().toLowerCase()
    return vista.filter(v => (statusF === 'Todos' || v.status === statusF) && (!q || `${v.cliente} ${v.consultor}`.toLowerCase().includes(q)))
      .sort((a, b) => (b.data?.getTime() ?? 0) - (a.data?.getTime() ?? 0))
  }, [vista, busca, statusF])

  const badge = (s: Status) => s === 'Assinado' ? 'bg-vermelho text-white' : s === 'Cancelado' ? 'bg-fundo text-suave line-through' : 'bg-rosa text-vinho'
  const periodos = [{ id: 'tudo', rotulo: 'Tudo' }, ...meses.slice(0, 4).map(m => ({ id: m, rotulo: mesLabel(m) }))]

  return (
    <>
      <Loading saindo={minimo && primeira} />
      <div className="mx-auto max-w-[1320px] p-4 sm:p-6">
        <header className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src={asset('embracon-logo.png')} alt="Consórcio Embracon" className="h-[68px] w-[68px] rounded-2xl bg-white object-contain ring-1 ring-black/5" />
            <div>
              <h1 className="text-2xl font-extrabold leading-tight tracking-tight">Controle de vendas</h1>
              <p className="text-sm text-suave">Unidade Anália Franco</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div role="tablist" aria-label="Período" className="flex rounded-full bg-white p-1 ring-1 ring-black/5">
              {periodos.map(p => (
                <button key={p.id} role="tab" aria-selected={filtro === p.id} onClick={() => setFiltro(p.id)} className="relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors">
                  {filtro === p.id && <motion.span layoutId="periodo" className="absolute inset-0 rounded-full bg-tinta" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                  <span className={`relative ${filtro === p.id ? 'text-white' : 'text-suave'}`}>{p.rotulo}</span>
                </button>
              ))}
            </div>
            <button onClick={atualizar} aria-label="Atualizar dados" className="flex items-center gap-2 rounded-full bg-vermelho px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-vinho">
              <RefreshCw size={15} className={girando ? 'animate-spin' : ''} />
              {em ? `Atualizado ${em.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}` : 'Atualizar'}
            </button>
          </div>
        </header>

        {estado === 'semConfig' && <p className="mb-4 rounded-2xl bg-rosa p-4 text-sm text-vinho">Planilha não conectada. Cole o link CSV em <b>VITE_SHEET_CSV_URL</b> no arquivo .env e reinicie. O passo a passo está no README.</p>}
        {estado === 'erro' && <p className="mb-4 rounded-2xl bg-rosa p-4 text-sm text-vinho">Não consegui ler a planilha. Confira se ela está publicada na web em CSV e se o link no .env está completo.</p>}

        <motion.main variants={lista} initial="oculto" animate="visivel" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
          <Tile className="relative min-h-[320px] overflow-hidden rounded-[32px] bg-[#C8061A] text-white sm:col-span-2 lg:col-span-8">
            <img src={asset('embracon-3d.webp')} alt="" className="absolute inset-y-0 right-0 h-full w-3/5 object-cover object-[50%_72%] [-webkit-mask-image:linear-gradient(to_right,transparent,#000_45%)] [mask-image:linear-gradient(to_right,transparent,#000_45%)]" />
            <div className="relative flex h-full flex-col justify-between p-7 sm:p-8">
              <div>
                <div className="flex items-center gap-2"><img src={asset('embracon-mark-branca.png')} alt="" className="h-5" /><Rotulo className="text-white/80">Minha comissão</Rotulo></div>
                <p className="mt-3 text-5xl font-extrabold tracking-tight sm:text-7xl"><NumberFlow value={minhaTotal} format={F2} locales="pt-BR" /></p>
                <p className="mt-2 text-sm text-white/75">{CONFIG.pctMinha.toLocaleString('pt-BR')}% sobre o crédito assinado</p>
              </div>
              <div className="mt-10 max-w-md">
                <div className="h-2.5 overflow-hidden rounded-full bg-black/20"><motion.div className="h-full rounded-full bg-white" initial={{ width: 0 }} animate={{ width: `${pctRecebido}%` }} transition={{ duration: 0.9, ease: 'easeOut' }} /></div>
                <div className="mt-4 flex justify-between gap-6">
                  <div><p className="text-sm text-white/75">Já recebi</p><p className="text-xl font-bold"><NumberFlow value={minhaRecebida} format={F2} locales="pt-BR" /></p></div>
                  <div className="text-right"><p className="text-sm text-white/75">A receber</p><p className="text-xl font-bold"><NumberFlow value={minhaTotal - minhaRecebida} format={F2} locales="pt-BR" /></p></div>
                </div>
              </div>
            </div>
          </Tile>

          <Tile className="flex flex-col justify-between bg-white p-7 sm:col-span-2 lg:col-span-4">
            <Rotulo className="text-suave">Crédito assinado</Rotulo>
            <div>
              <p className="text-4xl font-extrabold tracking-tight"><NumberFlow value={credito} format={F0} locales="pt-BR" /></p>
              <p className="mt-2 text-sm text-suave">{assinadas.length} {assinadas.length === 1 ? 'cota vendida' : 'cotas vendidas'}</p>
            </div>
            <div className="rounded-2xl bg-fundo p-4">
              <p className="text-sm text-suave">Ticket médio</p>
              <p className="text-xl font-bold"><NumberFlow value={assinadas.length ? credito / assinadas.length : 0} format={F0} locales="pt-BR" /></p>
            </div>
          </Tile>

          {porCat.map(c => {
            const Icone = ICONES[c.chave]
            const pct = credito ? (c.valor / credito) * 100 : 0
            return (
              <Tile key={c.chave} className="bg-white p-5 lg:col-span-3">
                <motion.div whileHover={{ y: -3 }} className="h-full">
                  <div className="flex items-center justify-between">
                    <span className="grid size-10 place-items-center rounded-xl bg-rosa text-vermelho"><Icone size={20} strokeWidth={2.2} /></span>
                    <span className="text-sm font-semibold text-suave">{pct.toFixed(0)}%</span>
                  </div>
                  <p className="mt-4 text-sm font-medium text-suave">{c.rotulo}</p>
                  <p className="text-2xl font-extrabold tracking-tight"><NumberFlow value={c.valor} format={F0} locales="pt-BR" /></p>
                  <div className="mt-3 h-1.5 rounded-full bg-fundo"><div className="h-full rounded-full bg-vermelho transition-[width] duration-700" style={{ width: `${pct}%` }} /></div>
                  <p className="mt-2 text-xs text-suave">{c.n} {c.n === 1 ? 'cota' : 'cotas'}</p>
                </motion.div>
              </Tile>
            )
          })}

          <Tile className="bg-white p-6 sm:col-span-2 lg:col-span-6">
            <Rotulo className="text-suave">Crédito assinado por mês</Rotulo>
            <div className="mt-3 h-52"><Mensal dados={serie} formato={brl} /></div>
          </Tile>

          <div className="grid gap-3 sm:col-span-1 lg:col-span-3">
            <Tile className="bg-tinta p-6 text-white">
              <div className="flex items-center gap-2 text-white/60"><Clock size={16} /><Rotulo>Em proposta</Rotulo></div>
              <p className="mt-2 text-3xl font-extrabold tracking-tight"><NumberFlow value={soma(propostas)} format={F0} locales="pt-BR" /></p>
              <p className="mt-1 text-sm text-white/60">{propostas.length} aguardando assinatura</p>
            </Tile>
            <Tile className="bg-white p-6">
              <div className="flex items-center gap-2 text-suave"><Target size={16} /><Rotulo>Cotas por lead</Rotulo></div>
              <p className="mt-2 text-3xl font-extrabold tracking-tight"><NumberFlow value={conversao} suffix="%" format={{ maximumFractionDigits: 2 }} locales="pt-BR" /></p>
              <p className="mt-1 text-sm text-suave">{totalAssinadas} de {CONFIG.leads.toLocaleString('pt-BR')} leads</p>
            </Tile>
          </div>

          <Tile className="bg-white p-6 sm:col-span-1 lg:col-span-3">
            <Rotulo className="text-suave">Consultores</Rotulo>
            <ul className="mt-4 space-y-4">
              {ranking.length === 0 && <li className="text-sm text-suave">Nenhuma venda assinada neste período.</li>}
              {ranking.slice(0, 5).map((r, i) => (
                <li key={r.nome} className="flex items-center gap-3">
                  <span className={`grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold ${i === 0 ? 'bg-vermelho text-white' : 'bg-fundo text-tinta'}`}>{r.nome.slice(0, 1).toUpperCase()}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2 text-sm"><span className="truncate font-semibold">{r.nome}</span><span className="font-medium">{brl(r.valor)}</span></div>
                    <p className="text-xs text-suave">{r.n} {r.n === 1 ? 'cota' : 'cotas'}, comissão {(r.valor * CONFIG.pctConsultor / 100).toLocaleString('pt-BR', F2)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Tile>

          <Tile className="bg-white p-6 sm:col-span-2 lg:col-span-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Vendas</h2>
              <div className="flex flex-wrap items-center gap-2">
                <label className="flex items-center gap-2 rounded-full bg-fundo px-4 py-2 text-sm focus-within:ring-2 focus-within:ring-vermelho">
                  <Search size={15} className="text-suave" />
                  <input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar cliente ou consultor" aria-label="Buscar" className="w-52 bg-transparent outline-none placeholder:text-suave" />
                </label>
                {(['Todos', 'Assinado', 'Proposta', 'Cancelado'] as const).map(s => (
                  <button key={s} onClick={() => setStatusF(s)} aria-pressed={statusF === s} className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${statusF === s ? 'bg-vermelho text-white' : 'bg-fundo text-suave hover:text-tinta'}`}>{s}</button>
                ))}
              </div>
            </div>
            <div className="mt-4 max-h-[460px] overflow-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="sticky top-0 bg-white text-suave">
                  <tr className="border-b border-linha"><th className="py-2.5 pr-3 font-medium">Data</th><th className="pr-3 font-medium">Cliente</th><th className="pr-3 font-medium">Consultor</th><th className="pr-3 text-right font-medium">Crédito</th><th className="px-3 font-medium">Status</th><th className="font-medium">Comissão</th></tr>
                </thead>
                <tbody>
                  {linhas.length === 0 && (
                    <tr><td colSpan={6} className="py-14 text-center text-suave"><img src={asset('embracon-mark.png')} alt="" className="mx-auto mb-3 h-8 opacity-30" />{vendas.length ? 'Nada encontrado com esses filtros.' : 'Nenhuma venda ainda. Preencha a aba Vendas da planilha e clique em Atualizar.'}</td></tr>
                  )}
                  {linhas.map((v, i) => {
                    const Ic = v.categoria ? ICONES[v.categoria] : null
                    return (
                      <tr key={i} className="border-b border-linha/60 transition-colors last:border-0 hover:bg-fundo/60">
                        <td className="py-3 pr-3 text-suave">{v.data ? v.data.toLocaleDateString('pt-BR') : '-'}</td>
                        <td className="pr-3"><div className="flex items-center gap-2.5">{Ic && <Ic size={16} className="text-vermelho" />}<div><p className="font-semibold">{v.cliente || '-'}</p><p className="text-xs text-suave">{CATEGORIAS.find(c => c.chave === v.categoria)?.rotulo ?? 'Sem categoria'}</p></div></div></td>
                        <td className="pr-3">{v.consultor || '-'}</td>
                        <td className="pr-3 text-right font-semibold">{brl(v.credito)}</td>
                        <td className="px-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${badge(v.status)}`}>{v.status}</span></td>
                        <td>{v.status !== 'Assinado' ? <span className="text-suave">-</span> : v.recebido ? <span className="inline-flex items-center gap-1 font-medium"><Check size={14} className="text-vermelho" />Paga</span> : <span className="font-medium text-vinho">Pendente</span>}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </Tile>
        </motion.main>

        <footer className="mt-6 flex items-center justify-center gap-2 text-xs text-suave">
          <img src={asset('embracon-mark.png')} alt="" className="h-4" />Dados da planilha, atualizados a cada minuto
        </footer>
      </div>
    </>
  )
}
