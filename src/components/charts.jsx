import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { locale } from '../lib/lang'

const tick = { fontSize: 13, fill: '#a8a6a1' }
const axis = { axisLine: false, tickLine: false, tick }
const BRAND = '#c98500'

function Tip({ active, payload, label, names, unit, format }) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-line bg-raised px-3 py-2 text-sm">
      <p className="text-muted">{label}</p>
      {payload.filter((p) => p.value !== null && p.value !== undefined).map((p) => (
        <p key={p.dataKey} className="font-medium">{names?.[p.dataKey] ? `${names[p.dataKey]}: ` : ''}{format ? format(p.value) : p.value.toLocaleString(locale())} {unit}</p>
      ))}
    </div>
  )
}

export function TrendArea({ data, x = 'label', y = 'value', unit, height = 220, domain = ['auto', 'auto'], label }) {
  return (
    <div role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="#242425" />
          <XAxis dataKey={x} {...axis} minTickGap={36} />
          <YAxis {...axis} width={42} domain={domain} tickCount={4} />
          <Tooltip content={<Tip unit={unit} />} cursor={{ stroke: '#6a6a6d' }} />
          <Area dataKey={y} stroke={BRAND} strokeWidth={2} fill={BRAND} fillOpacity={0.18} type="monotone" isAnimationActive={false} activeDot={{ r: 4 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function Bars({ data, x = 'label', y = 'value', unit, height = 220, domain = [0, 'auto'], label }) {
  return (
    <div role="img" aria-label={label}>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="#242425" />
          <XAxis dataKey={x} {...axis} minTickGap={24} />
          <YAxis {...axis} width={42} domain={domain} tickCount={4} />
          <Tooltip content={<Tip unit={unit} />} cursor={{ fill: '#1c1c1e' }} />
          <Bar dataKey={y} fill={BRAND} radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

// lines: [{ key, name, color, dash, dots }]. Nama garis ditulis di legenda dan tooltip.
export function Lines({ data, lines, x = 'label', unit, height = 260, domain = ['auto', 'auto'], label, xProps }) {
  return (
    <div>
      <ul className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted">
        {lines.map((l) => (
          <li key={l.key} className="flex items-center gap-2">
            <svg width="22" height="8" aria-hidden="true"><line x1="0" x2="22" y1="4" y2="4" stroke={l.color} strokeWidth="2" strokeDasharray={l.dash} /></svg>{l.name}
          </li>
        ))}
      </ul>
      <div role="img" aria-label={label}>
        <ResponsiveContainer width="100%" height={height}>
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke="#242425" />
            <XAxis dataKey={x} {...axis} minTickGap={28} {...xProps} />
            <YAxis {...axis} width={42} domain={domain} tickCount={5} />
            <Tooltip content={<Tip unit={unit} names={Object.fromEntries(lines.map((l) => [l.key, l.name]))} />} />
            {lines.map((l) => (
              <Line key={l.key} dataKey={l.key} stroke={l.color} strokeWidth={2} strokeDasharray={l.dash} type="linear" connectNulls isAnimationActive={false}
                dot={l.dots ? { r: 4, fill: l.color, stroke: '#000000', strokeWidth: 2 } : false} activeDot={{ r: 5 }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
