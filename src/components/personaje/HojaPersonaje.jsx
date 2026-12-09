import React, { useState } from 'react';
import {
  User,
  Heart,
  Brain,
  Backpack,
  Flame,
  AlertTriangle,
  Award,
  Minus,
  Plus,
  RotateCcw,
  ScrollText,
  FolderPlus,
  Check,
  Camera,
  Trash2
} from 'lucide-react';
import { useGame } from '../../context/GameContext.jsx';
import { comprimirImagen } from '../../utils/imageHelper.js';

const CARACTERISTICAS = [
  { clave: 'corazon', nombre: 'Corazón', desc: 'Coraje, empatía, lealtad' },
  { clave: 'filo', nombre: 'Filo', desc: 'Rapidez, agilidad, distancia' },
  { clave: 'hierro', nombre: 'Hierro', desc: 'Fuerza, resistencia, cuerpo a cuerpo' },
  { clave: 'mente', nombre: 'Mente', desc: 'Pericia, observación, saber' },
  { clave: 'sombra', nombre: 'Sombra', desc: 'Sigilo, engaño, astucia' }
];

const GRUPOS_DEBILIDADES = [
  {
    titulo: 'Condiciones',
    subtitulo: 'Temporales · Bloquean recuperación',
    items: [
      { clave: 'herido', nombre: 'Herido', nota: 'Bloquea +Salud' },
      { clave: 'conmocionado', nombre: 'Conmocionado', nota: 'Bloquea +Entereza' },
      { clave: 'sinSuministros', nombre: 'Sin suministros', nota: 'Bloquea +Suministros' },
      { clave: 'sobrecargado', nombre: 'Sobrecargado', nota: 'Carga excesiva' }
    ]
  },
  {
    titulo: 'Desgracias',
    subtitulo: 'Permanentes',
    items: [
      { clave: 'mutilado', nombre: 'Mutilado', nota: 'Lesión permanente' },
      { clave: 'corrompido', nombre: 'Corrompido', nota: 'Trauma profundo' }
    ]
  },
  {
    titulo: 'Cargas',
    subtitulo: 'Se eliminan al cumplir la búsqueda',
    items: [
      { clave: 'maldito', nombre: 'Maldito', nota: 'Afrontar la muerte' },
      { clave: 'atormentado', nombre: 'Atormentado', nota: 'Afrontar la desolación' }
    ]
  }
];

