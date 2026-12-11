
import { useMemo, useRef, useState } from 'react';
import {
  DollarSign,
  AlertCircle,
  Package,
  Monitor,
  Workflow,
  Scale,
  Plus,
  Trash2,
  Upload,
  FileSpreadsheet,
  ClipboardList,
  Clock,
  CheckCircle,
  Info,
  BriefcaseBusiness,
  Calculator
} from 'lucide-react';

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { convertCurrency, formatCurrency } from '../utils/currency';

const DATOS_PROCESOS = {
  unidadesTerminadas: 600,
  unidadesMaterialesProceso: 200,
  unidadesConversionProceso: 100,
  costoMateriales: 4000,
  costoConversion: 5600
};

const formatearNumero = (valor) =>
  new Intl.NumberFormat('es-PE', {
    maximumFractionDigits: 2
  }).format(Number(valor) || 0);

const calcularOrden = (orden) => {
  const horasTotales = orden.tareas.reduce(
    (total, tarea) => total + Math.max(0, Number(tarea.horas) || 0),
    0
  );

  const manoObra = orden.tareas.reduce(
    (total, tarea) =>
      total +
      Math.max(0, Number(tarea.horas) || 0) *
      Math.max(0, Number(tarea.tarifa) || 0),
    0
  );

  const materiales = Math.max(0, Number(orden.materiales) || 0);
  const tasaCIF = Math.max(0, Number(orden.tasaCIF) || 0);
  const cif = horasTotales * tasaCIF;
  const costoTotal = materiales + manoObra + cif;

  const unidades = Math.max(0, Number(orden.unidades) || 0);
  const costoUnitario = unidades > 0 ? costoTotal / unidades : 0;

  const precioVenta = Math.max(0, Number(orden.precioVenta) || 0);
  const ingresoTotal = precioVenta * unidades;
  const utilidad = ingresoTotal - costoTotal;

  return {
    horasTotales,
    manoObra,
    materiales,
    cif,
    costoTotal,
    costoUnitario,
    ingresoTotal,
    utilidad,
    margen: ingresoTotal > 0 ? (utilidad / ingresoTotal) * 100 : 0
  };
};

const calcularProcesos = (datos) => {
  const unidadesMateriales =
    datos.unidadesTerminadas + datos.unidadesMaterialesProceso;

  const unidadesConversion =
    datos.unidadesTerminadas + datos.unidadesConversionProceso;

  const tasaMateriales =
    unidadesMateriales > 0
      ? datos.costoMateriales / unidadesMateriales
      : 0;

  const tasaConversion =
    unidadesConversion > 0
      ? datos.costoConversion / unidadesConversion
      : 0;

  const costoTerminado =
    datos.unidadesTerminadas * tasaMateriales +
    datos.unidadesTerminadas * tasaConversion;

  const costoProceso =
    datos.unidadesMaterialesProceso * tasaMateriales +
    datos.unidadesConversionProceso * tasaConversion;

  return {
    unidadesMateriales,
    unidadesConversion,
    tasaMateriales,
    tasaConversion,
    costoTotal: datos.costoMateriales + datos.costoConversion,
    costoTerminado,
    costoProceso,
    costoUnitario: tasaMateriales + tasaConversion
  };
};

