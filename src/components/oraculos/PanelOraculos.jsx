import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Dices,
  BookPlus,
  Plus,
  Search,
  ChevronDown,
  ChevronUp,
  Trash2,
  UserPlus,
  MapPin,
  Home,
  Flame,
  HelpCircle,
  Skull
} from 'lucide-react';
import oraculosOficiales from '../../data/oraculos.json';
import { useGame } from '../../context/GameContext.jsx';
import {
  PROBABILIDADES_SINO,
  TABLA_PAGA_EL_PRECIO,
  resolverOraculo,
  tirarSiNo
} from '../../utils/oracleParser.js';
import CreadorOraculo from './CreadorOraculo.jsx';

export default function PanelOraculos() {
  const { estado, actualizarHomebrew, agregarEntradaDiario } = useGame();

  const [mostrarCreador, setMostrarCreador] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  const [oraculoExpandido, setOraculoExpandido] = useState(null);
  const [historialOraculos, setHistorialOraculos] = useState([]);
  const [preguntaTexto, setPreguntaTexto] = useState('');

  const todosLosOraculos = useMemo(
    () => [...(estado.homebrew?.oraculos || []), ...oraculosOficiales],
    [estado.homebrew?.oraculos]
  );

  const mapaOraculos = useMemo(() => {
    const mapa = {};
    todosLosOraculos.forEach((o) => {
      mapa[o.id] = o;
    });
    return mapa;
  }, [todosLosOraculos]);

  const categorias = useMemo(() => {
    const set = new Set(['Todas']);
    todosLosOraculos.forEach((o) => set.add(o.categoria));
    return Array.from(set);
  }, [todosLosOraculos]);

  const oraculosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return todosLosOraculos.filter((o) => {
      if (categoriaActiva !== 'Todas' && o.categoria !== categoriaActiva) return false;
      if (!q) return true;
      return (
        o.nombre.toLowerCase().includes(q) ||
        o.categoria.toLowerCase().includes(q)
      );
    });
  }, [todosLosOraculos, categoriaActiva, busqueda]);

  const registrarResultado = (item) => {
    setHistorialOraculos((prev) => [
      { id: `or-${Date.now()}-${Math.floor(Math.random() * 1000)}`, ...item },
      ...prev
    ].slice(0, 12));
  };

  // Tirada individual en cualquier tabla
  const manejarTirarTabla = (oraculo) => {
    const res = resolverOraculo(oraculo);
    registrarResultado({
      titulo: oraculo.nombre,
      resumen: res.resultado,
      detalle: `D100: ${String(res.tirada).padStart(2, '0')}`,
      coincidencia: res.coincidencia
    });
  };

  // Pregunta Sí / No
  const manejarSiNo = (probId) => {
    const res = tirarSiNo(probId);
    const prefijoPregunta = preguntaTexto.trim() ? `«${preguntaTexto.trim()}» → ` : '';
    registrarResultado({
      titulo: `Pregunta al oráculo (${res.probabilidad})`,
      resumen: `${prefijoPregunta}${res.respuesta}${res.coincidencia ? ' — ¡Resultado extremo o giro!' : ''}`,
      detalle: `D100: ${String(res.tirada).padStart(2, '0')} (Sí con ${res.umbralSi}+)`,
      coincidencia: res.coincidencia,
      esSi: res.esSi
    });
  };

  // Paga el precio
  const manejarPagaElPrecio = () => {
    const res = resolverOraculo(TABLA_PAGA_EL_PRECIO);
    registrarResultado({
      titulo: 'Paga el precio',
      resumen: res.resultado,
      detalle: `D100: ${String(res.tirada).padStart(2, '0')}`,
      coincidencia: false
    });
  };

  // Macros compuestas
  const ejecutarMacro = (tipo) => {
    if (tipo === 'accion_tema') {
      const a = resolverOraculo(mapaOraculos['oraculo-accion']);
      const t = resolverOraculo(mapaOraculos['oraculo-tema']);
      registrarResultado({
        titulo: 'Macro: Acción + Tema',
        resumen: `${a.resultado} + ${t.resultado}`,
        detalle: `Acción (${a.tirada}) · Tema (${t.tirada})`,
        coincidencia: a.coincidencia || t.coincidencia
      });
      return;
    }

    if (tipo === 'pnj') {
      const tablaNombre =
        Math.random() < 0.5
          ? mapaOraculos['oraculo-nombres-hierro-a']
          : mapaOraculos['oraculo-nombres-hierro-b'];
      const nombre = resolverOraculo(tablaNombre);
      const rol = resolverOraculo(mapaOraculos['oraculo-rol-pj']);
      const desc = resolverOraculo(mapaOraculos['oraculo-descriptor-pj']);
      const prop = resolverOraculo(mapaOraculos['oraculo-proposito-pj']);
      registrarResultado({
        titulo: 'Macro: PNJ Completo',
        resumen: `${nombre.resultado} — ${rol.resultado} (${desc.resultado})`,
        detalle: `Propósito: ${prop.resultado}`,
        coincidencia: false
      });
      return;
    }

    if (tipo === 'asentamiento') {
      const pref = resolverOraculo(mapaOraculos['oraculo-asentamiento-prefijo']);
      const suf = resolverOraculo(mapaOraculos['oraculo-asentamiento-sufijo']);
      const reg = resolverOraculo(mapaOraculos['oraculo-region']);
      const prob = resolverOraculo(mapaOraculos['oraculo-problema-asentamiento']);
      registrarResultado({
        titulo: 'Macro: Asentamiento',
        resumen: `${pref.resultado}${suf.resultado} (${reg.resultado})`,
        detalle: `Problema: ${prob.resultado}`,
        coincidencia: false
      });
      return;
    }

    if (tipo === 'lugar') {
      const reg = resolverOraculo(mapaOraculos['oraculo-region']);
      const lug = resolverOraculo(mapaOraculos['oraculo-lugar']);
      const desc = resolverOraculo(mapaOraculos['oraculo-descriptor-lugar']);
      registrarResultado({
        titulo: 'Macro: Lugar de paso',
        resumen: `${lug.resultado} (${desc.resultado})`,
        detalle: `Región: ${reg.resultado}`,
        coincidencia: false
      });
    }
  };

  const guardarHomebrew = (nuevoOraculo) => {
    actualizarHomebrew((hb) => ({
      ...hb,
      oraculos: [nuevoOraculo, ...(hb.oraculos || [])]
    }));
    setMostrarCreador(false);
    setCategoriaActiva('Todas');
  };

  const eliminarHomebrew = (id) => {
    actualizarHomebrew((hb) => ({
      ...hb,
      oraculos: (hb.oraculos || []).filter((o) => o.id !== id)
    }));
  };

  const enviarAlDiario = (item) => {
    agregarEntradaDiario({
      tipo: 'oraculo',
      titulo: item.titulo,
      texto: `${item.resumen}\n(${item.detalle})`
    });
  };

  return (
    <div className="space-y-6">
      {/* Cabecera + botón Taller Homebrew */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-parchment flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-ember" />
            <span>Oráculos de las Tierras del Hierro</span>
          </h2>
          <p className="text-xs text-iron-400">
            Tiradas D100 en un toque, preguntas Sí/No, macros compuestas y tablas propias.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMostrarCreador((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 font-bold text-xs cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{mostrarCreador ? 'Cerrar taller' : 'Crear oráculo Homebrew'}</span>
        </button>
      </div>

      {mostrarCreador && (
        <CreadorOraculo
          onGuardar={guardarHomebrew}
          onCancelar={() => setMostrarCreador(false)}
        />
      )}

      {/* Pregunta al oráculo (Sí / No) + Paga el precio */}
      <section className="rounded-xl border border-iron-800 bg-iron-900/80 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-iron-400">
            <HelpCircle className="w-4 h-4 text-ember" />
            <span>Pregunta al oráculo (Sí / No)</span>
          </div>

          <button
            type="button"
            onClick={manejarPagaElPrecio}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blood/20 hover:bg-blood/30 text-red-300 border border-blood/50 text-xs font-semibold cursor-pointer"
          >
            <Skull className="w-3.5 h-3.5" />
            <span>Paga el precio (D100)</span>
          </button>
        </div>

        <input
          type="text"
          value={preguntaTexto}
          onChange={(e) => setPreguntaTexto(e.target.value)}
          placeholder="Pregunta opcional (ej: ¿Está vigilada la puerta de la aldea?)..."
          className="w-full rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
        />

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {PROBABILIDADES_SINO.map((prob) => (
            <button
              key={prob.id}
              type="button"
              onClick={() => manejarSiNo(prob.id)}
              className="rounded-lg bg-iron-950 hover:bg-iron-800 border border-iron-700 hover:border-ember/50 py-2 px-2 text-center transition-colors cursor-pointer"
            >
              <div className="text-xs font-bold text-parchment">{prob.etiqueta}</div>
              <div className="text-[10px] text-iron-400">{prob.detalle}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Macros compuestas */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => ejecutarMacro('accion_tema')}
          className="rounded-xl border border-iron-800 bg-iron-900/80 hover:border-ember/50 p-3 text-left space-y-1 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <Flame className="w-3.5 h-3.5" />
            <span>Acción + Tema</span>
          </div>
          <p className="text-[11px] text-iron-400">Inspiración rápida para eventos y giros</p>
        </button>

        <button
          type="button"
          onClick={() => ejecutarMacro('pnj')}
          className="rounded-xl border border-iron-800 bg-iron-900/80 hover:border-ember/50 p-3 text-left space-y-1 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <UserPlus className="w-3.5 h-3.5" />
            <span>Generar PNJ</span>
          </div>
          <p className="text-[11px] text-iron-400">Nombre, rol, rasgo y propósito</p>
        </button>

        <button
          type="button"
          onClick={() => ejecutarMacro('asentamiento')}
          className="rounded-xl border border-iron-800 bg-iron-900/80 hover:border-ember/50 p-3 text-left space-y-1 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <Home className="w-3.5 h-3.5" />
            <span>Asentamiento</span>
          </div>
          <p className="text-[11px] text-iron-400">Nombre rápido, región y problema</p>
        </button>

        <button
          type="button"
          onClick={() => ejecutarMacro('lugar')}
          className="rounded-xl border border-iron-800 bg-iron-900/80 hover:border-ember/50 p-3 text-left space-y-1 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
            <MapPin className="w-3.5 h-3.5" />
            <span>Lugar de paso</span>
          </div>
          <p className="text-[11px] text-iron-400">Región, lugar y descriptor</p>
        </button>
      </section>

      {/* Resultados recientes */}
      {historialOraculos.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-widest text-iron-400">
              Resultados recientes
            </h3>
            <button
              type="button"
              onClick={() => setHistorialOraculos([])}
              className="text-[11px] text-iron-500 hover:text-parchment cursor-pointer"
            >
              Limpiar historial
            </button>
          </div>

          <div className="space-y-2">
            {historialOraculos.map((item, idx) => (
              <div
                key={item.id}
                className={`rounded-xl border p-3.5 flex items-start justify-between gap-3 ${
                  idx === 0
                    ? 'bg-iron-900 border-ember/60 shadow-lg'
                    : 'bg-iron-900/60 border-iron-800'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-ember">
                      {item.titulo}
                    </span>
                    <span className="text-[11px] text-iron-400">{item.detalle}</span>
                    {item.coincidencia && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-ember/20 text-amber-300 border border-ember/50">
                        Coincidencia
                      </span>
                    )}
                  </div>
                  <p className="text-sm sm:text-base font-semibold text-parchment">
                    {item.resumen}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => enviarAlDiario(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs text-parchment border border-iron-700 shrink-0 cursor-pointer"
                  title="Enviar este resultado al diario de sesión"
                >
                  <BookPlus className="w-3.5 h-3.5 text-ember" />
                  <span className="hidden sm:inline">Diario</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Buscador y filtros de tablas */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-iron-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar tabla de oráculo..."
              className="w-full rounded-lg bg-iron-900 border border-iron-800 pl-8 pr-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
            />
          </div>

          <div className="flex flex-wrap gap-1">
            {categorias.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoriaActiva(cat)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                  categoriaActiva === cat
                    ? 'bg-ember/20 border-ember/50 text-amber-300'
                    : 'bg-iron-900 border-iron-800 text-iron-400 hover:text-parchment'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Lista de tablas de oráculos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {oraculosFiltrados.map((oraculo) => {
            const expandido = oraculoExpandido === oraculo.id;
            return (
              <article
                key={oraculo.id}
                className="rounded-xl border border-iron-800 bg-iron-900/80 overflow-hidden"
              >
                <div className="p-3.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] uppercase tracking-wider text-iron-400">
                        {oraculo.categoria}
                      </span>
                      {oraculo.origen === 'homebrew' && (
                        <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-ember/20 text-amber-300 border border-ember/40">
                          Homebrew
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-parchment truncate">
                      {oraculo.nombre}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => manejarTirarTabla(oraculo)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-ember/20 hover:bg-ember/30 text-amber-300 border border-ember/40 text-xs font-bold cursor-pointer"
                    >
                      <Dices className="w-3.5 h-3.5" />
                      <span>Tirar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setOraculoExpandido(expandido ? null : oraculo.id)
                      }
                      className="p-1.5 rounded-lg bg-iron-800 hover:bg-iron-700 text-iron-400 hover:text-parchment cursor-pointer"
                      title="Ver tabla completa"
                    >
                      {expandido ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    {oraculo.origen === 'homebrew' && (
                      <button
                        type="button"
                        onClick={() => eliminarHomebrew(oraculo.id)}
                        className="p-1.5 rounded-lg text-iron-500 hover:text-red-400 hover:bg-iron-800 cursor-pointer"
                        title="Eliminar oráculo Homebrew"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {expandido && (
                  <div className="border-t border-iron-800 bg-iron-950/70 p-3 max-h-60 overflow-y-auto">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 text-xs">
                      {oraculo.entradas.map((e, i) => (
                        <div
                          key={i}
                          className="flex items-baseline gap-2 px-2 py-1 rounded bg-iron-900/70"
                        >
                          <span className="font-mono text-[10px] text-amber-300/90 shrink-0">
                            {e.min === e.max
                              ? String(e.min).padStart(2, '0')
                              : `${String(e.min).padStart(2, '0')}–${String(e.max).padStart(2, '0')}`}
                          </span>
                          <span className="text-parchment-muted">{e.resultado}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}