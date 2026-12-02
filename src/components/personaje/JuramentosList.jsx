import React, { useState } from 'react';
import {
  Target,
  Plus,
  Trash2,
  Dices,
  CheckCircle2,
  XCircle,
  Users,
  Sparkles,
  Minus,
  Flag,
  BookPlus
} from 'lucide-react';
import { useGame } from '../../context/GameContext.jsx';
import { ejecutarTiradaProgreso, ETIQUETAS_RESULTADO } from '../../utils/diceEngine.js';

export const RANGOS_DESAFIO = {
  problematico: {
    nombre: 'Problemático',
    marcasPorHito: 12,
    xpTotal: 1,
    xpParcial: 0,
    estresRomper: 1,
    resumen: '3 casillas'
  },
  peligroso: {
    nombre: 'Peligroso',
    marcasPorHito: 8,
    xpTotal: 2,
    xpParcial: 1,
    estresRomper: 2,
    resumen: '2 casillas'
  },
  formidable: {
    nombre: 'Formidable',
    marcasPorHito: 4,
    xpTotal: 3,
    xpParcial: 2,
    estresRomper: 3,
    resumen: '1 casilla'
  },
  extremo: {
    nombre: 'Extremo',
    marcasPorHito: 2,
    xpTotal: 4,
    xpParcial: 3,
    estresRomper: 4,
    resumen: '2 marcas'
  },
  epico: {
    nombre: 'Épico',
    marcasPorHito: 1,
    xpTotal: 5,
    xpParcial: 4,
    estresRomper: 5,
    resumen: '1 marca'
  }
};

/**
 * Dibuja las 10 casillas de un contador de progreso de Ironsworn (4 trazos en estrella por casilla).
 */
