import { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowLeft, ArrowRight, ArrowRightLeft, Award, BarChart3,
  Building2, Check, CheckCircle2, ChevronDown, ChevronUp, Clock3,
  Cloud, Code2, Database, Factory, FlaskConical, Gauge, History,
  Info, LockKeyhole, Megaphone, Palette, RotateCcw, Save, AlertTriangle,
  Server, ShieldAlert, ShieldCheck, Target, Trash2, TrendingDown,
  TrendingUp, Wrench, X, Zap, BriefcaseBusiness, Headset, Clapperboard
} from 'lucide-react';
import { convertCurrency } from '../utils/currency';
import {
  CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer,
  Tooltip, XAxis, YAxis
} from 'recharts';

const HISTORY_KEY = 'axiom_makeorbuy_history';

const CATEGORIES = {
  infraestructura: {
    label: 'Infraestructura cloud', activity: 'Infraestructura cloud', unit: 'servidores / cargas', icon: Server,
    description: 'Servidores, almacenamiento, redes y servicios en la nube.',
    internalFixedLabel: 'Infraestructura y configuración inicial', internalVariableLabel: 'Operación interna por unidad',
    externalFixedLabel: 'Migración e implementación del proveedor', externalVariableLabel: 'Tarifa cloud por unidad',
    defaults: [18000, 210, 9000, 400]
  },
  desarrollo: {
    label: 'Desarrollo de software', activity: 'Desarrollo de software', unit: 'funcionalidades', icon: Code2,
    description: 'Módulos, funcionalidades, integraciones y componentes de software.',
    internalFixedLabel: 'Entorno, herramientas y preparación', internalVariableLabel: 'Desarrollo interno por funcionalidad',
    externalFixedLabel: 'Inicio del contrato y análisis', externalVariableLabel: 'Precio externo por funcionalidad',
    defaults: [12000, 850, 6500, 1200]
  },
  qa: {
    label: 'Control de calidad y QA', activity: 'Pruebas de calidad de software', unit: 'casos de prueba', icon: FlaskConical,
    description: 'Pruebas manuales, automatización, validación y control de calidad.',
    internalFixedLabel: 'Herramientas y configuración de pruebas', internalVariableLabel: 'Costo interno por caso de prueba',
    externalFixedLabel: 'Preparación del servicio QA', externalVariableLabel: 'Precio externo por caso de prueba',
    defaults: [6500, 32, 3200, 48]
  },
  diseno: {
    label: 'Arte y diseño', activity: 'Producción de recursos gráficos', unit: 'recursos gráficos', icon: Palette,
    description: 'Interfaces, ilustraciones, identidad visual y recursos gráficos.',
    internalFixedLabel: 'Herramientas y preparación creativa', internalVariableLabel: 'Costo interno por recurso',
    externalFixedLabel: 'Brief y configuración del servicio', externalVariableLabel: 'Precio externo por recurso',
    defaults: [4800, 90, 1800, 150]
  },
  animacion: {
    label: 'Animación y audiovisual', activity: 'Producción de animaciones', unit: 'segundos terminados', icon: Clapperboard,
    description: 'Animación, cinemáticas, edición y producción audiovisual.',
    internalFixedLabel: 'Equipos, software y preparación', internalVariableLabel: 'Costo interno por segundo terminado',
    externalFixedLabel: 'Preproducción y contratación', externalVariableLabel: 'Precio externo por segundo terminado',
    defaults: [15000, 240, 5000, 320]
  },
  soporte: {
    label: 'Soporte técnico', activity: 'Servicio de soporte técnico', unit: 'incidencias', icon: Headset,
    description: 'Atención de incidencias, mantenimiento y asistencia a usuarios.',
    internalFixedLabel: 'Equipo, herramientas y guardias', internalVariableLabel: 'Costo interno por incidencia',
    externalFixedLabel: 'Activación y puesta en marcha', externalVariableLabel: 'Tarifa del proveedor por incidencia',
    defaults: [9000, 28, 2500, 42]
  },
  marketing: {
    label: 'Marketing y publicidad', activity: 'Gestión de campañas de marketing', unit: 'campañas', icon: Megaphone,
    description: 'Campañas digitales, contenido, pauta y promoción comercial.',
    internalFixedLabel: 'Herramientas y preparación de campaña', internalVariableLabel: 'Costo interno por campaña',
    externalFixedLabel: 'Configuración de agencia y estrategia', externalVariableLabel: 'Precio externo por campaña',
    defaults: [7000, 1600, 3500, 2300]
  },
  datos: {
    label: 'Datos y analítica', activity: 'Procesamiento y análisis de datos', unit: 'conjuntos de datos', icon: Database,
    description: 'Procesamiento, tableros, reportes y análisis de información.',
    internalFixedLabel: 'Plataforma y preparación de datos', internalVariableLabel: 'Costo interno por conjunto de datos',
    externalFixedLabel: 'Integración y configuración externa', externalVariableLabel: 'Precio externo por conjunto de datos',
    defaults: [8500, 190, 4000, 280]
  },
  operaciones: {
    label: 'Operaciones y logística', activity: 'Gestión de operaciones y logística', unit: 'pedidos', icon: Factory,
    description: 'Procesos operativos, almacenamiento, distribución y gestión de pedidos.',
    internalFixedLabel: 'Instalaciones, equipos y preparación', internalVariableLabel: 'Costo interno por pedido',
    externalFixedLabel: 'Implementación del servicio logístico', externalVariableLabel: 'Tarifa externa por pedido',
    defaults: [20000, 8, 6500, 11]
  },
  mantenimiento: {
    label: 'Mantenimiento especializado', activity: 'Mantenimiento especializado', unit: 'intervenciones', icon: Wrench,
    description: 'Mantenimiento preventivo, correctivo y servicios especializados.',
    internalFixedLabel: 'Herramientas, equipos y capacitación', internalVariableLabel: 'Costo interno por intervención',
    externalFixedLabel: 'Inspección y puesta en marcha', externalVariableLabel: 'Tarifa externa por intervención',
    defaults: [11000, 180, 2500, 230]
  },
  otro: {
    label: 'Otra actividad', activity: 'Evaluación de actividad', unit: 'unidades', icon: BriefcaseBusiness,
    description: 'Adapta los nombres de costos y la unidad a cualquier actividad.',
    internalFixedLabel: 'Costo fijo interno', internalVariableLabel: 'Costo interno por unidad',
    externalFixedLabel: 'Costo fijo externo', externalVariableLabel: 'Precio externo por unidad',
    defaults: [10000, 100, 3000, 140]
  }
};