const interpretarCSV = (texto) => {
  const lineas = texto
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter(linea => linea.trim());

  if (lineas.length < 2) {
    throw new Error('El archivo no contiene registros suficientes.');
  }

  const separarFila = (linea) => {
    const valores = [];
    let actual = '';
    let comillas = false;

    for (let i = 0; i < linea.length; i++) {
      const caracter = linea[i];

      if (caracter === '"') {
        if (comillas && linea[i + 1] === '"') {
          actual += '"';
          i++;
        } else {
          comillas = !comillas;
        }
      } else if ((caracter === ',' || caracter === ';') && !comillas) {
        valores.push(actual.trim());
        actual = '';
      } else {
        actual += caracter;
      }
    }

    valores.push(actual.trim());
    return valores;
  };

  const encabezados = separarFila(lineas[0]).map(h =>
    h.trim().toLowerCase().replace(/[\s_-]+/g, '')
  );

  const buscarColumna = (...nombres) =>
    encabezados.findIndex(h => nombres.includes(h));

  const columnas = {
    issue: buscarColumna('issue', 'key', 'clave', 'id'),
    summary: buscarColumna('summary', 'resumen', 'tarea'),
    assignee: buscarColumna('assignee', 'responsable', 'usuario'),
    hours: buscarColumna('hours', 'horas', 'horasreales'),
    rate: buscarColumna('hourlyrate', 'tarifahora', 'tarifa', 'costeperhour')
  };

  if (columnas.hours === -1) {
    throw new Error('No se encontró la columna obligatoria "hours".');
  }

  return lineas.slice(1).map((linea, index) => {
    const valores = separarFila(linea);

    const numeroHoras = Number(
      String(valores[columnas.hours] || '0').replace(',', '.')
    );

    const tarifa =
      columnas.rate >= 0
        ? Number(String(valores[columnas.rate] || '0').replace(',', '.'))
        : 0;

    if (!Number.isFinite(numeroHoras) || numeroHoras < 0) {
      throw new Error(`Horas inválidas en la fila ${index + 2}.`);
    }

    if (!Number.isFinite(tarifa) || tarifa < 0) {
      throw new Error(`Tarifa inválida en la fila ${index + 2}.`);
    }

    return {
      id: Date.now() + index,
      issue: columnas.issue >= 0 ? valores[columnas.issue] : `TAREA-${index + 1}`,
      nombre: columnas.summary >= 0 ? valores[columnas.summary] : 'Tarea importada',
      responsable: columnas.assignee >= 0 ? valores[columnas.assignee] : 'Sin asignar',
      horas: numeroHoras,
      tarifa
    };
  });
};

function Indicador({ titulo, valor, descripcion, icono: Icono, color = 'blue' }) {
  const colores = {
    blue: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    green: 'text-green-400 bg-green-500/10 border-green-500/20',
    yellow: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
    purple: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
    red: 'text-red-400 bg-red-500/10 border-red-500/20'
  };

  return (
    <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 shadow-lg min-w-0">
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-slate-400 text-sm font-medium">{titulo}</span>
        <div className={`p-2 rounded-lg border ${colores[color]}`}>
          <Icono size={18} />
        </div>
      </div>

      <div className="text-2xl lg:text-3xl font-bold text-white break-words">
        {valor}
      </div>

      {descripcion && (
        <p className="text-xs text-slate-500 mt-2">{descripcion}</p>
      )}
    </div>
  );
}

function Campo({
  label,
  value,
  onChange,
  type = 'number',
  prefix,
  min = 0,
  step = '0.01',
  readOnly = false
}) {
  return (
    <div>
      <label className="block text-sm text-slate-300 mb-1">{label}</label>

      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">
            {prefix}
          </span>
        )}

        <input
          type={type}
          min={min}
          step={step}
          value={value}
          readOnly={readOnly}
          onChange={onChange}
          className={`w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white outline-none focus:border-blue-500 ${
            prefix ? 'pl-8' : ''
          } ${readOnly ? 'opacity-60 cursor-not-allowed' : ''}`}
        />
      </div>
    </div>
  );
}

function SeccionTitulo({ titulo, descripcion, icono: Icono }) {
  return (
    <div className="mb-6">
      <h3 className="text-xl font-bold text-white flex items-center gap-2">
        <Icono className="text-blue-400" size={22} />
        {titulo}
      </h3>

      <p className="text-slate-400 text-sm mt-1">{descripcion}</p>
    </div>
  );
}

