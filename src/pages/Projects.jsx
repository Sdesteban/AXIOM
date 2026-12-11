import { useMemo, useRef, useState } from 'react';
import {
  Activity, AlertTriangle, ArrowDownToLine, ArrowUpFromLine, BadgeDollarSign,
  Check, CircleHelp, Clock3, Plus, Save, Trash2, TrendingUp, Wallet
} from 'lucide-react';
import { convertCurrency, formatCurrency } from '../utils/currency';

const STORAGE_KEY = 'axiom-project-control-v1';
const INITIAL = {
  name: 'Take-Two · Módulo de costos AXIOM',
  budget: 90000,
  items: [
    { id: 1, phase: 'Diseño', task: 'Diseño de flujo financiero', role: 'Product designer', plan: 120, actual: 105, rate: 72, progress: 90 },
    { id: 2, phase: 'Desarrollo', task: 'Motor de cálculo de costos', role: 'Desarrollo backend', plan: 260, actual: 250, rate: 96, progress: 75 },
    { id: 3, phase: 'Desarrollo', task: 'Panel de control por proyecto', role: 'Desarrollo frontend', plan: 220, actual: 190, rate: 82, progress: 72 },
    { id: 4, phase: 'Integración', task: 'Importación y validación CSV', role: 'Integración de datos', plan: 130, actual: 115, rate: 88, progress: 80 },
    { id: 5, phase: 'Calidad', task: 'Pruebas y control de calidad', role: 'QA', plan: 180, actual: 125, rate: 58, progress: 55 },
    { id: 6, phase: 'Despliegue', task: 'Documentación y liberación', role: 'Producción', plan: 90, actual: 32, rate: 65, progress: 30 }
  ]
};

const money = (value, currency) => formatCurrency(convertCurrency(value, 'PEN', currency), currency, 0);
const loadProject = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved?.items && Number.isFinite(saved.budget)) return saved;
  } catch { /* Un valor local inválido vuelve a la plantilla de demostración. */ }
  return INITIAL;
};

function parseCSV(text) {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) throw new Error('El archivo no contiene filas de tareas.');
  const parseLine = line => {
    const cells = []; let value = ''; let quoted = false;
    for (let i = 0; i < line.length; i += 1) {
      const char = line[i];
      if (char === '"' && line[i + 1] === '"' && quoted) { value += '"'; i += 1; }
      else if (char === '"') quoted = !quoted;
      else if ((char === ',' || char === ';') && !quoted) { cells.push(value.trim()); value = ''; }
      else value += char;
    }
    cells.push(value.trim());
    return cells;
  };
  const headers = parseLine(lines[0]).map(value => value.toLowerCase().replaceAll(' ', '').replaceAll('_', ''));
  const index = (...names) => headers.findIndex(header => names.includes(header));
  const taskAt = index('tarea', 'task', 'actividad');
  if (taskAt < 0) throw new Error('Incluye una columna tarea o task.');
  const read = (cells, ...names) => {
    const at = index(...names);
    const number = at < 0 ? 0 : Number(cells[at]?.replace(',', '.'));
    return Number.isFinite(number) ? number : 0;
  };
  return lines.slice(1).map((line, idx) => {
    const cells = parseLine(line);
    return {
      id: Date.now() + idx,
      phase: cells[index('fase', 'phase')] || 'Sin fase',
      task: cells[taskAt] || `Tarea ${idx + 1}`,
      role: cells[index('rol', 'role', 'perfil')] || 'Por asignar',
      plan: read(cells, 'horasplan', 'plannedhours', 'estimado'),
      actual: read(cells, 'horasreales', 'actualhours', 'real'),
      rate: read(cells, 'tarifahora', 'hourlyrate', 'tarifa'),
      progress: Math.min(100, Math.max(0, read(cells, 'avance', 'progress', 'porcentaje')))
    };
  }).filter(item => item.task.trim());
}

