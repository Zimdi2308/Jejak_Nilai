import { ArrowDownRight, ArrowUpRight, Info } from 'lucide-react'
import { categoryColors } from '../utils.js'

export function PageHeader({ eyebrow, title, question, action }) {
  return <div className="page-header"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="page-question">{question}</p></div>{action && <div className="page-action">{action}</div>}</div>
}

export function MetricCard({ label, value, hint, icon: Icon, tone = 'sage' }) {
  return <article className={`metric-card tone-${tone}`}><div className="metric-top"><span>{label}</span>{Icon && <span className="metric-icon"><Icon size={17} /></span>}</div><strong className="metric-value">{value}</strong><small>{hint}</small></article>
}

export function InsightBox({ label = 'Apa artinya', children, tone = 'default' }) {
  return <div className={`insight-box insight-${tone}`}><div className="insight-icon"><Info size={16} /></div><div><strong>{label}</strong><p>{children}</p></div></div>
}

export function ChartPanel({ title, subtitle, children, source = true, className = '' }) {
  return <section className={`panel chart-panel ${className}`}><div className="panel-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div></div>{children}{source && <div className="chart-source">Sumber: Indonesia Tourism Destination · snapshot 21 Juli 2021</div>}</section>
}

export function CategoryLegend({ categories }) {
  return <div className="category-legend">{categories.map((category) => <span key={category}><i style={{ background: categoryColors[category] }} />{category}</span>)}</div>
}

export function EmptyState({ title = 'Belum ada hasil', children }) {
  return <div className="empty-state"><span className="empty-mark">—</span><strong>{title}</strong><p>{children}</p></div>
}

export function Trend({ value }) {
  if (value == null) return <span className="trend neutral">Tidak terbaca</span>
  const positive = value >= 0
  const Icon = positive ? ArrowUpRight : ArrowDownRight
  return <span className={`trend ${positive ? 'positive' : 'negative'}`}><Icon size={14} />{Math.abs(value * 100).toFixed(1).replace('.', ',')}%</span>
}
