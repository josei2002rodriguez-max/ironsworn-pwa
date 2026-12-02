import React, { useState } from 'react';
import { Compass, Map, Check, BookPlus, Sparkles } from 'lucide-react';
import mundoData from '../../data/mundo.json';
import { useGame } from '../../context/GameContext.jsx';

export default function AtlasVerdades() {
  const { campanaActiva, actualizarCampanaActiva, agregarEntradaDiario } = useGame();
  const [subVista, setSubVista] = useState('regiones'); // 'regiones' | 'verdades'

  const verdadesSeleccionadas = campanaActiva.verdades || {};

  const elegirVerdad = (verdadId, letra) => {
    actualizarCampanaActiva((c) => ({
      ...c,
      verdades: {
        ...(c.verdades || {}),
        [verdadId]: {
          ...(c.verdades?.[verdadId] || {}),
          opcion: letra
        }
      }
    }));
  };

  const cambiarNotaVerdad = (verdadId, texto) => {
    actualizarCampanaActiva((c) => ({
      ...c,
      verdades: {
        ...(c.verdades || {}),
        [verdadId]: {
          ...(c.verdades?.[verdadId] || {}),
          notaCustom: texto
        }
      }
    }));
  };

  const enviarSemillaAlDiario = (titulo, texto) => {
    agregarEntradaDiario({
      tipo: 'nota',
      titulo: `Semilla de búsqueda: ${titulo}`,
      texto
    });
  };

  return (
    <div className="space-y-5">
      {/* Selector Regiones vs Tus Verdades */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-iron-900 border border-iron-800">
        <button
          type="button"
          onClick={() => setSubVista('regiones')}
          className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
            subVista === 'regiones'
              ? 'bg-ember/20 text-amber-300 border border-ember/40'
              : 'text-iron-400 hover:text-parchment border border-transparent'
          }`}
        >
          <span>Las 9 Regiones</span>
        </button>
        <button
          type="button"
          onClick={() => setSubVista('verdades')}
          className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
            subVista === 'verdades'
              ? 'bg-ember/20 text-amber-300 border border-ember/40'
              : 'text-iron-400 hover:text-parchment border border-transparent'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          <span>Tus Verdades ({Object.keys(verdadesSeleccionadas).length}/11)</span>
        </button>
      </div>

      {/* Vista: Las 9 Regiones */}
      {subVista === 'regiones' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mundoData.regiones.map((reg) => (
            <article
              key={reg.id}
              className="rounded-xl border border-iron-800 bg-iron-900/80 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2.5">
                <h3 className="text-base font-bold text-amber-300">{reg.nombre}</h3>

                <div className="flex flex-wrap gap-1.5">
                  {reg.impresiones.map((imp, i) => (
                    <span
                      key={i}
                      className="text-[10px] px-2 py-0.5 rounded-full bg-iron-950 border border-iron-800 text-parchment-muted"
                    >
                      {imp}
                    </span>
                  ))}
                </div>

                <p className="text-xs text-parchment leading-relaxed">{reg.descripcion}</p>
              </div>

              <div className="rounded-lg bg-iron-950 border border-iron-800 p-3 space-y-2">
                <div className="text-[11px] text-parchment-muted leading-relaxed">
                  <strong className="text-ember">Ejemplo de búsqueda: </strong>
                  {reg.busquedaEjemplo}
                </div>
                <button
                  type="button"
                  onClick={() => enviarSemillaAlDiario(reg.nombre, reg.busquedaEjemplo)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-iron-800 hover:bg-iron-700 text-[11px] text-parchment border border-iron-700 cursor-pointer"
                >
                  <BookPlus className="w-3 h-3 text-ember" />
                  <span>Guardar semilla en diario</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        /* Vista: Tus Verdades */
        <div className="space-y-4">
          <p className="text-xs text-iron-400">
            Elige una opción (A, B o C) por categoría para definir tu versión de las Tierras del Hierro, o redacta tu propia verdad personalizada.
          </p>

          {mundoData.verdades.map((cat) => {
            const seleccion = verdadesSeleccionadas[cat.id] || {};
            return (
              <section
                key={cat.id}
                className="rounded-xl border border-iron-800 bg-iron-900/80 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-parchment flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-ember" />
                    <span>{cat.categoria}</span>
                  </h3>
                  {seleccion.opcion && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-ember/20 text-amber-300 border border-ember/40">
                      Opción {seleccion.opcion}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {cat.opciones.map((op) => {
                    const activa = seleccion.opcion === op.letra;
                    return (
                      <div
                        key={op.letra}
                        onClick={() => elegirVerdad(cat.id, op.letra)}
                        className={`rounded-lg border p-3 space-y-2 cursor-pointer transition-colors flex flex-col justify-between ${
                          activa
                            ? 'bg-ember/15 border-ember/60'
                            : 'bg-iron-950 border-iron-800 hover:border-iron-700'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-amber-300">
                              {op.letra}. {op.titulo}
                            </span>
                            {activa && <Check className="w-4 h-4 text-ember shrink-0" />}
                          </div>
                          <p className="text-xs text-parchment-muted leading-relaxed">
                            {op.texto}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-iron-800/80 flex items-center justify-between gap-2">
                          <span className="text-[10px] text-iron-400 italic line-clamp-2">
                            {op.busqueda}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              enviarSemillaAlDiario(`${cat.categoria} (${op.letra})`, op.busqueda);
                            }}
                            className="p-1 rounded bg-iron-800 hover:bg-iron-700 text-ember shrink-0 cursor-pointer"
                            title="Enviar búsqueda al diario"
                          >
                            <BookPlus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <input
                  type="text"
                  value={seleccion.notaCustom || ''}
                  onChange={(e) => cambiarNotaVerdad(cat.id, e.target.value)}
                  placeholder={`Nota o verdad personalizada para «${cat.categoria}» (opcional)...`}
                  className="w-full rounded-lg bg-iron-950 border border-iron-800 px-3 py-1.5 text-xs text-parchment focus:outline-none focus:border-ember"
                />
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}