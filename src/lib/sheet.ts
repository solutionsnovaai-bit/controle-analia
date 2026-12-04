export type Categoria = 'AUTO' | 'IMOVEL' | 'PESADOS' | 'SERVICOS'
export type Venda = { data: Date | null; consultor: string; categoria: Categoria | null; valor: number; recebido: boolean }

export const CATEGORIAS: { chave: Categoria; rotulo: string }[] = [
  { chave: 'AUTO', rotulo: 'Auto' }, { chave: 'IMOVEL', rotulo: 'Imóvel' },
  { chave: 'PESADOS', rotulo: 'Pesados' }, { chave: 'SERVICOS', rotulo: 'Serviços' },
]

const sem = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toUpperCase()

function parseCsv(t: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cur = ''; let q = false
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (q) { if (c === '"' && t[i + 1] === '"') { cur += '"'; i++ } else if (c === '"') q = false; else cur += c }
    else if (c === '"') q = true
    else if (c === ',') { row.push(cur); cur = '' }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = '' }
    else cur += c
  }
  if (cur || row.length) { row.push(cur); rows.push(row) }
  return rows
}

// Aceita 50000, 50.000, R$ 50.000,00, 50k, 50 mil, 1,5mi
function valor(s: string) {
  const m = s.toLowerCase().replace(/r\$|\s/g, '').match(/^([\d.,]+)(k|mil|mi|m)?$/)
  if (!m) return 0
  let t = m[1]
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.')
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '')
  let n = parseFloat(t)
  if (!Number.isFinite(n)) return 0
  if (m[2] === 'k' || m[2] === 'mil') n *= 1e3
  if (m[2] === 'mi' || m[2] === 'm') n *= 1e6
  return n
}

function data(s: string) {
  const br = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (br) return new Date(+br[3], +br[2] - 1, +br[1])
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/)
  return iso ? new Date(+iso[1], +iso[2] - 1, +iso[3]) : null
}

// Colunas da aba Vendas: Data, Consultor, Categoria, Valor, Recebido
export async function carregar(url: string): Promise<Venda[]> {
  const r = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now())
  if (!r.ok) throw new Error('Falha ao ler a planilha')
  return parseCsv(await r.text()).slice(1).map(c => {
    const cat = sem(c[2] ?? '')
    return {
      data: data((c[0] ?? '').trim()), consultor: (c[1] ?? '').trim(),
      categoria: (['AUTO', 'IMOVEL', 'PESADOS', 'SERVICOS'].includes(cat) ? cat : null) as Categoria | null,
      valor: valor(c[3] ?? ''), recebido: sem(c[4] ?? '').startsWith('S'),
    }
  }).filter(v => v.valor > 0)
}
