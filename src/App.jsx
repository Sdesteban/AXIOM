import { useState } from 'react';
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis,
  Tooltip, ResponsiveContainer, CartesianGrid, Legend, ReferenceLine
} from 'recharts';

import {
  LayoutDashboard, Calculator, Database, LogOut, UserRound,
  TrendingUp, TrendingDown, DollarSign, Wallet, Building2,
  Landmark, Code2, Search, X, FileText, ArrowUpRight,
  Activity, ShieldCheck, CircleAlert, Layers3, ChevronRight,
  ChartNoAxesCombined, Menu, Info, ClipboardCheck, Sun, Moon, CreditCard, BriefcaseBusiness, ArrowLeftRight
} from 'lucide-react';

import MakeOrBuy from './pages/MakeOrBuy';
import Costeo from './pages/Costeo';
import Login from './pages/Login';
import Plans from './pages/Plans';
import Projects from './pages/Projects';

// Los nombres de archivo se mantienen sin asumir una extensión concreta.
const logoAlpaca = Object.values(import.meta.glob('./assets/LOGO_ALPACATECH.*', { eager: true, query: '?url', import: 'default' }))[0];
const logoUCV = Object.values(import.meta.glob('./assets/LOGO_UCV.*', { eager: true, query: '?url', import: 'default' }))[0];

/* =========================================================
   INFORMACIÓN FINANCIERA
   Caso: Take-Two Interactive
   Ejercicio fiscal 2026
   Cifras en millones de USD
========================================================= */

const financialData = {
  company: 'Take-Two Interactive',
  period: 'Ejercicio fiscal 2026',

  income: {
    revenue: 6656.4,
    costOfRevenue: 2846.7,
    grossProfit: 3809.7,
    operatingExpenses: 3913.9,
    operatingLoss: -104.2,
    netLoss: -298.2
  },

  expenses: [
    { name: 'Ventas y marketing', value: 1770.8, color: '#818cf8' },
    { name: 'Investigación y desarrollo', value: 1074.6, color: '#38bdf8' },
    { name: 'Administración', value: 874.4, color: '#a78bfa' },
    { name: 'Depreciación y amortización', value: 198.5, color: '#64748b' },
    { name: 'Reorganización empresarial', value: -4.4, color: '#f59e0b' }
  ],

  balance: {
    assets: 9383.2,
    currentAssets: 3199.5,
    longTermAssets: 6183.7,
    liabilities: 5872.3,
    equity: 3510.9
  },

  longTermAssets: [
    { name: 'Software y desarrollo', value: 2277.5, color: '#60a5fa' },
    { name: 'Otros intangibles', value: 1653.2, color: '#a78bfa' },
    { name: 'Goodwill', value: 1061.9, color: '#818cf8' },
    { name: 'Activos fijos netos', value: 445.4, color: '#34d399' },
    { name: 'Activos por derecho de uso', value: 334.6, color: '#38bdf8' },
    { name: 'Otros activos', value: 331.7, color: '#64748b' },
    { name: 'Efectivo restringido a largo plazo', value: 79.4, color: '#fbbf24' }
  ],

  capitalizedSoftware: 2277.5
};

const income = financialData.income;
const balance = financialData.balance;

const formatMoney = (value, decimals = 1) =>
  new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  }).format(value);

const formatCompact = (value) =>
  new Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1
  }).format(value);

const formatSignedMoney = (value) =>
  `${value < 0 ? '-' : ''}$${formatMoney(Math.abs(value))}`;

const percentage = (value, total) =>
  total ? ((value / total) * 100).toFixed(1) : '0.0';

const grossMargin = percentage(income.grossProfit, income.revenue);
const operatingMargin = percentage(income.operatingLoss, income.revenue);
const netMargin = percentage(income.netLoss, income.revenue);

const softwareShare = percentage(
  financialData.capitalizedSoftware,
  balance.assets
);

const expensePositiveTotal = financialData.expenses
  .filter(item => item.value > 0)
  .reduce((sum, item) => sum + item.value, 0);

const expenseReconciliation = Number(
  (expensePositiveTotal + financialData.expenses.find(
    item => item.value < 0
  ).value).toFixed(1)
);

const incomeStatementData = [
  { name: 'Ingresos', value: income.revenue },
  { name: 'Costo de ingresos', value: income.costOfRevenue },
  { name: 'Utilidad bruta', value: income.grossProfit },
  { name: 'Gastos operativos', value: income.operatingExpenses },
  { name: 'Resultado operativo', value: income.operatingLoss },
  { name: 'Resultado neto', value: income.netLoss }
];

const balanceChartData = [
  { name: 'Pasivos', value: balance.liabilities, color: '#fb7185' },
  { name: 'Patrimonio', value: balance.equity, color: '#34d399' }
];

const profitabilityData = [
  { name: 'Pérdida operativa', value: income.operatingLoss },
  { name: 'Pérdida neta', value: income.netLoss }
];

/* =========================================================
   COMPONENTES VISUALES
========================================================= */

function SectionTitle({ eyebrow, title, description, action }) {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
      <div>
        {eyebrow && (
          <p className="text-[11px] uppercase tracking-[0.18em] font-bold text-blue-400 mb-2">
            {eyebrow}
          </p>
        )}
        <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">
          {title}
        </h2>
        {description && (
          <p className="text-sm text-slate-400 mt-1.5">{description}</p>
        )}
      </div>
      {action}
    </div>
  );
}

