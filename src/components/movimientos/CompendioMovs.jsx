import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Search,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Save
} from 'lucide-react';
import movimientosOficiales from '../../data/movimientos.json';
import { useGame } from '../../context/GameContext.jsx';

const CATEGORIAS = [
  'Todas',
  'Aventura',
  'Relación',
  'Combate',
  'Sufrimiento',
  'Búsqueda',
  'Destino',
  'Homebrew'
];

const STATS_FILTRO = [
  'Todas',
  'Corazón',
  'Filo',
  'Hierro',
  'Mente',
  'Sombra',
  'Salud',
  'Entereza',
  'Suministros',
  'Progreso',
  'Oráculo',
  'Sin tirada'
];

const ETIQUETAS_FILTRO = ['Progreso', 'Requiere Iniciativa', 'Sin Iniciativa', 'Oráculo'];

export default function CompendioMovs() {
  const { estado, actualizarHomebrew } = useGame();

  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState('Todas');
  const [statFiltro, setStatFiltro] = useState('Todas');
  const [etiquetaFiltro, setEtiquetaFiltro] = useState('');
  const [expandidoId, setExpandidoId] = useState(null);
  const [mostrarCreador, setMostrarCreador] = useState(false);

  // Estado formulario Homebrew
  const [hbNombre, setHbNombre] = useState('');
  const [hbCategoria, setHbCategoria] = useState('Aventura');
  const [hbStats, setHbStats] = useState('Mente');
  const [hbDisparador, setHbDisparador] = useState('');
  const [hbExitoTotal, setHbExitoTotal] = useState('');
  const [hbExitoParcial, setHbExitoParcial] = useState('');
  const [hbFallo, setHbFallo] = useState('');
  const [hbAclaraciones, setHbAclaraciones] = useState('');

  const todosLosMovimientos = useMemo(
    () => [...(estado.homebrew?.movimientos || []), ...movimientosOficiales],
    [estado.homebrew?.movimientos]
  );

  const movimientosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return todosLosMovimientos.filter((mov) => {
      if (categoria === 'Homebrew' && mov.origen !== 'homebrew') return false;
      if (categoria !== 'Todas' && categoria !== 'Homebrew' && mov.categoria !== categoria) {
        return false;
      }
      if (statFiltro !== 'Todas' && !(mov.stats || []).includes(statFiltro)) {
        return false;
      }
      if (etiquetaFiltro && !(mov.etiquetas || []).includes(etiquetaFiltro)) {
        return false;
      }
      if (!q) return true;
      return (
        mov.nombre.toLowerCase().includes(q) ||
        mov.disparador.toLowerCase().includes(q) ||
        (mov.aclaraciones || '').toLowerCase().includes(q)
      );
    });
  }, [todosLosMovimientos, categoria, statFiltro, etiquetaFiltro, busqueda]);

  const guardarMovimientoHomebrew = (e) => {
    e.preventDefault();
    if (!hbNombre.trim() || !hbDisparador.trim()) return;

    const nuevo = {
      id: `hb-mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      origen: 'homebrew',
      categoria: hbCategoria,
      nombre: hbNombre.trim(),
      stats: hbStats
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      etiquetas: [],
      disparador: hbDisparador.trim(),
      exitoTotal: hbExitoTotal.trim() || 'Logras tu objetivo.',
      exitoParcial: hbExitoParcial.trim() || 'Tienes éxito con un coste.',
      fallo: hbFallo.trim() || 'Fracasas. Paga el precio.',
      aclaraciones: hbAclaraciones.trim()
    };

    actualizarHomebrew((hb) => ({
      ...hb,
      movimientos: [nuevo, ...(hb.movimientos || [])]
    }));

    setHbNombre('');
    setHbDisparador('');
    setHbExitoTotal('');
    setHbExitoParcial('');
    setHbFallo('');
    setHbAclaraciones('');
    setMostrarCreador(false);
  };

  const eliminarMovimientoHomebrew = (id) => {
    actualizarHomebrew((hb) => ({
      ...hb,
      movimientos: (hb.movimientos || []).filter((m) => m.id !== id)
    }));
  };

  return (
    <div className="space-y-5">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-parchment flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-ember" />
            <span>Compendio de Movimientos</span>
          </h2>
          <p className="text-xs text-iron-400">
            Consulta rápida en mesa ({movimientosFiltrados.length} mostrados). Pulsa cualquier tarjeta para ver resultados y aclaraciones.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMostrarCreador((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 font-bold text-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{mostrarCreador ? 'Cerrar creador' : 'Movimiento Homebrew'}</span>
        </button>
      </div>

      {/* Formulario Homebrew */}
      {mostrarCreador && (
        <form
          onSubmit={guardarMovimientoHomebrew}
          className="rounded-xl border border-ember/40 bg-iron-900/95 p-5 space-y-3"
        >
          <div className="text-xs font-bold uppercase tracking-widest text-amber-300">
            Nuevo movimiento Homebrew
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={hbNombre}
              onChange={(e) => setHbNombre(e.target.value)}
              placeholder="Nombre del movimiento *"
              className="rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
            />
            <select
              value={hbCategoria}
              onChange={(e) => setHbCategoria(e.target.value)}
              className="rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
            >
              {CATEGORIAS.filter((c) => c !== 'Todas' && c !== 'Homebrew').map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={hbStats}
              onChange={(e) => setHbStats(e.target.value)}
              placeholder="Stats (ej: Hierro, Corazón)"
              className="rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
            />
          </div>

          <textarea
            rows={2}
            value={hbDisparador}
            onChange={(e) => setHbDisparador(e.target.value)}
            placeholder="Disparador (Cuando...) *"
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            <textarea
              rows={2}
              value={hbExitoTotal}
              onChange={(e) => setHbExitoTotal(e.target.value)}
              placeholder="Éxito total..."
              className="rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
            />
            <textarea
              rows={2}
              value={hbExitoParcial}
              onChange={(e) => setHbExitoParcial(e.target.value)}
              placeholder="Éxito parcial..."
              className="rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
            />
            <textarea
              rows={2}
              value={hbFallo}
              onChange={(e) => setHbFallo(e.target.value)}
              placeholder="Fallo..."
              className="rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
            />
          </div>

          <input
            type="text"
            value={hbAclaraciones}
            onChange={(e) => setHbAclaraciones(e.target.value)}
            placeholder="Aclaraciones o notas adicionales (opcional)"
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setMostrarCreador(false)}
              className="px-3 py-1.5 rounded-lg bg-iron-800 text-xs text-parchment-muted cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 font-bold text-xs cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Guardar movimiento</span>
            </button>
          </div>
        </form>
      )}

      {/* Barra de búsqueda y filtros */}
      <section className="space-y-2.5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <div className="sm:col-span-2 relative">
            <Search className="w-3.5 h-3.5 text-iron-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar movimiento por nombre o disparador..."
              className="w-full rounded-lg bg-iron-900 border border-iron-800 pl-8 pr-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
            />
          </div>

          <select
            value={statFiltro}
            onChange={(e) => setStatFiltro(e.target.value)}
            className="rounded-lg bg-iron-900 border border-iron-800 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
          >
            {STATS_FILTRO.map((s) => (
              <option key={s} value={s}>
                Característica: {s}
              </option>
            ))}
          </select>
        </div>

        {/* Categorías */}
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIAS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoria(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
                categoria === cat
                  ? 'bg-ember/20 border-ember/50 text-amber-300'
                  : 'bg-iron-900 border-iron-800 text-iron-400 hover:text-parchment'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Etiquetas tácticas */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-iron-500 mr-1">Etiquetas:</span>
          {ETIQUETAS_FILTRO.map((et) => {
            const activa = etiquetaFiltro === et;
            return (
              <button
                key={et}
                type="button"
                onClick={() => setEtiquetaFiltro(activa ? '' : et)}
                className={`px-2 py-0.5 rounded-full border cursor-pointer ${
                  activa
                    ? 'bg-sky-500/20 border-sky-500/50 text-sky-300'
                    : 'bg-iron-950 border-iron-800 text-iron-400 hover:text-parchment'
                }`}
              >
                {et}
              </button>
            );
          })}
        </div>
      </section>

      {/* Lista de tarjetas de movimientos */}
      <section className="space-y-2.5">
        {movimientosFiltrados.map((mov) => {
          const abierto = expandidoId === mov.id;
          return (
            <article
              key={mov.id}
              className="rounded-xl border border-iron-800 bg-iron-900/80 overflow-hidden"
            >
              {/* Nivel 1: Resumen rápido */}
              <div
                onClick={() => setExpandidoId(abierto ? null : mov.id)}
                className="p-4 cursor-pointer hover:bg-iron-800/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-iron-800 text-amber-300 border border-iron-700">
                        {mov.categoria}
                      </span>
                      {(mov.stats || []).map((st) => (
                        <span
                          key={st}
                          className="text-[10px] px-1.5 py-0.5 rounded bg-iron-950 text-parchment-muted border border-iron-800"
                        >
                          +{st}
                        </span>
                      ))}
                      {(mov.etiquetas || []).map((et) => (
                        <span
                          key={et}
                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sky-950/70 text-sky-300 border border-sky-800/60"
                        >
                          {et}
                        </span>
                      ))}
                      {mov.origen === 'homebrew' && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-ember/20 text-amber-300 border border-ember/40">
                          Homebrew
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-parchment">
                      {mov.nombre}
                    </h3>
                    <p className="text-xs text-parchment-muted leading-relaxed">
                      {mov.disparador}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 text-iron-400">
                    {mov.origen === 'homebrew' && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          eliminarMovimientoHomebrew(mov.id);
                        }}
                        className="p-1.5 rounded hover:text-red-400 cursor-pointer"
                        title="Eliminar movimiento Homebrew"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                    {abierto ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </div>
                </div>
              </div>

              {/* Nivel 2: Resultados y aclaraciones */}
              {abierto && (
                <div className="border-t border-iron-800 bg-iron-950/70 p-4 space-y-2.5 text-xs leading-relaxed">
                  <div className="rounded-lg bg-moss/10 border border-moss/30 p-2.5">
                    <span className="font-bold text-lime-300">Éxito total: </span>
                    <span className="text-parchment">{mov.exitoTotal}</span>
                  </div>

                  <div className="rounded-lg bg-ember/10 border border-ember/30 p-2.5">
                    <span className="font-bold text-amber-300">Éxito parcial: </span>
                    <span className="text-parchment">{mov.exitoParcial}</span>
                  </div>

                  <div className="rounded-lg bg-blood/15 border border-blood/40 p-2.5">
                    <span className="font-bold text-red-300">Fallo: </span>
                    <span className="text-parchment">{mov.fallo}</span>
                  </div>

                  {mov.aclaraciones && (
                    <div className="pt-1 text-iron-400 italic">
                      <strong className="not-italic text-parchment-muted">Aclaración: </strong>
                      {mov.aclaraciones}
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}