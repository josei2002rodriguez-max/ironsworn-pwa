import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Plus,
  Trash2,
  Dices,
  Sparkles,
  Flag,
  PenLine,
  Search,
  Users,
  Check
} from 'lucide-react';
import { useGame } from '../../context/GameContext.jsx';

const TIPOS_ENTRADA = {
  nota: { etiqueta: 'Escena / Nota', icono: PenLine, clase: 'text-parchment bg-iron-800 border-iron-700' },
  vinculo: { etiqueta: 'Vínculo', icono: Users, clase: 'text-emerald-300 bg-emerald-950/60 border-emerald-700/50' },
  hito: { etiqueta: 'Hito / Juramento', icono: Flag, clase: 'text-amber-300 bg-ember/15 border-ember/40' },
  tirada: { etiqueta: 'Tirada', icono: Dices, clase: 'text-lime-300 bg-moss/15 border-moss/40' },
  oraculo: { etiqueta: 'Oráculo', icono: Sparkles, clase: 'text-sky-300 bg-sky-500/15 border-sky-500/40' }
};

export default function DiarioSesion() {
  const {
    campanaActiva,
    actualizarCampanaActiva,
    actualizarPersonaje,
    agregarEntradaDiario
  } = useGame();

  const [titulo, setTitulo] = useState('');
  const [texto, setTexto] = useState('');
  const [tipoNuevo, setTipoNuevo] = useState('nota');
  const [crearTambienVinculo, setCrearTambienVinculo] = useState(false);
  const [vinculoTipo, setVinculoTipo] = useState('Persona');
  const [vinculoMejora, setVinculoMejora] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [enviadosVinculo, setEnviadosVinculo] = useState({});

  const crearFichaVinculo = ({ nombre, tipo = 'Persona', descripcion = '', mejora = '' }) => {
    const nuevo = {
      id: `vinc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      nombre: nombre.trim() || 'Vínculo sin nombre',
      tipo,
      ubicacion: '',
      descripcion: descripcion.trim(),
      mejora: mejora.trim(),
      foto: '',
      creadoEn: new Date().toISOString()
    };

    actualizarPersonaje((pj) => ({
      ...pj,
      vinculosLista: [nuevo, ...(pj.vinculosLista || [])],
      vinculosMarcas: Math.min(40, (pj.vinculosMarcas ?? 0) + 1)
    }));
  };

  const manejarCambioTipo = (nuevoTipo) => {
    setTipoNuevo(nuevoTipo);
    if (nuevoTipo === 'vinculo') {
      setCrearTambienVinculo(true);
    }
  };

  const manejarGuardar = (e) => {
    e.preventDefault();
    if (!titulo.trim() && !texto.trim()) return;

    const tituloFinal = titulo.trim() || (tipoNuevo === 'vinculo' ? 'Nuevo vínculo' : 'Nota de sesión');

    agregarEntradaDiario({
      tipo: tipoNuevo,
      titulo: tituloFinal,
      texto:
        crearTambienVinculo && vinculoMejora.trim()
          ? `${texto.trim()}${texto.trim() ? '\n' : ''}Mejora: ${vinculoMejora.trim()}`
          : texto.trim()
    });

    if (crearTambienVinculo) {
      crearFichaVinculo({
        nombre: tituloFinal,
        tipo: vinculoTipo,
        descripcion: texto.trim(),
        mejora: vinculoMejora.trim()
      });
    }

    setTitulo('');
    setTexto('');
    setVinculoMejora('');
    setCrearTambienVinculo(false);
    if (tipoNuevo === 'vinculo') setTipoNuevo('nota');
  };

  const convertirEntradaEnVinculo = (entrada) => {
    crearFichaVinculo({
      nombre: entrada.titulo || 'Vínculo desde el diario',
      tipo: 'Persona',
      descripcion: entrada.texto || '',
      mejora: ''
    });
    setEnviadosVinculo((prev) => ({ ...prev, [entrada.id]: true }));
  };

  const eliminarEntrada = (id) => {
    actualizarCampanaActiva((c) => ({
      ...c,
      diario: (c.diario || []).filter((item) => item.id !== id)
    }));
  };

  const entradasFiltradas = useMemo(() => {
    const lista = campanaActiva.diario || [];
    const q = busqueda.trim().toLowerCase();
    return lista.filter((item) => {
      if (filtroTipo !== 'todos' && item.tipo !== filtroTipo) return false;
      if (!q) return true;
      return (
        (item.titulo || '').toLowerCase().includes(q) ||
        (item.texto || '').toLowerCase().includes(q)
      );
    });
  }, [campanaActiva.diario, filtroTipo, busqueda]);

  const formatearFecha = (iso) => {
    try {
      return new Date(iso).toLocaleString('es-ES', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  };

  return (
    <div className="space-y-5">
      {/* Nueva entrada */}
      <section className="rounded-xl border border-iron-800 bg-iron-900/80 p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-iron-400">
          <BookOpen className="w-4 h-4 text-ember" />
          <span>Nueva entrada en la crónica</span>
        </div>

        <form onSubmit={manejarGuardar} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder={
                crearTambienVinculo
                  ? 'Nombre de la persona o comunidad vinculada...'
                  : 'Título de la escena o suceso...'
              }
              className="sm:col-span-2 rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-sm text-parchment focus:outline-none focus:border-ember"
            />
            <select
              value={tipoNuevo}
              onChange={(e) => manejarCambioTipo(e.target.value)}
              className="rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
            >
              {Object.entries(TIPOS_ENTRADA).map(([clave, info]) => (
                <option key={clave} value={clave}>
                  {info.etiqueta}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={3}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Describe qué ocurrió en las Tierras del Hierro, pistas encontradas o decisiones tomadas..."
            className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
          />

          {/* Opción sincronizada con Vínculos */}
          <div className="rounded-lg bg-iron-950 border border-iron-800 p-3 space-y-2.5">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300 cursor-pointer">
              <input
                type="checkbox"
                checked={crearTambienVinculo}
                onChange={(e) => setCrearTambienVinculo(e.target.checked)}
                className="accent-ember"
              />
              <Users className="w-3.5 h-3.5" />
              <span>Guardar también como ficha en el apartado de Vínculos (+1 marca)</span>
            </label>

            {crearTambienVinculo && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                <select
                  value={vinculoTipo}
                  onChange={(e) => setVinculoTipo(e.target.value)}
                  className="rounded-lg bg-iron-900 border border-iron-700 px-2.5 py-1.5 text-xs text-parchment focus:outline-none focus:border-ember"
                >
                  <option value="Persona">Persona</option>
                  <option value="Comunidad">Comunidad</option>
                  <option value="Facción">Facción</option>
                </select>
                <input
                  type="text"
                  value={vinculoMejora}
                  onChange={(e) => setVinculoMejora(e.target.value)}
                  placeholder="Mejora que te ofrece (ej: +1 al Persuadir)..."
                  className="sm:col-span-2 rounded-lg bg-iron-900 border border-iron-700 px-2.5 py-1.5 text-xs text-parchment focus:outline-none focus:border-ember"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 font-bold text-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Registrar en el diario</span>
            </button>
          </div>
        </form>
      </section>

      {/* Filtros y buscador */}
      <section className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-iron-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar en el diario..."
            className="w-full rounded-lg bg-iron-900 border border-iron-800 pl-8 pr-3 py-1.5 text-xs text-parchment focus:outline-none focus:border-ember"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setFiltroTipo('todos')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
              filtroTipo === 'todos'
                ? 'bg-ember/20 border-ember/50 text-amber-300'
                : 'bg-iron-900 border-iron-800 text-iron-400 hover:text-parchment'
            }`}
          >
            Todos
          </button>
          {Object.entries(TIPOS_ENTRADA).map(([clave, info]) => (
            <button
              key={clave}
              type="button"
              onClick={() => setFiltroTipo(clave)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                filtroTipo === clave
                  ? 'bg-ember/20 border-ember/50 text-amber-300'
                  : 'bg-iron-900 border-iron-800 text-iron-400 hover:text-parchment'
              }`}
            >
              {info.etiqueta.split(' / ')[0]}
            </button>
          ))}
        </div>
      </section>

      {/* Cronología */}
      <section className="space-y-3">
        {entradasFiltradas.length === 0 ? (
          <div className="rounded-xl border border-dashed border-iron-800 bg-iron-900/40 p-6 text-center text-xs text-iron-400">
            No hay entradas en el diario todavía. Puedes escribir una nota arriba o enviar resultados
            desde el HUD de dados y los oráculos.
          </div>
        ) : (
          entradasFiltradas.map((entrada) => {
            const meta = TIPOS_ENTRADA[entrada.tipo] || TIPOS_ENTRADA.nota;
            const Icono = meta.icono;
            const yaEnviado = Boolean(enviadosVinculo[entrada.id]);

            return (
              <article
                key={entrada.id}
                className="rounded-xl border border-iron-800 bg-iron-900/80 p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold uppercase px-2 py-0.5 rounded border ${meta.clase}`}
                      >
                        <Icono className="w-3 h-3" />
                        {meta.etiqueta}
                      </span>
                      <span className="text-[11px] text-iron-500">
                        {formatearFecha(entrada.fecha)}
                      </span>
                    </div>
                    {entrada.titulo && (
                      <h4 className="text-sm font-bold text-parchment">{entrada.titulo}</h4>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => convertirEntradaEnVinculo(entrada)}
                      disabled={yaEnviado}
                      className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] border cursor-pointer ${
                        yaEnviado
                          ? 'bg-moss/15 border-moss/40 text-lime-300'
                          : 'bg-iron-800 hover:bg-iron-700 text-parchment-muted hover:text-emerald-300 border-iron-700'
                      }`}
                      title="Guardar esta entrada como ficha en Vínculos"
                    >
                      {yaEnviado ? (
                        <Check className="w-3 h-3" />
                      ) : (
                        <Users className="w-3 h-3" />
                      )}
                      <span className="hidden sm:inline">
                        {yaEnviado ? 'En Vínculos' : 'A Vínculos'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => eliminarEntrada(entrada.id)}
                      className="p-1 text-iron-500 hover:text-red-400 cursor-pointer"
                      title="Eliminar entrada"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {entrada.texto && (
                  <p className="text-xs sm:text-sm text-parchment-muted whitespace-pre-wrap leading-relaxed">
                    {entrada.texto}
                  </p>
                )}
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}