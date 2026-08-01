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

/* Figures printed inside an annual report: hairline rules, horizontal
   guides only, and one ink per series. Nothing glows or gradients. */
const RULE = 'rgba(35,32,28,0.26)';
const GRID = 'rgba(35,32,28,0.07)';
const TICK = { fill: '#7d7566', fontSize: 10, fontFamily: 'IBM Plex Mono, monospace' };
const PAPER = '#fdfbf6';

const INK_SEPIA = '#6b4f3a';
const INK_FOREST = '#2f5241';
const INK_BURGUNDY = '#7d3b3b';
const INK_NAVY = '#33465b';

function useSymbol() {
  return useStore((s) => s.settings.currencySymbol);
}

/** Twelve months of outgoings, drawn as a single ruled line. */
export function SpendingTrendChart({ data }: { data: MonthTotal[] }) {
  const symbol = useSymbol();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 10, right: 6, left: -10, bottom: 0 }}>
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={INK_SEPIA} stopOpacity={0.14} />
            <stop offset="100%" stopColor={INK_SEPIA} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis
          dataKey="label"
          axisLine={{ stroke: RULE }}
          tickLine={false}
          tick={TICK}
          dy={4}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={TICK}
          width={46}
          tickFormatter={(v) => formatCompact(Number(v))}
        />
        <Tooltip content={<ChartTooltip symbol={symbol} />} />
        <Area
          type="linear"
          dataKey="expense"
          name="Paid out"
          stroke={INK_SEPIA}
          strokeWidth={1.4}
          fill="url(#trendFill)"
          dot={false}
          activeDot={{ r: 3, fill: INK_SEPIA, stroke: PAPER, strokeWidth: 1.5 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Received against paid out, set as paired columns. */
export function IncomeExpenseChart({ data }: { data: MonthTotal[] }) {
  const symbol = useSymbol();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 6, left: -10, bottom: 0 }} barGap={2}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" axisLine={{ stroke: RULE }} tickLine={false} tick={TICK} dy={4} />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={TICK}
          width={46}
          tickFormatter={(v) => formatCompact(Number(v))}
        />
        <Tooltip
          cursor={{ fill: 'rgba(35,32,28,0.04)' }}
          content={<ChartTooltip symbol={symbol} />}
        />
        <Bar dataKey="income" name="Received" fill={INK_FOREST} maxBarSize={14} />
        <Bar dataKey="expense" name="Paid out" fill={INK_BURGUNDY} maxBarSize={14} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** Each day of the month as a narrow ruled column. */
export function DailySpendingChart({ data }: { data: DayTotal[] }) {
  const symbol = useSymbol();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 6, left: -10, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis
          dataKey="label"
          axisLine={{ stroke: RULE }}
          tickLine={false}
          tick={TICK}
          interval={3}
          dy={4}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={TICK}
          width={46}
          tickFormatter={(v) => formatCompact(Number(v))}
        />
        <Tooltip
          cursor={{ fill: 'rgba(35,32,28,0.04)' }}
          content={<ChartTooltip symbol={symbol} />}
        />
        <Bar dataKey="total" name="Paid out" fill={INK_SEPIA} maxBarSize={9} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** This week set against the last, weekday by weekday. */
export function WeekdayComparisonChart({
  data,
}: {
  data: { label: string; current: number; previous: number }[];
}) {
  const symbol = useSymbol();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 6, left: -10, bottom: 0 }} barGap={2}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" axisLine={{ stroke: RULE }} tickLine={false} tick={TICK} dy={4} />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={TICK}
          width={46}
          tickFormatter={(v) => formatCompact(Number(v))}
        />
        <Tooltip
          cursor={{ fill: 'rgba(35,32,28,0.04)' }}
          content={<ChartTooltip symbol={symbol} />}
        />
        <Bar dataKey="previous" name="Week before" fill={INK_NAVY} maxBarSize={14} />
        <Bar dataKey="current" name="This week" fill={INK_SEPIA} maxBarSize={14} />
      </BarChart>
    </ResponsiveContainer>
  );
}

/** What was kept each month, drawn as a plain ruled line. */
export function YearlyNetChart({ data }: { data: MonthTotal[] }) {
  const symbol = useSymbol();
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 10, right: 6, left: -10, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" axisLine={{ stroke: RULE }} tickLine={false} tick={TICK} dy={4} />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={TICK}
          width={50}
          tickFormatter={(v) => formatCompact(Number(v))}
        />
        <Tooltip content={<ChartTooltip symbol={symbol} />} />
        <Line
          type="linear"
          dataKey="net"
          name="Kept"
          stroke={INK_FOREST}
          strokeWidth={1.4}
          dot={{ r: 2.5, fill: INK_FOREST, stroke: PAPER, strokeWidth: 1.5 }}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

/** Proportions of the month, as a plain printed ring. */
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
            innerRadius="66%"
            outerRadius="94%"
            paddingAngle={1}
            stroke={PAPER}
            strokeWidth={1.5}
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
