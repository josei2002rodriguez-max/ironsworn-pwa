import React from 'react';
import {
  User,
  Sparkles,
  Layers,
  BookOpen,
  Swords,
  Compass,
  Shield
} from 'lucide-react';

export const PESTANAS = [
  { id: 'personaje', etiqueta: 'Personaje', icono: User },
  { id: 'oraculos', etiqueta: 'Oráculos', icono: Sparkles },
  { id: 'recursos', etiqueta: 'Recursos', icono: Layers },
  { id: 'movimientos', etiqueta: 'Movimientos', icono: BookOpen },
  { id: 'combate', etiqueta: 'Combate', icono: Swords },
  { id: 'mundo', etiqueta: 'Mundo', icono: Compass }
];

export default function Navbar({
  vistaActiva,
  onCambiarVista,
  nombrePersonaje,
  fotoPersonaje
}) {
  return (
    <>
      {/* Barra lateral fija en escritorio */}
      <aside className="hidden md:flex md:flex-col md:w-60 md:shrink-0 border-r border-iron-800 bg-iron-900 min-h-screen sticky top-0 h-screen z-30">
        <div className="p-5 border-b border-iron-800 flex items-center gap-3">
          {fotoPersonaje ? (
            <img
              src={fotoPersonaje}
              alt={nombrePersonaje}
              className="w-10 h-10 rounded-lg object-cover border border-ember/50 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-lg bg-iron-800 border border-ember/40 flex items-center justify-center text-ember shrink-0">
              <Shield className="w-5 h-5" />
            </div>
          )}
          <div className="min-w-0">
            <h1 className="text-sm font-bold tracking-widest uppercase text-parchment truncate">
              Ironsworn
            </h1>
            <p className="text-xs text-iron-400 truncate" title={nombrePersonaje}>
              {nombrePersonaje}
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          {PESTANAS.map((item) => {
            const Icono = item.icono;
            const activa = vistaActiva === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onCambiarVista(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                  activa
                    ? 'bg-ember/20 text-amber-300 border border-ember/50'
                    : 'text-parchment-muted hover:bg-iron-800 hover:text-parchment border border-transparent'
                }`}
              >
                <Icono className="w-4 h-4 shrink-0" />
                <span>{item.etiqueta}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-iron-800 text-[11px] text-iron-500">
          CC BY-NC-SA 4.0 · Modo Offline
        </div>
      </aside>

      {/* Barra superior visible en móvil / ventana angosta */}
      <nav className="md:hidden bg-iron-900 border-b border-iron-800 px-2 py-2 overflow-x-auto">
        <div className="flex items-center gap-1.5 min-w-max">
          {PESTANAS.map((item) => {
            const Icono = item.icono;
            const activa = vistaActiva === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onCambiarVista(item.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                  activa
                    ? 'bg-ember/20 text-amber-300 border-ember/50'
                    : 'bg-iron-950 text-iron-400 border-iron-800 hover:text-parchment'
                }`}
              >
                <Icono className="w-3.5 h-3.5 shrink-0" />
                <span>{item.etiqueta}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Barra inferior táctil en móvil / tablet */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-iron-900/95 backdrop-blur border-t border-iron-700 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-6">
          {PESTANAS.map((item) => {
            const Icono = item.icono;
            const activa = vistaActiva === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onCambiarVista(item.id)}
                className={`flex flex-col items-center justify-center py-2 px-1 text-[10px] font-semibold transition-colors ${
                  activa ? 'text-amber-300 bg-ember/15' : 'text-iron-400 hover:text-parchment'
                }`}
              >
                <Icono className="w-4 h-4 mb-0.5" />
                <span className="truncate max-w-full">{item.etiqueta}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}