export function ContadorProgreso({ marcas = 0 }) {
  const casillasCompletas = Math.floor(marcas / 4);
  return (
    <div className="space-y-1.5">
      <div className="grid grid-cols-10 gap-1">
        {Array.from({ length: 10 }).map((_, idx) => {
          const trazos = Math.max(0, Math.min(4, marcas - idx * 4));
          return (
            <div
              key={idx}
              className={`aspect-square rounded border flex items-center justify-center ${
                trazos === 4
                  ? 'bg-ember/15 border-ember/60'
                  : 'bg-iron-950 border-iron-700'
              }`}
              title={`Casilla ${idx + 1}: ${trazos}/4 marcas`}
            >
              <svg viewBox="0 0 24 24" className="w-full h-full p-1">
                {trazos >= 1 && (
                  <line
                    x1="4"
                    y1="20"
                    x2="20"
                    y2="4"
                    stroke="#f59e0b"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                )}
                {trazos >= 2 && (
                  <line
                    x1="4"
                    y1="4"
                    x2="20"
                    y2="20"
                    stroke="#f59e0b"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                )}
                {trazos >= 3 && (
                  <line
                    x1="12"
                    y1="3"
                    x2="12"
                    y2="21"
                    stroke="#f59e0b"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                )}
                {trazos >= 4 && (
                  <line
                    x1="3"
                    y1="12"
                    x2="21"
                    y2="12"
                    stroke="#f59e0b"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                )}
              </svg>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between text-[11px] text-iron-400">
        <span>
          Progreso: <strong className="text-amber-300">{casillasCompletas}</strong> / 10 casillas
        </span>
        <span>{marcas} / 40 marcas</span>
      </div>
    </div>
  );
}

export default function JuramentosList() {
  const {
    personaje,
    actualizarPersonaje,
    registrarTirada,
    agregarEntradaDiario
  } = useGame();

  // Formulario nuevo juramento
  const [tituloJuramento, setTituloJuramento] = useState('');
  const [rangoJuramento, setRangoJuramento] = useState('peligroso');
  const [esTrasfondo, setEsTrasfondo] = useState(false);

  // Resultados de tiradas de progreso en pantalla (por id de juramento o 'epilogo')
  const [tiradasLocales, setTiradasLocales] = useState({});

  // Formulario nuevo vínculo
  const [nombreVinculo, setNombreVinculo] = useState('');
  const [tipoVinculo, setTipoVinculo] = useState('Persona');

  const crearJuramento = (e) => {
    e.preventDefault();
    if (!tituloJuramento.trim()) return;
    const nuevo = {
      id: `jur-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      titulo: tituloJuramento.trim(),
      rango: rangoJuramento,
      marcas: 0,
      esTrasfondo,
      completado: false
    };
    actualizarPersonaje((pj) => ({
      ...pj,
      juramentos: [nuevo, ...(pj.juramentos || [])]
    }));
    agregarEntradaDiario({
      tipo: 'hito',
      titulo: `Jurar por el Hierro (${RANGOS_DESAFIO[rangoJuramento].nombre})`,
      texto: nuevo.titulo
    });
    setTituloJuramento('');
    setEsTrasfondo(false);
  };

  const modificarMarcasJuramento = (id, delta) => {
    actualizarPersonaje((pj) => ({
      ...pj,
      juramentos: pj.juramentos.map((j) =>
        j.id === id ? { ...j, marcas: Math.max(0, Math.min(40, j.marcas + delta)) } : j
      )
    }));
  };

  const eliminarJuramento = (id) => {
    actualizarPersonaje((pj) => ({
      ...pj,
      juramentos: pj.juramentos.filter((j) => j.id !== id)
    }));
  };

  const tirarCumplirJuramento = (juramento) => {
    const casillas = Math.floor(juramento.marcas / 4);
    const tirada = ejecutarTiradaProgreso({
      etiqueta: `Cumplir juramento: ${juramento.titulo}`,
      progreso: casillas
    });
    registrarTirada(tirada);
    setTiradasLocales((prev) => ({ ...prev, [juramento.id]: tirada }));
  };

  const finalizarJuramentoConXp = (juramento, xpGanada) => {
    actualizarPersonaje((pj) => ({
      ...pj,
      xpGanada: Math.min(30, (pj.xpGanada ?? 0) + xpGanada),
      juramentos: pj.juramentos.map((j) =>
        j.id === juramento.id ? { ...j, completado: true } : j
      )
    }));
    agregarEntradaDiario({
      tipo: 'hito',
      titulo: `Juramento cumplido (+${xpGanada} XP)`,
      texto: `${juramento.titulo} (${RANGOS_DESAFIO[juramento.rango].nombre})`
    });
  };

  const romperJuramento = (juramento) => {
    const infoRango = RANGOS_DESAFIO[juramento.rango];
    agregarEntradaDiario({
      tipo: 'hito',
      titulo: `Juramento roto (Soportar el estrés: ${infoRango.estresRomper})`,
      texto: juramento.titulo
    });
    eliminarJuramento(juramento.id);
  };

  // Gestión de Vínculos
  const agregarVinculo = (e) => {
    e.preventDefault();
    if (!nombreVinculo.trim()) return;
    const nuevo = {
      id: `vinc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      nombre: nombreVinculo.trim(),
      tipo: tipoVinculo
    };
    actualizarPersonaje((pj) => ({
      ...pj,
      vinculosLista: [nuevo, ...(pj.vinculosLista || [])],
      vinculosMarcas: Math.min(40, (pj.vinculosMarcas ?? 0) + 1)
    }));
    setNombreVinculo('');
  };

  const ajustarMarcasVinculos = (delta) => {
    actualizarPersonaje((pj) => ({
      ...pj,
      vinculosMarcas: Math.max(0, Math.min(40, (pj.vinculosMarcas ?? 0) + delta))
    }));
  };

  const eliminarVinculo = (id) => {
    actualizarPersonaje((pj) => ({
      ...pj,
      vinculosLista: (pj.vinculosLista || []).filter((v) => v.id !== id)
    }));
  };

  const tirarEpilogo = () => {
    const casillas = Math.floor((personaje.vinculosMarcas ?? 0) / 4);
    const tirada = ejecutarTiradaProgreso({
      etiqueta: 'Escribir tu epílogo',
      progreso: casillas
    });
    registrarTirada(tirada);
    setTiradasLocales((prev) => ({ ...prev, epilogo: tirada }));
  };

  const juramentosActivos = (personaje.juramentos || []).filter((j) => !j.completado);
  const juramentosCumplidos = (personaje.juramentos || []).filter((j) => j.completado);

  return (
    <div className="space-y-6">
      {/* Formulario Jurar por el Hierro */}
      <section className="rounded-xl border border-iron-800 bg-iron-900/80 p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-iron-400">
          <Target className="w-4 h-4 text-ember" />
          <span>Jurar por el Hierro</span>
        </div>

        <form onSubmit={crearJuramento} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={tituloJuramento}
              onChange={(e) => setTituloJuramento(e.target.value)}
              placeholder="Ej: Encontrar la caravana perdida de hierro negro..."
              className="sm:col-span-2 rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-sm text-parchment focus:outline-none focus:border-ember"
            />
            <select
              value={rangoJuramento}
              onChange={(e) => setRangoJuramento(e.target.value)}
              className="rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
            >
              {Object.entries(RANGOS_DESAFIO).map(([clave, info]) => (
                <option key={clave} value={clave}>
                  {info.nombre} ({info.resumen})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs text-parchment-muted cursor-pointer">
              <input
                type="checkbox"
                checked={esTrasfondo}
                onChange={(e) => setEsTrasfondo(e.target.checked)}
                className="accent-ember"
              />
              <span>Juramento de trasfondo (meta a largo plazo)</span>
            </label>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 font-bold text-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Añadir juramento</span>
            </button>
          </div>
        </form>
      </section>

      {/* Lista de Juramentos Activos */}
      <section className="space-y-3">
        <h3 className="text-xs font-bold uppercase tracking-widest text-iron-400">
          Juramentos activos ({juramentosActivos.length})
        </h3>

        {juramentosActivos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-iron-800 bg-iron-900/40 p-6 text-center text-xs text-iron-400">
            Aún no tienes juramentos activos. Empieza con tu juramento de trasfondo y tu detonante.
          </div>
        ) : (
          <div className="space-y-4">
            {juramentosActivos.map((jur) => {
              const infoRango = RANGOS_DESAFIO[jur.rango] || RANGOS_DESAFIO.peligroso;
              const tirada = tiradasLocales[jur.id];

              return (
                <article
                  key={jur.id}
                  className="rounded-xl border border-iron-800 bg-iron-900/80 p-4 space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-iron-800 text-amber-300 border border-iron-700">
                          {infoRango.nombre}
                        </span>
                        {jur.esTrasfondo && (
                          <span className="text-[10px] uppercase px-2 py-0.5 rounded bg-ember/15 text-amber-200 border border-ember/40">
                            Trasfondo
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm sm:text-base font-bold text-parchment">
                        {jur.titulo}
                      </h4>
                    </div>

                    <button
                      type="button"
                      onClick={() => eliminarJuramento(jur.id)}
                      className="p-1.5 rounded-lg text-iron-500 hover:text-red-400 hover:bg-iron-800 cursor-pointer"
                      title="Eliminar juramento"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <ContadorProgreso marcas={jur.marcas} />

                  {/* Botones de control de progreso */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => modificarMarcasJuramento(jur.id, infoRango.marcasPorHito)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ember/20 hover:bg-ember/30 text-amber-300 border border-ember/40 text-xs font-semibold cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>Hito (+{infoRango.resumen})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => modificarMarcasJuramento(jur.id, 1)}
                      className="px-2.5 py-1.5 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs text-parchment border border-iron-700 cursor-pointer"
                      title="Añadir 1 marca manual"
                    >
                      +1 marca
                    </button>

                    <button
                      type="button"
                      onClick={() => modificarMarcasJuramento(jur.id, -1)}
                      className="px-2.5 py-1.5 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs text-iron-400 hover:text-parchment border border-iron-700 cursor-pointer"
                      title="Quitar 1 marca"
                    >
                      -1
                    </button>

                    <div className="flex-1" />

                    <button
                      type="button"
                      onClick={() => tirarCumplirJuramento(jur)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-moss/20 hover:bg-moss/30 text-lime-300 border border-moss/50 text-xs font-semibold cursor-pointer"
                    >
                      <Dices className="w-3.5 h-3.5" />
                      <span>Cumplir juramento</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => romperJuramento(jur)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blood/15 hover:bg-blood/25 text-red-300 border border-blood/40 text-xs cursor-pointer"
                      title={`Romper juramento (Soportar el estrés: ${infoRango.estresRomper})`}
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Romper</span>
                    </button>
                  </div>

                  {/* Resultado de la tirada Cumplir tu juramento */}
                  {tirada && (
                    <div
                      className={`rounded-lg bg-iron-950 border p-3 space-y-2 ${
                        ETIQUETAS_RESULTADO[tirada.resultado].claseBorde
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs text-parchment-muted">
                          Progreso <strong>{tirada.totalAccion}</strong> vs D10:{' '}
                          <strong>[{tirada.desafio1}, {tirada.desafio2}]</strong>
                        </span>
                        <span
                          className={`text-xs font-bold px-2 py-0.5 rounded border ${
                            ETIQUETAS_RESULTADO[tirada.resultado].claseBadge
                          }`}
                        >
                          {ETIQUETAS_RESULTADO[tirada.resultado].texto}
                        </span>
                      </div>

                      {tirada.coincidencia && (
                        <p className="text-[11px] text-amber-300 flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>¡Coincidencia en los dados de desafío!</span>
                        </p>
                      )}

                      {tirada.resultado === 'exito_total' && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <span className="text-xs text-lime-300">
                            Búsqueda completada (+{infoRango.xpTotal} XP).
                          </span>
                          <button
                            type="button"
                            onClick={() => finalizarJuramentoConXp(jur, infoRango.xpTotal)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded bg-moss/30 hover:bg-moss/40 text-lime-200 border border-moss/60 text-xs font-bold cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Cobrar +{infoRango.xpTotal} XP y archivar</span>
                          </button>
                        </div>
                      )}

                      {tirada.resultado === 'exito_parcial' && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <span className="text-xs text-amber-300">
                            Aún queda más por hacer o descubres la verdad (+{infoRango.xpParcial} XP).
                          </span>
                          <button
                            type="button"
                            onClick={() => finalizarJuramentoConXp(jur, infoRango.xpParcial)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded bg-ember/25 hover:bg-ember/35 text-amber-200 border border-ember/50 text-xs font-bold cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Cobrar +{infoRango.xpParcial} XP y archivar</span>
                          </button>
                        </div>
                      )}

                      {tirada.resultado === 'fallo' && (
                        <p className="text-xs text-red-300">
                          Tu búsqueda queda inacabada. Puedes perseverar (borra el progreso salvo 1
                          casilla y sube el rango) o Romper tu juramento.
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* Juramentos ya cumplidos */}
        {juramentosCumplidos.length > 0 && (
          <details className="rounded-xl border border-iron-800 bg-iron-900/50 p-4">
            <summary className="text-xs font-bold uppercase tracking-wider text-iron-400 cursor-pointer">
              Juramentos cumplidos ({juramentosCumplidos.length})
            </summary>
            <ul className="mt-3 space-y-2">
              {juramentosCumplidos.map((j) => (
                <li
                  key={j.id}
                  className="flex items-center justify-between gap-2 text-xs text-parchment-muted bg-iron-950 border border-iron-800 rounded-lg px-3 py-2"
                >
                  <span className="line-through opacity-80">{j.titulo}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase text-lime-400">
                      {RANGOS_DESAFIO[j.rango]?.nombre}
                    </span>
                    <button
                      type="button"
                      onClick={() => eliminarJuramento(j.id)}
                      className="text-iron-500 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </details>
        )}
      </section>

      {/* Sección de Vínculos */}
      <section className="rounded-xl border border-iron-800 bg-iron-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-iron-400">
            <Users className="w-4 h-4 text-ember" />
            <span>Vínculos y Epílogo</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => ajustarMarcasVinculos(-1)}
              className="p-1.5 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
              title="Restar 1 marca de vínculo"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => ajustarMarcasVinculos(1)}
              className="p-1.5 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
              title="Sumar 1 marca de vínculo"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={tirarEpilogo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs font-semibold text-amber-300 border border-iron-700 cursor-pointer"
            >
              <Dices className="w-3.5 h-3.5" />
              <span>Escribir epílogo</span>
            </button>
          </div>
        </div>

        <ContadorProgreso marcas={personaje.vinculosMarcas ?? 0} />

        {tiradasLocales.epilogo && (
          <div
            className={`rounded-lg bg-iron-950 border p-3 flex flex-wrap items-center justify-between gap-2 ${
              ETIQUETAS_RESULTADO[tiradasLocales.epilogo.resultado].claseBorde
            }`}
          >
            <span className="text-xs text-parchment-muted">
              Epílogo — Progreso <strong>{tiradasLocales.epilogo.totalAccion}</strong> vs{' '}
              <strong>
                [{tiradasLocales.epilogo.desafio1}, {tiradasLocales.epilogo.desafio2}]
              </strong>
            </span>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded border ${
                  ETIQUETAS_RESULTADO[tiradasLocales.epilogo.resultado].claseBadge
                }`}
              >
                {ETIQUETAS_RESULTADO[tiradasLocales.epilogo.resultado].texto}
              </span>
              <button
                type="button"
                onClick={() =>
                  agregarEntradaDiario({
                    tipo: 'hito',
                    titulo: `Escribir tu epílogo — ${
                      ETIQUETAS_RESULTADO[tiradasLocales.epilogo.resultado].texto
                    }`,
                    texto: `Progreso ${tiradasLocales.epilogo.totalAccion} vs [${tiradasLocales.epilogo.desafio1}, ${tiradasLocales.epilogo.desafio2}]`
                  })
                }
                className="p-1 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
                title="Enviar al diario"
              >
                <BookPlus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Añadir persona o comunidad vinculada */}
        <form onSubmit={agregarVinculo} className="flex flex-wrap gap-2">
          <input
            type="text"
            value={nombreVinculo}
            onChange={(e) => setNombreVinculo(e.target.value)}
            placeholder="Nombre de persona o comunidad..."
            className="flex-1 min-w-[180px] rounded-lg bg-iron-950 border border-iron-700 px-3 py-1.5 text-xs text-parchment focus:outline-none focus:border-ember"
          />
          <select
            value={tipoVinculo}
            onChange={(e) => setTipoVinculo(e.target.value)}
            className="rounded-lg bg-iron-950 border border-iron-700 px-2.5 py-1.5 text-xs text-parchment focus:outline-none focus:border-ember"
          >
            <option value="Persona">Persona</option>
            <option value="Comunidad">Comunidad</option>
          </select>
          <button
            type="submit"
            className="px-3 py-1.5 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 text-xs font-bold cursor-pointer"
          >
            Forjar vínculo (+1)
          </button>
        </form>

        {(personaje.vinculosLista || []).length > 0 && (
          <div className="flex flex-wrap gap-2">
            {personaje.vinculosLista.map((v) => (
              <div
                key={v.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-iron-950 border border-iron-700 text-xs"
              >
                <span className="text-[10px] uppercase text-ember font-semibold">{v.tipo}</span>
                <span className="text-parchment">{v.nombre}</span>
                <button
                  type="button"
                  onClick={() => eliminarVinculo(v.id)}
                  className="text-iron-500 hover:text-red-400 cursor-pointer"
                  title="Quitar de la lista"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}