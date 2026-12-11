import { useEffect, useState } from 'react';
import { BadgeCheck, Check, CreditCard, Gauge, Sparkles, Users, X } from 'lucide-react';
import { convertCurrency, formatCurrency } from '../utils/currency';

const PLANS = [
  {
    id: 'inicio',
    name: 'Inicio',
    price: 0,
    description: 'Para explorar AXIOM y organizar el primer presupuesto.',
    features: ['1 workspace', 'Hasta 2 usuarios', 'Dashboard CFO', 'Costeo y Make or Buy', 'Exportación de reportes'],
    accent: 'slate',
  },
  {
    id: 'studio',
    name: 'Studio',
    price: 99,
    description: 'Para equipos que necesitan controlar proyectos y costos cada mes.',
    features: ['1 workspace', 'Hasta 10 usuarios', 'Proyectos y presupuestos ilimitados', 'Reportes comparativos', 'Historial de decisiones', 'Soporte prioritario'],
    accent: 'orange',
    popular: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 180,
    description: 'Para estudios con varios equipos y necesidades de control avanzadas.',
    features: ['Hasta 5 workspaces', 'Hasta 30 usuarios', 'Consolidación entre proyectos', 'Roles para equipos', 'Exportación ejecutiva', 'Acompañamiento de implementación'],
    accent: 'blue',
  },
];

const PLANS_KEY = 'axiom_subscription';

function readSubscription() {
  try {
    return JSON.parse(localStorage.getItem(PLANS_KEY) || 'null') || {
      plan: 'studio', cycle: 'monthly', status: 'demo', since: new Date().toISOString(),
    };
  } catch {
    return { plan: 'studio', cycle: 'monthly', status: 'demo', since: new Date().toISOString() };
  }
}

export default function PlansPage({ company, currency = 'PEN' }) {
  const [subscription, setSubscription] = useState(readSubscription);
  const [cycle, setCycle] = useState(subscription.cycle || 'monthly');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    localStorage.setItem(PLANS_KEY, JSON.stringify(subscription));
  }, [subscription]);

  const selectPlan = (plan) => {
    const next = { plan: plan.id, cycle, status: 'demo', since: new Date().toISOString() };
    setSubscription(next);
    setNotice(plan.id === 'inicio'
      ? 'El workspace quedó en el plan Inicio de demostración.'
      : `El plan ${plan.name} quedó seleccionado para ${company || 'este workspace'}. La contratación aún requiere activar una pasarela de pago.`);
  };

  return (
    <div className="animate-fade-in space-y-8">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-orange-500">AXIOM · Planes</p>
          <h1 className="text-3xl font-black tracking-tight text-slate-950 dark:text-white">Una plataforma que crece con tu estudio</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-500 dark:text-slate-400">Controla costos, capacidad y rentabilidad desde un solo workspace.</p>
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-slate-900">
          <button onClick={() => setCycle('monthly')} className={`rounded-lg px-4 py-2 text-xs font-bold ${cycle === 'monthly' ? 'bg-orange-500 text-white' : 'text-slate-500'}`}>Mensual</button>
          <button onClick={() => setCycle('annual')} className={`rounded-lg px-4 py-2 text-xs font-bold ${cycle === 'annual' ? 'bg-orange-500 text-white' : 'text-slate-500'}`}>Anual · ahorra 2 meses</button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const current = subscription.plan === plan.id;
          const price = cycle === 'annual' ? plan.price * 10 / 12 : plan.price;
          const formatPlanPrice = amount => formatCurrency(convertCurrency(amount, 'PEN', currency), currency, currency === 'PEN' ? 0 : 2);
          const highlight = plan.popular;
          return (
            <article key={plan.id} className={`relative flex flex-col rounded-2xl border p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg ${highlight ? 'border-orange-400 bg-orange-50/60 shadow-orange-900/5 dark:bg-orange-950/15' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
              {plan.popular && <span className="absolute -top-3 right-5 rounded-full bg-orange-500 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white">Recomendado</span>}
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-slate-900 dark:text-white">{plan.name}</h2>
                {current && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"><BadgeCheck size={13}/> Seleccionado</span>}
              </div>
              <p className="mt-2 min-h-10 text-sm leading-5 text-slate-500 dark:text-slate-400">{plan.description}</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-black tracking-tight text-slate-950 dark:text-white">{plan.price === 0 ? 'Gratis' : formatPlanPrice(price)}</span>
                {plan.price > 0 && <span className="text-xs text-slate-500">/ mes · {currency}</span>}
              </div>
              {cycle === 'annual' && plan.price > 0 && <p className="mt-1 text-xs text-slate-500">Facturación anual de {formatPlanPrice(plan.price * 10)} por workspace</p>}
              <button onClick={() => selectPlan(plan)} disabled={current} className={`mt-6 flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition disabled:cursor-default disabled:opacity-65 ${highlight ? 'bg-orange-500 text-white hover:bg-orange-600' : 'border border-slate-200 bg-white text-slate-800 hover:border-orange-300 hover:text-orange-700 dark:border-slate-700 dark:bg-slate-800 dark:text-white'}`}>
                {current ? <><Check size={16}/> Plan actual</> : <>Elegir {plan.name}</>}
              </button>
              <div className="my-6 h-px bg-slate-200 dark:bg-slate-700"/>
              <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">Incluye</p>
              <ul className="space-y-3">{plan.features.map((feature) => <li key={feature} className="flex gap-2.5 text-sm text-slate-700 dark:text-slate-300"><Check size={16} className="mt-0.5 shrink-0 text-emerald-500"/>{feature}</li>)}</ul>
            </article>
          );
        })}
      </div>

      {notice && <div role="status" className="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-orange-950 dark:border-orange-900/50 dark:bg-orange-950/20 dark:text-orange-100"><Sparkles size={18} className="mt-0.5 shrink-0 text-orange-500"/><p>{notice}</p><button className="ml-auto text-orange-600" onClick={() => setNotice('')} aria-label="Cerrar"><X size={16}/></button></div>}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><CreditCard className="mb-3 text-orange-500" size={19}/><p className="text-sm font-bold text-slate-900 dark:text-white">Precio por workspace</p><p className="mt-1 text-xs leading-5 text-slate-500">Tarifa mensual en {currency} con ciclo anual opcional.</p></div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><Gauge className="mb-3 text-blue-500" size={19}/><p className="text-sm font-bold text-slate-900 dark:text-white">Empieza sin riesgo</p><p className="mt-1 text-xs leading-5 text-slate-500">El plan Inicio permite conocer el flujo de AXIOM antes de escalar al equipo.</p></div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"><Users className="mb-3 text-emerald-500" size={19}/><p className="text-sm font-bold text-slate-900 dark:text-white">Para estudios de videojuegos</p><p className="mt-1 text-xs leading-5 text-slate-500">Studio cubre al equipo operativo y Enterprise acompaña a varios equipos.</p></div>
      </div>
      <p className="text-xs leading-5 text-slate-500">Precios propuestos para validar con estudios. {currency === 'USD' ? 'La equivalencia en dólares se calcula con la tasa de referencia de AXIOM y no representa una cotización de cobro.' : ''} La selección es demostrativa; aún no procesa pagos ni activa límites de plan.</p>
    </div>
  );
}