export default function HojaPersonaje() {
  const {
    estado,
    campanaActiva,
    personaje,
    limitesImpulso,
    actualizarCampanaActiva,
    actualizarPersonaje,
    ajustarMedidor,
    ajustarImpulso,
    restablecerImpulso,
    alternarDebilidad,
    crearNuevaCampana,
    seleccionarCampana
  } = useGame();

  const [creandoCampana, setCreandoCampana] = useState(false);
  const [nombreNuevaCampana, setNombreNuevaCampana] = useState('');
  const [errorFoto, setErrorFoto] = useState('');

  const manejarSubirFoto = async (evento) => {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    setErrorFoto('');
    try {
      const dataUrl = await comprimirImagen(archivo, { tamano: 360, calidad: 0.8 });
      actualizarPersonaje((pj) => ({ ...pj, foto: dataUrl }));
    } catch (err) {
      setErrorFoto(err.message);
    } finally {
      evento.target.value = '';
    }
  };

  const quitarFoto = () => {
    actualizarPersonaje((pj) => ({ ...pj, foto: '' }));
  };

  const cambiarStat = (clave, delta) => {
    actualizarPersonaje((pj) => {
      const actual = pj.caracteristicas[clave] ?? 1;
      const nuevo = Math.min(4, Math.max(1, actual + delta));
      return {
        ...pj,
        caracteristicas: {
          ...pj.caracteristicas,
          [clave]: nuevo
        }
      };
    });
  };

  const ajustarXp = (campo, delta) => {
    actualizarPersonaje((pj) => {
      const nuevoValor = Math.max(0, Math.min(30, (pj[campo] ?? 0) + delta));
      if (campo === 'xpGastada') {
        return { ...pj, xpGastada: Math.min(nuevoValor, pj.xpGanada) };
      }
      return {
        ...pj,
        xpGanada: nuevoValor,
        xpGastada: Math.min(pj.xpGastada, nuevoValor)
      };
    });
  };

  const manejarCrearCampana = (e) => {
    e.preventDefault();
    if (!nombreNuevaCampana.trim()) return;
    crearNuevaCampana(nombreNuevaCampana.trim());
    setNombreNuevaCampana('');
    setCreandoCampana(false);
  };

  const valoresOrdenados = Object.values(personaje.caracteristicas)
    .slice()
    .sort((a, b) => b - a)
    .join(',');
  const repartoEstandar = valoresOrdenados === '3,2,2,1,1';

  const xpDisponible = Math.max(0, (personaje.xpGanada ?? 0) - (personaje.xpGastada ?? 0));

  const medidores = [
    {
      clave: 'salud',
      nombre: 'Salud',
      valor: personaje.salud,
      icono: Heart,
      color: 'text-red-400',
      barra: 'bg-red-500/80',
      bloqueado: personaje.debilidades.herido
    },
    {
      clave: 'entereza',
      nombre: 'Entereza',
      valor: personaje.entereza,
      icono: Brain,
      color: 'text-sky-400',
      barra: 'bg-sky-500/80',
      bloqueado: personaje.debilidades.conmocionado
    },
    {
      clave: 'suministros',
      nombre: 'Suministros',
      valor: personaje.suministros,
      icono: Backpack,
      color: 'text-amber-400',
      barra: 'bg-amber-500/80',
      bloqueado: personaje.debilidades.sinSuministros
    }
  ];

  return (
    <div className="space-y-5">
      {/* Selector y creación de campaña */}
      <section className="rounded-xl border border-iron-800 bg-iron-900/80 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <ScrollText className="w-4 h-4 text-ember shrink-0" />
            <select
              value={campanaActiva.id}
              onChange={(e) => seleccionarCampana(e.target.value)}
              className="bg-iron-950 border border-iron-700 rounded-lg px-2.5 py-1.5 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember max-w-full"
            >
              {estado.campanas.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setCreandoCampana((v) => !v)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs font-medium text-parchment border border-iron-700 cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5 text-ember" />
            <span>Nueva campaña</span>
          </button>
        </div>

        {creandoCampana && (
          <form onSubmit={manejarCrearCampana} className="flex gap-2 pt-1">
            <input
              type="text"
              value={nombreNuevaCampana}
              onChange={(e) => setNombreNuevaCampana(e.target.value)}
              placeholder="Nombre de la nueva crónica..."
              className="flex-1 rounded-lg bg-iron-950 border border-iron-700 px-3 py-1.5 text-xs text-parchment focus:outline-none focus:border-ember"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 text-xs font-bold cursor-pointer"
            >
              Crear
            </button>
          </form>
        )}
      </section>

      {/* Identidad del personaje + Retrato */}
      <section className="rounded-xl border border-iron-800 bg-iron-900/80 p-5 space-y-4">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-iron-400">
          <User className="w-4 h-4 text-ember" />
          <span>Identidad del Juramentado</span>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-start">
          {/* Retrato del personaje */}
          <div className="flex sm:flex-col items-center gap-3 sm:gap-2 shrink-0 w-full sm:w-32">
            <div className="relative w-24 h-24 sm:w-32 sm:h-32 rounded-xl overflow-hidden border border-iron-700 bg-iron-950 flex items-center justify-center shrink-0">
              {personaje.foto ? (
                <img
                  src={personaje.foto}
                  alt={personaje.nombre}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="w-10 h-10 text-iron-600" />
              )}
            </div>

            <div className="flex sm:w-full items-center justify-center gap-1.5">
              <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-iron-800 hover:bg-iron-700 text-[11px] font-semibold text-parchment border border-iron-700 cursor-pointer">
                <Camera className="w-3.5 h-3.5 text-ember" />
                <span>{personaje.foto ? 'Cambiar' : 'Subir foto'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={manejarSubirFoto}
                  className="hidden"
                />
              </label>

              {personaje.foto && (
                <button
                  type="button"
                  onClick={quitarFoto}
                  className="p-1.5 rounded-lg bg-blood/15 hover:bg-blood/25 text-red-300 border border-blood/40 cursor-pointer"
                  title="Quitar imagen"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Campos de texto */}
          <div className="flex-1 w-full space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
                  Nombre del personaje
                </label>
                <input
                  type="text"
                  value={personaje.nombre}
                  onChange={(e) =>
                    actualizarPersonaje((pj) => ({ ...pj, nombre: e.target.value }))
                  }
                  className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-sm font-semibold text-parchment focus:outline-none focus:border-ember"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
                  Nombre de la campaña
                </label>
                <input
                  type="text"
                  value={campanaActiva.nombre}
                  onChange={(e) =>
                    actualizarCampanaActiva((c) => ({ ...c, nombre: e.target.value }))
                  }
                  className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-sm text-parchment focus:outline-none focus:border-ember"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
                  Concepto y trasfondo
                </label>
                <textarea
                  rows={2}
                  value={personaje.concepto}
                  onChange={(e) =>
                    actualizarPersonaje((pj) => ({ ...pj, concepto: e.target.value }))
                  }
                  placeholder="Motivaciones, pasado, comunidad de origen..."
                  className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider text-iron-400 mb-1">
                  Equipo relevante
                </label>
                <textarea
                  rows={2}
                  value={personaje.equipo}
                  onChange={(e) =>
                    actualizarPersonaje((pj) => ({ ...pj, equipo: e.target.value }))
                  }
                  placeholder="Armas, armadura, reliquias u objetos de valor narrativo..."
                  className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember resize-none"
                />
              </div>
            </div>

            {errorFoto && (
              <p className="text-xs text-red-300 bg-blood/20 border border-blood/50 rounded-lg px-3 py-1.5">
                {errorFoto}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Características */}
      <section className="rounded-xl border border-iron-800 bg-iron-900/80 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-widest text-iron-400">
            Características
          </h3>
          <span
            className={`text-[11px] px-2 py-0.5 rounded border ${
              repartoEstandar
                ? 'bg-moss/15 border-moss/40 text-lime-300'
                : 'bg-iron-800 border-iron-700 text-iron-400'
            }`}
          >
            {repartoEstandar ? 'Reparto estándar (3, 2, 2, 1, 1)' : 'Reparto personalizado'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {CARACTERISTICAS.map((stat) => {
            const valor = personaje.caracteristicas[stat.clave] ?? 1;
            return (
              <div
                key={stat.clave}
                className="rounded-xl bg-iron-950 border border-iron-800 p-3 flex flex-col items-center text-center"
              >
                <span className="text-xs font-bold uppercase tracking-wider text-parchment">
                  {stat.nombre}
                </span>
                <span className="text-[10px] text-iron-500 mt-0.5 leading-tight min-h-[26px] flex items-center">
                  {stat.desc}
                </span>
                <div className="text-2xl font-extrabold text-amber-300 my-1.5">+{valor}</div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => cambiarStat(stat.clave, -1)}
                    className="p-1 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
                    aria-label={`Reducir ${stat.nombre}`}
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => cambiarStat(stat.clave, 1)}
                    className="p-1 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
                    aria-label={`Aumentar ${stat.nombre}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Medidores vitales e Impulso */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-iron-800 bg-iron-900/80 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-300">
              <Flame className="w-4 h-4 text-ember" />
              <span>Impulso</span>
            </div>
            <button
              type="button"
              onClick={restablecerImpulso}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-iron-800 hover:bg-iron-700 text-[11px] text-parchment border border-iron-700 cursor-pointer"
              title="Restablecer al impulso inicial"
            >
              <RotateCcw className="w-3 h-3 text-ember" />
              <span>Restablecer (+{limitesImpulso.inicial})</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-4 bg-iron-950 border border-iron-800 rounded-xl p-4">
            <button
              type="button"
              onClick={() => ajustarImpulso(-1)}
              className="w-10 h-10 rounded-lg bg-iron-800 hover:bg-iron-700 flex items-center justify-center text-parchment cursor-pointer"
              aria-label="Restar impulso"
            >
              <Minus className="w-5 h-5" />
            </button>

            <div className="text-center">
              <div
                className={`text-4xl font-extrabold ${
                  personaje.impulso < 0 ? 'text-red-400' : 'text-amber-300'
                }`}
              >
                {personaje.impulso > 0 ? `+${personaje.impulso}` : personaje.impulso}
              </div>
              <div className="text-[11px] text-iron-400 mt-1">
                Mínimo -6 · Inicial +{limitesImpulso.inicial} · Máximo +{limitesImpulso.max}
              </div>
            </div>

            <button
              type="button"
              onClick={() => ajustarImpulso(1)}
              className="w-10 h-10 rounded-lg bg-iron-800 hover:bg-iron-700 flex items-center justify-center text-parchment cursor-pointer"
              aria-label="Sumar impulso"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-iron-800 bg-iron-900/80 p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-widest text-iron-400">
            Estado y Recursos Vitales
          </h3>

          <div className="space-y-2.5">
            {medidores.map((m) => {
              const Icono = m.icono;
              return (
                <div
                  key={m.clave}
                  className="rounded-lg bg-iron-950 border border-iron-800 px-3 py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2 min-w-[115px]">
                    <Icono className={`w-4 h-4 ${m.color}`} />
                    <div>
                      <div className="text-xs font-semibold text-parchment">{m.nombre}</div>
                      {m.bloqueado && (
                        <div className="text-[10px] text-red-400">Bloqueado</div>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <div
                        key={n}
                        className={`h-2 flex-1 rounded-sm transition-colors ${
                          n <= m.valor ? m.barra : 'bg-iron-800'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => ajustarMedidor(m.clave, -1)}
                      className="p-1 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-bold text-parchment">
                      +{m.valor}
                    </span>
                    <button
                      type="button"
                      onClick={() => ajustarMedidor(m.clave, 1)}
                      disabled={m.bloqueado}
                      className="p-1 rounded bg-iron-800 hover:bg-iron-700 disabled:opacity-30 text-parchment cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Experiencia */}
      <section className="rounded-xl border border-iron-800 bg-iron-900/80 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-iron-400">
            <Award className="w-4 h-4 text-ember" />
            <span>Experiencia</span>
          </div>
          <div className="text-xs text-parchment-muted">
            Disponible: <strong className="text-amber-300">{xpDisponible} XP</strong>{' '}
            <span className="text-iron-500">(Nuevo recurso: 3 · Mejora: 2)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-lg bg-iron-950 border border-iron-800 p-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-parchment">XP Ganada</div>
              <div className="text-[11px] text-iron-500">Al cumplir juramentos</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => ajustarXp('xpGanada', -1)}
                className="p-1.5 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center text-base font-bold text-parchment">
                {personaje.xpGanada ?? 0}
              </span>
              <button
                type="button"
                onClick={() => ajustarXp('xpGanada', 1)}
                className="p-1.5 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="rounded-lg bg-iron-950 border border-iron-800 p-3 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-parchment">XP Gastada</div>
              <div className="text-[11px] text-iron-500">Movimiento Mejorar</div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => ajustarXp('xpGastada', -1)}
                className="p-1.5 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-7 text-center text-base font-bold text-parchment">
                {personaje.xpGastada ?? 0}
              </span>
              <button
                type="button"
                onClick={() => ajustarXp('xpGastada', 1)}
                className="p-1.5 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Debilidades */}
      <section className="rounded-xl border border-iron-800 bg-iron-900/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-iron-400">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <span>Debilidades</span>
          </div>
          <span className="text-xs text-iron-400">
            Activas: <strong className="text-parchment">{limitesImpulso.activas}</strong> ·
            Impulso máx: <strong className="text-amber-300">+{limitesImpulso.max}</strong> ·
            Inicial: <strong className="text-amber-300">+{limitesImpulso.inicial}</strong>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {GRUPOS_DEBILIDADES.map((grupo) => (
            <div
              key={grupo.titulo}
              className="rounded-lg bg-iron-950 border border-iron-800 p-3.5 space-y-2.5"
            >
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-parchment">
                  {grupo.titulo}
                </h4>
                <p className="text-[10px] text-iron-500">{grupo.subtitulo}</p>
              </div>

              <div className="space-y-1.5">
                {grupo.items.map((item) => {
                  const activa = Boolean(personaje.debilidades[item.clave]);
                  return (
                    <button
                      key={item.clave}
                      type="button"
                      onClick={() => alternarDebilidad(item.clave)}
                      className={`w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer ${
                        activa
                          ? 'bg-blood/20 border-blood/60 text-red-200'
                          : 'bg-iron-900 border-iron-800 text-parchment-muted hover:border-iron-700'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-semibold">{item.nombre}</div>
                        <div className="text-[10px] opacity-75">{item.nota}</div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                          activa
                            ? 'bg-blood border-red-400 text-white'
                            : 'border-iron-600 bg-iron-950'
                        }`}
                      >
                        {activa && <Check className="w-3 h-3" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}