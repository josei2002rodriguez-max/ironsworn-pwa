import React, { useEffect, useState } from 'react';
import {
  Shield,
  Dices,
  Sparkles,
  BookOpen,
  Swords,
  Compass,
  Wifi,
  WifiOff,
  CheckCircle2
} from 'lucide-react';

const MODULOS = [
  {
    id: 'personaje',
    titulo: 'Hoja y Juramentos',
    descripcion: 'Características, medidores vitales, debilidades, contadores de progreso y diario.',
    icono: Shield,
    estado: 'Bloque 2'
  },
  {
    id: 'dados',
    titulo: 'HUD de Dados e Impulso',
    descripcion: 'Tiradas 1D6 + stat vs 2D10, coincidencias y quemado de Impulso siempre visibles.',
    icono: Dices,
    estado: 'Bloque 1'
  },
  {
    id: 'oraculos',
    titulo: 'Oráculos y Taller D100',
    descripcion: 'Las 19 tablas del manual en español, macros compuestas y creador homebrew.',
    icono: Sparkles,
    estado: 'Bloque 3'
  },
  {
    id: 'recursos',
    titulo: 'Cartas de Recursos',
    descripcion: 'Compañeros, sendas, talentos de combate, rituales y creador de cartas propias.',
    icono: BookOpen,
    estado: 'Bloque 4'
  },
  {
    id: 'combate',
    titulo: 'Movimientos y Combate',
    descripcion: 'Los 34 movimientos filtrables, bestiario y rastreador de combates e Iniciativa.',
    icono: Swords,
    estado: 'Bloque 5'
  },
  {
    id: 'mundo',
    titulo: 'Atlas, Verdades y Datos',
    descripcion: 'Las 9 regiones de las Tierras del Hierro, Tus verdades y respaldos en JSON.',
    icono: Compass,
    estado: 'Bloque 5'
  }
];

export default function App() {
  const [online, setOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div className="min-h-screen bg-iron-950 text-parchment flex flex-col">
      {/* Cabecera */}
      <header className="border-b border-iron-800 bg-iron-900/90 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-iron-800 border border-ember/40 flex items-center justify-center text-ember">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-wider uppercase text-parchment">
                Ironsworn
              </h1>
              <p className="text-xs text-iron-400">
                Compendio y Gestor de Campaña Offline
              </p>
            </div>
          </div>

          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
              online
                ? 'bg-moss/15 border-moss/40 text-lime-300'
                : 'bg-ember/15 border-ember/40 text-amber-300'
            }`}
          >
            {online ? <Wifi className="w-3.5 h-3.5" /> : <WifiOff className="w-3.5 h-3.5" />}
            <span>{online ? 'En línea' : 'Modo sin conexión'}</span>
          </div>
        </div>
      </header>

      {/* Contenido principal */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 space-y-8">
        <section className="rounded-xl border border-iron-800 bg-iron-900 p-6 shadow-lg">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-6 h-6 text-ember shrink-0 mt-0.5" />
            <div className="space-y-2">
              <h2 className="text-lg font-semibold text-parchment">
                Bloque 0 operativo — Infraestructura PWA lista
              </h2>
              <p className="text-sm text-parchment-muted leading-relaxed">
                El despliegue automático con GitHub Actions y el Service Worker offline están activos.
                Puedes probar desconectando tu red o instalando esta página desde el navegador para verificar que carga sin conexión.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-iron-400">
            Hoja de ruta de módulos
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {MODULOS.map((modulo) => {
              const Icono = modulo.icono;
              return (
                <article
                  key={modulo.id}
                  className="rounded-xl border border-iron-800 bg-iron-900/70 p-5 flex flex-col justify-between gap-4 hover:border-iron-700 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Icono className="w-5 h-5 text-ember" />
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-iron-800 text-iron-400 border border-iron-700">
                        {modulo.estado}
                      </span>
                    </div>
                    <h4 className="font-semibold text-parchment">{modulo.titulo}</h4>
                    <p className="text-xs text-parchment-muted leading-relaxed">
                      {modulo.descripcion}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      {/* Pie legal */}
      <footer className="border-t border-iron-800 bg-iron-900/50 py-5 px-4 text-center text-xs text-iron-400">
        <p className="max-w-3xl mx-auto leading-relaxed">
          Basado en <strong>Ironsworn</strong> ©2018 Shawn Tomkin y su edición en español ©2022 The Hills Press.
          Distribuido gratuitamente bajo licencia{' '}
          <span className="text-parchment-muted">Creative Commons BY-NC-SA 4.0</span>.
        </p>
      </footer>
    </div>
  );
}