function MetricCard({
  title, value, subtitle, icon: Icon, accent = 'blue',
  trend, onClick
}) {
  const accents = {
    blue: ['text-blue-400', 'bg-blue-500/10', 'border-blue-500/20'],
    green: ['text-emerald-400', 'bg-emerald-500/10', 'border-emerald-500/20'],
    red: ['text-rose-400', 'bg-rose-500/10', 'border-rose-500/20'],
    purple: ['text-violet-400', 'bg-violet-500/10', 'border-violet-500/20'],
    cyan: ['text-cyan-400', 'bg-cyan-500/10', 'border-cyan-500/20']
  };

  const [iconColor, background, border] = accents[accent];

  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left bg-slate-800/80 hover:bg-slate-800 border border-slate-700/70 hover:border-slate-600 rounded-2xl p-5 transition-all duration-200 group min-w-0"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-400">{title}</p>
          <p className="text-2xl md:text-[27px] font-bold text-white tracking-tight mt-3 break-words">
            {value}
          </p>
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${background} border ${border}`}>
          <Icon size={19} className={iconColor} />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 mt-4">
        <p className="text-xs text-slate-500">{subtitle}</p>
        {trend && (
          <span className={`text-xs font-semibold ${trend.color}`}>
            {trend.text}
          </span>
        )}
        <ChevronRight size={15} className="text-slate-600 group-hover:text-blue-400 shrink-0" />
      </div>
    </button>
  );
}

function Panel({ children, className = '' }) {
  return (
    <section className={`bg-slate-800/80 border border-slate-700/70 rounded-2xl p-5 md:p-6 ${className}`}>
      {children}
    </section>
  );
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-slate-950 border border-slate-700 rounded-xl p-3 shadow-2xl min-w-40">
      <p className="text-xs text-slate-400 mb-2">
        {label || payload[0].name}
      </p>
      {payload.map((item, index) => (
        <div key={index} className="flex items-center justify-between gap-5 text-sm py-0.5">
          <span className="text-slate-300">{item.name}</span>
          <span className="font-semibold text-white">
            {formatSignedMoney(item.value)}
          </span>
        </div>
      ))}
      <p className="text-[10px] text-slate-500 mt-2">Millones de USD</p>
    </div>
  );
}

function ChartCard({
  title,
  description,
  onClick,
  onAudit,
  children,
  footer
}) {
  return (
    <section className="w-full min-w-0 bg-slate-800/80 border border-slate-700/70 hover:border-blue-500/40 rounded-2xl p-5 transition-all group">
      <div className="flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={onClick}
          className="text-left min-w-0 flex-1"
        >
          <h3 className="font-bold text-white group-hover:text-blue-400 transition-colors">
            {title}
          </h3>
          <p className="text-xs text-slate-400 mt-1">{description}</p>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {onAudit && (
            <button
              type="button"
              onClick={onAudit}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-700 hover:bg-blue-600/20 border border-slate-600 hover:border-blue-500/30 text-[10px] font-semibold text-slate-300 hover:text-blue-300 transition-colors"
            >
              <ClipboardCheck size={13} />
              Auditoría
            </button>
          )}
          <button
            type="button"
            onClick={onClick}
            className="text-slate-500 hover:text-blue-400"
            aria-label={`Ver análisis de ${title}`}
          >
            <ArrowUpRight size={17} />
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onClick}
        className="block w-full text-left"
      >
        <div className="h-[230px] mt-4 pointer-events-none">
          {children}
        </div>

        {footer && (
          <div className="mt-3 pt-3 border-t border-slate-700/70">
            {footer}
          </div>
        )}

        <p className="text-[10px] text-blue-400 mt-3">
          Seleccionar para ver análisis detallado
        </p>
      </button>
    </section>
  );
}

/* =========================================================
   DASHBOARD CFO
========================================================= */

function Dashboard({ onOpenDetail, onOpenJira, onOpenAudit }) {
  const balanceReconciles =
    Number((balance.assets - balance.liabilities - balance.equity).toFixed(1)) === 0;

  const analysisItems = [
    {
      title: 'Presión sobre el resultado operativo',
      description: `Los gastos operativos superan la utilidad bruta en USD ${formatMoney(Math.abs(income.operatingLoss))} millones, generando una pérdida operativa.`,
      icon: TrendingDown,
      color: 'text-rose-400',
      background: 'bg-rose-500/10'
    },
    {
      title: 'Margen bruto',
      description: `La empresa conserva un margen bruto de ${grossMargin}% sobre sus ingresos, antes de considerar los gastos operativos.`,
      icon: ChartNoAxesCombined,
      color: 'text-emerald-400',
      background: 'bg-emerald-500/10'
    },
    {
      title: 'Desarrollo de software capitalizado',
      description: `El saldo de software y costos de desarrollo capitalizados alcanza USD ${formatMoney(financialData.capitalizedSoftware)} millones, equivalente al ${softwareShare}% de los activos totales.`,
      icon: Code2,
      color: 'text-blue-400',
      background: 'bg-blue-500/10'
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in">

      {/* ENCABEZADO */}

      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <span>AXIOM</span>
            <ChevronRight size={13} />
            <span className="text-blue-400">Dashboard CFO</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
            Panel de control financiero
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Visión gerencial del desempeño económico y financiero.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
              Empresa analizada
            </p>
            <p className="text-sm font-semibold text-white mt-1">
              {financialData.company}
            </p>
          </div>
          <div className="px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl">
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
              Periodo
            </p>
            <p className="text-sm font-semibold text-white mt-1">
              {financialData.period}
            </p>
          </div>
        </div>
      </div>

      {/* INDICADORES PRINCIPALES */}

      <div>
        <SectionTitle
          eyebrow="Resumen ejecutivo"
          title="Indicadores financieros"
          description="Principales resultados del periodo fiscal analizado."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <MetricCard
            title="Ingresos"
            value={`$${formatMoney(income.revenue)}`}
            subtitle="Ingresos del periodo"
            icon={DollarSign}
            accent="blue"
            onClick={() => onOpenDetail('revenue')}
          />
          <MetricCard
            title="Utilidad bruta"
            value={`$${formatMoney(income.grossProfit)}`}
            subtitle={`Margen bruto: ${grossMargin}%`}
            icon={TrendingUp}
            accent="green"
            onClick={() => onOpenDetail('gross')}
          />
          <MetricCard
            title="Pérdida operativa"
            value={`-$${formatMoney(Math.abs(income.operatingLoss))}`}
            subtitle={`Margen operativo: ${operatingMargin}%`}
            icon={Activity}
            accent="red"
            onClick={() => onOpenDetail('operating')}
          />
          <MetricCard
            title="Pérdida neta"
            value={`-$${formatMoney(Math.abs(income.netLoss))}`}
            subtitle={`Margen neto: ${netMargin}%`}
            icon={TrendingDown}
            accent="purple"
            onClick={() => onOpenDetail('net')}
          />
        </div>

        <p className="text-[11px] text-slate-500 mt-3">
          Los valores monetarios se expresan en millones de USD.
        </p>
      </div>

      {/* ESTADO DE RESULTADOS */}

      <Panel>
        <div className="flex items-start justify-between gap-3 mb-6">
          <div>
            <h3 className="font-bold text-white">Estado de resultados</h3>
            <p className="text-xs text-slate-400 mt-1">
              Comparación de los principales componentes financieros.
            </p>
          </div>
          <button
            onClick={() => onOpenDetail('income')}
            className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            Detalles <ArrowUpRight size={14} />
          </button>
        </div>

        <div className="h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={incomeStatementData}
              margin={{ top: 8, right: 8, left: -15, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                interval={0}
                angle={-17}
                textAnchor="end"
                height={65}
              />
              <YAxis
                stroke="#64748b"
                tick={{ fill: '#94a3b8', fontSize: 10 }}
                tickFormatter={formatCompact}
              />
              <Tooltip content={<ChartTooltip />} />
              <ReferenceLine y={0} stroke="#64748b" />
              <Bar dataKey="value" name="Importe" radius={[5, 5, 0, 0]}>
                {incomeStatementData.map((item, index) => (
                  <Cell
                    key={index}
                    fill={
                      item.value < 0 ? '#f87171' :
                      index === 0 ? '#60a5fa' :
                      index === 2 ? '#34d399' : '#818cf8'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5 pt-5 border-t border-slate-700/70">
          <div>
            <p className="text-[11px] text-slate-500">Costo de ingresos</p>
            <p className="text-sm font-bold text-white mt-1">
              ${formatMoney(income.costOfRevenue)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Gastos operativos</p>
            <p className="text-sm font-bold text-white mt-1">
              ${formatMoney(income.operatingExpenses)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Resultado neto</p>
            <p className="text-sm font-bold text-rose-400 mt-1">
              -${formatMoney(Math.abs(income.netLoss))}
            </p>
          </div>
        </div>
      </Panel>

      {/* INDICADORES Y COMPOSICIÓN */}

      <div>
        <SectionTitle
          eyebrow="Análisis financiero"
          title="Indicadores y composición"
          description="Consulta la composición de los activos a largo plazo y el detalle de los gastos operativos."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          {/* ACTIVOS A LARGO PLAZO */}

          <ChartCard
            title="Activos a largo plazo"
            description="Composición de los activos no corrientes al cierre de FY2026."
            onClick={() => onOpenDetail('longTermAssets')}
            onAudit={() => onOpenAudit('assets')}
            footer={
              <div className="flex justify-between items-center gap-3">
                <span className="text-xs text-slate-400">Total activos a largo plazo</span>
                <span className="text-lg font-bold text-white">
                  ${formatMoney(balance.longTermAssets)} M
                </span>
              </div>
            }
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={financialData.longTermAssets}
                layout="vertical"
                margin={{ top: 5, right: 15, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  tickFormatter={formatCompact}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={145}
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 9 }}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="value" name="Importe" radius={[0, 5, 5, 0]}>
                  {financialData.longTermAssets.map((item, index) => (
                    <Cell key={index} fill={item.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* GASTOS OPERATIVOS */}

          <ChartCard
            title="Gastos operativos"
            description="Desglose de las categorías incluidas en el estado de resultados."
            onClick={() => onOpenDetail('expenses')}
            onAudit={() => onOpenAudit('expenses')}
            footer={
              <div className="flex justify-between items-center gap-3">
                <span className="text-xs text-slate-400">Total reportado</span>
                <span className="text-lg font-bold text-white">
                  ${formatMoney(income.operatingExpenses)} M
                </span>
              </div>
            }
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={financialData.expenses}
                layout="vertical"
                margin={{ top: 5, right: 15, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  tickFormatter={formatCompact}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={145}
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 9 }}
                />
                <Tooltip content={<ChartTooltip />} />
                <ReferenceLine x={0} stroke="#64748b" />
                <Bar dataKey="value" name="Importe" radius={[0, 5, 5, 0]}>
                  {financialData.expenses.map((item, index) => (
                    <Cell key={index} fill={item.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* RENTABILIDAD */}

          <ChartCard
            title="Rentabilidad del ejercicio"
            description="Resultados negativos del periodo fiscal 2026."
            onClick={() => onOpenDetail('profitability')}
            footer={
              <div className="flex justify-between items-center gap-3">
                <span className="text-xs text-slate-400">Margen neto</span>
                <span className="text-sm font-bold text-rose-400">{netMargin}%</span>
              </div>
            }
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={profitabilityData}
                layout="vertical"
                margin={{ top: 15, right: 20, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  tickFormatter={formatCompact}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={115}
                  stroke="#64748b"
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                />
                <Tooltip content={<ChartTooltip />} />
                <ReferenceLine x={0} stroke="#94a3b8" />
                <Bar dataKey="value" name="Resultado" fill="#f87171" radius={[5, 0, 0, 5]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          {/* ECUACIÓN CONTABLE */}

          <ChartCard
            title="Ecuación contable"
            description="Composición del financiamiento de los activos."
            onClick={() => onOpenDetail('balance')}
            footer={
              <div className="flex justify-between items-center gap-3">
                <span className="text-xs text-slate-400">Activos totales</span>
                <span className="text-lg font-bold text-white">
                  ${formatMoney(balance.assets)} M
                </span>
              </div>
            }
          >
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={balanceChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="48%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                  stroke="none"
                >
                  {balanceChartData.map((item, index) => (
                    <Cell key={index} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  formatter={(value) => (
                    <span className="text-xs text-slate-400">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>
      </div>

      {/* SITUACIÓN FINANCIERA */}

      <div>
        <SectionTitle
          eyebrow="Situación financiera"
          title="Estructura patrimonial"
          description="Composición general de los recursos, obligaciones e inversión tecnológica."
          action={
            <button
              onClick={() => onOpenDetail('balance')}
              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"
            >
              Análisis completo <ArrowUpRight size={14} />
            </button>
          }
        />

        <Panel>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">

            <button
              type="button"
              onClick={() => onOpenDetail('balance')}
              className="text-left bg-slate-900/70 rounded-xl p-5 border border-slate-700/60 hover:border-blue-500/40 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Wallet className="text-blue-400" size={20} />
                </div>
                <p className="text-sm text-slate-400">Activos totales</p>
              </div>
              <p className="text-2xl font-bold text-white mt-5">
                ${formatMoney(balance.assets)}
              </p>
              <p className="text-xs text-slate-500 mt-2">Recursos económicos</p>
            </button>

            <button
              type="button"
              onClick={() => onOpenDetail('balance')}
              className="text-left bg-slate-900/70 rounded-xl p-5 border border-slate-700/60 hover:border-rose-500/40 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center">
                  <Landmark className="text-rose-400" size={20} />
                </div>
                <p className="text-sm text-slate-400">Pasivos totales</p>
              </div>
              <p className="text-2xl font-bold text-white mt-5">
                ${formatMoney(balance.liabilities)}
              </p>
              <p className="text-xs text-slate-500 mt-2">Obligaciones financieras</p>
            </button>

            <button
              type="button"
              onClick={() => onOpenDetail('balance')}
              className="text-left bg-slate-900/70 rounded-xl p-5 border border-slate-700/60 hover:border-emerald-500/40 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                  <Building2 className="text-emerald-400" size={20} />
                </div>
                <p className="text-sm text-slate-400">Patrimonio</p>
              </div>
              <p className="text-2xl font-bold text-white mt-5">
                ${formatMoney(balance.equity)}
              </p>
              <p className="text-xs text-slate-500 mt-2">Participación patrimonial</p>
            </button>

            {/* SOFTWARE CAPITALIZADO INTEGRADO AQUÍ */}

            <button
              type="button"
              onClick={() => onOpenDetail('software')}
              className="text-left bg-slate-900/70 rounded-xl p-5 border border-slate-700/60 hover:border-blue-500/40 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <Code2 className="text-blue-400" size={20} />
                </div>
                <p className="text-sm text-slate-400">Software capitalizado</p>
              </div>
              <p className="text-2xl font-bold text-white mt-5">
                ${formatMoney(financialData.capitalizedSoftware)}
              </p>
              <div className="w-full h-1.5 rounded-full bg-slate-700 mt-3 overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${softwareShare}%` }}
                />
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-[10px] text-slate-500">Sobre activos</span>
                <span className="text-xs font-bold text-blue-400">{softwareShare}%</span>
              </div>
              <p className="text-[10px] text-blue-400 mt-3">
                Ver análisis <ArrowUpRight size={11} className="inline" />
              </p>
            </button>
          </div>

          {/* ECUACIÓN CONTABLE */}

          <div className="mt-5 p-4 bg-slate-900/70 rounded-xl border border-slate-700/60">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">
                  Ecuación contable
                </p>
                <p className="text-sm md:text-base font-semibold text-white mt-2">
                  Activos = Pasivos + Patrimonio
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-sm font-mono">
                <span className="text-blue-400">{formatMoney(balance.assets)}</span>
                <span className="text-slate-500">=</span>
                <span className="text-rose-400">{formatMoney(balance.liabilities)}</span>
                <span className="text-slate-500">+</span>
                <span className="text-emerald-400">{formatMoney(balance.equity)}</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-700/70 flex items-center gap-2">
              {balanceReconciles ? (
                <>
                  <ShieldCheck size={16} className="text-emerald-400" />
                  <span className="text-xs text-emerald-400 font-semibold">
                    Ecuación contable conciliada con los datos del caso.
                  </span>
                </>
              ) : (
                <>
                  <CircleAlert size={16} className="text-amber-400" />
                  <span className="text-xs text-amber-400 font-semibold">
                    Existe una diferencia en la ecuación contable.
                  </span>
                </>
              )}
            </div>
          </div>
        </Panel>
      </div>

      {/* ANÁLISIS AXIOM */}

      <div>
        <SectionTitle
          eyebrow="Inteligencia financiera"
          title="Análisis AXIOM"
          description="Observaciones derivadas de los indicadores financieros del caso."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {analysisItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="bg-slate-800/80 border border-slate-700/70 rounded-xl p-5"
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${item.background}`}>
                  <Icon size={18} className={item.color} />
                </div>
                <h4 className="text-sm font-bold text-white mt-4">{item.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed mt-2">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* TRAZABILIDAD */}

      <Panel>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center shrink-0">
              <Layers3 size={23} className="text-cyan-400" />
            </div>
            <div>
              <h3 className="font-bold text-white">Trazabilidad de costos de desarrollo</h3>
              <p className="text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
                AXIOM contempla la integración con herramientas de gestión como Jira para relacionar actividades técnicas, horas de trabajo y clasificación contable de costos.
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <span className="px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-[10px] text-amber-400 font-bold">
                  INTEGRACIÓN NO CONFIGURADA
                </span>
                <span className="text-[10px] text-slate-500">
                  Datos de tickets no disponibles en el caso financiero.
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onOpenJira}
            className="shrink-0 flex items-center justify-center gap-2 bg-slate-700 hover:bg-slate-600 border border-slate-600 px-4 py-2.5 rounded-lg text-sm font-semibold text-white transition-colors"
          >
            <Search size={16} />
            Ver integración
          </button>
        </div>
      </Panel>

      <div className="flex items-start gap-2 px-1 pb-4">
        <Info size={14} className="text-slate-500 shrink-0 mt-0.5" />
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Panel basado en el reporte anual de Take-Two Interactive, ejercicio fiscal 2026. Las cifras representan información financiera agregada y no registros individuales de tareas de desarrollo.
        </p>
      </div>
    </div>
  );
}

/* =========================================================
   MODAL DE DETALLES FINANCIEROS
========================================================= */

function DetailModal({ type, onClose }) {
  if (!type) return null;

  const titles = {
    revenue: 'Ingresos del periodo',
    gross: 'Análisis de utilidad bruta',
    operating: 'Resultado operativo',
    net: 'Resultado neto',
    income: 'Estado de resultados',
    expenses: 'Desglose de gastos operativos',
    balance: 'Análisis de estructura patrimonial',
    software: 'Análisis de software capitalizado',
    profitability: 'Análisis de rentabilidad',
    longTermAssets: 'Análisis de activos a largo plazo'
  };

  const renderContent = () => {
    switch (type) {
      case 'revenue':
        return (
          <div className="space-y-4">
            <MetricDetail
              label="Ingresos del periodo"
              value={`$${formatMoney(income.revenue)} M`}
              color="text-blue-400"
            />
            <p className="text-sm text-slate-400 leading-relaxed">
              Los ingresos representan el importe total generado por las operaciones de la compañía durante el periodo fiscal analizado.
            </p>
          </div>
        );

      case 'gross':
        return (
          <div className="space-y-4">
            <MetricDetail
              label="Utilidad bruta"
              value={`$${formatMoney(income.grossProfit)} M`}
              color="text-emerald-400"
            />
            <div className="grid grid-cols-2 gap-3">
              <SmallMetric label="Ingresos" value={`$${formatMoney(income.revenue)} M`} />
              <SmallMetric label="Costo de ingresos" value={`$${formatMoney(income.costOfRevenue)} M`} />
            </div>
            <p className="text-sm text-slate-400">
              La utilidad bruta equivale a los ingresos menos el costo de ingresos. Su margen es del {grossMargin}%.
            </p>
          </div>
        );

      case 'operating':
        return (
          <div className="space-y-4">
            <MetricDetail
              label="Pérdida operativa"
              value={`-$${formatMoney(Math.abs(income.operatingLoss))} M`}
              color="text-rose-400"
            />
            <div className="grid grid-cols-2 gap-3">
              <SmallMetric label="Utilidad bruta" value={`$${formatMoney(income.grossProfit)} M`} />
              <SmallMetric label="Gastos operativos" value={`$${formatMoney(income.operatingExpenses)} M`} />
            </div>
            <p className="text-sm text-slate-400">
              Los gastos operativos superan la utilidad bruta, generando un resultado operativo negativo.
            </p>
          </div>
        );

      case 'net':
        return (
          <div className="space-y-4">
            <MetricDetail
              label="Pérdida neta"
              value={`-$${formatMoney(Math.abs(income.netLoss))} M`}
              color="text-rose-400"
            />
            <SmallMetric label="Margen neto" value={`${netMargin}%`} />
            <p className="text-sm text-slate-400">
              El resultado neto refleja el resultado final del ejercicio después de considerar los conceptos correspondientes al periodo.
            </p>
          </div>
        );

      case 'income':
        return (
          <div className="space-y-3">
            {[
              ['Ingresos', income.revenue],
              ['Costo de ingresos', income.costOfRevenue],
              ['Utilidad bruta', income.grossProfit],
              ['Gastos operativos', income.operatingExpenses],
              ['Pérdida operativa', income.operatingLoss],
              ['Pérdida neta', income.netLoss]
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between items-center gap-3 border-b border-slate-700/60 pb-3"
              >
                <span className="text-sm text-slate-400">{label}</span>
                <span className={`text-sm font-bold ${value < 0 ? 'text-rose-400' : 'text-white'}`}>
                  {formatSignedMoney(value)} M
                </span>
              </div>
            ))}
          </div>
        );

      case 'expenses':
        return (
          <div className="space-y-5">
            <MetricDetail
              label="Total de gastos operativos reportado"
              value={`$${formatMoney(income.operatingExpenses)} M`}
              color="text-white"
            />

            <div className="space-y-4">
              {financialData.expenses.map((item) => (
                <div key={item.name}>
                  <div className="flex justify-between gap-3 text-sm mb-2">
                    <span className="text-slate-300">{item.name}</span>
                    <span className={`font-bold ${item.value < 0 ? 'text-amber-400' : 'text-white'}`}>
                      {formatSignedMoney(item.value)} M
                    </span>
                  </div>
                  <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                    {item.value > 0 && (
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${percentage(item.value, expensePositiveTotal)}%`,
                          backgroundColor: item.color
                        }}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-700 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Suma de categorías positivas</span>
                <strong className="text-white">${formatMoney(expensePositiveTotal)} M</strong>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-400">Reorganización empresarial</span>
                <strong className="text-amber-400">-${formatMoney(4.4)} M</strong>
              </div>
              <div className="pt-3 border-t border-slate-700 flex justify-between text-sm">
                <span className="text-slate-300 font-semibold">Total conciliado</span>
                <strong className="text-emerald-400">${formatMoney(expenseReconciliation)} M</strong>
              </div>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              La partida de reorganización empresarial se presenta como un importe negativo de USD 4.4 millones. Al incorporarla, las categorías concilian con el total de gastos operativos reportado.
            </p>
          </div>
        );

      case 'longTermAssets':
        return (
          <div className="space-y-5">
            <MetricDetail
              label="Total de activos a largo plazo"
              value={`$${formatMoney(balance.longTermAssets)} M`}
              color="text-blue-400"
            />

            <div className="grid grid-cols-2 gap-3">
              <SmallMetric
                label="Activos totales"
                value={`$${formatMoney(balance.assets)} M`}
              />
              <SmallMetric
                label="Activos corrientes"
                value={`$${formatMoney(balance.currentAssets)} M`}
              />
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-700">
              <p className="text-xs text-slate-400 mb-4">
                Composición de activos a largo plazo
              </p>

              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={financialData.longTermAssets}
                    layout="vertical"
                    margin={{ top: 5, right: 15, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                    <XAxis
                      type="number"
                      stroke="#64748b"
                      tick={{ fill: '#94a3b8', fontSize: 10 }}
                      tickFormatter={formatCompact}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={150}
                      stroke="#64748b"
                      tick={{ fill: '#94a3b8', fontSize: 9 }}
                    />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="value" name="Importe" radius={[0, 5, 5, 0]}>
                      {financialData.longTermAssets.map((item, index) => (
                        <Cell key={index} fill={item.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-3">
              {financialData.longTermAssets.map((item) => (
                <div key={item.name} className="flex justify-between items-center gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs text-slate-400">{item.name}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-white">
                      ${formatMoney(item.value)} M
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {percentage(item.value, balance.longTermAssets)}%
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20">
              <p className="text-sm text-slate-300 leading-relaxed">
                Los activos a largo plazo concentran software y costos de desarrollo capitalizados, goodwill, activos intangibles, activos fijos y otros recursos no corrientes. El software y desarrollo representa el rubro de mayor importe dentro de esta composición.
              </p>
            </div>

            <p className="text-xs text-slate-500">
              Los importes corresponden a los saldos contables al 31 de marzo de 2026. No representan gastos incurridos exclusivamente durante el ejercicio.
            </p>
          </div>
        );

      case 'balance':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <SmallMetric label="Activos" value={`$${formatMoney(balance.assets)} M`} />
              <SmallMetric label="Pasivos" value={`$${formatMoney(balance.liabilities)} M`} />
              <SmallMetric label="Patrimonio" value={`$${formatMoney(balance.equity)} M`} />
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-700">
              <p className="text-xs text-slate-500 mb-2">Financiamiento de los activos</p>
              <div className="h-[230px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={balanceChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {balanceChartData.map((item, index) => (
                        <Cell key={index} fill={item.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip />} />
                    <Legend
                      formatter={(value) => (
                        <span className="text-xs text-slate-300">{value}</span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-3 mt-2">
                <SmallMetric
                  label="Pasivos sobre activos"
                  value={`${percentage(balance.liabilities, balance.assets)}%`}
                />
                <SmallMetric
                  label="Patrimonio sobre activos"
                  value={`${percentage(balance.equity, balance.assets)}%`}
                />
              </div>
            </div>

            <p className="text-xs text-slate-500">
              La representación muestra cómo se financian los activos mediante pasivos y patrimonio. No constituye un desglose de cuentas individuales.
            </p>
          </div>
        );

      case 'software':
        return (
          <div className="space-y-4">
            <MetricDetail
              label="Software y costos de desarrollo capitalizados"
              value={`$${formatMoney(financialData.capitalizedSoftware)} M`}
              color="text-blue-400"
            />

            <div className="grid grid-cols-2 gap-3">
              <SmallMetric
                label="Activos totales"
                value={`$${formatMoney(balance.assets)} M`}
              />
              <SmallMetric
                label="Participación sobre activos"
                value={`${softwareShare}%`}
              />
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-700">
              <p className="text-xs text-slate-400 mb-3">
                Participación sobre activos totales
              </p>
              <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 rounded-full"
                  style={{ width: `${softwareShare}%` }}
                />
              </div>
              <div className="flex justify-between mt-2 text-xs">
                <span className="text-slate-500">0%</span>
                <span className="text-blue-400 font-bold">{softwareShare}%</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20">
              <div className="flex items-center gap-3 mb-3">
                <Code2 size={19} className="text-blue-400" />
                <h4 className="text-sm font-bold text-white">
                  Interpretación gerencial
                </h4>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">
                El saldo de software y costos de desarrollo capitalizados representa una parte importante de los activos de la compañía. Para AXIOM, este indicador permite contextualizar la necesidad de controlar los costos asociados al desarrollo de videojuegos y diferenciar las inversiones capitalizables de los gastos operativos.
              </p>
            </div>

            <p className="text-xs text-slate-500">
              Corresponde al saldo de cierre reportado, no al gasto incurrido exclusivamente durante el ejercicio fiscal 2026. No permite identificar proyectos individuales.
            </p>
          </div>
        );

      case 'profitability':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <SmallMetric label="Margen operativo" value={`${operatingMargin}%`} />
              <SmallMetric label="Margen neto" value={`${netMargin}%`} />
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-700">
              <p className="text-xs text-slate-400 mb-3">
                Resultados del ejercicio fiscal 2026
              </p>
              <div className="h-[230px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={profitabilityData}
                    layout="vertical"
                    margin={{ top: 10, right: 20, left: 10, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                    <XAxis type="number" stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <YAxis type="category" dataKey="name" width={115} stroke="#64748b" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                    <Tooltip content={<ChartTooltip />} />
                    <ReferenceLine x={0} stroke="#94a3b8" />
                    <Bar dataKey="value" name="Resultado" fill="#f87171" radius={[5, 0, 0, 5]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-3">
              <MetricDetail
                label="Pérdida operativa"
                value={`-$${formatMoney(Math.abs(income.operatingLoss))} M`}
                color="text-rose-400"
              />
              <MetricDetail
                label="Pérdida neta"
                value={`-$${formatMoney(Math.abs(income.netLoss))} M`}
                color="text-rose-400"
              />
            </div>

            <p className="text-sm text-slate-400 leading-relaxed">
              La compañía registra un resultado operativo y un resultado neto negativos durante el ejercicio fiscal analizado. El resultado neto incorpora los conceptos posteriores al resultado operativo.
            </p>

            <p className="text-xs text-slate-500">
              Se muestran únicamente los resultados reportados para 2026; no se presentan tendencias históricas sin información verificable.
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <ModalShell title={titles[type]} onClose={onClose}>
      {renderContent()}
    </ModalShell>
  );
}

/* =========================================================
   COMPONENTES DE MÉTRICAS
========================================================= */

function MetricDetail({ label, value, color }) {
  return (
    <div className="bg-slate-900 rounded-xl border border-slate-700 p-5">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-3xl font-bold mt-2 ${color}`}>{value}</p>
    </div>
  );
}

function SmallMetric({ label, value }) {
  return (
    <div className="bg-slate-900 border border-slate-700 rounded-lg p-3 min-w-0">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-sm font-bold text-white mt-1 break-words">{value}</p>
    </div>
  );
}

/* =========================================================
   MODAL DE AUDITORÍA DEL REPORTE
========================================================= */

function AuditModal({ type, onClose }) {
  if (!type) return null;

  const isAssets = type === 'assets';

  const title = isAssets
    ? 'Auditoría de activos a largo plazo'
    : 'Auditoría de gastos operativos';

  const rows = isAssets
    ? [
        ['Activos fijos netos', 445.4],
        ['Activos por derecho de uso', 334.6],
        ['Software y desarrollo capitalizado', 2277.5],
        ['Goodwill', 1061.9],
        ['Otros intangibles', 1653.2],
        ['Efectivo restringido a largo plazo', 79.4],
        ['Otros activos', 331.7]
      ]
    : [
        ['Ventas y marketing', 1770.8],
        ['Investigación y desarrollo', 1074.6],
        ['Administración', 874.4],
        ['Depreciación y amortización', 198.5],
        ['Reorganización empresarial', -4.4]
      ];

  return (
    <ModalShell
      title={title}
      onClose={onClose}
      maxWidth="max-w-3xl"
    >
      <div className="flex items-start gap-3 p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
        <ShieldCheck className="text-emerald-400 shrink-0" size={22} />
        <div>
          <p className="text-sm font-bold text-emerald-300">
            Fuente financiera auditada
          </p>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            Información extraída del reporte anual Form 10-K de Take-Two Interactive, correspondiente al ejercicio fiscal finalizado el 31 de marzo de 2026.
          </p>
        </div>
      </div>

      <div className="mt-5">
        <h4 className="text-sm font-bold text-white mb-3">
          Registros del reporte
        </h4>

        <div className="rounded-xl border border-slate-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-800 text-slate-400 text-xs">
              <tr>
                <th className="text-left p-3">Concepto</th>
                <th className="text-right p-3">USD millones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/60">
              {rows.map(([label, value]) => (
                <tr key={label}>
                  <td className="p-3 text-slate-300">{label}</td>
                  <td className={`p-3 text-right font-semibold ${value < 0 ? 'text-amber-400' : 'text-white'}`}>
                    {formatSignedMoney(value)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-800/70">
              <tr>
                <td className="p-3 font-bold text-white">
                  {isAssets ? 'Total activos a largo plazo' : 'Total gastos operativos'}
                </td>
                <td className="p-3 text-right font-bold text-emerald-400">
                  ${formatMoney(isAssets ? balance.longTermAssets : income.operatingExpenses)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      <div className="mt-5 p-4 rounded-xl bg-slate-900 border border-slate-700">
        <div className="flex items-center gap-2 mb-3">
          <FileText size={17} className="text-blue-400" />
          <h4 className="text-sm font-bold text-white">Referencia documental</h4>
        </div>

        {isAssets ? (
          <div className="space-y-2 text-xs text-slate-400">
            <p>Estado financiero: Consolidated Balance Sheets.</p>
            <p>Página impresa del reporte: 62–63.</p>
            <p>Notas relacionadas: Fixed Assets, Goodwill and Intangible Assets.</p>
          </div>
        ) : (
          <div className="space-y-2 text-xs text-slate-400">
            <p>Estado financiero: Consolidated Statements of Operations.</p>
            <p>Página impresa del reporte: 63–64.</p>
            <p>Detalle relacionado: Results of Operations.</p>
          </div>
        )}
      </div>

      <div className="mt-4 p-4 rounded-xl bg-blue-500/5 border border-blue-500/20">
        <p className="text-xs text-slate-300 leading-relaxed">
          Esta vista permite rastrear los importes mostrados en AXIOM hasta las partidas del reporte anual. No representa una conexión en vivo con el sistema contable de Take-Two ni una auditoría independiente realizada por AXIOM.
        </p>
      </div>
    </ModalShell>
  );
}

/* =========================================================
   MODAL GENÉRICO
========================================================= */

function ModalShell({
  title,
  onClose,
  children,
  maxWidth = 'max-w-2xl'
}) {
  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={`bg-slate-900 border border-slate-700 rounded-2xl w-full ${maxWidth} max-h-[90vh] overflow-hidden shadow-2xl animate-fade-in`}>
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-700">
          <div className="flex items-center gap-2 min-w-0">
            <FileText size={18} className="text-blue-400 shrink-0" />
            <h3 className="text-base font-bold text-white truncate">{title}</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-700 transition-colors shrink-0"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-5 sm:p-6 overflow-y-auto max-h-[calc(90vh-65px)]">
          {children}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
   ESTADO DE INTEGRACIÓN JIRA
========================================================= */

function IntegrationModal({ onClose }) {
  const steps = [
    {
      number: '01',
      title: 'Captura de actividades',
      description: 'Obtener tareas, responsables y horas registradas en Jira.'
    },
    {
      number: '02',
      title: 'Monetización del trabajo',
      description: 'Relacionar las horas con los costos laborales y recursos correspondientes.'
    },
    {
      number: '03',
      title: 'Clasificación contable',
      description: 'Evaluar si los costos corresponden a gastos o pueden ser capitalizados según los criterios aplicables.'
    },
    {
      number: '04',
      title: 'Consolidación financiera',
      description: 'Integrar la información clasificada en los reportes gerenciales de AXIOM.'
    }
  ];

  return (
    <ModalShell title="Integración con Jira" onClose={onClose}>
      <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/5 border border-amber-500/20">
        <CircleAlert className="text-amber-400 shrink-0" size={22} />
        <div>
          <p className="text-sm font-bold text-amber-300">
            Integración pendiente de configuración
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Esta versión de AXIOM todavía no está conectada a una instancia de Jira.
          </p>
        </div>
      </div>

      <h4 className="text-sm font-bold text-white mt-6 mb-3">
        Flujo de trazabilidad propuesto
      </h4>

      <div className="space-y-3">
        {steps.map((step) => (
          <div
            key={step.number}
            className="flex gap-3 p-3 rounded-xl bg-slate-800 border border-slate-700"
          >
            <span className="text-sm font-bold text-blue-400">{step.number}</span>
            <div>
              <p className="text-sm font-semibold text-white">{step.title}</p>
              <p className="text-xs text-slate-400 mt-1">{step.description}</p>
            </div>
          </div>
        ))}
      </div>

      <p className="text-xs text-slate-500 mt-5 leading-relaxed">
        Los registros individuales de Jira no forman parte de los datos financieros agregados del caso de estudio. Para habilitar esta función será necesario configurar credenciales, permisos y servicios de integración.
      </p>
    </ModalShell>
  );
}

/* =========================================================
   APLICACIÓN PRINCIPAL
========================================================= */

export default function App() {
  const [user, setUser] = useState(null);
  const [vistaActiva, setVistaActiva] = useState('dashboard');
  const [detalleGrafico, setDetalleGrafico] = useState(null);
  const [modalJira, setModalJira] = useState(false);
  const [modalAuditoria, setModalAuditoria] = useState(null);
  const [sidebarMobile, setSidebarMobile] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem('axiom-theme') || 'dark');
  const [currency, setCurrency] = useState(() => localStorage.getItem('axiom-currency') === 'USD' ? 'USD' : 'PEN');

  const toggleTheme = () => setTheme(current => {
    const next = current === 'dark' ? 'light' : 'dark';
    localStorage.setItem('axiom-theme', next);
    return next;
  });

  const changeCurrency = next => {
    localStorage.setItem('axiom-currency', next);
    setCurrency(next);
  };
  const toggleCurrency = () => changeCurrency(currency === 'PEN' ? 'USD' : 'PEN');

  const navigation = [
    {
      id: 'dashboard',
      label: 'Dashboard CFO',
      icon: LayoutDashboard,
      description: 'Resumen financiero'
    },
    {
      id: 'makeOrBuy',
      label: 'Make or Buy',
      icon: Calculator,
      description: 'Decisiones operativas'
    },
    {
      id: 'costeo',
      label: 'Costeo Empresarial',
      icon: Database,
      description: 'Métodos de costeo'
    },
    {
      id: 'projects',
      label: 'Presupuesto por proyecto',
      icon: BriefcaseBusiness,
      description: 'Avance y costo al cierre'
    },
    {
      id: 'planes',
      label: 'Planes y precios',
      icon: CreditCard,
      description: 'Suscripción AXIOM'
    }
  ];

  const changeView = (view) => {
    setVistaActiva(view);
    setSidebarMobile(false);
    setDetalleGrafico(null);
    setModalJira(false);
    setModalAuditoria(null);
  };

  if (!user) {
    return <Login theme={theme} onToggleTheme={toggleTheme} onLogin={(usuarioValido) => setUser(usuarioValido)} />;
  }

  return (
    <div data-theme={theme} className={`app-shell min-h-screen bg-slate-950 text-white font-sans flex ${theme === 'light' ? 'theme-light' : 'theme-dark dark'}`}>

      {/* SIDEBAR DESKTOP */}

      <aside className="hidden lg:flex w-[255px] shrink-0 bg-slate-900 border-r border-slate-800 flex-col justify-between sticky top-0 h-screen">
        <div>
          <div className="px-5 pt-6 pb-7">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
                <Activity size={23} className="text-white" />
              </div>
              <div>
                <h1 className="text-xl font-black tracking-[0.16em] text-white">AXIOM</h1>
                <p className="text-[9px] text-slate-500 tracking-[0.17em] uppercase">Financial Intelligence</p>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/40 p-3 brand-logos">
              {logoAlpaca && <img src={logoAlpaca} alt="Alpaca Tech" className="h-8 max-w-[105px] object-contain" />}
              {logoUCV && <span className="h-7 w-px bg-slate-700" />}
              {logoUCV && <img src={logoUCV} alt="Universidad César Vallejo" className="h-8 max-w-[78px] object-contain" />}
            </div>
          </div>

          <div className="px-4">
            <p className="text-[10px] text-slate-600 uppercase tracking-[0.16em] font-bold px-3 mb-3">
              Workspace
            </p>
            <nav className="space-y-1.5">
              {navigation.map((item) => {
                const Icon = item.icon;
                const active = vistaActiva === item.id;

                return (
                  <button
                    key={item.id}
                    onClick={() => changeView(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-all ${
                      active
                        ? 'bg-blue-600/10 border border-blue-500/20 text-blue-400'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800 border border-transparent'
                    }`}
                  >
                    <Icon size={19} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{item.label}</p>
                      <p className={`text-[10px] mt-0.5 ${active ? 'text-blue-400/70' : 'text-slate-600'}`}>
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/70 mb-3">
            <div className="w-9 h-9 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center shrink-0">
              <UserRound size={17} className="text-blue-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">{user.name}</p>
              <p className="text-[10px] text-slate-500 truncate">
                {user.role || 'Usuario'}
              </p>
            </div>
          </div>
          <button
            onClick={() => setUser(null)}
            className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-rose-400 hover:bg-rose-500/5 transition-colors"
          >
            <LogOut size={16} />
            Cerrar sesión
          </button>
          <p className="text-[10px] text-slate-700 text-center mt-4">
            AXIOM Platform · MVP 1.3
          </p>
        </div>
      </aside>

      {/* SIDEBAR MOBILE */}

      {sidebarMobile && (
        <div
          className="fixed inset-0 z-[80] bg-slate-950/70 lg:hidden"
          onClick={() => setSidebarMobile(false)}
        >
          <aside
            className="w-[280px] h-full bg-slate-900 border-r border-slate-800 p-5 flex flex-col justify-between"
            onClick={(event) => event.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between mb-8">
                <h1 className="text-xl font-black tracking-widest">AXIOM</h1>
                <button onClick={() => setSidebarMobile(false)}>
                  <X size={20} className="text-slate-400" />
                </button>
              </div>

              <nav className="space-y-2">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => changeView(item.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl text-sm font-semibold ${
                        vistaActiva === item.id
                          ? 'bg-blue-600/10 text-blue-400'
                          : 'text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      <Icon size={18} />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            <button
              onClick={() => setUser(null)}
              className="flex items-center gap-2 text-sm text-slate-400 hover:text-rose-400 p-3"
            >
              <LogOut size={17} />
              Cerrar sesión
            </button>
          </aside>
        </div>
      )}

      {/* CONTENIDO PRINCIPAL */}

      <main className="flex-1 min-w-0 min-h-screen">

        {/* TOPBAR */}

        <header className="h-[68px] border-b border-slate-800 bg-slate-950/90 flex items-center justify-between px-4 sm:px-7 lg:px-9 sticky top-0 z-40 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleCurrency}
              title="Cambiar moneda de visualización. Tasa referencial: 1 USD = S/ 3.442"
              aria-label={`Cambiar a ${currency === 'PEN' ? 'dólares estadounidenses' : 'soles peruanos'}`}
              className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-2 text-xs font-bold text-slate-200 hover:border-orange-400 hover:text-white transition-colors"
            >
              <ArrowLeftRight size={14} className="text-orange-400" />
              {currency === 'PEN' ? 'S/ PEN' : '$ USD'}
            </button>
            <button
              onClick={() => setSidebarMobile(true)}
              className="lg:hidden p-2 text-slate-400 hover:text-white"
            >
              <Menu size={21} />
            </button>
            <div>
              <p className="text-xs font-semibold text-white">
                {navigation.find((item) => item.id === vistaActiva)?.label}
              </p>
              <p className="text-[10px] text-slate-500">
                Sistema de gestión financiera
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
              title={theme === 'dark' ? 'Activar modo claro' : 'Activar modo oscuro'}
              className="theme-toggle flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:text-white transition-colors"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
              <span className="hidden sm:inline text-xs font-semibold">{theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span className="text-[10px] text-slate-400 font-medium">
                Entorno de demostración
              </span>
            </div>
            <div className="w-8 h-8 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <UserRound size={15} className="text-blue-400" />
            </div>
          </div>
        </header>

        {/* PAGE */}

        <div className="p-4 sm:p-6 lg:p-9 max-w-[1700px] mx-auto">
          {vistaActiva === 'dashboard' && (
            <Dashboard
              onOpenDetail={setDetalleGrafico}
              onOpenJira={() => setModalJira(true)}
              onOpenAudit={setModalAuditoria}
            />
          )}

          {vistaActiva === 'makeOrBuy' && (
            <div className="animate-fade-in">
              <MakeOrBuy displayCurrency={currency} onCurrencyChange={changeCurrency} />
            </div>
          )}

          {vistaActiva === 'costeo' && (
            <div className="animate-fade-in">
              <Costeo currency={currency} />
            </div>
          )}
          {vistaActiva === 'projects' && <Projects currency={currency} />}
          {vistaActiva === 'planes' && <Plans company={user.empresa} currency={currency} />}
        </div>
      </main>

      {/* MODALES */}

      {detalleGrafico && (
        <DetailModal
          type={detalleGrafico}
          onClose={() => setDetalleGrafico(null)}
        />
      )}

      {modalJira && (
        <IntegrationModal onClose={() => setModalJira(false)} />
      )}

      {modalAuditoria && (
        <AuditModal
          type={modalAuditoria}
          onClose={() => setModalAuditoria(null)}
        />
      )}
    </div>
  );
}
