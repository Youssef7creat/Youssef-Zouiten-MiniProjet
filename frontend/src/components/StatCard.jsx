export default function StatCard({ title, value, icon, color = 'navy', subtitle, trend }) {
    const palette = {
        navy:   { bg: 'bg-navy-50',   text: 'text-navy-700',   icon: 'bg-navy-100 text-navy-700',   border: 'border-l-navy-600' },
        blue:   { bg: 'bg-blue-50',   text: 'text-blue-700',   icon: 'bg-blue-100 text-blue-700',   border: 'border-l-blue-500' },
        green:  { bg: 'bg-emerald-50',text: 'text-emerald-700',icon: 'bg-emerald-100 text-emerald-700',border: 'border-l-emerald-500' },
        yellow: { bg: 'bg-amber-50',  text: 'text-amber-700',  icon: 'bg-amber-100 text-amber-700',  border: 'border-l-amber-500' },
        purple: { bg: 'bg-violet-50', text: 'text-violet-700', icon: 'bg-violet-100 text-violet-700', border: 'border-l-violet-500' },
        red:    { bg: 'bg-red-50',    text: 'text-red-700',    icon: 'bg-red-100 text-red-700',    border: 'border-l-red-500' },
        slate:  { bg: 'bg-academic-50',text: 'text-academic-700',icon: 'bg-academic-100 text-academic-600',border: 'border-l-academic-400' },
    }

    const c = palette[color] || palette.navy

    return (
        <div className={`bg-white rounded-xl border border-academic-100 shadow-card hover:shadow-card-md transition-shadow duration-200 border-l-4 ${c.border} p-5`}>
            <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-academic-500 uppercase tracking-wider mb-1.5">{title}</p>
                    <p className={`text-2xl font-bold ${c.text} leading-none`}>{value}</p>
                    {subtitle && (
                        <p className="text-xs text-academic-400 mt-1.5">{subtitle}</p>
                    )}
                </div>
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${c.icon}`}>
                    {icon}
                </div>
            </div>
        </div>
    )
}
