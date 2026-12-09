import React, { useMemo, useState } from 'react';
import {
  Users,
  Plus,
  Minus,
  Dices,
  BookPlus,
  Camera,
  Trash2,
  Pencil,
  Save,
  X,
  MapPin,
  Sparkles,
  Search
} from 'lucide-react';
import { useGame } from '../../context/GameContext.jsx';
import { comprimirImagen } from '../../utils/imageHelper.js';
import { ContadorProgreso } from './JuramentosList.jsx';
import { ejecutarTiradaProgreso, ETIQUETAS_RESULTADO } from '../../utils/diceEngine.js';

const TIPOS_VINCULO = ['Persona', 'Comunidad', 'Facción'];

const MEJORAS_RAPIDAS = [
  '+1 al Persuadir (+corazón)',
  '+1 al Pasar tiempo en una comunidad (+1 opción extra)',
  '+1 al Reunir información',
  '+1 al Jurar por el Hierro',
  '+1 al Viajar (tramo inicial)',
  '+1 al Trazar el círculo'
];

export default function VinculosPanel() {
  const {
    personaje,
    actualizarPersonaje,
    registrarTirada,
    agregarEntradaDiario
  } = useGame();

  // Formulario nuevo vínculo
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState('Persona');
  const [ubicacion, setUbicacion] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [mejora, setMejora] = useState('');
  const [foto, setFoto] = useState('');
  const [sumarMarca, setSumarMarca] = useState(true);
  const [registrarEnDiario, setRegistrarEnDiario] = useState(true);
  const [errorFoto, setErrorFoto] = useState('');

  // Edición de vínculo existente
  const [editandoId, setEditandoId] = useState(null);
  const [borrador, setBorrador] = useState(null);

  // Filtro y tirada de epílogo
  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('Todos');
  const [tiradaEpilogo, setTiradaEpilogo] = useState(null);

  const listaVinculos = personaje.vinculosLista || [];

  const vinculosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return listaVinculos.filter((v) => {
      if (filtroTipo !== 'Todos' && v.tipo !== filtroTipo) return false;
      if (!q) return true;
      return (
        (v.nombre || '').toLowerCase().includes(q) ||
        (v.ubicacion || '').toLowerCase().includes(q) ||
        (v.descripcion || '').toLowerCase().includes(q) ||
        (v.mejora || '').toLowerCase().includes(q)
      );
    });
  }, [listaVinculos, filtroTipo, busqueda]);

  const manejarSubirFotoNuevo = async (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    setErrorFoto('');
    try {
      const dataUrl = await comprimirImagen(archivo, { tamano: 320, calidad: 0.78 });
      setFoto(dataUrl);
    } catch (err) {
      setErrorFoto(err.message);
    } finally {
      e.target.value = '';
    }
  };

  const manejarSubirFotoEdicion = async (e) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    try {
      const dataUrl = await comprimirImagen(archivo, { tamano: 320, calidad: 0.78 });
      setBorrador((prev) => ({ ...prev, foto: dataUrl }));
    } catch {
      // Ignorar si el archivo no es imagen
    } finally {
      e.target.value = '';
    }
  };

  const agregarMejoraTexto = (texto, actual, setter) => {
    if (!actual.trim()) {
      setter(texto);
      return;
    }
    if (actual.includes(texto)) return;
    setter(`${actual} · ${texto}`);
  };

  const crearVinculo = (e) => {
    e.preventDefault();
    if (!nombre.trim()) return;

    const nuevo = {
      id: `vinc-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      nombre: nombre.trim(),
      tipo,
      ubicacion: ubicacion.trim(),
      descripcion: descripcion.trim(),
      mejora: mejora.trim(),
      foto,
      creadoEn: new Date().toISOString()
    };

    actualizarPersonaje((pj) => ({
      ...pj,
      vinculosLista: [nuevo, ...(pj.vinculosLista || [])],
      vinculosMarcas: sumarMarca
        ? Math.min(40, (pj.vinculosMarcas ?? 0) + 1)
        : pj.vinculosMarcas ?? 0
    }));

    if (registrarEnDiario) {
      agregarEntradaDiario({
        tipo: 'hito',
        titulo: `Vínculo forjado: ${nuevo.nombre} (${nuevo.tipo})`,
        texto: [
          nuevo.ubicacion ? `Ubicación: ${nuevo.ubicacion}` : '',
          nuevo.descripcion,
          nuevo.mejora ? `Mejora / Beneficio: ${nuevo.mejora}` : ''
        ]
          .filter(Boolean)
          .join('\n')
      });
    }

    setNombre('');
    setTipo('Persona');
    setUbicacion('');
    setDescripcion('');
    setMejora('');
    setFoto('');
    setErrorFoto('');
    setMostrarFormulario(false);
  };

  const iniciarEdicion = (vinculo) => {
    setEditandoId(vinculo.id);
    setBorrador({
      nombre: vinculo.nombre || '',
      tipo: vinculo.tipo || 'Persona',
      ubicacion: vinculo.ubicacion || '',
      descripcion: vinculo.descripcion || '',
      mejora: vinculo.mejora || '',
      foto: vinculo.foto || ''
    });
  };

  const guardarEdicion = (id) => {
    if (!borrador || !borrador.nombre.trim()) return;
    actualizarPersonaje((pj) => ({
      ...pj,
      vinculosLista: (pj.vinculosLista || []).map((v) =>
        v.id === id
          ? {
              ...v,
              nombre: borrador.nombre.trim(),
              tipo: borrador.tipo,
              ubicacion: borrador.ubicacion.trim(),
              descripcion: borrador.descripcion.trim(),
              mejora: borrador.mejora.trim(),
              foto: borrador.foto
            }
          : v
      )
    }));
    setEditandoId(null);
    setBorrador(null);
  };

  const eliminarVinculo = (id) => {
    actualizarPersonaje((pj) => ({
      ...pj,
      vinculosLista: (pj.vinculosLista || []).filter((v) => v.id !== id)
    }));
    if (editandoId === id) {
      setEditandoId(null);
      setBorrador(null);
    }
  };

  const ajustarMarcasVinculos = (delta) => {
    actualizarPersonaje((pj) => ({
      ...pj,
      vinculosMarcas: Math.max(0, Math.min(40, (pj.vinculosMarcas ?? 0) + delta))
    }));
  };

  const tirarEpilogo = () => {
    const casillas = Math.floor((personaje.vinculosMarcas ?? 0) / 4);
    const tirada = ejecutarTiradaProgreso({
      etiqueta: 'Escribir tu epílogo',
      progreso: casillas
    });
    registrarTirada(tirada);
    setTiradaEpilogo(tirada);
  };

  return (
    <div className="space-y-5">
      {/* Contador de progreso de Vínculos y Epílogo */}
      <section className="rounded-xl border border-iron-800 bg-iron-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-iron-400">
            <Users className="w-4 h-4 text-ember" />
            <span>Contador de Vínculos y Epílogo</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => ajustarMarcasVinculos(-1)}
              className="p-1.5 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
              title="Restar 1 marca"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => ajustarMarcasVinculos(1)}
              className="p-1.5 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
              title="Sumar 1 marca"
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

        {tiradaEpilogo && (
          <div
            className={`rounded-lg bg-iron-950 border p-3 flex flex-wrap items-center justify-between gap-2 ${
              ETIQUETAS_RESULTADO[tiradaEpilogo.resultado].claseBorde
            }`}
          >
            <span className="text-xs text-parchment-muted">
              Epílogo — Progreso <strong>{tiradaEpilogo.totalAccion}</strong> vs{' '}
              <strong>
                [{tiradaEpilogo.desafio1}, {tiradaEpilogo.desafio2}]
              </strong>
            </span>
            <div className="flex items-center gap-2">
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded border ${
                  ETIQUETAS_RESULTADO[tiradaEpilogo.resultado].claseBadge
                }`}
              >
                {ETIQUETAS_RESULTADO[tiradaEpilogo.resultado].texto}
              </span>
              <button
                type="button"
                onClick={() =>
                  agregarEntradaDiario({
                    tipo: 'hito',
                    titulo: `Escribir tu epílogo — ${
                      ETIQUETAS_RESULTADO[tiradaEpilogo.resultado].texto
                    }`,
                    texto: `Progreso ${tiradaEpilogo.totalAccion} vs [${tiradaEpilogo.desafio1}, ${tiradaEpilogo.desafio2}]`
                  })
                }
                className="p-1 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
                title="Guardar en el diario"
              >
                <BookPlus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Cabecera de fichas + botón Nuevo vínculo */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-parchment">
            Fichas de Vínculos ({listaVinculos.length})
          </h3>
          <p className="text-xs text-iron-400">
            Guarda retrato, historia y la mejora que te ofrece cada persona, comunidad o facción.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMostrarFormulario((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 font-bold text-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{mostrarFormulario ? 'Cerrar formulario' : 'Forjar vínculo'}</span>
        </button>
      </div>

      {/* Formulario crear vínculo */}
      {mostrarFormulario && (
        <form
          onSubmit={crearVinculo}
          className="rounded-xl border border-ember/40 bg-iron-900/95 p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            {/* Foto del vínculo */}
            <div className="flex sm:flex-col items-center gap-2 shrink-0">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-iron-700 bg-iron-950 flex items-center justify-center">
                {foto ? (
                  <img src={foto} alt="Vista previa" className="w-full h-full object-cover" />
                ) : (
                  <Users className="w-8 h-8 text-iron-600" />
                )}
              </div>
              <div className="flex items-center gap-1">
                <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-iron-800 hover:bg-iron-700 text-[11px] font-semibold text-parchment border border-iron-700 cursor-pointer">
                  <Camera className="w-3 h-3 text-ember" />
                  <span>{foto ? 'Cambiar' : 'Foto'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={manejarSubirFotoNuevo}
                    className="hidden"
                  />
                </label>
                {foto && (
                  <button
                    type="button"
                    onClick={() => setFoto('')}
                    className="p-1 rounded-lg bg-blood/15 text-red-300 border border-blood/40 cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>

            {/* Datos */}
            <div className="flex-1 w-full space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Nombre (ej: Aldea Roca Gris, Kira...) *"
                  className="sm:col-span-2 rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
                />
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value)}
                  className="rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
                >
                  {TIPOS_VINCULO.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <input
                type="text"
                value={ubicacion}
                onChange={(e) => setUbicacion(e.target.value)}
                placeholder="Región o lugar donde reside (opcional)"
                className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
              />

              <textarea
                rows={2}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Historia, relación con tu personaje, favores pendientes..."
                className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember resize-none"
              />

              <div className="space-y-1.5">
                <label className="block text-[11px] uppercase tracking-wider text-amber-300">
                  Mejora / Beneficio que te ofrece
                </label>
                <input
                  type="text"
                  value={mejora}
                  onChange={(e) => setMejora(e.target.value)}
                  placeholder="Ej: +1 al Persuadir, refugio seguro en invierno, acceso a herrería..."
                  className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
                />
                <div className="flex flex-wrap gap-1">
                  {MEJORAS_RAPIDAS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => agregarMejoraTexto(m, mejora, setMejora)}
                      className="text-[10px] px-2 py-0.5 rounded-full bg-iron-950 hover:bg-iron-800 text-parchment-muted border border-iron-800 cursor-pointer"
                    >
                      + {m}
                    </button>
                  ))}
                </div>
              </div>

              {errorFoto && <p className="text-xs text-red-300">{errorFoto}</p>}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-iron-800">
            <div className="flex flex-wrap gap-4 text-xs text-parchment-muted">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sumarMarca}
                  onChange={(e) => setSumarMarca(e.target.checked)}
                  className="accent-ember"
                />
                <span>Marcar +1 en el contador</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={registrarEnDiario}
                  onChange={(e) => setRegistrarEnDiario(e.target.checked)}
                  className="accent-ember"
                />
                <span>Registrar en el Diario</span>
              </label>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMostrarFormulario(false)}
                className="px-3 py-1.5 rounded-lg bg-iron-800 text-xs text-parchment-muted cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 font-bold text-xs cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Guardar vínculo</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Buscador y filtro */}
      {listaVinculos.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-3.5 h-3.5 text-iron-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar vínculo, lugar o mejora..."
              className="w-full rounded-lg bg-iron-900 border border-iron-800 pl-8 pr-3 py-1.5 text-xs text-parchment focus:outline-none focus:border-ember"
            />
          </div>
          <div className="flex gap-1">
            {['Todos', ...TIPOS_VINCULO].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFiltroTipo(t)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  filtroTipo === t
                    ? 'bg-ember/20 border-ember/50 text-amber-300'
                    : 'bg-iron-900 border-iron-800 text-iron-400 hover:text-parchment'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Tarjetas de Vínculos */}
      {vinculosFiltrados.length === 0 ? (
        <div className="rounded-xl border border-dashed border-iron-800 bg-iron-900/40 p-6 text-center text-xs text-iron-400">
          {listaVinculos.length === 0
            ? 'Aún no tienes vínculos registrados. Empieza con hasta 3 vínculos de trasfondo o añade uno desde aquí o desde el Diario.'
            : 'Ningún vínculo coincide con tu búsqueda.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {vinculosFiltrados.map((v) => {
            const enEdicion = editandoId === v.id && borrador;

            if (enEdicion) {
              return (
                <article
                  key={v.id}
                  className="rounded-xl border border-ember/60 bg-iron-900 p-4 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-16 h-16 rounded-lg overflow-hidden border border-iron-700 bg-iron-950 flex items-center justify-center shrink-0">
                      {borrador.foto ? (
                        <img
                          src={borrador.foto}
                          alt={borrador.nombre}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Users className="w-6 h-6 text-iron-600" />
                      )}
                    </div>
                    <div className="flex-1 space-y-1.5">
                      <input
                        type="text"
                        value={borrador.nombre}
                        onChange={(e) =>
                          setBorrador((b) => ({ ...b, nombre: e.target.value }))
                        }
                        className="w-full rounded-lg bg-iron-950 border border-iron-700 px-2.5 py-1.5 text-xs font-bold text-parchment focus:outline-none focus:border-ember"
                      />
                      <div className="flex gap-1.5">
                        <label className="inline-flex items-center gap-1 px-2 py-1 rounded bg-iron-800 hover:bg-iron-700 text-[11px] text-parchment border border-iron-700 cursor-pointer">
                          <Camera className="w-3 h-3 text-ember" />
                          <span>Foto</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={manejarSubirFotoEdicion}
                            className="hidden"
                          />
                        </label>
                        {borrador.foto && (
                          <button
                            type="button"
                            onClick={() => setBorrador((b) => ({ ...b, foto: '' }))}
                            className="px-2 py-1 rounded bg-blood/15 text-[11px] text-red-300 border border-blood/40 cursor-pointer"
                          >
                            Quitar foto
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={borrador.tipo}
                      onChange={(e) =>
                        setBorrador((b) => ({ ...b, tipo: e.target.value }))
                      }
                      className="rounded-lg bg-iron-950 border border-iron-700 px-2.5 py-1.5 text-xs text-parchment focus:outline-none focus:border-ember"
                    >
                      {TIPOS_VINCULO.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={borrador.ubicacion}
                      onChange={(e) =>
                        setBorrador((b) => ({ ...b, ubicacion: e.target.value }))
                      }
                      placeholder="Ubicación..."
                      className="rounded-lg bg-iron-950 border border-iron-700 px-2.5 py-1.5 text-xs text-parchment focus:outline-none focus:border-ember"
                    />
                  </div>

                  <textarea
                    rows={2}
                    value={borrador.descripcion}
                    onChange={(e) =>
                      setBorrador((b) => ({ ...b, descripcion: e.target.value }))
                    }
                    placeholder="Descripción e historia..."
                    className="w-full rounded-lg bg-iron-950 border border-iron-700 px-2.5 py-1.5 text-xs text-parchment focus:outline-none focus:border-ember resize-none"
                  />

                  <input
                    type="text"
                    value={borrador.mejora}
                    onChange={(e) =>
                      setBorrador((b) => ({ ...b, mejora: e.target.value }))
                    }
                    placeholder="Mejora o beneficio que ofrece..."
                    className="w-full rounded-lg bg-iron-950 border border-iron-700 px-2.5 py-1.5 text-xs text-amber-200 focus:outline-none focus:border-ember"
                  />

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditandoId(null);
                        setBorrador(null);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-iron-800 text-xs text-parchment-muted cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Cancelar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => guardarEdicion(v.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 font-bold text-xs cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Guardar</span>
                    </button>
                  </div>
                </article>
              );
            }

            return (
              <article
                key={v.id}
                className="rounded-xl border border-iron-800 bg-iron-900/80 p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 rounded-xl overflow-hidden border border-iron-700 bg-iron-950 flex items-center justify-center shrink-0">
                    {v.foto ? (
                      <img
                        src={v.foto}
                        alt={v.nombre}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Users className="w-6 h-6 text-iron-600" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-ember">
                          {v.tipo || 'Persona'}
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-parchment truncate">
                          {v.nombre}
                        </h4>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => iniciarEdicion(v)}
                          className="p-1.5 rounded-lg bg-iron-800 hover:bg-iron-700 text-iron-400 hover:text-amber-300 cursor-pointer"
                          title="Editar vínculo"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => eliminarVinculo(v.id)}
                          className="p-1.5 rounded-lg text-iron-500 hover:text-red-400 hover:bg-iron-800 cursor-pointer"
                          title="Eliminar vínculo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {v.ubicacion && (
                      <p className="text-[11px] text-iron-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-iron-500 shrink-0" />
                        <span className="truncate">{v.ubicacion}</span>
                      </p>
                    )}

                    {v.descripcion && (
                      <p className="text-xs text-parchment-muted leading-relaxed whitespace-pre-wrap">
                        {v.descripcion}
                      </p>
                    )}
                  </div>
                </div>

                {v.mejora && (
                  <div className="rounded-lg bg-ember/10 border border-ember/30 px-3 py-2 flex items-start gap-2 text-xs text-amber-200">
                    <Sparkles className="w-3.5 h-3.5 text-ember shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-amber-300">Mejora: </span>
                      <span>{v.mejora}</span>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}