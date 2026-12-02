import React, { useMemo, useState } from 'react';
import {
  Layers,
  Plus,
  Search,
  Check,
  Copy,
  Trash2,
  Heart,
  Shield,
  Sparkles,
  Swords,
  PawPrint,
  Compass,
  Minus
} from 'lucide-react';
import recursosOficiales from '../../data/recursos.json';
import { useGame } from '../../context/GameContext.jsx';
import CreadorCarta from './CreadorCarta.jsx';

const ESTILOS_TIPO = {
  'Compañero': {
    icono: PawPrint,
    cabecera: 'bg-emerald-950/70 border-emerald-700/50 text-emerald-300',
    badge: 'bg-emerald-900/50 text-emerald-300 border-emerald-700/50'
  },
  'Senda': {
    icono: Compass,
    cabecera: 'bg-amber-950/60 border-amber-700/50 text-amber-300',
    badge: 'bg-amber-900/40 text-amber-300 border-amber-700/50'
  },
  'Talento de combate': {
    icono: Swords,
    cabecera: 'bg-red-950/60 border-red-800/50 text-red-300',
    badge: 'bg-red-900/40 text-red-300 border-red-800/50'
  },
  'Ritual': {
    icono: Sparkles,
    cabecera: 'bg-indigo-950/60 border-indigo-700/50 text-indigo-300',
    badge: 'bg-indigo-900/40 text-indigo-300 border-indigo-700/50'
  }
};

const FILTROS_TIPO = ['Todos', 'Compañero', 'Senda', 'Talento de combate', 'Ritual'];

