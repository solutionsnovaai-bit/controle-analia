export type Categoria = 'AUTO' | 'IMOVEL' | 'PESADOS' | 'SERVICOS'
export type Status = 'Proposta' | 'Assinado' | 'Cancelado'
export type Venda = { data: Date | null; cliente: string; categoria: Categoria | null; consultor: string; credito: number; status: Status; recebido: boolean }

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

function num(s: string) {
  let t = s.replace(/[^\d.,-]/g, '')
  if (!t) return 0
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.')
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '')
  const n = parseFloat(t)
  return Number.isFinite(n) ? n : 0
}

function data(s: string) {
  const br = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/)
  if (br) return new Date(+br[3], +br[2] - 1, +br[1])
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/)
  return iso ? new Date(+iso[1], +iso[2] - 1, +iso[3]) : null
}

// Colunas da aba Vendas: Data, Cliente, Categoria, Consultor, Crédito, Status, Comissão recebida
export async function carregar(url: string): Promise<Venda[]> {
  const r = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now())
  if (!r.ok) throw new Error('Falha ao ler a planilha')
  return parseCsv(await r.text()).slice(1).map(c => {
    const cat = sem(c[2] ?? ''); const st = sem(c[5] ?? '')
    return {
      data: data((c[0] ?? '').trim()), cliente: (c[1] ?? '').trim(),
      categoria: (['AUTO', 'IMOVEL', 'PESADOS', 'SERVICOS'].includes(cat) ? cat : null) as Categoria | null,
      consultor: (c[3] ?? '').trim(), credito: num(c[4] ?? ''),
      status: (st.startsWith('ASSIN') ? 'Assinado' : st.startsWith('CANCEL') ? 'Cancelado' : 'Proposta') as Status,
      recebido: sem(c[6] ?? '').startsWith('S'),
    }
  }).filter(v => v.credito > 0 || v.cliente)
}
