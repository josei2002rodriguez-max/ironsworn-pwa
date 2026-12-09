import React, { useEffect, useState } from 'react';
import {
  Wifi,
  WifiOff,
  User,
  Target,
  Users,
  UserCheck,
  BookOpen,
  Compass,
  Database,
  Download,
  Scale
} from 'lucide-react';
import { GameProvider, useGame } from './context/GameContext.jsx';
import Navbar from './components/layout/Navbar.jsx';
import DiceHud from './components/layout/DiceHud.jsx';
import HojaPersonaje from './components/personaje/HojaPersonaje.jsx';
import JuramentosList from './components/personaje/JuramentosList.jsx';
import VinculosPanel from './components/personaje/VinculosPanel.jsx';
import AliadosPanel from './components/personaje/AliadosPanel.jsx';
import DiarioSesion from './components/personaje/DiarioSesion.jsx';
import PanelOraculos from './components/oraculos/PanelOraculos.jsx';
import MazoRecursos from './components/recursos/MazoRecursos.jsx';
import CompendioMovs from './components/movimientos/CompendioMovs.jsx';
import GuiaReglas from './components/movimientos/GuiaReglas.jsx';
import GestorCombate from './components/combate/GestorCombate.jsx';
import AtlasVerdades from './components/mundo/AtlasVerdades.jsx';
import GestorDatos from './components/mundo/GestorDatos.jsx';

function SeccionPersonaje() {
  const { campanaActiva, personaje } = useGame();
  const [subVista, setSubVista] = useState('hoja');

  const juramentosActivos = (personaje.juramentos || []).filter((j) => !j.completado).length;
  const totalVinculos = (personaje.vinculosLista || []).length;
  const totalAliados = (campanaActiva.aliados || []).length;

  const tabs = [
    { id: 'hoja', etiqueta: 'Hoja', icono: User },
    { id: 'juramentos', etiqueta: `Juramentos (${juramentosActivos})`, icono: Target },
    { id: 'vinculos', etiqueta: `Vínculos (${totalVinculos})`, icono: Users },
    { id: 'aliados', etiqueta: `Aliados (${totalAliados})`, icono: UserCheck },
    { id: 'diario', etiqueta: `Diario (${campanaActiva.diario?.length || 0})`, icono: BookOpen }
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 p-1 rounded-xl bg-iron-900 border border-iron-800">
        {tabs.map((tab) => {
          const Icono = tab.icono;
          const activa = subVista === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubVista(tab.id)}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activa
                  ? 'bg-ember/20 text-amber-300 border border-ember/40'
                  : 'text-iron-400 hover:text-parchment border border-transparent'
              }`}
            >
              <Icono className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{tab.etiqueta}</span>
            </button>
          );
        })}
      </div>

      {subVista === 'hoja' && <HojaPersonaje />}
      {subVista === 'juramentos' && <JuramentosList />}
      {subVista === 'vinculos' && <VinculosPanel />}
      {subVista === 'aliados' && <AliadosPanel />}
      {subVista === 'diario' && <DiarioSesion />}
    </div>
  );
}

function SeccionMovimientos() {
  const [subVista, setSubVista] = useState('movimientos');

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-iron-900 border border-iron-800">
        <button
          type="button"
          onClick={() => setSubVista('movimientos')}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            subVista === 'movimientos'
              ? 'bg-ember/20 text-amber-300 border border-ember/40'
              : 'text-iron-400 hover:text-parchment border border-transparent'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Compendio de Movimientos</span>
        </button>
        <button
          type="button"
          onClick={() => setSubVista('reglas')}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            subVista === 'reglas'
              ? 'bg-ember/20 text-amber-300 border border-ember/40'
              : 'text-iron-400 hover:text-parchment border border-transparent'
          }`}
        >
          <Scale className="w-3.5 h-3.5" />
          <span>Guía de Reglas</span>
        </button>
      </div>

      {subVista === 'movimientos' ? <CompendioMovs /> : <GuiaReglas />}
    </div>
  );
}

