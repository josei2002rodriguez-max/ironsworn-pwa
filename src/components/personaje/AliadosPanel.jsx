import React, { useState } from 'react';
import {
  UserCheck,
  Plus,
  Camera,
  Trash2,
  Pencil,
  Save,
  X,
  Heart,
  Brain,
  Flame,
  Minus,
  Swords
} from 'lucide-react';
import { useGame } from '../../context/GameContext.jsx';
import { comprimirImagen } from '../../utils/imageHelper.js';

export default function AliadosPanel() {
  const { campanaActiva, actualizarCampanaActiva } = useGame();

  const aliados = campanaActiva.aliados || [];
  const aliadosActivos = campanaActiva.combate?.aliadosActivos || [];

  // Formulario nuevo aliado
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [nombre, setNombre] = useState('');
  const [jugador, setJugador] = useState('');
  const [rol, setRol] = useState('');
  const [notas, setNotas] = useState('');
  const [foto, setFoto] = useState('');
  const [errorFoto, setErrorFoto] = useState('');

  // Edición en línea
  const [editandoId, setEditandoId] = useState(null);
  const [borrador, setBorrador] = useState(null);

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
      // Ignorar archivo inválido
    } finally {
      e.target.value = '';
    }
  };

  const crearAliado = (e) => {
    e.preventDefault();
    if (!nombre.trim()) return;

    const nuevo = {
      id: `aliado-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      nombre: nombre.trim(),
      jugador: jugador.trim(),
      rol: rol.trim(),
      notas: notas.trim(),
      foto,
      salud: 5,
      entereza: 5,
      impulso: 2
    };

    actualizarCampanaActiva((c) => ({
      ...c,
      aliados: [nuevo, ...(c.aliados || [])]
    }));

    setNombre('');
    setJugador('');
    setRol('');
    setNotas('');
    setFoto('');
    setErrorFoto('');
    setMostrarFormulario(false);
  };

  const iniciarEdicion = (aliado) => {
    setEditandoId(aliado.id);
    setBorrador({
      nombre: aliado.nombre || '',
      jugador: aliado.jugador || '',
      rol: aliado.rol || '',
      notas: aliado.notas || '',
      foto: aliado.foto || ''
    });
  };

  const guardarEdicion = (id) => {
    if (!borrador || !borrador.nombre.trim()) return;
    actualizarCampanaActiva((c) => ({
      ...c,
      aliados: (c.aliados || []).map((a) =>
        a.id === id
          ? {
              ...a,
              nombre: borrador.nombre.trim(),
              jugador: borrador.jugador.trim(),
              rol: borrador.rol.trim(),
              notas: borrador.notas.trim(),
              foto: borrador.foto
            }
          : a
      )
    }));
    setEditandoId(null);
    setBorrador(null);
  };

  const eliminarAliado = (id) => {
    actualizarCampanaActiva((c) => ({
      ...c,
      aliados: (c.aliados || []).filter((a) => a.id !== id),
      combate: {
        ...(c.combate || { iniciativa: true, enemigos: [], aliadosActivos: [] }),
        aliadosActivos: (c.combate?.aliadosActivos || []).filter((ac) => ac.id !== id)
      }
    }));
    if (editandoId === id) {
      setEditandoId(null);
      setBorrador(null);
    }
  };

  const ajustarMedidorAliado = (id, campo, delta, min, max) => {
    actualizarCampanaActiva((c) => ({
      ...c,
      aliados: (c.aliados || []).map((a) => {
        if (a.id !== id) return a;
        const actual = a[campo] ?? (campo === 'impulso' ? 2 : 5);
        return { ...a, [campo]: Math.max(min, Math.min(max, actual + delta)) };
      })
    }));
  };

  const alternarEnCombate = (id) => {
    actualizarCampanaActiva((c) => {
      const combateActual = c.combate || { iniciativa: true, enemigos: [], aliadosActivos: [] };
      const lista = combateActual.aliadosActivos || [];
      const existe = lista.some((a) => a.id === id);
      const nuevaLista = existe
        ? lista.filter((a) => a.id !== id)
        : [...lista, { id, iniciativa: true }];
      return {
        ...c,
        combate: {
          ...combateActual,
          aliadosActivos: nuevaLista
        }
      };
    });
  };

  return (
    <div className="space-y-5">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm sm:text-base font-bold uppercase tracking-wider text-parchment flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-ember" />
            <span>Compañeros y Aliados ({aliados.length})</span>
          </h3>
          <p className="text-xs text-iron-400">
            Guarda a los otros jugadores de tu grupo con su foto y datos para sumarlos rápido al rastreador de combate.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMostrarFormulario((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 font-bold text-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{mostrarFormulario ? 'Cerrar formulario' : 'Añadir aliado'}</span>
        </button>
      </div>

      {/* Formulario nuevo aliado */}
      {mostrarFormulario && (
        <form
          onSubmit={crearAliado}
          className="rounded-xl border border-ember/40 bg-iron-900/95 p-5 space-y-4"
        >
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            {/* Foto */}
            <div className="flex sm:flex-col items-center gap-2 shrink-0">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-iron-700 bg-iron-950 flex items-center justify-center">
                {foto ? (
                  <img src={foto} alt="Vista previa" className="w-full h-full object-cover" />
                ) : (
                  <UserCheck className="w-8 h-8 text-iron-600" />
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
                  placeholder="Nombre del personaje *"
                  className="rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
                />
                <input
                  type="text"
                  value={jugador}
                  onChange={(e) => setJugador(e.target.value)}
                  placeholder="Jugador/a (opcional)"
                  className="rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
                />
                <input
                  type="text"
                  value={rol}
                  onChange={(e) => setRol(e.target.value)}
                  placeholder="Arquetipo / Rol (ej: Arquero)"
                  className="rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
                />
              </div>

              <textarea
                rows={3}
                value={notas}
                onChange={(e) => setNotas(e.target.value)}
                placeholder="Datos útiles en mesa: armas, recursos clave, características principales, juramentos compartidos..."
                className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember resize-none"
              />

              {errorFoto && <p className="text-xs text-red-300">{errorFoto}</p>}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-iron-800">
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
              <span>Guardar aliado</span>
            </button>
          </div>
        </form>
      )}

      {/* Lista de Aliados */}
      {aliados.length === 0 ? (
        <div className="rounded-xl border border-dashed border-iron-800 bg-iron-900/40 p-6 text-center text-xs text-iron-400">
          Todavía no has añadido compañeros de grupo. Crea aquí a los demás PJ para tener sus datos a mano y activarlos en combate.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {aliados.map((aliado) => {
            const enEdicion = editandoId === aliado.id && borrador;
            const enCombate = aliadosActivos.some((ac) => ac.id === aliado.id);

            if (enEdicion) {
              return (
                <article
                  key={aliado.id}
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
                        <UserCheck className="w-6 h-6 text-iron-600" />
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
                    <input
                      type="text"
                      value={borrador.jugador}
                      onChange={(e) =>
                        setBorrador((b) => ({ ...b, jugador: e.target.value }))
                      }
                      placeholder="Jugador/a..."
                      className="rounded-lg bg-iron-950 border border-iron-700 px-2.5 py-1.5 text-xs text-parchment focus:outline-none focus:border-ember"
                    />
                    <input
                      type="text"
                      value={borrador.rol}
                      onChange={(e) =>
                        setBorrador((b) => ({ ...b, rol: e.target.value }))
                      }
                      placeholder="Rol / Arquetipo..."
                      className="rounded-lg bg-iron-950 border border-iron-700 px-2.5 py-1.5 text-xs text-parchment focus:outline-none focus:border-ember"
                    />
                  </div>

                  <textarea
                    rows={3}
                    value={borrador.notas}
                    onChange={(e) =>
                      setBorrador((b) => ({ ...b, notas: e.target.value }))
                    }
                    placeholder="Datos y notas..."
                    className="w-full rounded-lg bg-iron-950 border border-iron-700 px-2.5 py-1.5 text-xs text-parchment focus:outline-none focus:border-ember resize-none"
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
                      onClick={() => guardarEdicion(aliado.id)}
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
                key={aliado.id}
                className="rounded-xl border border-iron-800 bg-iron-900/80 p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 rounded-xl overflow-hidden border border-iron-700 bg-iron-950 flex items-center justify-center shrink-0">
                    {aliado.foto ? (
                      <img
                        src={aliado.foto}
                        alt={aliado.nombre}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <UserCheck className="w-6 h-6 text-iron-600" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-sm sm:text-base font-bold text-parchment truncate">
                          {aliado.nombre}
                        </h4>
                        {(aliado.rol || aliado.jugador) && (
                          <p className="text-[11px] text-amber-300/90 truncate">
                            {[aliado.rol, aliado.jugador ? `Jugador: ${aliado.jugador}` : '']
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => iniciarEdicion(aliado)}
                          className="p-1.5 rounded-lg bg-iron-800 hover:bg-iron-700 text-iron-400 hover:text-amber-300 cursor-pointer"
                          title="Editar aliado"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => eliminarAliado(aliado.id)}
                          className="p-1.5 rounded-lg text-iron-500 hover:text-red-400 hover:bg-iron-800 cursor-pointer"
                          title="Eliminar aliado"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {aliado.notas && (
                      <p className="text-xs text-parchment-muted whitespace-pre-wrap leading-relaxed">
                        {aliado.notas}
                      </p>
                    )}
                  </div>
                </div>

                {/* Medidores rápidos opcionales + botón combate */}
                <div className="pt-2.5 border-t border-iron-800 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs">
                    {[
                      { clave: 'salud', icono: Heart, color: 'text-red-400', min: 0, max: 5, val: aliado.salud ?? 5 },
                      { clave: 'entereza', icono: Brain, color: 'text-sky-400', min: 0, max: 5, val: aliado.entereza ?? 5 },
                      { clave: 'impulso', icono: Flame, color: 'text-ember', min: -6, max: 10, val: aliado.impulso ?? 2 }
                    ].map((m) => {
                      const Icono = m.icono;
                      return (
                        <div
                          key={m.clave}
                          className="inline-flex items-center gap-1 rounded-lg bg-iron-950 border border-iron-800 px-1.5 py-1"
                        >
                          <Icono className={`w-3 h-3 ${m.color}`} />
                          <button
                            type="button"
                            onClick={() =>
                              ajustarMedidorAliado(aliado.id, m.clave, -1, m.min, m.max)
                            }
                            className="text-iron-400 hover:text-parchment cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-bold text-parchment min-w-[18px] text-center">
                            {m.val > 0 ? `+${m.val}` : m.val}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              ajustarMedidorAliado(aliado.id, m.clave, 1, m.min, m.max)
                            }
                            className="text-iron-400 hover:text-parchment cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => alternarEnCombate(aliado.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                      enCombate
                        ? 'bg-moss/20 border-moss/50 text-lime-300'
                        : 'bg-iron-800 hover:bg-iron-700 border-iron-700 text-parchment-muted hover:text-amber-300'
                    }`}
                  >
                    <Swords className="w-3.5 h-3.5" />
                    <span>{enCombate ? 'En combate' : 'Sumar a combate'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}