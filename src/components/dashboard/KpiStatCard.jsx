import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { Badge, Card } from '../common';
import { cn } from '../../utils/cn';

export function KpiStatCard({
  icon: Icon,
  label,
  value,
  growth,
  positiveIsGood = true,
  sparkline = [],
  subtitle,
  index = 0,
}) {
  const numericGrowth = Number(growth) || 0;
  const isPositive = numericGrowth >= 0;
  const isGood = positiveIsGood ? isPositive : !isPositive;
  const badgeVariant = isGood ? 'success' : 'danger';
  const strokeColor = isGood ? '#23805A' : '#C2413B';
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  const sparkData = sparkline.map((v, idx) => ({ idx, v }));
  const gradientId = `kpi-spark-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.28,
        delay: Math.min(index * 0.045, 0.16),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -4, transition: { type: 'spring', stiffness: 400, damping: 26 } }}
      className="h-full"
    >
      <Card interactive padding="md" className="group h-full flex flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {Icon && (
              <div className="h-9 w-9 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-600 group-hover:bg-brand-600 group-hover:text-white group-hover:border-brand-600 group-hover:scale-105 transition-all duration-200 shrink-0">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </div>
            )}
            <span className="text-xs font-medium text-ink-muted group-hover:text-ink-primary transition-colors truncate">{label}</span>
          </div>

          <Badge variant={badgeVariant} className="shrink-0 transition-transform duration-200 group-hover:scale-105">
            <TrendIcon className="h-3 w-3" aria-hidden="true" />
            <span className="tabular-nums">
              {isPositive ? '+' : ''}
              {numericGrowth.toFixed(1)}%
            </span>
          </Badge>
        </div>

        <div className="mt-4 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-navy-900 group-hover:text-brand-800 transition-colors tracking-tight tabular-nums truncate">
              {value}
            </div>
            {subtitle && (
              <p className={cn('text-[11px] mt-1 text-ink-subtle truncate')}>{subtitle}</p>
            )}
          </div>

          {sparkData.length > 0 && (
            <div className="h-10 w-20 shrink-0" aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparkData} margin={{ top: 2, right: 2, left: 2, bottom: 2 }}>
                  <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={strokeColor} stopOpacity={0.18} />
                      <stop offset="95%" stopColor={strokeColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="v"
                    stroke={strokeColor}
                    strokeWidth={1.75}
                    fill={`url(#${gradientId})`}
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}