const FACTORS = [
  { key: 'capacidad', title: 'Capacidad interna', description: '¿Hay personal y recursos disponibles?', icon: Building2, options: [{ value: 'disponible', label: 'Disponible' }, { value: 'limitada', label: 'Limitada' }, { value: 'no_disponible', label: 'No disponible' }] },
  { key: 'calidad', title: 'Calidad esperada', description: '¿Qué alternativa puede lograr el mejor resultado?', icon: Award, options: [{ value: 'interna', label: 'Mejor interna' }, { value: 'igual', label: 'Similar' }, { value: 'externa', label: 'Mejor externa' }] },
  { key: 'informacion', title: 'Información sensible', description: 'Confidencialidad, datos y propiedad intelectual.', icon: LockKeyhole, options: [{ value: 'alta', label: 'Alta' }, { value: 'media', label: 'Media' }, { value: 'baja', label: 'Baja' }] },
  { key: 'importancia', title: 'Importancia estratégica', description: '¿Conviene conservar el conocimiento dentro de la organización?', icon: Target, options: [{ value: 'alta', label: 'Alta' }, { value: 'media', label: 'Media' }, { value: 'baja', label: 'Baja' }] },
  { key: 'urgencia', title: 'Urgencia', description: 'Tiempo disponible para completar la actividad.', icon: Clock3, options: [{ value: 'alta', label: 'Alta' }, { value: 'media', label: 'Media' }, { value: 'baja', label: 'Baja' }] }
];

const DEFAULT_FACTORS = { capacidad: 'disponible', calidad: 'igual', informacion: 'media', importancia: 'media', urgencia: 'media' };
const money = (value, currency) => new Intl.NumberFormat('es-PE', { style: 'currency', currency, maximumFractionDigits: 2 }).format(Number.isFinite(Number(value)) ? Number(value) : 0);
const fmt = (value) => new Intl.NumberFormat('es-PE', { maximumFractionDigits: 2 }).format(Number.isFinite(Number(value)) ? Number(value) : 0);
const safeNum = (value) => Math.max(0, Number(value) || 0);
const formatDate = (value) => {
  if (!value) return 'Fecha no disponible';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleString('es-PE');
};

function Field({ label, value, onChange, currency, suffix, help, step = '0.01' }) {
  return <label className="block min-w-0">
    <span className="mob-label mb-2 block text-sm font-semibold">{label}</span>
    <div className="relative">
      {currency && <span className="mob-input-prefix absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold">{currency === 'PEN' ? 'S/' : '$'}</span>}
      <input type="number" min="0" step={step} value={value} onChange={e => onChange(safeNum(e.target.value))} className={`mob-field w-full rounded-xl border py-3 text-sm outline-none transition focus:ring-2 focus:ring-orange-500/15 ${currency ? 'pl-10' : 'pl-3'} ${suffix ? 'pr-28' : 'pr-3'}`} />
      {suffix && <span className="mob-suffix absolute right-3 top-1/2 max-w-[110px] -translate-y-1/2 truncate text-xs">{suffix}</span>}
    </div>
    {help && <span className="mob-muted mt-1.5 block text-xs leading-relaxed">{help}</span>}
  </label>;
}

function Metric({ label, value, detail, icon: Icon, tone = 'orange' }) {
  return <div className="mob-card rounded-2xl border p-4 sm:p-5">
    <div className="flex items-start justify-between gap-3"><p className="mob-muted text-xs font-bold uppercase tracking-wide">{label}</p><span className={`mob-metric-icon rounded-xl p-2 tone-${tone}`}><Icon size={18} /></span></div>
    <p className="mob-metric-value mt-4 break-words text-xl font-black tracking-tight sm:text-2xl">{value}</p>
    <p className="mob-muted mt-1.5 text-xs">{detail}</p>
  </div>;
}