export default function Costeo({ currency = 'PEN' }) {
  const formatearSoles = valor => formatCurrency(convertCurrency(valor, 'PEN', currency), currency, 2);
  const mostrarImporte = valor => Number(convertCurrency(valor, 'PEN', currency).toFixed(2));
  const leerImporte = valor => convertCurrency(valor, currency, 'PEN');
  const prefijoMoneda = currency === 'USD' ? '$' : 'S/';
  const [seccion, setSeccion] = useState('ordenes');

  const [orden, setOrden] = useState({
    nombre: 'Take Two: Sprint V.2.4 - Módulo AI',
    codigo: 'ORD-001',
    unidades: 1,
    materiales: 0,
    tasaCIF: 0,
    precioVenta: 0,
    tareas: []
  });

  const [procesos, setProcesos] = useState(DATOS_PROCESOS);

  const [mensajeCSV, setMensajeCSV] = useState('');
  const [errorCSV, setErrorCSV] = useState(false);
  const [fuenteOrden, setFuenteOrden] = useState('manual');

  const archivoRef = useRef(null);

  const resultadoOrden = useMemo(
    () => calcularOrden(orden),
    [orden]
  );

  const resultadoProcesos = useMemo(
    () => calcularProcesos(procesos),
    [procesos]
  );

  const datosDistribucionProcesos = [
    {
      nombre: 'Producción terminada',
      valor: resultadoProcesos.costoTerminado
    },
    {
      nombre: 'Producción en proceso',
      valor: resultadoProcesos.costoProceso
    }
  ];

  const actualizarOrden = (campo, valor) => {
    setOrden(prev => ({
      ...prev,
      [campo]: valor
    }));
  };

  const actualizarProceso = (campo, valor) => {
    setProcesos(prev => ({
      ...prev,
      [campo]: Math.max(0, Number(valor) || 0)
    }));
  };

  const agregarTarea = () => {
    setOrden(prev => ({
      ...prev,
      tareas: [
        ...prev.tareas,
        {
          id: Date.now(),
          issue: '',
          nombre: '',
          responsable: '',
          horas: 0,
          tarifa: 0
        }
      ]
    }));
  };

  const actualizarTarea = (id, campo, valor) => {
    setOrden(prev => ({
      ...prev,
      tareas: prev.tareas.map(tarea =>
        tarea.id === id
          ? {
              ...tarea,
              [campo]:
                campo === 'horas' || campo === 'tarifa'
                  ? Math.max(0, Number(valor) || 0)
                  : valor
            }
          : tarea
      )
    }));
  };

  const eliminarTarea = (id) => {
    setOrden(prev => ({
      ...prev,
      tareas: prev.tareas.filter(tarea => tarea.id !== id)
    }));
  };

  const importarCSV = async (evento) => {
    const archivo = evento.target.files?.[0];

    if (!archivo) return;

    try {
      const texto = await archivo.text();
      const registros = interpretarCSV(texto);

      setOrden(prev => ({
        ...prev,
        tareas: registros.map(registro => ({ ...registro, tarifa: leerImporte(registro.tarifa) }))
      }));

      setFuenteOrden('csv');
      setMensajeCSV(`${registros.length} registros importados correctamente.`);
      setErrorCSV(false);
    } catch (error) {
      setMensajeCSV(error.message || 'No se pudo procesar el archivo.');
      setErrorCSV(true);
    }

    evento.target.value = '';
  };

  const descargarPlantilla = () => {
    const contenido = [
      'issue,summary,assignee,hours,hourlyRate',
      'AX-001,Desarrollo de módulo,Desarrollador 1,8,25',
      'AX-002,Pruebas del módulo,Desarrollador 2,5,20'
    ].join('\n');

    const archivo = new Blob([contenido], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(archivo);
    const enlace = document.createElement('a');

    enlace.href = url;
    enlace.download = 'plantilla_jira_axiom.csv';
    enlace.click();

    URL.revokeObjectURL(url);
  };

  const restablecerOrden = () => {
    setOrden({
      nombre: 'Take Two: Sprint V.2.4 - Módulo AI',
      codigo: 'ORD-001',
      unidades: 1,
      materiales: 0,
      tasaCIF: 0,
      precioVenta: 0,
      tareas: []
    });

    setFuenteOrden('manual');
    setMensajeCSV('');
    setErrorCSV(false);
  };

  const botones = [
    {
      id: 'ordenes',
      nombre: 'Costeo por órdenes',
      icono: ClipboardList
    },
    {
      id: 'procesos',
      nombre: 'Costeo por procesos',
      icono: Workflow
    }
  ];

  return (
    <div className="animate-fade-in space-y-7">

      <header>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-white flex items-center gap-3">
              <Scale className="text-blue-500" size={32} />
              Gestión de Costos AXIOM
            </h2>

            <p className="text-slate-400 mt-2">
              Administración y cálculo de costos por órdenes y procesos de producción.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-lg px-3 py-2">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            <span className="text-xs text-slate-300">Módulo de costeo</span>
          </div>
        </div>
      </header>

      <nav className="flex flex-wrap gap-2 border-b border-slate-700 pb-4">
        {botones.map(boton => {
          const Icono = boton.icono;
          const activo = seccion === boton.id;

          return (
            <button
              key={boton.id}
              onClick={() => setSeccion(boton.id)}
              className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-semibold transition-all ${
                activo
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                  : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              <Icono size={17} />
              {boton.nombre}
            </button>
          );
        })}
      </nav>

      {seccion === 'ordenes' && (
        <div className="space-y-6">

          <div className="flex flex-wrap items-center justify-between gap-3">
            <SeccionTitulo
              titulo="Costeo por órdenes de trabajo"
              descripcion="Acumulación de materiales, mano de obra y costos indirectos por proyecto específico."
              icono={ClipboardList}
            />

            <div className="flex gap-2">
              <button
                onClick={descargarPlantilla}
                className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-3 py-2 rounded-lg text-sm"
              >
                <FileSpreadsheet size={16} />
                Plantilla CSV
              </button>

              <button
                onClick={restablecerOrden}
                className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-3 py-2 rounded-lg text-sm"
              >
                <Monitor size={16} />
                Restablecer
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">

            <div className="xl:col-span-2 space-y-6">

              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-5">
                <div className="flex justify-between items-center gap-3 border-b border-slate-700 pb-3">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <BriefcaseBusiness size={19} className="text-blue-400" />
                    Identificación de la orden
                  </h3>

                  <span className="text-xs bg-blue-500/10 text-blue-400 px-2 py-1 rounded">
                    {orden.codigo}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-slate-300 mb-1">
                      Nombre del proyecto
                    </label>

                    <input
                      value={orden.nombre}
                      onChange={e => actualizarOrden('nombre', e.target.value)}
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-white outline-none focus:border-blue-500"
                    />
                  </div>

                  <Campo
                    label="Código de orden"
                    type="text"
                    value={orden.codigo}
                    onChange={e => actualizarOrden('codigo', e.target.value)}
                  />

                  <Campo
                    label="Unidades del entregable"
                    value={orden.unidades}
                    onChange={e => actualizarOrden('unidades', e.target.value)}
                    step="1"
                  />

                  <Campo
                    label={`Materiales directos / recursos asignados (${prefijoMoneda})`}
                    value={mostrarImporte(orden.materiales)}
                    onChange={e => actualizarOrden('materiales', leerImporte(e.target.value))}
                    prefix={prefijoMoneda}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Campo
                    label={`Tasa CIF por hora de trabajo (${prefijoMoneda})`}
                    value={mostrarImporte(orden.tasaCIF)}
                    onChange={e => actualizarOrden('tasaCIF', leerImporte(e.target.value))}
                    prefix={prefijoMoneda}
                  />

                  <Campo
                    label={`Precio de venta por unidad (${prefijoMoneda})`}
                    value={mostrarImporte(orden.precioVenta)}
                    onChange={e => actualizarOrden('precioVenta', leerImporte(e.target.value))}
                    prefix={prefijoMoneda}
                  />
                </div>

                <div className="bg-slate-900/70 border border-slate-700 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-blue-400 mb-2">
                    <Calculator size={17} />
                    <span className="font-semibold text-sm">
                      Cálculo de costos indirectos
                    </span>
                  </div>

                  <p className="text-sm text-slate-400">
                    Los CIF se aplican multiplicando las horas reales de
                    trabajo por la tasa de aplicación definida para la orden.
                  </p>

                  <p className="text-white font-mono mt-2">
                    {formatearNumero(resultadoOrden.horasTotales)} horas ×{' '}
                    {formatearSoles(orden.tasaCIF)} ={' '}
                    {formatearSoles(resultadoOrden.cif)}
                  </p>
                </div>
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">

                <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Clock size={19} className="text-green-400" />
                      Registro de tareas y mano de obra
                    </h3>

                    <p className="text-xs text-slate-500 mt-1">
                      Cada registro representa trabajo asignado a esta orden.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <input
                      ref={archivoRef}
                      type="file"
                      accept=".csv,text/csv"
                      onChange={importarCSV}
                      className="hidden"
                    />

                    <button
                      onClick={() => archivoRef.current?.click()}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-3 py-2 rounded-lg text-sm"
                    >
                      <Upload size={16} />
                      Importar CSV
                    </button>

                    <button
                      onClick={agregarTarea}
                      className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 text-white px-3 py-2 rounded-lg text-sm"
                    >
                      <Plus size={16} />
                      Agregar
                    </button>
                  </div>
                </div>

                {mensajeCSV && (
                  <div className={`mb-4 p-3 rounded-lg text-sm flex items-center gap-2 ${
                    errorCSV
                      ? 'bg-red-900/20 border border-red-500/30 text-red-300'
                      : 'bg-green-900/20 border border-green-500/30 text-green-300'
                  }`}>
                    {errorCSV ? <AlertCircle size={17} /> : <CheckCircle size={17} />}
                    {mensajeCSV}
                  </div>
                )}

                <div className="flex items-center gap-2 mb-4 text-xs text-slate-400">
                  <span className={`w-2 h-2 rounded-full ${
                    fuenteOrden === 'csv' ? 'bg-green-400' : 'bg-blue-400'
                  }`} />

                  {fuenteOrden === 'csv'
                    ? 'Registros importados desde archivo CSV'
                    : 'Registro manual de tareas'}
                </div>

                {orden.tareas.length === 0 ? (
                  <div className="text-center py-10 border border-dashed border-slate-700 rounded-xl">
                    <FileSpreadsheet size={32} className="text-slate-600 mx-auto mb-3" />

                    <p className="text-slate-300 font-medium">
                      No hay tareas registradas
                    </p>

                    <p className="text-slate-500 text-xs mt-1">
                      Importa un CSV de Jira o agrega las tareas manualmente.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm min-w-[750px]">
                      <thead>
                        <tr className="text-slate-400 border-b border-slate-700 text-left">
                          <th className="py-3 pr-3">Clave</th>
                          <th className="py-3 pr-3">Tarea</th>
                          <th className="py-3 pr-3">Responsable</th>
                          <th className="py-3 pr-3">Horas</th>
                          <th className="py-3 pr-3">Tarifa/h</th>
                          <th className="py-3 pr-3">Costo MOD</th>
                          <th className="py-3">Acción</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-700">
                        {orden.tareas.map(tarea => (
                          <tr key={tarea.id}>
                            <td className="py-3 pr-3">
                              <input
                                value={tarea.issue}
                                onChange={e => actualizarTarea(tarea.id, 'issue', e.target.value)}
                                className="w-24 bg-slate-900 border border-slate-700 rounded p-2 text-blue-400"
                              />
                            </td>

                            <td className="py-3 pr-3">
                              <input
                                value={tarea.nombre}
                                onChange={e => actualizarTarea(tarea.id, 'nombre', e.target.value)}
                                className="w-40 bg-slate-900 border border-slate-700 rounded p-2 text-white"
                              />
                            </td>

                            <td className="py-3 pr-3">
                              <input
                                value={tarea.responsable}
                                onChange={e => actualizarTarea(tarea.id, 'responsable', e.target.value)}
                                className="w-32 bg-slate-900 border border-slate-700 rounded p-2 text-white"
                              />
                            </td>

                            <td className="py-3 pr-3">
                              <input
                                type="number"
                                min="0"
                                step="0.25"
                                value={tarea.horas}
                                onChange={e => actualizarTarea(tarea.id, 'horas', e.target.value)}
                                className="w-20 bg-slate-900 border border-slate-700 rounded p-2 text-white"
                              />
                            </td>

                            <td className="py-3 pr-3">
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={mostrarImporte(tarea.tarifa)}
                                onChange={e => actualizarTarea(tarea.id, 'tarifa', leerImporte(e.target.value))}
                                className="w-24 bg-slate-900 border border-slate-700 rounded p-2 text-white"
                              />
                            </td>

                            <td className="py-3 pr-3 text-green-400 font-mono">
                              {formatearSoles(tarea.horas * tarea.tarifa)}
                            </td>

                            <td className="py-3">
                              <button
                                onClick={() => eliminarTarea(tarea.id)}
                                className="text-red-400 hover:text-red-300 p-2"
                                title="Eliminar tarea"
                              >
                                <Trash2 size={17} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="mt-5 pt-4 border-t border-slate-700 flex flex-wrap justify-between gap-2 text-sm">
                  <span className="text-slate-400">
                    Total de horas registradas
                  </span>

                  <span className="text-white font-bold font-mono">
                    {formatearNumero(resultadoOrden.horasTotales)} h
                  </span>
                </div>

                <div className="flex flex-wrap justify-between gap-2 text-sm mt-2">
                  <span className="text-slate-400">
                    Mano de obra directa acumulada
                  </span>

                  <span className="text-green-400 font-bold font-mono">
                    {formatearSoles(resultadoOrden.manoObra)}
                  </span>
                </div>

              </div>
            </div>

            <div className="space-y-5">

              <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
                <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <Scale size={19} className="text-blue-400" />
                  Hoja de costos
                </h3>

                <div className="space-y-4">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400 text-sm">Materiales directos</span>
                    <span className="text-white font-mono">
                      {formatearSoles(resultadoOrden.materiales)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400 text-sm">Mano de obra directa</span>
                    <span className="text-white font-mono">
                      {formatearSoles(resultadoOrden.manoObra)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-2">
                    <span className="text-slate-400 text-sm">Costos indirectos</span>
                    <span className="text-white font-mono">
                      {formatearSoles(resultadoOrden.cif)}
                    </span>
                  </div>

                  <div className="pt-4 border-t border-slate-700">
                    <div className="text-slate-400 text-sm mb-1">
                      Costo total de la orden
                    </div>

                    <div className="text-3xl font-bold text-blue-400">
                      {formatearSoles(resultadoOrden.costoTotal)}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-700 flex justify-between">
                    <span className="text-slate-400 text-sm">Costo unitario</span>

                    <span className="text-white font-bold">
                      {formatearSoles(resultadoOrden.costoUnitario)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
                <h3 className="text-lg font-bold text-white mb-4">
                  Rentabilidad de la orden
                </h3>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Ingresos proyectados</span>
                    <span className="text-white font-mono">
                      {formatearSoles(resultadoOrden.ingresoTotal)}
                    </span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Costo total</span>
                    <span className="text-white font-mono">
                      {formatearSoles(resultadoOrden.costoTotal)}
                    </span>
                  </div>

                  <div className="border-t border-slate-700 pt-3">
                    <span className="text-slate-400 text-sm">
                      Utilidad proyectada
                    </span>

                    <div className={`text-2xl font-bold mt-1 ${
                      resultadoOrden.utilidad >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {formatearSoles(resultadoOrden.utilidad)}
                    </div>
                  </div>

                  {resultadoOrden.ingresoTotal > 0 && (
                    <div className="text-sm text-slate-400">
                      Margen de rentabilidad:
                      <strong className="text-white ml-2">
                        {resultadoOrden.margen.toFixed(2)}%
                      </strong>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-blue-900/20 border border-blue-500/30 rounded-xl p-4">
                <h4 className="text-blue-400 font-bold text-sm mb-2 flex gap-2 items-center">
                  <Info size={16} />
                  Fuente de información
                </h4>

                <p className="text-xs text-blue-200 leading-relaxed">
                  Las tareas y horas se ingresan manualmente o mediante
                  un CSV exportado de Jira. Las tarifas por hora y la tasa
                  CIF deben ser proporcionadas por la empresa.
                  No se está simulando una conexión activa con Jira.
                </p>
              </div>

            </div>
          </div>

        </div>
      )}

      {seccion === 'procesos' && (
        <div className="space-y-6">

          <SeccionTitulo
            titulo="Costeo por procesos"
            descripcion="Cálculo de unidades equivalentes, tasas de costo y asignación entre producción terminada y en proceso."
            icono={Workflow}
          />

          <div className="bg-blue-900/20 border border-blue-500/30 rounded-xl p-4 flex gap-3">
            <Info className="text-blue-400 shrink-0" size={20} />

            <p className="text-sm text-blue-200">
              Datos iniciales tomados del reporte de TakeTwo.
              Puedes modificar las cantidades para observar cómo cambian
              los costos y su distribución.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 space-y-5">
              <h3 className="text-lg font-bold text-white">
                Datos de producción
              </h3>

              <div>
                <h4 className="text-sm text-blue-400 font-bold mb-3">
                  Unidades de producción
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Campo
                    label="Unidades terminadas"
                    value={procesos.unidadesTerminadas}
                    onChange={e => actualizarProceso('unidadesTerminadas', e.target.value)}
                    step="1"
                  />

                  <Campo
                    label="En proceso - Materiales"
                    value={procesos.unidadesMaterialesProceso}
                    onChange={e => actualizarProceso('unidadesMaterialesProceso', e.target.value)}
                    step="1"
                  />

                  <Campo
                    label="En proceso - Conversión"
                    value={procesos.unidadesConversionProceso}
                    onChange={e => actualizarProceso('unidadesConversionProceso', e.target.value)}
                    step="1"
                  />
                </div>
              </div>

              <div className="border-t border-slate-700 pt-5">
                <h4 className="text-sm text-green-400 font-bold mb-3">
                  Costos acumulados
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Campo
                    label={`Costo de materiales (${prefijoMoneda})`}
                    value={mostrarImporte(procesos.costoMateriales)}
                    onChange={e => actualizarProceso('costoMateriales', leerImporte(e.target.value))}
                    prefix={prefijoMoneda}
                  />

                  <Campo
                    label={`Costo de conversión (${prefijoMoneda})`}
                    value={mostrarImporte(procesos.costoConversion)}
                    onChange={e => actualizarProceso('costoConversion', leerImporte(e.target.value))}
                    prefix={prefijoMoneda}
                  />
                </div>
              </div>

              <button
                onClick={() => setProcesos(DATOS_PROCESOS)}
                className="w-full bg-slate-700 hover:bg-slate-600 text-white py-2.5 rounded-lg text-sm font-medium"
              >
                Restablecer datos de Jira
              </button>
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-5">
                Cálculo de unidades equivalentes
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[480px]">
                  <thead>
                    <tr className="text-slate-400 border-b border-slate-700 text-left">
                      <th className="py-3">Elemento</th>
                      <th className="py-3 text-right">Terminadas</th>
                      <th className="py-3 text-right">En proceso</th>
                      <th className="py-3 text-right">Total</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-700">
                    <tr>
                      <td className="py-4 text-white">Materiales</td>
                      <td className="py-4 text-right text-slate-300">
                        {formatearNumero(procesos.unidadesTerminadas)}
                      </td>
                      <td className="py-4 text-right text-slate-300">
                        {formatearNumero(procesos.unidadesMaterialesProceso)}
                      </td>
                      <td className="py-4 text-right font-bold text-blue-400">
                        {formatearNumero(resultadoProcesos.unidadesMateriales)}
                      </td>
                    </tr>

                    <tr>
                      <td className="py-4 text-white">Conversión</td>
                      <td className="py-4 text-right text-slate-300">
                        {formatearNumero(procesos.unidadesTerminadas)}
                      </td>
                      <td className="py-4 text-right text-slate-300">
                        {formatearNumero(procesos.unidadesConversionProceso)}
                      </td>
                      <td className="py-4 text-right font-bold text-green-400">
                        {formatearNumero(resultadoProcesos.unidadesConversion)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-6 border-t border-slate-700 pt-5">
                <h4 className="text-white font-semibold mb-4">
                  Tasas de costo unitario
                </h4>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-900 rounded-lg p-4">
                    <span className="text-xs text-slate-400">Materiales</span>

                    <div className="text-2xl font-bold text-blue-400 mt-1">
                      {formatearSoles(resultadoProcesos.tasaMateriales)}
                    </div>

                    <span className="text-xs text-slate-500">
                      Por unidad equivalente
                    </span>
                  </div>

                  <div className="bg-slate-900 rounded-lg p-4">
                    <span className="text-xs text-slate-400">Conversión</span>

                    <div className="text-2xl font-bold text-green-400 mt-1">
                      {formatearSoles(resultadoProcesos.tasaConversion)}
                    </div>

                    <span className="text-xs text-slate-500">
                      Por unidad equivalente
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex justify-between items-center bg-blue-900/20 border border-blue-500/30 rounded-lg p-4">
                  <span className="text-blue-200 text-sm">
                    Costo unitario equivalente
                  </span>

                  <span className="text-2xl text-white font-bold">
                    {formatearSoles(resultadoProcesos.costoUnitario)}
                  </span>
                </div>
              </div>
            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

            <Indicador
              titulo="Costo total acumulado"
              valor={formatearSoles(resultadoProcesos.costoTotal)}
              descripcion="Materiales + conversión"
              icono={DollarSign}
              color="blue"
            />

            <Indicador
              titulo="Costo de producción terminada"
              valor={formatearSoles(resultadoProcesos.costoTerminado)}
              descripcion="Asignado a unidades terminadas"
              icono={Package}
              color="green"
            />

            <Indicador
              titulo="Costo de producción en proceso"
              valor={formatearSoles(resultadoProcesos.costoProceso)}
              descripcion="Asignado a unidades pendientes"
              icono={Workflow}
              color="yellow"
            />

          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-5">
                Asignación de costos
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-700 text-slate-400 text-left">
                      <th className="py-3">Elemento</th>
                      <th className="py-3 text-right">Terminadas</th>
                      <th className="py-3 text-right">En proceso</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-700">
                    <tr>
                      <td className="py-4 text-white">Materiales</td>
                      <td className="py-4 text-right text-slate-300">
                        {formatearSoles(procesos.unidadesTerminadas * resultadoProcesos.tasaMateriales)}
                      </td>
                      <td className="py-4 text-right text-slate-300">
                        {formatearSoles(procesos.unidadesMaterialesProceso * resultadoProcesos.tasaMateriales)}
                      </td>
                    </tr>

                    <tr>
                      <td className="py-4 text-white">Conversión</td>
                      <td className="py-4 text-right text-slate-300">
                        {formatearSoles(procesos.unidadesTerminadas * resultadoProcesos.tasaConversion)}
                      </td>
                      <td className="py-4 text-right text-slate-300">
                        {formatearSoles(procesos.unidadesConversionProceso * resultadoProcesos.tasaConversion)}
                      </td>
                    </tr>

                    <tr className="border-t-2 border-slate-600">
                      <td className="py-4 font-bold text-white">Total</td>
                      <td className="py-4 text-right font-bold text-green-400">
                        {formatearSoles(resultadoProcesos.costoTerminado)}
                      </td>
                      <td className="py-4 text-right font-bold text-blue-400">
                        {formatearSoles(resultadoProcesos.costoProceso)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-5 flex justify-between items-center border-t border-slate-700 pt-4">
                <span className="text-slate-400 text-sm">
                  Total conciliado
                </span>

                <span className="font-bold text-white text-lg">
                  {formatearSoles(resultadoProcesos.costoTerminado + resultadoProcesos.costoProceso)}
                </span>
              </div>

              <div className={`mt-3 rounded-lg p-3 text-sm flex items-center gap-2 ${
                Math.abs(
                  resultadoProcesos.costoTerminado +
                  resultadoProcesos.costoProceso -
                  resultadoProcesos.costoTotal
                ) < 0.01
                  ? 'bg-green-900/20 text-green-300'
                  : 'bg-red-900/20 text-red-300'
              }`}>
                {Math.abs(
                  resultadoProcesos.costoTerminado +
                  resultadoProcesos.costoProceso -
                  resultadoProcesos.costoTotal
                ) < 0.01
                  ? <CheckCircle size={17} />
                  : <AlertCircle size={17} />}

                {Math.abs(
                  resultadoProcesos.costoTerminado +
                  resultadoProcesos.costoProceso -
                  resultadoProcesos.costoTotal
                ) < 0.01
                  ? 'Los costos asignados coinciden con el costo acumulado.'
                  : 'Existe una diferencia en la distribución de costos.'}
              </div>
            </div>

            <div className="bg-slate-800 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-2">
                Distribución de costos
              </h3>

              <p className="text-xs text-slate-500 mb-4">
                Participación de la producción terminada y en proceso.
              </p>

              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={datosDistribucionProcesos}
                      dataKey="valor"
                      nameKey="nombre"
                      cx="50%"
                      cy="45%"
                      innerRadius={65}
                      outerRadius={105}
                      paddingAngle={4}
                    >
                      <Cell fill="#10b981" />
                      <Cell fill="#3b82f6" />
                    </Pie>

                    <Tooltip
                      formatter={value => formatearSoles(value)}
                      contentStyle={{
                        backgroundColor: '#1e293b',
                        borderColor: '#334155',
                        color: '#fff'
                      }}
                    />

                    <Legend
                      verticalAlign="bottom"
                      wrapperStyle={{ fontSize: '12px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

        </div>
      )}

      <footer className="border-t border-slate-800 pt-5 flex flex-wrap justify-between gap-2 text-xs text-slate-500">
        <span>AXIOM · Sistema de Gestión de Costos</span>
        <span>AlpacaTech · Take-Two Interactive · 2026</span>
      </footer>

    </div>
  );
}