function SeccionMundo() {
  const [subVista, setSubVista] = useState('atlas');

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-iron-900 border border-iron-800">
        <button
          type="button"
          onClick={() => setSubVista('atlas')}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            subVista === 'atlas'
              ? 'bg-ember/20 text-amber-300 border border-ember/40'
              : 'text-iron-400 hover:text-parchment border border-transparent'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Atlas y Tus Verdades</span>
        </button>
        <button
          type="button"
          onClick={() => setSubVista('datos')}
          className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            subVista === 'datos'
              ? 'bg-ember/20 text-amber-300 border border-ember/40'
              : 'text-iron-400 hover:text-parchment border border-transparent'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          <span>Datos, Backups y Licencia</span>
        </button>
      </div>

      {subVista === 'atlas' ? <AtlasVerdades /> : <GestorDatos />}
    </div>
  );
}

function AppShell() {
  const { campanaActiva, personaje } = useGame();
  const [vistaActiva, setVistaActiva] = useState('personaje');
  const [online, setOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [promptInstalacion, setPromptInstalacion] = useState(null);
  const [appInstalada, setAppInstalada] = useState(false);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setAppInstalada(true);
    }

    const capturarPrompt = (evento) => {
      evento.preventDefault();
      setPromptInstalacion(evento);
    };

    const marcarInstalada = () => {
      setAppInstalada(true);
      setPromptInstalacion(null);
    };

    window.addEventListener('beforeinstallprompt', capturarPrompt);
    window.addEventListener('appinstalled', marcarInstalada);

    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
      window.removeEventListener('beforeinstallprompt', capturarPrompt);
      window.removeEventListener('appinstalled', marcarInstalada);
    };
  }, []);

  const manejarInstalar = async () => {
    if (!promptInstalacion) return;
    promptInstalacion.prompt();
    const { outcome } = await promptInstalacion.userChoice;
    if (outcome === 'accepted') {
      setPromptInstalacion(null);
    }
  };

  return (
    <div className="min-h-screen bg-iron-950 text-parchment flex flex-col md:flex-row">
      <Navbar
        vistaActiva={vistaActiva}
        onCambiarVista={setVistaActiva}
        nombrePersonaje={personaje.nombre}
        fotoPersonaje={personaje.foto}
      />

      <div className="flex-1 flex flex-col min-w-0 pb-32 md:pb-20">
        {/* Cabecera superior */}
        <header className="sticky top-0 z-20 border-b border-iron-800 bg-iron-900/90 backdrop-blur px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {personaje.foto && (
              <img
                src={personaje.foto}
                alt={personaje.nombre}
                className="md:hidden w-8 h-8 rounded-lg object-cover border border-ember/50 shrink-0"
              />
            )}
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-parchment truncate">
                {campanaActiva.nombre}
              </h2>
              <p className="text-xs text-iron-400 truncate">
                {personaje.nombre} · XP disponible:{' '}
                {Math.max(0, (personaje.xpGanada ?? 0) - (personaje.xpGastada ?? 0))}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {promptInstalacion && !appInstalada && (
              <button
                type="button"
                onClick={manejarInstalar}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-ember hover:bg-amber-600 text-iron-950 transition-colors cursor-pointer"
              >
                <Download className="w-3 h-3" />
                <span>Instalar App</span>
              </button>
            )}

            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                online
                  ? 'bg-moss/15 border-moss/40 text-lime-300'
                  : 'bg-ember/15 border-ember/40 text-amber-300'
              }`}
            >
              {online ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
              <span>{online ? 'En línea' : 'Offline'}</span>
            </div>
          </div>
        </header>

        {/* Contenido dinámico */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6">
          {vistaActiva === 'personaje' && <SeccionPersonaje />}
          {vistaActiva === 'oraculos' && <PanelOraculos />}
          {vistaActiva === 'recursos' && <MazoRecursos />}
          {vistaActiva === 'movimientos' && <SeccionMovimientos />}
          {vistaActiva === 'combate' && <GestorCombate />}
          {vistaActiva === 'mundo' && <SeccionMundo />}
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