export default function Projects({ currency = 'PEN' }) {
  const [project, setProject] = useState(loadProject);
  const [saved, setSaved] = useState(Boolean(localStorage.getItem(STORAGE_KEY)));
  const [message, setMessage] = useState('');
  const inputRef = useRef(null);
  const totals = useMemo(() => {
    const planned = project.items.reduce((sum, item) => sum + item.plan * item.rate, 0);
    const actual = project.items.reduce((sum, item) => sum + item.actual * item.rate, 0);
    const earned = project.items.reduce((sum, item) => sum + item.plan * item.rate * item.progress / 100, 0);
    const remaining = project.items.reduce((sum, item) => sum + item.plan * (1 - item.progress / 100) * item.rate, 0);
    const forecast = actual + remaining;
    const hours = project.items.reduce((sum, item) => sum + item.actual, 0);
    return { planned, actual, earned, remaining, forecast, hours, variance: forecast - project.budget,
      progress: planned ? Math.round(earned / planned * 100) : 0,
      utilization: project.budget ? actual / project.budget * 100 : 0 };
  }, [project]);
  const updateItem = (id, field, value) => {
    setProject(current => ({ ...current, items: current.items.map(item => item.id === id
      ? { ...item, [field]: field === 'task' || field === 'phase' || field === 'role' ? value : Math.max(0, Number(value) || 0) }
      : item) }));
    setSaved(false);
  };
  const save = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    setSaved(true);
    setMessage('Cambios guardados en este navegador.');
    window.setTimeout(() => setMessage(''), 3500);
  };
  const addTask = () => {
    setProject(current => ({ ...current, items: [...current.items, {
      id: Date.now(), phase: 'Nueva fase', task: 'Nueva tarea', role: 'Por asignar', plan: 0, actual: 0, rate: 0, progress: 0
    }] }));
    setSaved(false);
  };
  const importFile = async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const items = parseCSV(await file.text()).map(item => ({
        ...item, rate: convertCurrency(item.rate, currency, 'PEN')
      }));
      if (!items.length) throw new Error('No se encontraron tareas válidas.');
      setProject(current => ({ ...current, items }));
      setSaved(false);
      setMessage(`${items.length} tareas cargadas. Guarda para conservar los cambios.`);
    } catch (error) { setMessage(error.message); }
    event.target.value = '';
  };
  const downloadTemplate = () => {
    const csv = 'fase,tarea,rol,horasPlan,horasReales,tarifaHora,avance\nDesarrollo,Ejemplo de tarea,Desarrollo backend,100,40,90,45\n';
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'plantilla_costos_axiom.csv'; anchor.click(); URL.revokeObjectURL(url);
  };
  const forecastUtilization = project.budget ? totals.forecast / project.budget * 100 : 0;
  const displayAmount = amount => convertCurrency(amount, 'PEN', currency);
  const currencyMark = currency === 'PEN' ? 'S/' : '$';
  const alertLevel = totals.utilization >= 100 || forecastUtilization >= 100 ? 'red' : totals.utilization >= 85 || forecastUtilization >= 85 ? 'amber' : 'green';
  const banner = {
    red: ['border-rose-500/30 bg-rose-500/10 text-rose-200', 'Proyección por encima del presupuesto', 'Revisar alcance, tarifas o capacidad antes de aprobar más trabajo.'],
    amber: ['border-amber-500/30 bg-amber-500/10 text-amber-100', 'Presupuesto en zona de alerta preventiva', 'El gasto real o el pronóstico supera el umbral de control del 85%.'],
    green: ['border-emerald-500/30 bg-emerald-500/10 text-emerald-100', 'Proyección dentro del presupuesto', 'El costo estimado al cierre se mantiene dentro del límite definido.']
  }[alertLevel];

  return <div className="animate-fade-in space-y-6">
    <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
      <div>
        <p className="text-[11px] uppercase tracking-[.18em] font-bold text-orange-400 mb-2">Control financiero de producción</p>
        <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">Presupuesto por proyecto</h1>
        <p className="mt-2 text-sm text-slate-400 max-w-2xl">Conecta avance, horas y tarifas para anticipar el costo al cierre de cada proyecto de software.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <input ref={inputRef} type="file" accept=".csv,text/csv" className="hidden" onChange={importFile} />
        <button onClick={downloadTemplate} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-slate-500"><ArrowDownToLine size={15}/>Plantilla CSV</button>
        <button onClick={() => inputRef.current?.click()} className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-blue-400"><ArrowUpFromLine size={15}/>Importar tareas</button>
        <button onClick={save} className="inline-flex items-center gap-2 rounded-lg bg-orange-500 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-orange-950/30 hover:bg-orange-400"><Save size={15}/>{saved ? 'Guardado' : 'Guardar cambios'}</button>
      </div>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-4">
      <div className="rounded-2xl border border-slate-700/80 bg-slate-800/70 p-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400"><Activity size={15} className="text-orange-400"/>Proyecto analizado</div>
        <input aria-label="Nombre del proyecto" value={project.name} onChange={event => { setProject(current => ({ ...current, name: event.target.value })); setSaved(false); }} className="mt-3 w-full bg-transparent text-lg font-bold text-white outline-none border-b border-transparent focus:border-orange-400" />
        <div className="mt-4 flex flex-wrap items-center gap-x-7 gap-y-3 text-xs text-slate-400">
          <label className="flex items-center gap-2">Presupuesto aprobado <span className="text-slate-600">{currencyMark}</span><input aria-label="Presupuesto aprobado" type="number" min="0" step="0.01" value={displayAmount(project.budget).toFixed(2)} onChange={event => { setProject(current => ({ ...current, budget: Math.max(0, convertCurrency(event.target.value, currency, 'PEN')) })); setSaved(false); }} className="w-28 rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-right font-semibold text-white" /></label>
          <span className="inline-flex items-center gap-1.5"><Clock3 size={14} className="text-blue-400"/>{totals.hours.toLocaleString('es-PE')} horas registradas</span>
          <span className="inline-flex items-center gap-1.5"><Check size={14} className="text-emerald-400"/>Avance ponderado {totals.progress}%</span>
        </div>
      </div>
      <div className={`rounded-2xl border px-5 py-4 lg:w-[360px] ${banner[0]}`}>
        <div className="flex gap-3"><AlertTriangle className="mt-0.5 shrink-0" size={18}/><div><p className="text-sm font-bold">{banner[1]}</p><p className="mt-1 text-xs opacity-80">{banner[2]}</p></div></div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-950/40"><div className={`h-full rounded-full ${alertLevel === 'red' ? 'bg-rose-400' : alertLevel === 'amber' ? 'bg-amber-400' : 'bg-emerald-400'}`} style={{ width: `${Math.min(100, totals.utilization)}%` }}/></div>
        <p className="mt-1.5 text-[10px] opacity-75">Real {totals.utilization.toFixed(0)}% · pronóstico {forecastUtilization.toFixed(0)}% del presupuesto · umbral 85%</p>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
      {[
        ['Costo real', money(totals.actual, currency), 'Horas registradas × tarifa por rol', Wallet, 'text-blue-400', 'bg-blue-500/10'],
        ['Costo estimado al cierre', money(totals.forecast, currency), 'Real acumulado + costo pendiente', TrendingUp, totals.variance > 0 ? 'text-rose-400' : 'text-emerald-400', totals.variance > 0 ? 'bg-rose-500/10' : 'bg-emerald-500/10'],
        ['Presupuesto disponible', money(project.budget - totals.actual, currency), 'Saldo sobre el costo ya ejecutado', BadgeDollarSign, 'text-orange-400', 'bg-orange-500/10'],
        ['Desviación proyectada', `${totals.variance > 0 ? '+' : ''}${money(totals.variance, currency)}`, totals.variance > 0 ? 'Sobre el límite aprobado' : 'Bajo el límite aprobado', CircleHelp, totals.variance > 0 ? 'text-rose-400' : 'text-emerald-400', totals.variance > 0 ? 'bg-rose-500/10' : 'bg-emerald-500/10']
      ].map(([label, value, help, Icon, color, bg]) => <div key={label} className="rounded-xl border border-slate-700/80 bg-slate-800/70 p-4"><div className="flex items-center justify-between"><span className="text-xs font-medium text-slate-400">{label}</span><span className={`grid h-8 w-8 place-items-center rounded-lg ${bg} ${color}`}><Icon size={16}/></span></div><p className="mt-3 text-xl font-black tracking-tight text-white">{value}</p><p className="mt-1 text-[10px] text-slate-500">{help}</p></div>)}
    </div>

    <section className="overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-800/70">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700/70 px-5 py-4">
        <div><h2 className="text-base font-bold text-white">Detalle de costos y avance</h2><p className="mt-1 text-xs text-slate-400">Edita estimaciones y registros para ver el impacto inmediato en el pronóstico.</p></div>
        <button onClick={addTask} className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-orange-400"><Plus size={15}/>Agregar tarea</button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1050px] text-left text-xs">
          <thead className="bg-slate-900/70 text-[10px] uppercase tracking-wider text-slate-500"><tr>{['Fase y tarea','Perfil','Horas plan','Horas reales','Tarifa por hora','Avance','Costo real','Proyección'].map(header => <th key={header} className="px-4 py-3 font-bold">{header}</th>)}<th className="px-3 py-3"/></tr></thead>
          <tbody className="divide-y divide-slate-700/60">{project.items.map(item => {
            const actualCost = item.actual * item.rate;
            const projected = actualCost + item.plan * (1 - item.progress / 100) * item.rate;
            return <tr key={item.id} className="hover:bg-slate-700/20">
              <td className="px-4 py-3"><input aria-label="Fase" value={item.phase} onChange={event => updateItem(item.id, 'phase', event.target.value)} className="mb-1 block w-40 bg-transparent text-[10px] font-bold uppercase tracking-wide text-orange-400 outline-none"/><input aria-label="Tarea" value={item.task} onChange={event => updateItem(item.id, 'task', event.target.value)} className="w-52 bg-transparent font-semibold text-slate-100 outline-none focus:text-white"/></td>
              <td className="px-4 py-3"><input aria-label="Perfil" value={item.role} onChange={event => updateItem(item.id, 'role', event.target.value)} className="w-36 bg-transparent text-slate-300 outline-none"/></td>
              {['plan','actual','rate','progress'].map(field => <td key={field} className="px-4 py-3"><input aria-label={{plan:'Horas plan',actual:'Horas reales',rate:'Tarifa por hora',progress:'Avance'}[field]} type="number" min="0" max={field === 'progress' ? 100 : undefined} step={field === 'rate' ? '0.01' : '1'} value={field === 'rate' ? displayAmount(item.rate).toFixed(2) : item[field]} onChange={event => updateItem(item.id, field, field === 'rate' ? convertCurrency(event.target.value, currency, 'PEN') : event.target.value)} className="w-[76px] rounded-md border border-slate-700/80 bg-slate-950/70 px-2 py-1.5 text-right text-slate-200 outline-none focus:border-blue-400"/>{field === 'progress' ? <span className="ml-1 text-slate-500">%</span> : null}</td>)}
              <td className="px-4 py-3 font-semibold text-slate-200">{money(actualCost, currency)}</td><td className={`px-4 py-3 font-semibold ${projected > item.plan * item.rate ? 'text-amber-300' : 'text-slate-200'}`}>{money(projected, currency)}</td>
              <td className="px-3 py-3"><button aria-label={`Eliminar ${item.task}`} onClick={() => { setProject(current => ({ ...current, items: current.items.filter(row => row.id !== item.id) })); setSaved(false); }} className="rounded p-1.5 text-slate-600 hover:bg-rose-500/10 hover:text-rose-400"><Trash2 size={14}/></button></td>
            </tr>;
          })}</tbody>
          <tfoot className="border-t border-slate-700 bg-slate-900/40 font-bold text-white"><tr><td className="px-4 py-3" colSpan="2">Totales del proyecto</td><td className="px-4 py-3">{project.items.reduce((sum, item) => sum + item.plan, 0).toLocaleString('es-PE')} h</td><td className="px-4 py-3">{totals.hours.toLocaleString('es-PE')} h</td><td className="px-4 py-3">—</td><td className="px-4 py-3">{totals.progress}%</td><td className="px-4 py-3">{money(totals.actual, currency)}</td><td className="px-4 py-3">{money(totals.forecast, currency)}</td><td/></tr></tfoot>
        </table>
      </div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-t border-slate-700/70 px-5 py-3 text-[10px] text-slate-500"><span>Pronóstico por tarea: costo real más horas plan pendientes según avance reportado, valorizadas a la tarifa asignada.</span><span className="inline-flex items-center gap-1"><CircleHelp size={12}/>Estimación de gestión, no sustituye la aprobación contable.</span></div>
    </section>

    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3 text-xs text-blue-100/80"><span><strong className="text-blue-200">Moneda de visualización: {currency}.</strong> Las cifras se convierten desde PEN con una tasa fija de referencia de 1 USD = S/ 3.442. Para contabilidad, registra y aprueba la moneda y tasa aplicables al proyecto.</span><span className="shrink-0">{message || (saved ? 'Último guardado local confirmado' : 'Hay cambios sin guardar')}</span></div>
  </div>;
}
