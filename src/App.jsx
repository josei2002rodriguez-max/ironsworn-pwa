import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff, Download, Upload, CheckCircle2, AlertCircle } from 'lucide-react';
import { GameProvider, useGame } from './context/GameContext.jsx';
import Navbar from './components/layout/Navbar.jsx';
import DiceHud from './components/layout/DiceHud.jsx';
import { exportarRespaldo, leerArchivoRespaldo } from './utils/jsonBackup.js';

function PlaceholderBloque({ titulo, bloque, descripcion }) {
  return (
    <section className="rounded-xl border border-iron-800 bg-iron-900/80 p-6 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-parchment">{titulo}</h2>
        <span className="text-xs px-2.5 py-0.5 rounded bg-iron-800 text-amber-300 border border-iron-700">
          {bloque}
        </span>
      </div>
      <p className="text-sm text-parchment-muted leading-relaxed">{descripcion}</p>
    </section>
  );
}

function PanelBackupRapido() {
  const { estado, campanaActiva, importarPaquete } = useGame();
  const [mensaje, setMensaje] = useState(null);

  const manejarImportar = async (evento) => {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    try {
      const paquete = await leerArchivoRespaldo(archivo);
      const aviso = importarPaquete(paquete);
      setMensaje({ tipo: 'ok', texto: aviso });
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message });
    } finally {
      evento.target.value = '';
    }
  };

  return (
    <section className="rounded-xl border border-iron-800 bg-iron-900/80 p-5 space-y-4">
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-parchment">
          Respaldo y Portabilidad (JSON)
        </h3>
        <p className="text-xs text-iron-400 mt-1">
          Tus datos se guardan automáticamente en este navegador. Usa los botones para exportar o
          restaurar campañas y contenido homebrew.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => exportarRespaldo(estado, campanaActiva, 'todo')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs font-medium text-parchment border border-iron-700 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-ember" />
          Exportar todo
        </button>
        <button
          type="button"
          onClick={() => exportarRespaldo(estado, campanaActiva, 'campana')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs font-medium text-parchment border border-iron-700 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-ember" />
          Solo campaña activa
        </button>
        <button
          type="button"
          onClick={() => exportarRespaldo(estado, campanaActiva, 'homebrew')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs font-medium text-parchment border border-iron-700 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-ember" />
          Solo Homebrew
        </button>
        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-ember/20 hover:bg-ember/30 text-xs font-semibold text-amber-300 border border-ember/40 cursor-pointer">
          <Upload className="w-3.5 h-3.5" />
          <span>Importar JSON</span>
          <input type="file" accept=".json,application/json" onChange={manejarImportar} className="hidden" />
        </label>
      </div>

      {mensaje && (
        <div
          className={`text-xs rounded-lg px-3 py-2 flex items-center gap-2 border ${
            mensaje.tipo === 'ok'
              ? 'bg-moss/15 border-moss/40 text-lime-300'
              : 'bg-blood/20 border-blood/50 text-red-300'
          }`}
        >
          {mensaje.tipo === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{mensaje.texto}</span>
        </div>
      )}
    </section>
  );
}

function AppShell() {
  const { campanaActiva, personaje } = useGame();
  const [vistaActiva, setVistaActiva] = useState('personaje');
  const [online, setOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  return (
    <div className="min-h-screen bg-iron-950 text-parchment flex flex-col md:flex-row">
      <Navbar
        vistaActiva={vistaActiva}
        onCambiarVista={setVistaActiva}
        nombrePersonaje={personaje.nombre}
      />

      <div className="flex-1 flex flex-col min-w-0 pb-32 md:pb-20">
        {/* Cabecera superior */}
        <header className="sticky top-0 z-20 border-b border-iron-800 bg-iron-900/90 backdrop-blur px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-parchment truncate">
              {campanaActiva.nombre}
            </h2>
            <p className="text-xs text-iron-400 truncate">
              {personaje.nombre} · Entradas en diario: {campanaActiva.diario.length}
            </p>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border shrink-0 ${
              online
                ? 'bg-moss/15 border-moss/40 text-lime-300'
                : 'bg-ember/15 border-ember/40 text-amber-300'
            }`}
          >
            {online ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            <span>{online ? 'En línea' : 'Offline'}</span>
          </div>
        </header>

        {/* Contenido dinámico según pestaña */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 space-y-6">
          {vistaActiva === 'personaje' && (
            <PlaceholderBloque
              titulo="Hoja de Personaje, Juramentos y Diario"
              bloque="Próximo: Bloque 2"
              descripcion="El núcleo de estado y el HUD de dados ya están activos. Prueba abrir el cajón de «Dados» abajo, lanzar tiradas, modificar tu Impulso y comprobar que los cambios se conservan al recargar la página."
            />
          )}

          {vistaActiva === 'oraculos' && (
            <PlaceholderBloque
              titulo="Oráculos de las Tierras del Hierro y Taller D100"
              bloque="Bloque 3"
              descripcion="Aquí vivirán las 19 tablas oficiales del manual en español, macros compuestas (PNJ, Acción + Tema) y el creador de oráculos propios."
            />
          )}

          {vistaActiva === 'recursos' && (
            <PlaceholderBloque
              titulo="Mazo de Cartas de Recursos"
              bloque="Bloque 4"
              descripcion="Biblioteca filtrable de Compañeros, Sendas, Talentos de combate y Rituales, más creador de cartas Homebrew."
            />
          )}

          {vistaActiva === 'movimientos' && (
            <PlaceholderBloque
              titulo="Compendio Táctico de Movimientos"
              bloque="Bloque 5"
              descripcion="Los 34 movimientos en 6 categorías con buscador rápido, etiquetas de Iniciativa/Progreso y aclaraciones desplegables."
            />
          )}

          {vistaActiva === 'combate' && (
            <PlaceholderBloque
              titulo="Bestiario y Gestor de Combate"
              bloque="Bloque 5"
              descripcion="Rastreador de oponentes activos, contadores de daño, control de Iniciativa y botón rápido de Terminar la lucha."
            />
          )}

          {vistaActiva === 'mundo' && (
            <div className="space-y-6">
              <PlaceholderBloque
                titulo="Atlas de las Tierras del Hierro y Tus Verdades"
                bloque="Bloque 5"
                descripcion="Las 9 regiones y las 11 categorías interactivas de Tus verdades."
              />
              <PanelBackupRapido />
            </div>
          )}
        </main>
      </div>

      {/* HUD persistente de dados e impulso */}
      <DiceHud />
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <AppShell />
    </GameProvider>
  );
}