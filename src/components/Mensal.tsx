import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis } from 'recharts'

export type Ponto = { mes: string; valor: number }

export default function Mensal({ dados, formato }: { dados: Ponto[]; formato: (n: number) => string }) {
  if (!dados.length) return <p className="grid h-full place-items-center text-center text-sm text-suave">Os meses aparecem aqui quando houver vendas assinadas com data.</p>
  const max = Math.max(...dados.map(d => d.valor))
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={dados} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
        <XAxis dataKey="mes" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6A6A74' }} />
        <Tooltip cursor={{ fill: 'rgba(204,15,43,.06)' }} content={({ active, payload }) => active && payload?.length ? (
          <div className="rounded-lg bg-tinta px-3 py-2 text-xs text-white">{payload[0].payload.mes}: <b>{formato(payload[0].value as number)}</b></div>
        ) : null} />
        <Bar dataKey="valor" radius={[12, 12, 4, 4]} maxBarSize={64}>
          {dados.map((d, i) => <Cell key={i} fill={d.valor === max ? '#CC0F2B' : '#F2B8C0'} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