function CartaRecurso({
  carta,
  esEquipada = false,
  yaEquipadaEnBiblioteca = false,
  onToggleCapacidad,
  onCambiarSalud,
  onCambiarNombreCustom,
  onEquipar,
  onDesequipar,
  onClonar,
  onEliminarHomebrew
}) {
  const estilo = ESTILOS_TIPO[carta.tipo] || ESTILOS_TIPO['Senda'];
  const Icono = estilo.icono;

  return (
    <article className="rounded-xl border border-iron-700 bg-iron-900/95 shadow-lg overflow-hidden flex flex-col justify-between">
      <div>
        {/* Cabecera estilo carta física */}
        <div className={`px-4 py-2.5 border-b flex items-center justify-between gap-2 ${estilo.cabecera}`}>
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest">
            <Icono className="w-3.5 h-3.5 shrink-0" />
            <span>{carta.tipo}</span>
          </div>
          {carta.origen === 'homebrew' && (
            <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-iron-950/70 text-amber-300 border border-ember/40">
              Homebrew
            </span>
          )}
        </div>

        {/* Cuerpo de la carta */}
        <div className="p-4 space-y-3">
          <div>
            <h4 className="text-base font-extrabold tracking-wide uppercase text-parchment">
              {carta.nombre}
            </h4>
            {carta.requisito && (
              <p className="text-[11px] italic text-iron-400 mt-0.5 leading-snug">
                {carta.requisito}
              </p>
            )}
          </div>

          {/* Campo de nombre editable si es carta equipada de Compañero */}
          {esEquipada && carta.tipo === 'Compañero' && (
            <input
              type="text"
              value={carta.nombrePersonalizado || ''}
              onChange={(e) => onCambiarNombreCustom(carta.instanciaId, e.target.value)}
              placeholder="Nombre de tu compañero..."
              className="w-full rounded-lg bg-iron-950 border border-iron-700 px-2.5 py-1.5 text-xs text-amber-200 placeholder:text-iron-500 focus:outline-none focus:border-ember"
            />
          )}

          {/* Lista de capacidades */}
          <div className="space-y-2">
            {(carta.capacidades || []).map((cap, idx) => {
              if (!cap.texto) return null;
              return (
                <div
                  key={idx}
                  onClick={() => esEquipada && onToggleCapacidad(carta.instanciaId, idx)}
                  className={`flex items-start gap-2.5 text-xs leading-relaxed rounded-lg p-1.5 transition-colors ${
                    esEquipada ? 'cursor-pointer hover:bg-iron-800/70' : ''
                  }`}
                >
                  <div
                    className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                      cap.activa
                        ? 'bg-ember border-amber-400 text-iron-950'
                        : 'bg-iron-950 border-iron-600 text-transparent'
                    }`}
                  >
                    <Check className="w-3 h-3 stroke-[3]" />
                  </div>
                  <p className={cap.activa ? 'text-parchment' : 'text-iron-400'}>
                    {cap.texto}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Pie de carta: medidor de salud de compañero + acciones */}
      <div className="px-4 py-3 border-t border-iron-800 bg-iron-950/60 space-y-2.5">
        {carta.tieneSalud && (
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-red-300">
              <Heart className="w-3.5 h-3.5 text-red-400" />
              <span>Salud</span>
            </div>

            {esEquipada ? (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onCambiarSalud(carta.instanciaId, -1)}
                  className="p-1 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <div className="flex items-center gap-1 px-1">
                  {Array.from({ length: carta.saludMax + 1 }).map((_, n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => onCambiarSalud(carta.instanciaId, n, true)}
                      className={`w-6 h-6 rounded text-[11px] font-bold border cursor-pointer ${
                        (carta.saludActual ?? carta.saludMax) === n
                          ? 'bg-ember text-iron-950 border-amber-300'
                          : 'bg-iron-900 text-iron-400 border-iron-700 hover:text-parchment'
                      }`}
                    >
                      {n === 0 ? '0' : `+${n}`}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => onCambiarSalud(carta.instanciaId, 1)}
                  className="p-1 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <span className="text-xs font-bold text-parchment-muted">
                Máx. +{carta.saludMax}
              </span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          {esEquipada ? (
            <button
              type="button"
              onClick={() => onDesequipar(carta.instanciaId)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blood/15 hover:bg-blood/25 text-red-300 border border-blood/40 text-xs cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Quitar del mazo</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onEquipar(carta)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                yaEquipadaEnBiblioteca
                  ? 'bg-moss/20 hover:bg-moss/30 text-lime-300 border border-moss/50'
                  : 'bg-ember hover:bg-amber-600 text-iron-950'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{yaEquipadaEnBiblioteca ? 'Equipar otra copia' : 'Equipar carta'}</span>
            </button>
          )}

          <div className="flex items-center gap-1.5">
            {onClonar && (
              <button
                type="button"
                onClick={() => onClonar(carta)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs text-parchment-muted hover:text-parchment border border-iron-700 cursor-pointer"
                title="Clonar como carta Homebrew"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Clonar</span>
              </button>
            )}

            {!esEquipada && carta.origen === 'homebrew' && onEliminarHomebrew && (
              <button
                type="button"
                onClick={() => onEliminarHomebrew(carta.id)}
                className="p-1.5 rounded-lg text-iron-500 hover:text-red-400 hover:bg-iron-800 cursor-pointer"
                title="Eliminar carta Homebrew"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

export default function MazoRecursos() {
  const { estado, personaje, actualizarPersonaje, actualizarHomebrew } = useGame();

  const [pestana, setPestana] = useState('equipados'); // 'equipados' | 'biblioteca'
  const [filtroTipo, setFiltroTipo] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [mostrarCreador, setMostrarCreador] = useState(false);
  const [cartaAClonar, setCartaAClonar] = useState(null);

  const equipados = personaje.recursosEquipados || [];
  const bibliotecaCompleta = useMemo(
    () => [...(estado.homebrew?.recursos || []), ...recursosOficiales],
    [estado.homebrew?.recursos]
  );

  const idsEquipados = useMemo(() => new Set(equipados.map((c) => c.id)), [equipados]);

  const bibliotecaFiltrada = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return bibliotecaCompleta.filter((c) => {
      if (filtroTipo !== 'Todos' && c.tipo !== filtroTipo) return false;
      if (!q) return true;
      return (
        c.nombre.toLowerCase().includes(q) ||
        c.tipo.toLowerCase().includes(q) ||
        (c.capacidades || []).some((cap) => cap.texto.toLowerCase().includes(q))
      );
    });
  }, [bibliotecaCompleta, filtroTipo, busqueda]);

  const equiparCarta = (carta) => {
    const instancia = {
      ...carta,
      instanciaId: `eq-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      nombrePersonalizado: '',
      saludActual: carta.tieneSalud ? carta.saludMax : 0,
      capacidades: (carta.capacidades || []).map((c) => ({ ...c }))
    };
    actualizarPersonaje((pj) => ({
      ...pj,
      recursosEquipados: [...(pj.recursosEquipados || []), instancia]
    }));
    setPestana('equipados');
  };

  const desequiparCarta = (instanciaId) => {
    actualizarPersonaje((pj) => ({
      ...pj,
      recursosEquipados: (pj.recursosEquipados || []).filter(
        (c) => c.instanciaId !== instanciaId
      )
    }));
  };

  const toggleCapacidad = (instanciaId, idxCap) => {
    actualizarPersonaje((pj) => ({
      ...pj,
      recursosEquipados: (pj.recursosEquipados || []).map((c) => {
        if (c.instanciaId !== instanciaId) return c;
        return {
          ...c,
          capacidades: c.capacidades.map((cap, i) =>
            i === idxCap ? { ...cap, activa: !cap.activa } : cap
          )
        };
      })
    }));
  };

  const cambiarSaludCompanero = (instanciaId, valor, esAbsoluto = false) => {
    actualizarPersonaje((pj) => ({
      ...pj,
      recursosEquipados: (pj.recursosEquipados || []).map((c) => {
        if (c.instanciaId !== instanciaId) return c;
        const actual = c.saludActual ?? c.saludMax;
        const nuevo = esAbsoluto ? valor : actual + valor;
        return {
          ...c,
          saludActual: Math.max(0, Math.min(c.saludMax, nuevo))
        };
      })
    }));
  };

  const cambiarNombreCustom = (instanciaId, texto) => {
    actualizarPersonaje((pj) => ({
      ...pj,
      recursosEquipados: (pj.recursosEquipados || []).map((c) =>
        c.instanciaId === instanciaId ? { ...c, nombrePersonalizado: texto } : c
      )
    }));
  };

  const guardarCartaHomebrew = (nuevaCarta) => {
    actualizarHomebrew((hb) => ({
      ...hb,
      recursos: [nuevaCarta, ...(hb.recursos || [])]
    }));
    setMostrarCreador(false);
    setCartaAClonar(null);
    setPestana('biblioteca');
  };

  const eliminarCartaHomebrew = (id) => {
    actualizarHomebrew((hb) => ({
      ...hb,
      recursos: (hb.recursos || []).filter((r) => r.id !== id)
    }));
  };

  const iniciarClonado = (carta) => {
    setCartaAClonar(carta);
    setMostrarCreador(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-parchment flex items-center gap-2">
            <Layers className="w-5 h-5 text-ember" />
            <span>Cartas de Recursos</span>
          </h2>
          <p className="text-xs text-iron-400">
            Al crear tu personaje eliges 3 recursos. Mejora capacidades con experiencia (2 XP) o adquiere nuevos (3 XP).
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCartaAClonar(null);
            setMostrarCreador((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 font-bold text-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{mostrarCreador ? 'Cerrar taller' : 'Crear carta Homebrew'}</span>
        </button>
      </div>

      {/* Taller Homebrew */}
      {mostrarCreador && (
        <CreadorCarta
          cartaInicial={cartaAClonar}
          onGuardar={guardarCartaHomebrew}
          onCancelar={() => {
            setMostrarCreador(false);
            setCartaAClonar(null);
          }}
        />
      )}

      {/* Selector Mazo Equipado vs Biblioteca */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-iron-900 border border-iron-800">
        <button
          type="button"
          onClick={() => setPestana('equipados')}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            pestana === 'equipados'
              ? 'bg-ember/20 text-amber-300 border border-ember/40'
              : 'text-iron-400 hover:text-parchment border border-transparent'
          }`}
        >
          Mi Mazo Equipado ({equipados.length})
        </button>
        <button
          type="button"
          onClick={() => setPestana('biblioteca')}
          className={`py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
            pestana === 'biblioteca'
              ? 'bg-ember/20 text-amber-300 border border-ember/40'
              : 'text-iron-400 hover:text-parchment border border-transparent'
          }`}
        >
          Biblioteca de Cartas ({bibliotecaCompleta.length})
        </button>
      </div>

      {/* Vista: Mazo Equipado */}
      {pestana === 'equipados' ? (
        equipados.length === 0 ? (
          <div className="rounded-xl border border-dashed border-iron-800 bg-iron-900/40 p-8 text-center space-y-3">
            <p className="text-sm text-parchment-muted">
              Todavía no tienes cartas equipadas en tu mazo.
            </p>
            <button
              type="button"
              onClick={() => setPestana('biblioteca')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 font-bold text-xs cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>Explorar Biblioteca y elegir 3 recursos</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {equipados.map((carta) => (
              <CartaRecurso
                key={carta.instanciaId}
                carta={carta}
                esEquipada
                onToggleCapacidad={toggleCapacidad}
                onCambiarSalud={cambiarSaludCompanero}
                onCambiarNombreCustom={cambiarNombreCustom}
                onDesequipar={desequiparCarta}
                onClonar={iniciarClonado}
              />
            ))}
          </div>
        )
      ) : (
        /* Vista: Biblioteca */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-iron-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar carta o efecto (ej: Viajar, arco, escudo)..."
                className="w-full rounded-lg bg-iron-900 border border-iron-800 pl-8 pr-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              {FILTROS_TIPO.map((t) => (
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

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {bibliotecaFiltrada.map((carta) => (
              <CartaRecurso
                key={carta.id}
                carta={carta}
                yaEquipadaEnBiblioteca={idsEquipados.has(carta.id)}
                onEquipar={equiparCarta}
                onClonar={iniciarClonado}
                onEliminarHomebrew={eliminarCartaHomebrew}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}