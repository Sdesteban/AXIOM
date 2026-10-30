
import React, { useState } from 'react';
import {
  LockKeyhole, UserRound, ArrowRight, ShieldCheck, Building2,
  Eye, EyeOff, ChartNoAxesCombined, TrendingUp, Wallet,
  Activity, Sparkles, CircleCheck
} from 'lucide-react';

// Busca los logos por nombre en src/assets sin asumir su extensión.
const alpacaAssets = import.meta.glob('../assets/LOGO_ALPACATECH.*', {
  eager: true,
  query: '?url',
  import: 'default'
});

const ucvAssets = import.meta.glob('../assets/LOGO_UCV.*', {
  eager: true,
  query: '?url',
  import: 'default'
});

const logoAlpaca = Object.values(alpacaAssets)[0];
const logoUCV = Object.values(ucvAssets)[0];

export default function Login({ onLogin, theme = 'light', onToggleTheme }) {
  const [credentials, setCredentials] = useState({
    email: 'cfo@taketwo.com',
    password: 'admin'
  });
  const [empresa, setEmpresa] = useState('Take-Two Interactive');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!credentials.email.trim() || !credentials.password.trim()) {
      setError('Completa tu correo y contraseña para continuar.');
      return;
    }

    setError('');

    onLogin({
      name: 'Gerente Financiero',
      email: credentials.email.trim(),
      role: 'CFO',
      empresa
    });
  };

  return (
    <main className="min-h-screen bg-[#f5f6f8] p-3 font-sans text-slate-900 sm:p-5 lg:p-7">
      <div className="mx-auto grid min-h-[calc(100vh-24px)] max-w-[1500px] overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 sm:min-h-[calc(100vh-40px)] lg:grid-cols-[1.08fr_0.92fr]">
        
        {/* Panel visual corporativo */}
        <section className="relative hidden overflow-hidden bg-[#101c32] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
          <div className="absolute -right-28 -top-24 h-96 w-96 rounded-full bg-orange-500/20 blur-3xl" />
          <div className="absolute -bottom-36 -left-20 h-96 w-96 rounded-full bg-blue-500/15 blur-3xl" />
          <div className="absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,.25) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.25) 1px, transparent 1px)',
              backgroundSize: '42px 42px'
            }}
          />

          <div className="relative z-10 flex items-center gap-4">
            {logoAlpaca && (
              <img
                src={logoAlpaca}
                alt="Alpaca Tech"
                className="h-12 max-w-[170px] object-contain object-left"
              />
            )}
            {logoUCV && (
              <img
                src={logoUCV}
                alt="Universidad César Vallejo"
                className="h-11 max-w-[125px] object-contain"
              />
            )}
          </div>

          <div className="relative z-10 my-12 max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-400/10 px-4 py-2 text-xs font-semibold tracking-wide text-orange-200">
              <Sparkles size={15} />
              INTELIGENCIA FINANCIERA
            </div>

            <h1 className="text-5xl font-black leading-[1.08] tracking-tight xl:text-6xl">
              Las decisiones
              <span className="mt-2 block text-orange-400">
                que mueven
              </span>
              tu negocio.
            </h1>

            <p className="mt-6 max-w-md text-base leading-7 text-slate-300">
              Analiza costos, comprende tus indicadores y convierte la
              información financiera en decisiones estratégicas.
            </p>

            {/* Ilustración financiera construida con componentes */}
            <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.06] p-5 shadow-2xl backdrop-blur-xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400">Vista de demostración</p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    Inteligencia de negocio
                  </p>
                </div>
                <div className="rounded-xl bg-orange-400/15 p-3 text-orange-300">
                  <ChartNoAxesCombined size={23} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-white/10 bg-slate-950/40 p-3">
                  <Wallet size={17} className="text-orange-300" />
                  <p className="mt-3 text-[10px] text-slate-400">Costos</p>
                  <p className="mt-1 text-sm font-bold">Control</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-950/40 p-3">
                  <TrendingUp size={17} className="text-emerald-300" />
                  <p className="mt-3 text-[10px] text-slate-400">Análisis</p>
                  <p className="mt-1 text-sm font-bold">Precisión</p>
                </div>
                <div className="rounded-xl border border-white/10 bg-slate-950/40 p-3">
                  <Activity size={17} className="text-sky-300" />
                  <p className="mt-3 text-[10px] text-slate-400">Gestión</p>
                  <p className="mt-1 text-sm font-bold">Estrategia</p>
                </div>
              </div>

              <div className="mt-5 flex h-20 items-end gap-2">
                {[32, 48, 38, 65, 53, 78, 62, 92, 72, 100, 82, 115].map((height, index) => (
                  <div
                    key={index}
                    className={`flex-1 rounded-t-md ${
                      index === 9 ? 'bg-orange-400' : 'bg-sky-400/50'
                    }`}
                    style={{ height: `${height * 0.65}px`, maxHeight: '74px' }}
                  />
                ))}
              </div>
              <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                <CircleCheck size={14} className="text-emerald-400" />
                Información organizada para una mejor decisión
              </div>
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/10 pt-5 text-[11px] text-slate-400">
            <span>AXIOM · Financial Intelligence</span>
            <span>ALPACA TECH</span>
          </div>
        </section>

        {/* Formulario */}
        <section className="flex items-center justify-center px-5 py-9 sm:px-10 lg:px-12 xl:px-16">
          <div className="w-full max-w-md">
            <div className="mb-10 flex items-center justify-between gap-4 lg:hidden">
              <div className="flex items-center gap-3">
                {logoAlpaca && (
                  <img src={logoAlpaca} alt="Alpaca Tech" className="h-10 max-w-28 object-contain" />
                )}
                {logoUCV && (
                  <img src={logoUCV} alt="UCV" className="h-9 max-w-20 object-contain" />
                )}
              </div>
              <span className="rounded-full bg-orange-50 px-3 py-1.5 text-[10px] font-bold tracking-wider text-orange-700">
                AXIOM
              </span>
            </div>

            <div className="mb-8">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                <LockKeyhole size={24} />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600">
                Acceso a la plataforma
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                Bienvenido a AXIOM
              </h2>
              <p className="mt-3 text-sm leading-6 text-slate-500">
                Ingresa tus credenciales para acceder al espacio de gestión financiera.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Empresa / Workspace
                </label>
                <div className="relative">
                  <Building2 size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <select
                    value={empresa}
                    onChange={(event) => setEmpresa(event.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-800 outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-500/10"
                  >
                    <option value="Take-Two Interactive">Take-Two Interactive</option>
                    <option value="Alpaca Tech">Alpaca Tech</option>
                    <option value="Universidad César Vallejo">Universidad César Vallejo</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Correo electrónico
                </label>
                <div className="relative">
                  <UserRound size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    autoComplete="username"
                    value={credentials.email}
                    onChange={(event) => setCredentials((prev) => ({ ...prev, email: event.target.value }))}
                    placeholder="nombre@empresa.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-500/10"
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    Contraseña
                  </label>
                </div>
                <div className="relative">
                  <LockKeyhole size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={credentials.password}
                    onChange={(event) => setCredentials((prev) => ({ ...prev, password: event.target.value }))}
                    placeholder="Ingresa tu contraseña"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-500/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              {error && (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-orange-500 px-5 py-4 text-sm font-bold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:bg-orange-600 hover:shadow-xl hover:shadow-orange-500/25 focus:outline-none focus:ring-4 focus:ring-orange-500/20"
              >
                Ingresar a AXIOM
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </button>

              <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <ShieldCheck size={19} className="mt-0.5 shrink-0 text-emerald-600" />
                <p className="text-xs leading-5 text-slate-500">
                  Acceso a un entorno de demostración. Utiliza únicamente información autorizada para tus evaluaciones.
                </p>
              </div>
            </form>

            <p className="mt-9 text-center text-[11px] leading-5 text-slate-400">
              AXIOM Financial Intelligence
              <span className="mx-2">·</span>
              ALPACA TECH
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