export default function MakeOrBuy({ displayCurrency = 'PEN', onCurrencyChange }) {
  const firstCategory = CATEGORIES.infraestructura;
  const [storedInputs, setInputs] = useState(() => ({
    project: firstCategory.activity, provider: 'Proveedor por evaluar', category: 'infraestructura', unit: firstCategory.unit,
    currency: displayCurrency, period: 'Anual', demand: 800,
    internalFixed: convertCurrency(firstCategory.defaults[0], 'PEN', displayCurrency), internalVariable: convertCurrency(firstCategory.defaults[1], 'PEN', displayCurrency),
    externalFixed: convertCurrency(firstCategory.defaults[2], 'PEN', displayCurrency), externalVariable: convertCurrency(firstCategory.defaults[3], 'PEN', displayCurrency)
  }));
  const [factors, setFactors] = useState(DEFAULT_FACTORS);
  const [step, setStep] = useState(1);
  const [showHistory, setShowHistory] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [notice, setNotice] = useState('');
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]'); } catch { return []; }
  });

  const inputs = useMemo(() => {
    if (storedInputs.currency === displayCurrency) return storedInputs;
    return {
      ...storedInputs, currency: displayCurrency,
      internalFixed: convertCurrency(storedInputs.internalFixed, storedInputs.currency, displayCurrency),
      internalVariable: convertCurrency(storedInputs.internalVariable, storedInputs.currency, displayCurrency),
      externalFixed: convertCurrency(storedInputs.externalFixed, storedInputs.currency, displayCurrency),
      externalVariable: convertCurrency(storedInputs.externalVariable, storedInputs.currency, displayCurrency)
    };
  }, [storedInputs, displayCurrency]);

  useEffect(() => {
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); } catch { /* El análisis sigue disponible en la sesión. */ }
  }, [history]);

  const category = CATEGORIES[inputs.category] || CATEGORIES.otro;
  const ActivityIcon = category.icon;

  const changeCategory = (key) => {
    const next = CATEGORIES[key] || CATEGORIES.otro;
    const previous = CATEGORIES[inputs.category] || CATEGORIES.otro;
    setInputs(old => ({
      ...old,
      category: key,
      project: !old.project || old.project === previous.activity ? next.activity : old.project,
      unit: next.unit,
      currency: displayCurrency,
      internalFixed: convertCurrency(next.defaults[0], 'PEN', displayCurrency),
      internalVariable: convertCurrency(next.defaults[1], 'PEN', displayCurrency),
      externalFixed: convertCurrency(next.defaults[2], 'PEN', displayCurrency),
      externalVariable: convertCurrency(next.defaults[3], 'PEN', displayCurrency)
    }));
    setNotice(`Plantilla de costos actualizada para ${next.label.toLowerCase()}. Revisa los importes sugeridos.`);
  };

  const update = (key, value) => setInputs(old => {
    const base = old.currency === displayCurrency ? old : {
      ...old, currency: displayCurrency,
      internalFixed: convertCurrency(old.internalFixed, old.currency, displayCurrency),
      internalVariable: convertCurrency(old.internalVariable, old.currency, displayCurrency),
      externalFixed: convertCurrency(old.externalFixed, old.currency, displayCurrency),
      externalVariable: convertCurrency(old.externalVariable, old.currency, displayCurrency)
    };
    return { ...base, [key]: value };
  });

  const results = useMemo(() => {
    const demand = safeNum(inputs.demand);
    const internalFixed = safeNum(inputs.internalFixed);
    const internalVariable = safeNum(inputs.internalVariable);
    const externalFixed = safeNum(inputs.externalFixed);
    const externalVariable = safeNum(inputs.externalVariable);
    const internalTotal = internalFixed + internalVariable * demand;
    const externalTotal = externalFixed + externalVariable * demand;
    const difference = Math.abs(internalTotal - externalTotal);
    const recommendation = Math.abs(internalTotal - externalTotal) < 0.005 ? 'EQUAL' : internalTotal < externalTotal ? 'MAKE' : 'BUY';
    // Internal fixed + internal unit cost*q = external fixed + external unit price*q
    const denominator = externalVariable - internalVariable;
    const breakEven = Math.abs(denominator) < 0.000001 ? null : (internalFixed - externalFixed) / denominator;
    const validBreakEven = breakEven !== null && Number.isFinite(breakEven) && breakEven >= 0 ? breakEven : null;
    const maxVolume = Math.max(demand * 1.15, validBreakEven ? validBreakEven * 1.15 : 0, 10);
    const chartData = Array.from({ length: 13 }, (_, i) => {
      const volume = maxVolume * i / 12;
      return { volume, internal: internalFixed + internalVariable * volume, external: externalFixed + externalVariable * volume };
    });
    const largest = Math.max(internalTotal, externalTotal);
    return {
      demand, internalFixed, internalVariable, externalFixed, externalVariable,
      internalTotal, externalTotal, difference, recommendation,
      differencePct: largest ? difference / largest * 100 : 0,
      breakEven: validBreakEven, chartData
    };
  }, [inputs]);

  const strategic = useMemo(() => {
    const alerts = [];
    if (factors.capacidad === 'no_disponible') alerts.push({ tone: 'red', title: 'Capacidad interna insuficiente', detail: 'No hay recursos suficientes para asumir la actividad.', advice: 'Considera un proveedor o calcula el costo real de ampliar el equipo.', icon: AlertTriangle });
    if (factors.capacidad === 'limitada') alerts.push({ tone: 'amber', title: 'Capacidad interna limitada', detail: 'La actividad podría afectar otros compromisos.', advice: 'Valida la carga de trabajo y los plazos antes de asignarla.', icon: Clock3 });
    if (factors.calidad === 'interna') alerts.push({ tone: 'blue', title: 'Ventaja de calidad interna', detail: 'El equipo propio podría ajustarse mejor a los estándares del proyecto.', advice: 'Valora conservar el conocimiento y el control de los entregables.', icon: Award });
    if (factors.calidad === 'externa') alerts.push({ tone: 'purple', title: 'Especialización externa', detail: 'Un proveedor especializado podría lograr mejores resultados.', advice: 'Revisa referencias, niveles de servicio y entregables antes de contratar.', icon: Award });
    if (factors.informacion === 'alta') alerts.push({ tone: 'red', title: 'Información altamente sensible', detail: 'Externalizar puede exponer datos o propiedad intelectual.', advice: 'Exige controles de acceso, confidencialidad y reglas de propiedad de los datos.', icon: ShieldAlert });
    else if (factors.informacion === 'media') alerts.push({ tone: 'amber', title: 'Requiere controles de información', detail: 'La actividad puede involucrar datos que deben protegerse.', advice: 'Define permisos, responsabilidades y controles contractuales.', icon: LockKeyhole });
    if (factors.importancia === 'alta') alerts.push({ tone: 'blue', title: 'Actividad estratégicamente importante', detail: 'El conocimiento de esta actividad puede diferenciar a la organización.', advice: 'Evalúa mantener las capacidades esenciales dentro del equipo.', icon: Target });
    if (factors.urgencia === 'alta') alerts.push({ tone: 'amber', title: 'Plazo de ejecución exigente', detail: 'La rapidez de implementación puede pesar tanto como el costo.', advice: 'Compara fechas de entrega y capacidad real de respuesta.', icon: Zap });
    const internalSignals = [factors.calidad === 'interna', factors.informacion === 'alta', factors.importancia === 'alta', factors.capacidad === 'disponible'].filter(Boolean).length;
    const externalSignals = [factors.capacidad === 'no_disponible', factors.capacidad === 'limitada', factors.calidad === 'externa', factors.urgencia === 'alta'].filter(Boolean).length;
    const preference = internalSignals > externalSignals ? 'MAKE' : externalSignals > internalSignals ? 'BUY' : 'EQUAL';
    return { alerts, preference, summary: preference === 'MAKE' ? 'Los factores seleccionados inclinan la evaluación hacia mantener la actividad internamente.' : preference === 'BUY' ? 'Los factores seleccionados inclinan la evaluación hacia un proveedor externo.' : 'Los factores estratégicos no muestran una inclinación clara.' };
  }, [factors]);

  const mismatch = strategic.preference !== 'EQUAL' && results.recommendation !== 'EQUAL' && strategic.preference !== results.recommendation;

  const saveAnalysis = () => {
    const record = {
      id: Date.now(), date: new Date().toISOString(), project: inputs.project, provider: inputs.provider,
      category: inputs.category, unit: inputs.unit, currency: inputs.currency, period: inputs.period,
      inputs: { ...inputs }, factors: { ...factors }, recommendation: results.recommendation,
      internalTotal: results.internalTotal, externalTotal: results.externalTotal, savings: results.difference,
      demand: results.demand, breakEven: results.breakEven
    };
    setHistory(old => [record, ...old].slice(0, 30));
    setNotice('Evaluación guardada en el historial.');
  };

  const loadAnalysis = (record) => {
    if (record.inputs) {
      const fromCurrency = record.inputs.currency || record.currency || 'PEN';
      setInputs(old => ({ ...old, ...record.inputs, currency: displayCurrency,
        internalFixed: convertCurrency(record.inputs.internalFixed, fromCurrency, displayCurrency),
        internalVariable: convertCurrency(record.inputs.internalVariable, fromCurrency, displayCurrency),
        externalFixed: convertCurrency(record.inputs.externalFixed, fromCurrency, displayCurrency),
        externalVariable: convertCurrency(record.inputs.externalVariable, fromCurrency, displayCurrency)
      }));
      if (record.factors) setFactors({ ...DEFAULT_FACTORS, ...record.factors });
      setNotice('Evaluación cargada. Puedes revisar o modificar sus datos.');
    } else {
      // Versiones antiguas del historial solo guardaban los totales, no los parámetros.
      setInputs(old => ({
        ...old,
        project: record.project || record.nombreProyecto || old.project,
        provider: record.provider || old.provider,
        currency: displayCurrency,
        internalFixed: convertCurrency(safeNum(record.internalTotal ?? record.resultado?.interno), record.currency || record.moneda || 'PEN', displayCurrency),
        internalVariable: 0,
        externalFixed: convertCurrency(safeNum(record.externalTotal ?? record.resultado?.externo), record.currency || record.moneda || 'PEN', displayCurrency),
        externalVariable: 0,
        demand: 0,
        period: 'Proyecto completo'
      }));
      setNotice('Este registro antiguo solo guardaba los totales; se cargaron como importes fijos porque no conservaba los parámetros originales.');
    }
    setStep(4);
    setShowHistory(false);
  };

  const reset = () => {
    const base = CATEGORIES.infraestructura;
    setInputs({ project: base.activity, provider: 'Proveedor por evaluar', category: 'infraestructura', unit: base.unit, currency: displayCurrency, period: 'Anual', demand: 800, internalFixed: convertCurrency(base.defaults[0], 'PEN', displayCurrency), internalVariable: convertCurrency(base.defaults[1], 'PEN', displayCurrency), externalFixed: convertCurrency(base.defaults[2], 'PEN', displayCurrency), externalVariable: convertCurrency(base.defaults[3], 'PEN', displayCurrency) });
    setFactors(DEFAULT_FACTORS); setStep(1); setNotice('Nueva evaluación iniciada.'); setShowGuide(false);
  };

  const stepNames = ['Actividad', 'Costos', 'Estrategia', 'Resultado'];
  const panel = 'mob-card rounded-2xl border p-5 sm:p-6';
  const fieldClass = 'mob-field w-full rounded-xl border px-3 py-3 text-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/15';
  const labelClass = 'mob-label mb-2 block text-sm font-semibold';
  const recommendations = {
    MAKE: { title: 'Hacer internamente', subtitle: 'La alternativa interna presenta el menor costo calculado.', icon: Building2, color: 'green' },
    BUY: { title: 'Contratar externamente', subtitle: 'La alternativa externa presenta el menor costo calculado.', icon: Cloud, color: 'orange' },
    EQUAL: { title: 'Costos prácticamente equivalentes', subtitle: 'La diferencia económica es mínima; los factores estratégicos cobran más importancia.', icon: ArrowRightLeft, color: 'amber' }
  };
  const rec = recommendations[results.recommendation];
  const RecommendationIcon = rec.icon;

  const tooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return <div className="mob-tooltip rounded-xl border p-3 shadow-xl"><p className="mb-2 text-xs font-bold">{fmt(label)} {inputs.unit}</p>{payload.map(p => <p key={p.dataKey} className="py-0.5 text-xs"><span style={{ color: p.color }}>● </span>{p.dataKey === 'internal' ? 'Interno' : 'Externo'}: {money(p.value, inputs.currency)}</p>)}</div>;
  };

  return <div className="makeorbuy-root space-y-6">
    <style>{`
      .makeorbuy-root{--mob-bg:#fff;--mob-panel:#fff;--mob-soft:#f7f9fc;--mob-border:#dfe6ef;--mob-text:#172b45;--mob-muted:#64748b;--mob-field:#fff;--mob-chart:#64748b;color:var(--mob-text)}
      [data-theme="dark"] .makeorbuy-root{--mob-bg:#0f172a;--mob-panel:#111c2e;--mob-soft:#0b1220;--mob-border:#2b3a50;--mob-text:#e7edf6;--mob-muted:#a0aec0;--mob-field:#0b1220;--mob-chart:#cbd5e1}
      [data-theme="light"] .makeorbuy-root{--mob-bg:#fff;--mob-panel:#fff;--mob-soft:#f7f9fc;--mob-border:#dfe6ef;--mob-text:#172b45;--mob-muted:#64748b;--mob-field:#fff;--mob-chart:#64748b}
      .makeorbuy-root .mob-card{background:var(--mob-panel);border-color:var(--mob-border);color:var(--mob-text)}
      .makeorbuy-root .mob-field{background:var(--mob-field);border-color:var(--mob-border);color:var(--mob-text)}
      .makeorbuy-root .mob-label{color:var(--mob-text)}
      .makeorbuy-root .mob-muted,.makeorbuy-root .mob-suffix,.makeorbuy-root .mob-input-prefix{color:var(--mob-muted)}
      .makeorbuy-root .mob-metric-value{color:var(--mob-text)}
      .makeorbuy-root .mob-soft{background:var(--mob-soft);border-color:var(--mob-border)}
      .makeorbuy-root .mob-tooltip{background:var(--mob-panel);border-color:var(--mob-border);color:var(--mob-text)}
      .makeorbuy-root .tone-orange{background:#fff0e4;color:#c65a0a}.makeorbuy-root .tone-green{background:#e6f7ee;color:#087443}.makeorbuy-root .tone-blue{background:#e9f3ff;color:#1d5fbf}.makeorbuy-root .tone-purple{background:#f2eaff;color:#6e3db6}.makeorbuy-root .tone-amber{background:#fff5d9;color:#946200}
      [data-theme="dark"] .makeorbuy-root .tone-orange{background:#48260f;color:#ffad70}[data-theme="dark"] .makeorbuy-root .tone-green{background:#123a2c;color:#6ee7b7}[data-theme="dark"] .makeorbuy-root .tone-blue{background:#132e50;color:#93c5fd}[data-theme="dark"] .makeorbuy-root .tone-purple{background:#302044;color:#d8b4fe}[data-theme="dark"] .makeorbuy-root .tone-amber{background:#423316;color:#fcd34d}
      .makeorbuy-root .mob-activity{transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}.makeorbuy-root .mob-activity:hover{transform:translateY(-2px)}
      .makeorbuy-root .mob-activity-selected{border-color:#f97316!important;box-shadow:0 0 0 2px rgb(249 115 22 / .12)}
      @media(prefers-reduced-motion:reduce){.makeorbuy-root .mob-activity{transition:none}.makeorbuy-root .mob-activity:hover{transform:none}}
    `}</style>

    <header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
      <div className="flex items-start gap-3">
        <div className="rounded-2xl bg-orange-100 p-3 text-orange-700 dark:bg-orange-950 dark:text-orange-300"><ArrowRightLeft size={24}/></div>
        <div><div className="mb-1 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[.17em] text-orange-600"><Activity size={14}/> Decisiones estratégicas</div><h1 className="text-2xl font-black tracking-tight sm:text-3xl">Análisis Make or Buy</h1><p className="mob-muted mt-1.5 max-w-2xl text-sm">Compara el costo de hacer una actividad internamente frente a contratar un proveedor, con una plantilla adaptada a cada tipo de trabajo.</p></div>
      </div>
      <div className="flex flex-wrap gap-2"><button onClick={() => setShowHistory(true)} className="mob-card inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-bold transition hover:border-orange-300"><History size={16}/> Historial <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs text-orange-800">{history.length}</span></button><button onClick={reset} className="mob-card inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-bold"><RotateCcw size={16}/> Nueva</button><button onClick={saveAnalysis} className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-orange-600"><Save size={16}/> Guardar</button></div>
    </header>

    {notice && <div className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-600"/><span className="flex-1">{notice}</span><button onClick={() => setNotice('')} aria-label="Cerrar aviso"><X size={16}/></button></div>}

    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <Metric label="Costo interno total" value={money(results.internalTotal, inputs.currency)} detail={`Costo fijo + ${fmt(results.demand)} ${inputs.unit}`} icon={Server} tone="purple"/>
      <Metric label="Costo externo total" value={money(results.externalTotal, inputs.currency)} detail={`Proveedor · ${inputs.period.toLowerCase()}`} icon={Cloud} tone="blue"/>
      <Metric label="Diferencia estimada" value={money(results.difference, inputs.currency)} detail={`${results.differencePct.toFixed(1)}% del costo mayor`} icon={BarChart3} tone="orange"/>
      <Metric label="Menor costo calculado" value={results.recommendation === 'MAKE' ? 'Interno · MAKE' : results.recommendation === 'BUY' ? 'Externo · BUY' : 'Empate aproximado'} detail={`Periodo: ${inputs.period.toLowerCase()}`} icon={results.recommendation === 'MAKE' ? TrendingDown : TrendingUp} tone={results.recommendation === 'MAKE' ? 'green' : 'amber'}/>
    </section>

    <section className={panel}>
      <div className="mb-5 flex flex-col justify-between gap-4 xl:flex-row xl:items-center"><div><h2 className="text-lg font-black">Construye tu evaluación</h2><p className="mob-muted mt-1 text-sm">Al cambiar la actividad, se actualizan la unidad, los conceptos de costos y los valores de ejemplo.</p></div><div className="grid grid-cols-2 gap-1 rounded-xl p-1 sm:grid-cols-4" style={{background:'var(--mob-soft)'}}>{stepNames.map((name,i)=><button key={name} onClick={()=>setStep(i+1)} className={`rounded-lg px-3 py-2.5 text-xs font-extrabold transition ${step===i+1?'bg-orange-500 text-white shadow':'mob-muted hover:bg-orange-50 hover:text-orange-700'}`}>{i+1}. {name}</button>)}</div></div>

      {step === 1 && <div className="space-y-6">
        <div><div className="mb-3 flex items-center justify-between gap-3"><div><h3 className="font-extrabold">1. ¿Qué actividad vas a evaluar?</h3><p className="mob-muted mt-1 text-sm">Selecciona una plantilla como punto de partida; puedes editar sus valores después.</p></div><span className="rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-800">{Object.keys(CATEGORIES).length} plantillas</span></div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">{Object.entries(CATEGORIES).map(([key,item])=>{const Icon=item.icon;const selected=inputs.category===key;return <button type="button" key={key} onClick={()=>changeCategory(key)} className={`mob-card mob-activity rounded-2xl border p-4 text-left ${selected?'mob-activity-selected':''}`}><div className="mb-3 flex items-start justify-between gap-2"><span className={`rounded-xl p-2.5 ${selected?'bg-orange-100 text-orange-700':'mob-soft'}`}><Icon size={20}/></span>{selected&&<span className="rounded-full bg-orange-500 p-1 text-white"><Check size={12}/></span>}</div><p className="text-sm font-extrabold">{item.label}</p><p className="mob-muted mt-1.5 text-xs leading-relaxed">{item.description}</p><p className="mt-3 text-xs font-bold text-orange-600">Unidad: {item.unit}</p></button>})}</div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <label><span className={labelClass}>Nombre del análisis</span><input className={fieldClass} value={inputs.project} onChange={e=>update('project',e.target.value)} placeholder="Nombre del escenario"/></label>
          <label><span className={labelClass}>Proveedor considerado</span><input className={fieldClass} value={inputs.provider} onChange={e=>update('provider',e.target.value)} placeholder="Nombre o por evaluar"/></label>
          <label><span className={labelClass}>Moneda</span><select className={fieldClass} value={inputs.currency} onChange={e=>onCurrencyChange?.(e.target.value)}><option value="PEN">Soles peruanos (PEN)</option><option value="USD">Dólares estadounidenses (USD)</option></select></label>
          <label><span className={labelClass}>Periodo de evaluación</span><select className={fieldClass} value={inputs.period} onChange={e=>update('period',e.target.value)}><option>Anual</option><option>Mensual</option><option>Trimestral</option><option>Proyecto completo</option></select></label>
          <label><span className={labelClass}>Unidad de medida</span><input className={fieldClass} value={inputs.unit} onChange={e=>update('unit',e.target.value)} placeholder="Ej. funcionalidades"/><span className="mob-muted mt-1 block text-xs">Puedes cambiarla por la unidad real de tu actividad.</span></label>
          <label><span className={labelClass}>Demanda estimada ({inputs.unit || 'unidades'})</span><input type="number" min="0" step="1" className={fieldClass} value={inputs.demand} onChange={e=>update('demand',safeNum(e.target.value))}/><span className="mob-muted mt-1 block text-xs">Cantidad requerida durante el periodo seleccionado.</span></label>
        </div>
      </div>}

      {step === 2 && <div className="space-y-5">
        <div className="mob-soft flex flex-wrap items-center gap-3 rounded-xl border p-4"><span className="rounded-xl bg-orange-100 p-3 text-orange-700"><ActivityIcon size={22}/></span><div className="min-w-0 flex-1"><p className="mob-muted text-xs font-bold uppercase tracking-wide">Actividad · {inputs.period}</p><p className="truncate font-extrabold">{inputs.project || category.activity}</p><p className="mob-muted mt-1 text-xs">Demanda: {fmt(inputs.demand)} {inputs.unit}</p></div><button onClick={()=>setStep(1)} className="text-sm font-bold text-orange-600 hover:text-orange-700">Editar actividad</button></div>
        <div className="grid gap-5 xl:grid-cols-2">
          <div className="rounded-2xl border border-violet-200 p-4 sm:p-5 dark:border-violet-900"><div className="mb-4 flex items-center gap-3"><span className="rounded-xl bg-violet-100 p-2.5 text-violet-700 dark:bg-violet-950 dark:text-violet-300"><Building2 size={21}/></span><div><h3 className="font-extrabold">Hacer internamente · MAKE</h3><p className="mob-muted text-xs">Costos propios para el periodo analizado.</p></div></div><div className="grid gap-4 sm:grid-cols-2"><Field label={category.internalFixedLabel} value={inputs.internalFixed} onChange={v=>update('internalFixed',v)} currency={inputs.currency} help="Importe fijo total del periodo."/><Field label={category.internalVariableLabel} value={inputs.internalVariable} onChange={v=>update('internalVariable',v)} currency={inputs.currency} suffix={`/ ${inputs.unit}`} help="Costo adicional por cada unidad."/></div><div className="mt-4 rounded-xl bg-violet-50 p-4 dark:bg-violet-950/50"><p className="text-xs font-bold text-violet-800 dark:text-violet-200">TOTAL INTERNO ESTIMADO</p><p className="mt-1 text-2xl font-black text-violet-800 dark:text-violet-200">{money(results.internalTotal,inputs.currency)}</p><p className="mt-1 text-xs text-violet-700 dark:text-violet-300">Fijo + variable × demanda</p></div></div>
          <div className="rounded-2xl border border-sky-200 p-4 sm:p-5 dark:border-sky-900"><div className="mb-4 flex items-center gap-3"><span className="rounded-xl bg-sky-100 p-2.5 text-sky-700 dark:bg-sky-950 dark:text-sky-300"><Cloud size={21}/></span><div><h3 className="font-extrabold">Comprar / tercerizar · BUY</h3><p className="mob-muted text-xs">Costo de contratar al proveedor.</p></div></div><div className="grid gap-4 sm:grid-cols-2"><Field label={category.externalFixedLabel} value={inputs.externalFixed} onChange={v=>update('externalFixed',v)} currency={inputs.currency} help="Implementación, configuración u otros costos fijos."/><Field label={category.externalVariableLabel} value={inputs.externalVariable} onChange={v=>update('externalVariable',v)} currency={inputs.currency} suffix={`/ ${inputs.unit}`} help="Precio por unidad contratada."/></div><div className="mt-4 rounded-xl bg-sky-50 p-4 dark:bg-sky-950/50"><p className="text-xs font-bold text-sky-800 dark:text-sky-200">TOTAL EXTERNO ESTIMADO</p><p className="mt-1 text-2xl font-black text-sky-800 dark:text-sky-200">{money(results.externalTotal,inputs.currency)}</p><p className="mt-1 text-xs text-sky-700 dark:text-sky-300">Fijo externo + tarifa × demanda</p></div></div>
        </div>
        <div className="mob-soft flex items-start gap-2 rounded-xl border p-4"><Info size={17} className="mt-0.5 shrink-0 text-orange-600"/><p className="mob-muted text-sm leading-relaxed">Importante: los cuatro importes deben corresponder a la misma moneda y al mismo periodo. Los valores sugeridos son ejemplos editables, no cotizaciones de mercado.</p></div>
      </div>}

      {step === 3 && <div className="space-y-5"><div className="flex items-start gap-3 rounded-xl border border-orange-200 bg-orange-50 p-4 text-orange-950 dark:border-orange-900 dark:bg-orange-950/30 dark:text-orange-100"><ShieldCheck size={20} className="mt-0.5 shrink-0 text-orange-600"/><div><p className="font-extrabold">La decisión no depende solo del precio</p><p className="mt-1 text-sm leading-relaxed">Valora cada factor del 1 al 5. Estas respuestas generan alertas y una orientación estratégica independiente del cálculo financiero.</p></div></div><div className="grid gap-4 lg:grid-cols-2">{FACTORS.map(factor=>{const Icon=factor.icon;return <div key={factor.key} className="mob-card rounded-xl border p-4"><div className="mb-3 flex items-start gap-3"><span className="mob-soft rounded-lg border p-2"><Icon size={18}/></span><div className="flex-1"><p className="font-extrabold">{factor.title}</p><p className="mob-muted mt-1 text-xs">{factor.description}</p></div><span className="rounded-lg bg-orange-100 px-2.5 py-1 text-sm font-black text-orange-800">{factors[factor.key] === 'alta' ? 'Alta' : factors[factor.key] === 'media' ? 'Media' : factors[factor.key] === 'baja' ? 'Baja' : factors[factor.key] === 'disponible' ? 'Disponible' : factors[factor.key] === 'limitada' ? 'Limitada' : factors[factor.key] === 'no_disponible' ? 'No disponible' : factors[factor.key] === 'interna' ? 'Interna' : factors[factor.key] === 'externa' ? 'Externa' : 'Similar'}</span></div><select className={fieldClass} value={factors[factor.key]} onChange={e=>setFactors(old=>({...old,[factor.key]:e.target.value}))}>{factor.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select></div>})}</div><div className="mob-soft rounded-xl border p-4"><div className="flex items-center gap-2"><Gauge size={18} className="text-orange-600"/><p className="font-extrabold">Lectura estratégica</p></div><p className="mob-muted mt-2 text-sm leading-relaxed">{strategic.summary}</p><div className="mt-3 flex flex-wrap gap-2">{strategic.alerts.length ? strategic.alerts.map(a=><span key={a.title} className={`rounded-full px-3 py-1.5 text-xs font-bold ${a.tone==='red'?'bg-rose-100 text-rose-800':a.tone==='amber'?'bg-amber-100 text-amber-800':a.tone==='purple'?'bg-purple-100 text-purple-800':'bg-blue-100 text-blue-800'}`}>{a.title}</span>) : <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-800">Sin alertas destacadas</span>}</div></div></div>}

      {step === 4 && <div className="space-y-5"><div className={`rounded-2xl border p-5 sm:p-6 ${results.recommendation==='MAKE'?'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30':results.recommendation==='BUY'?'border-orange-200 bg-orange-50 dark:border-orange-900 dark:bg-orange-950/30':'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30'}`}><div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div><p className="text-xs font-extrabold uppercase tracking-[.16em] text-slate-500">Recomendación financiera preliminar</p><h3 className={`mt-2 text-2xl font-black sm:text-3xl ${results.recommendation==='MAKE'?'text-emerald-800 dark:text-emerald-300':results.recommendation==='BUY'?'text-orange-800 dark:text-orange-300':'text-amber-800 dark:text-amber-300'}`}>{rec.title}</h3><p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-700 dark:text-slate-300">{rec.subtitle} Para {fmt(results.demand)} {inputs.unit}, la diferencia estimada es de <strong>{money(results.difference,inputs.currency)}</strong> durante el periodo {inputs.period.toLowerCase()}.</p></div><span className="rounded-2xl bg-white/70 p-4 text-slate-700 dark:bg-slate-900/60 dark:text-slate-200"><RecommendationIcon size={30}/></span></div></div>
        <div className="grid gap-4 xl:grid-cols-[1.25fr_.75fr]"><div className="mob-card rounded-2xl border p-4 sm:p-5"><div className="mb-4"><h3 className="font-extrabold">Comparación de costos por volumen</h3><p className="mob-muted mt-1 text-sm">Proyección de costos según la cantidad de {inputs.unit}.</p></div><div className="h-[290px] w-full"><ResponsiveContainer width="100%" height="100%"><LineChart data={results.chartData} margin={{top:12,right:16,left:8,bottom:12}}><CartesianGrid strokeDasharray="3 3" stroke="var(--mob-grid,#e2e8f0)"/><XAxis dataKey="volume" stroke="var(--mob-chart,#64748b)" tick={{fontSize:11}} tickFormatter={fmt}/><YAxis stroke="var(--mob-chart,#64748b)" tick={{fontSize:11}} tickFormatter={v=>new Intl.NumberFormat('es-PE',{notation:'compact',maximumFractionDigits:1}).format(v)}/><Tooltip content={tooltip}/><Line type="monotone" dataKey="internal" name="Interno" stroke="#8b5cf6" strokeWidth={2.5} dot={false} activeDot={{r:5}}/><Line type="monotone" dataKey="external" name="Externo" stroke="#f97316" strokeWidth={2.5} dot={false} activeDot={{r:5}}/><ReferenceLine x={results.demand} stroke="#64748b" strokeDasharray="4 4" label={{value:'Demanda',fill:'var(--mob-chart,#64748b)',fontSize:11}}/>{results.breakEven!==null && results.breakEven<=Math.max(...results.chartData.map(d=>d.volume)) && <ReferenceLine x={results.breakEven} stroke="#eab308" strokeDasharray="4 4" label={{value:'Equilibrio',fill:'#ca8a04',fontSize:11}}/>}</LineChart></ResponsiveContainer></div><div className="mt-3 flex flex-wrap gap-4 text-xs font-semibold"><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-violet-500"/> Interno</span><span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-orange-500"/> Externo</span></div></div>
          <div className="space-y-4"><div className="mob-card rounded-2xl border p-5"><h3 className="font-extrabold">Resumen del escenario</h3><dl className="mt-4 space-y-3 text-sm"><div className="flex justify-between gap-3"><dt className="mob-muted">Actividad</dt><dd className="text-right font-bold">{category.label}</dd></div><div className="flex justify-between gap-3"><dt className="mob-muted">Periodo</dt><dd className="text-right font-bold">{inputs.period}</dd></div><div className="flex justify-between gap-3"><dt className="mob-muted">Demanda</dt><dd className="text-right font-bold">{fmt(results.demand)} {inputs.unit}</dd></div><div className="flex justify-between gap-3"><dt className="mob-muted">Proveedor</dt><dd className="text-right font-bold">{inputs.provider || 'No especificado'}</dd></div><div className="flex justify-between gap-3 border-t pt-3" style={{borderColor:'var(--mob-border)'}}><dt className="mob-muted">Punto de equilibrio</dt><dd className="text-right font-bold">{results.breakEven===null?'No definido':`${fmt(results.breakEven)} ${inputs.unit}`}</dd></div></dl></div><div className="mob-card rounded-2xl border p-5"><h3 className="font-extrabold">Lectura estratégica</h3><p className="mob-muted mt-2 text-sm leading-relaxed">{strategic.summary}</p>{mismatch&&<div className="mt-3 flex gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100"><AlertTriangle size={16} className="shrink-0"/>La alternativa más barata no coincide con la inclinación estratégica. Revisa riesgos, capacidad y calidad antes de decidir.</div>}</div></div></div>
        <button onClick={()=>setShowGuide(v=>!v)} className="mob-soft flex w-full items-center justify-between rounded-xl border p-4 text-left"><span className="flex items-center gap-2 text-sm font-bold"><Info size={17} className="text-orange-600"/> ¿Cómo se calculó?</span>{showGuide?<ChevronUp size={17}/>:<ChevronDown size={17}/>}</button>{showGuide&&<div className="mob-soft rounded-xl border p-4 text-sm"><p className="font-bold">Costo interno = costo fijo interno + costo variable interno × demanda.</p><p className="mob-muted mt-2">Costo externo = costo fijo externo + tarifa del proveedor × demanda. El punto de equilibrio es el volumen en el que ambos costos son iguales, si existe un cruce no negativo.</p><p className="mob-muted mt-2">La recomendación compara los importes calculados; no reemplaza la revisión contractual, operativa, legal o de seguridad.</p></div>}</div>}

      <div className="mt-6 flex flex-col justify-between gap-3 border-t pt-4 sm:flex-row" style={{borderColor:'var(--mob-border)'}}><button disabled={step===1} onClick={()=>setStep(s=>Math.max(1,s-1))} className="mob-card rounded-xl border px-4 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-40"><span className="inline-flex items-center gap-2"><ArrowLeft size={16}/> Anterior</span></button><div className="flex flex-wrap gap-2">{step>1&&<button onClick={()=>setStep(1)} className="mob-card rounded-xl border px-4 py-3 text-sm font-bold">Editar actividad</button>}{step<4?<button onClick={()=>setStep(s=>Math.min(4,s+1))} className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-orange-600">Continuar <ArrowRight size={16} className="ml-1 inline"/></button>:<button onClick={saveAnalysis} className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-extrabold text-white transition hover:bg-orange-600"><Save size={16} className="mr-2 inline"/>Guardar evaluación</button>}</div></div>
    </section>

    <section className={panel}><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><History size={19} className="text-orange-600"/><div><h2 className="font-extrabold">Historial de evaluaciones</h2><p className="mob-muted mt-1 text-xs">Se guarda en este navegador; puedes recuperar o eliminar escenarios.</p></div></div>{history.length>0&&<button onClick={()=>{setHistory([]);setNotice('Historial eliminado.')}} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"><Trash2 size={14}/> Vaciar historial</button>}</div>{history.length===0?<div className="mob-soft rounded-xl border border-dashed p-8 text-center"><History size={28} className="mx-auto text-slate-400"/><p className="mt-3 text-sm font-bold">Aún no hay evaluaciones guardadas.</p><p className="mob-muted mt-1 text-xs">Pulsa “Guardar evaluación” para conservar el resultado.</p></div>:<div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead><tr className="border-b text-xs uppercase tracking-wide text-slate-500" style={{borderColor:'var(--mob-border)'}}><th className="px-3 py-3">Fecha</th><th className="px-3 py-3">Actividad / análisis</th><th className="px-3 py-3">Decisión</th><th className="px-3 py-3">Interno</th><th className="px-3 py-3">Externo</th><th className="px-3 py-3">Acciones</th></tr></thead><tbody>{history.map(h=><tr key={h.id} className="border-b last:border-0" style={{borderColor:'var(--mob-border)'}}><td className="mob-muted px-3 py-3 text-xs">{h.date?formatDate(h.date):'Fecha anterior'}</td><td className="px-3 py-3"><p className="font-bold">{h.project || h.nombreProyecto || 'Sin nombre'}</p><p className="mob-muted mt-1 text-xs">{(CATEGORIES[h.category||h.categoria]||CATEGORIES.otro).label}</p></td><td className="px-3 py-3"><span className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${h.recommendation==='MAKE'||h.resultado?.recomendacion==='interno'?'bg-emerald-100 text-emerald-800':h.recommendation==='EQUAL'||h.resultado?.recomendacion==='indiferente'?'bg-amber-100 text-amber-800':'bg-orange-100 text-orange-800'}`}>{h.recommendation==='MAKE'||h.resultado?.recomendacion==='interno'?'MAKE':h.recommendation==='EQUAL'||h.resultado?.recomendacion==='indiferente'?'EQUIVALENTE':'BUY'}</span></td><td className="px-3 py-3 font-semibold">{money(h.internalTotal??h.resultado?.interno??0,h.currency||h.moneda||'PEN')}</td><td className="px-3 py-3 font-semibold">{money(h.externalTotal??h.resultado?.externo??0,h.currency||h.moneda||'PEN')}</td><td className="px-3 py-3"><div className="flex gap-2"><button onClick={()=>loadAnalysis(h)} className="rounded-lg bg-orange-50 px-3 py-2 text-xs font-bold text-orange-800 hover:bg-orange-100">Cargar</button><button onClick={()=>setHistory(old=>old.filter(x=>x.id!==h.id))} title="Eliminar" className="rounded-lg border p-2 text-slate-500 hover:text-rose-600" style={{borderColor:'var(--mob-border)'}}><Trash2 size={14}/></button></div></td></tr>)}</tbody></table></div>}</section>

    <p className="mob-muted flex items-start gap-2 text-xs leading-relaxed"><ShieldCheck size={15} className="mt-0.5 shrink-0 text-orange-600"/>Herramienta de apoyo para comparar escenarios. Los costos sugeridos son referenciales y editables; confirma que todas las cifras correspondan a la misma moneda, periodo y alcance.</p>

    {showHistory&&<div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm" onMouseDown={e=>{if(e.target===e.currentTarget)setShowHistory(false)}}><div className="mob-card max-h-[85vh] w-full max-w-2xl overflow-hidden rounded-2xl border shadow-2xl"><div className="flex items-center justify-between border-b p-5" style={{borderColor:'var(--mob-border)'}}><div><h3 className="text-lg font-black">Historial de evaluaciones</h3><p className="mob-muted mt-1 text-sm">Recupera un análisis anterior.</p></div><button onClick={()=>setShowHistory(false)} className="mob-soft rounded-lg border p-2"><X size={18}/></button></div><div className="max-h-[65vh] space-y-3 overflow-y-auto p-5">{history.length===0?<div className="py-10 text-center"><History size={30} className="mx-auto text-slate-400"/><p className="mt-3 font-bold">No hay evaluaciones guardadas.</p></div>:history.map(h=><div key={h.id} className="mob-soft flex flex-col justify-between gap-3 rounded-xl border p-4 sm:flex-row sm:items-center"><div className="min-w-0"><p className="truncate font-extrabold">{h.project||h.nombreProyecto||'Análisis sin nombre'}</p><p className="mob-muted mt-1 text-xs">{h.category?(CATEGORIES[h.category]||CATEGORIES.otro).label:'Evaluación anterior'} · {h.date?formatDate(h.date):'Fecha no disponible'}</p><p className="mt-2 text-sm font-bold">{money(h.internalTotal??h.resultado?.interno??0,h.currency||h.moneda||'PEN')} interno <span className="mob-muted font-normal">vs.</span> {money(h.externalTotal??h.resultado?.externo??0,h.currency||h.moneda||'PEN')} externo</p></div><div className="flex shrink-0 gap-2"><button onClick={()=>loadAnalysis(h)} className="rounded-lg bg-orange-500 px-3 py-2 text-xs font-bold text-white">Cargar</button><button onClick={()=>setHistory(old=>old.filter(x=>x.id!==h.id))} className="mob-card rounded-lg border p-2 text-rose-600"><Trash2 size={15}/></button></div></div>)}</div></div></div>}
  </div>;
}
