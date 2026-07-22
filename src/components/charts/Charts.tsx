import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useStore } from '@/store/useStore';
import { ChartTooltip } from './ChartTooltip';
import { formatCompact } from '@/lib/format';
import type { CategoryTotal, DayTotal, MonthTotal } from '@/lib/insights';

const AXIS = { stroke: 'rgba(51,48,43,0.12)', fontSize: 11 };
const TICK = { fill: '#857c6d', fontSize: 11 };
const GRID = 'rgba(51,48,43,0.07)';
const PAPER = '#faf6ed';

function useSymbol() {
  return useStore((s) => s.settings.currencySymbol);
}

/** Monthly spending trend — a filled area of expenses over 12 months. */
export function SpendingTrendChart({ data }: { data: MonthTotal[] }) {
  const symbol = useSymbol();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#a6674a" stopOpacity={0.3} />
            <stop offset="100%" stopColor="#a6674a" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" axisLine={AXIS} tickLine={false} tick={TICK} />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={TICK}
          width={44}
          tickFormatter={(v) => formatCompact(Number(v))}
        />
        <Tooltip content={<ChartTooltip symbol={symbol} />} />
        <Area
          type="monotone"
          dataKey="expense"
          name="Spent"
          stroke="#a6674a"
          strokeWidth={1.75}
          fill="url(#trendFill)"
          dot={false}
          activeDot={{ r: 4, fill: '#a6674a', stroke: PAPER, strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Income vs Expense grouped bars over months. */
export function IncomeExpenseChart({ data }: { data: MonthTotal[] }) {
  const symbol = useSymbol();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }} barGap={3}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" axisLine={AXIS} tickLine={false} tick={TICK} />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={TICK}
          width={44}
          tickFormatter={(v) => formatCompact(Number(v))}
        />
        <Tooltip cursor={{ fill: 'rgba(201,162,39,0.05)' }} content={<ChartTooltip symbol={symbol} />} />
        <Bar dataKey="income" name="Received" fill="#6f7a5a" radius={[2, 2, 0, 0]} maxBarSize={22} />
        <Bar dataKey="expense" name="Spent" fill="#a6674a" radius={[2, 2, 0, 0]} maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Daily spending across the month — vertical bars. */
export function DailySpendingChart({ data }: { data: DayTotal[] }) {
  const symbol = useSymbol();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis
          dataKey="label"
          axisLine={AXIS}
          tickLine={false}
          tick={TICK}
          interval={2}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={TICK}
          width={44}
          tickFormatter={(v) => formatCompact(Number(v))}
        />
        <Tooltip cursor={{ fill: 'rgba(201,162,39,0.05)' }} content={<ChartTooltip symbol={symbol} />} />
        <Bar dataKey="total" name="Spent" fill="#b8925a" radius={[2, 2, 0, 0]} maxBarSize={16} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Weekly comparison — this week vs last, per weekday. */
export function WeekdayComparisonChart({
  data,
}: {
  data: { label: string; current: number; previous: number }[];
}) {
  const symbol = useSymbol();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }} barGap={2}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" axisLine={AXIS} tickLine={false} tick={TICK} />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={TICK}
          width={44}
          tickFormatter={(v) => formatCompact(Number(v))}
        />
        <Tooltip cursor={{ fill: 'rgba(201,162,39,0.05)' }} content={<ChartTooltip symbol={symbol} />} />
        <Bar dataKey="previous" name="Last week" fill="#5f7080" radius={[2, 2, 0, 0]} maxBarSize={18} />
        <Bar dataKey="current" name="This week" fill="#a6674a" radius={[2, 2, 0, 0]} maxBarSize={18} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Yearly overview — net line across months. */
export function YearlyNetChart({ data }: { data: MonthTotal[] }) {
  const symbol = useSymbol();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" axisLine={AXIS} tickLine={false} tick={TICK} />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={TICK}
          width={48}
          tickFormatter={(v) => formatCompact(Number(v))}
        />
        <Tooltip content={<ChartTooltip symbol={symbol} />} />
        <Line
          type="monotone"
          dataKey="net"
          name="Net saved"
          stroke="#6f7a5a"
          strokeWidth={1.75}
          dot={{ r: 3, fill: '#6f7a5a', stroke: PAPER, strokeWidth: 2 }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

/** Category breakdown donut with a hollow center. */
export function CategoryDonut({
  data,
  centerLabel,
  centerValue,
}: {
  data: CategoryTotal[];
  centerLabel: string;
  centerValue: string;
}) {
  const symbol = useSymbol();
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="total"
            nameKey="name"
            innerRadius="62%"
            outerRadius="92%"
            paddingAngle={2}
            stroke={PAPER}
            strokeWidth={2}
          >
            {data.map((d) => (
              <Cell key={d.categoryId} fill={d.color} />
            ))}
          </Pie>
          <Tooltip content={<ChartTooltip symbol={symbol} />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="donut-center">
        <div>
          <div className="donut-center__label">{centerLabel}</div>
          <div className="donut-center__value">{centerValue}</div>
        </div>
      </div>
    </div>
  );
}
