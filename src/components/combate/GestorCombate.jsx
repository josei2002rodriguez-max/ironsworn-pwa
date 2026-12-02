import React, { useMemo, useState } from 'react';
import {
  Swords,
  Shield,
  ShieldAlert,
  Plus,
  Trash2,
  Dices,
  Skull,
  Search,
  Sparkles,
  CheckCircle2,
  Users
} from 'lucide-react';
import bestiarioOficial from '../../data/bestiario.json';
import { useGame } from '../../context/GameContext.jsx';
import { ContadorProgreso, RANGOS_DESAFIO } from '../personaje/JuramentosList.jsx';
import { ejecutarTiradaProgreso, ETIQUETAS_RESULTADO } from '../../utils/diceEngine.js';

const CATEGORIAS_BESTIARIO = [
  'Todas',
  'El pueblo del Hierro',
  'Los primeros nacidos',
  'Animales',
  'Bestias',
  'Abominaciones'
];

const DANO_POR_RANGO = {
  problematico: 1,
  peligroso: 2,
  formidable: 3,
  extremo: 4,
  epico: 5
};

const SIGUIENTE_RANGO = {
  problematico: 'peligroso',
  peligroso: 'formidable',
  formidable: 'extremo',
  extremo: 'epico',
  epico: 'epico'
};

export default function GestorCombate() {
  const {
    campanaActiva,
    actualizarCampanaActiva,
    registrarTirada,
    agregarEntradaDiario
  } = useGame();

  const combate = campanaActiva.combate || { iniciativa: true, enemigos: [] };

  const [subVista, setSubVista] = useState('activo'); // 'activo' | 'bestiario'
  const [nombreCustom, setNombreCustom] = useState('');
  const [rangoCustom, setRangoCustom] = useState('peligroso');
  const [catBestiario, setCatBestiario] = useState('Todas');
  const [busquedaBestiario, setBusquedaBestiario] = useState('');
  const [resultadosLucha, setResultadosLucha] = useState({});

  const actualizarCombate = (updater) => {
    actualizarCampanaActiva((c) => ({
      ...c,
      combate: updater(c.combate || { iniciativa: true, enemigos: [] })
    }));
  };

  const alternarIniciativa = (valor) => {
    actualizarCombate((cb) => ({ ...cb, iniciativa: valor }));
  };

  const agregarEnemigo = ({ nombre, rango, notas = '' }) => {
    const nuevo = {
      id: `ene-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      nombre,
      rango,
      marcas: 0,
      notas
    };
    actualizarCombate((cb) => ({
      ...cb,
      enemigos: [nuevo, ...(cb.enemigos || [])]
    }));
    setSubVista('activo');
  };

  const manejarCrearCustom = (e) => {
    e.preventDefault();
    if (!nombreCustom.trim()) return;
    agregarEnemigo({ nombre: nombreCustom.trim(), rango: rangoCustom });
    setNombreCustom('');
  };

  const aplicarDano = (id, puntosDano) => {
    actualizarCombate((cb) => ({
      ...cb,
      enemigos: (cb.enemigos || []).map((ene) => {
        if (ene.id !== id) return ene;
        const marcasPorPunto = (RANGOS_DESAFIO[ene.rango] || RANGOS_DESAFIO.peligroso).marcasPorHito;
        const nuevasMarcas = Math.max(0, Math.min(40, ene.marcas + puntosDano * marcasPorPunto));
        return { ...ene, marcas: nuevasMarcas };
      })
    }));
  };

  const ajustarMarcaManual = (id, delta) => {
    actualizarCombate((cb) => ({
      ...cb,
      enemigos: (cb.enemigos || []).map((ene) =>
        ene.id === id
          ? { ...ene, marcas: Math.max(0, Math.min(40, ene.marcas + delta)) }
          : ene
      )
    }));
  };

  const eliminarEnemigo = (id) => {
    actualizarCombate((cb) => ({
      ...cb,
      enemigos: (cb.enemigos || []).filter((e) => e.id !== id)
    }));
  };

  const tirarTerminarLucha = (enemigo) => {
    const casillas = Math.floor(enemigo.marcas / 4);
    const tirada = ejecutarTiradaProgreso({
      etiqueta: `Terminar la lucha: ${enemigo.nombre}`,
      progreso: casillas
    });
    registrarTirada(tirada);
    setResultadosLucha((prev) => ({ ...prev, [enemigo.id]: tirada }));
  };

  const cerrarEnemigoDerrotado = (enemigo, tirada) => {
    const infoRes = ETIQUETAS_RESULTADO[tirada.resultado];
    agregarEntradaDiario({
      tipo: 'hito',
      titulo: `Combate concluido: ${enemigo.nombre} (${infoRes.texto})`,
      texto: `Progreso ${tirada.totalAccion} vs [${tirada.desafio1}, ${tirada.desafio2}]`
    });
    eliminarEnemigo(enemigo.id);
  };

  const bestiarioFiltrado = useMemo(() => {
    const q = busquedaBestiario.trim().toLowerCase();
    return bestiarioOficial.filter((b) => {
      if (catBestiario !== 'Todas' && b.categoria !== catBestiario) return false;
      if (!q) return true;
      return (
        b.nombre.toLowerCase().includes(q) ||
        b.rasgos.toLowerCase().includes(q) ||
        b.tacticas.toLowerCase().includes(q)
      );
    });
  }, [catBestiario, busquedaBestiario]);

  return (
    <div className="space-y-5">
      {/* Control de Iniciativa siempre visible */}
      <section className="rounded-xl border border-iron-800 bg-iron-900/90 p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          {combate.iniciativa ? (
            <Shield className="w-6 h-6 text-lime-400 shrink-0" />
          ) : (
            <ShieldAlert className="w-6 h-6 text-red-400 shrink-0" />
          )}
          <div>
            <div className="text-xs uppercase tracking-wider text-iron-400">
              Control del combate
            </div>
            <div
              className={`text-sm font-bold ${
                combate.iniciativa ? 'text-lime-300' : 'text-red-300'
              }`}
            >
              {combate.iniciativa
                ? 'Tú llevas la iniciativa (Golpear, Crear ventaja, Terminar lucha)'
                : 'Tu oponente lleva la iniciativa (Contratacar, Afrontar peligro, Cambiar tornas)'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-iron-950 border border-iron-800 shrink-0">
          <button
            type="button"
            onClick={() => alternarIniciativa(true)}
            className={`px-3 py-1.5 rounded text-xs font-bold cursor-pointer ${
              combate.iniciativa
                ? 'bg-moss/25 text-lime-300 border border-moss/50'
                : 'text-iron-400 hover:text-parchment'
            }`}
          >
            Con iniciativa
          </button>
          <button
            type="button"
            onClick={() => alternarIniciativa(false)}
            className={`px-3 py-1.5 rounded text-xs font-bold cursor-pointer ${
              !combate.iniciativa
                ? 'bg-blood/25 text-red-300 border border-blood/50'
                : 'text-iron-400 hover:text-parchment'
            }`}
          >
            Sin iniciativa
          </button>
        </div>
      </section>

      {/* Sub-pestañas: Combate Activo vs Bestiario */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-iron-900 border border-iron-800">
        <button
          type="button"
          onClick={() => setSubVista('activo')}
          className={`py-2 px-3 rounded-lg text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 ${
            subVista === 'activo'
              ? 'bg-ember/20 text-amber-300 border border-ember/40'
              : 'text-iron-400 hover:text-parchment border border-transparent'
          }`}
        >
          <Swords className="w-3.5 h-3.5" />
          <span>Combate activo ({(combate.enemigos || []).length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubVista('bestiario')}
          className={`py-2 px-3 rounded-lg text-xs font-bold cursor-pointer flex items-center justify-center gap-1.5 ${
            subVista === 'bestiario'
              ? 'bg-ember/20 text-amber-300 border border-ember/40'
              : 'text-iron-400 hover:text-parchment border border-transparent'
          }`}
        >
          <Skull className="w-3.5 h-3.5" />
          <span>Bestiario ({bestiarioOficial.length})</span>
        </button>
      </div>

      {/* Vista: Combate Activo */}
      {subVista === 'activo' ? (
        <div className="space-y-4">
          {/* Añadir oponente rápido */}
          <form
            onSubmit={manejarCrearCustom}
            className="rounded-xl border border-iron-800 bg-iron-900/80 p-4 flex flex-wrap gap-2"
          >
            <input
              type="text"
              value={nombreCustom}
              onChange={(e) => setNombreCustom(e.target.value)}
              placeholder="Añadir oponente o grupo (ej: Banda de saqueadores)..."
              className="flex-1 min-w-[200px] rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs sm:text-sm text-parchment focus:outline-none focus:border-ember"
            />
            <select
              value={rangoCustom}
              onChange={(e) => setRangoCustom(e.target.value)}
              className="rounded-lg bg-iron-950 border border-iron-700 px-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
            >
              {Object.entries(RANGOS_DESAFIO).map(([clave, info]) => (
                <option key={clave} value={clave}>
                  {info.nombre} (Inflige {DANO_POR_RANGO[clave]} daño)
                </option>
              ))}
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 font-bold text-xs cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Entrar en liza</span>
            </button>
          </form>

          {/* Enemigos en escena */}
          {(combate.enemigos || []).length === 0 ? (
            <div className="rounded-xl border border-dashed border-iron-800 bg-iron-900/40 p-8 text-center space-y-2">
              <p className="text-sm text-parchment-muted">No hay enemigos activos en combate.</p>
              <p className="text-xs text-iron-500">
                Añade un oponente arriba o elige una criatura desde la pestaña Bestiario.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {combate.enemigos.map((ene) => {
                const infoRango = RANGOS_DESAFIO[ene.rango] || RANGOS_DESAFIO.peligroso;
                const danoInflige = DANO_POR_RANGO[ene.rango] || 2;
                const tirada = resultadosLucha[ene.id];

                return (
                  <article
                    key={ene.id}
                    className="rounded-xl border border-iron-800 bg-iron-900/90 p-4 space-y-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-iron-800 text-amber-300 border border-iron-700">
                            {infoRango.nombre}
                          </span>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-blood/20 text-red-300 border border-blood/40">
                            Inflige {danoInflige} daño
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-parchment">{ene.nombre}</h3>
                        {ene.notas && (
                          <p className="text-xs text-iron-400">{ene.notas}</p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => eliminarEnemigo(ene.id)}
                        className="p-1.5 rounded-lg text-iron-500 hover:text-red-400 hover:bg-iron-800 cursor-pointer"
                        title="Retirar del combate"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <ContadorProgreso marcas={ene.marcas} />

                    {/* Botones rápidos de infligir daño */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => aplicarDano(ene.id, 1)}
                        className="px-2.5 py-1.5 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs font-semibold text-parchment border border-iron-700 cursor-pointer"
                      >
                        +1 Daño (sencilla)
                      </button>
                      <button
                        type="button"
                        onClick={() => aplicarDano(ene.id, 2)}
                        className="px-2.5 py-1.5 rounded-lg bg-ember/20 hover:bg-ember/30 text-xs font-bold text-amber-300 border border-ember/40 cursor-pointer"
                      >
                        +2 Daño (letal)
                      </button>
                      <button
                        type="button"
                        onClick={() => aplicarDano(ene.id, 3)}
                        className="px-2.5 py-1.5 rounded-lg bg-ember/30 hover:bg-ember/40 text-xs font-bold text-amber-200 border border-ember/50 cursor-pointer"
                      >
                        +3 Daño (letal +1)
                      </button>
                      <button
                        type="button"
                        onClick={() => ajustarMarcaManual(ene.id, -1)}
                        className="px-2 py-1.5 rounded-lg bg-iron-950 hover:bg-iron-800 text-xs text-iron-400 border border-iron-800 cursor-pointer"
                        title="Deshacer 1 marca"
                      >
                        -1 marca
                      </button>

                      <div className="flex-1" />

                      <button
                        type="button"
                        onClick={() => tirarTerminarLucha(ene)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-moss/20 hover:bg-moss/30 text-lime-300 border border-moss/50 text-xs font-bold cursor-pointer"
                      >
                        <Dices className="w-3.5 h-3.5" />
                        <span>Terminar la lucha</span>
                      </button>
                    </div>

                    {/* Resultado de Terminar la lucha */}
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
                            <span>¡Coincidencia! Introduce un giro dramático en el desenlace.</span>
                          </p>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                          <span className="text-xs text-parchment-muted">
                            {tirada.resultado === 'exito_total' &&
                              'Tu oponente cae, huye o se rinde. Conservas la iniciativa.'}
                            {tirada.resultado === 'exito_parcial' &&
                              'Victoria con un coste (daño, estrés, nuevo peligro o venganza).'}
                            {tirada.resultado === 'fallo' &&
                              'Has sido derrotado en la lucha. Paga el precio.'}
                          </span>

                          <button
                            type="button"
                            onClick={() => cerrarEnemigoDerrotado(ene, tirada)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded bg-iron-800 hover:bg-iron-700 text-xs font-semibold text-parchment border border-iron-700 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-ember" />
                            <span>Registrar en diario y retirar</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Vista: Bestiario */
        <div className="space-y-4">
          <div className="space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-iron-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={busquedaBestiario}
                onChange={(e) => setBusquedaBestiario(e.target.value)}
                placeholder="Buscar criatura, rasgo o táctica..."
                className="w-full rounded-lg bg-iron-900 border border-iron-800 pl-8 pr-3 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIAS_BESTIARIO.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatBestiario(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border cursor-pointer ${
                    catBestiario === cat
                      ? 'bg-ember/20 border-ember/50 text-amber-300'
                      : 'bg-iron-900 border-iron-800 text-iron-400 hover:text-parchment'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {bestiarioFiltrado.map((criatura) => {
              const infoRango = RANGOS_DESAFIO[criatura.rango];
              const dano = DANO_POR_RANGO[criatura.rango];
              const puedeGrupo =
                criatura.rango === 'problematico' || criatura.rango === 'peligroso';

              return (
                <article
                  key={criatura.id}
                  className="rounded-xl border border-iron-800 bg-iron-900/80 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-wider text-iron-400">
                        {criatura.categoria}
                      </span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-iron-800 text-amber-300 border border-iron-700">
                        {infoRango.nombre} · Daño {dano}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-parchment">{criatura.nombre}</h4>
                    <p className="text-xs text-parchment-muted">{criatura.rasgos}</p>
                    <p className="text-[11px] text-iron-400">
                      <strong className="text-iron-300">Tácticas:</strong> {criatura.tacticas}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        agregarEnemigo({
                          nombre: criatura.nombre,
                          rango: criatura.rango,
                          notas: criatura.tacticas
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ember/20 hover:bg-ember/30 text-amber-300 border border-ember/40 text-xs font-bold cursor-pointer"
                    >
                      <Swords className="w-3.5 h-3.5" />
                      <span>Añadir al combate</span>
                    </button>

                    {puedeGrupo && (
                      <button
                        type="button"
                        onClick={() =>
                          agregarEnemigo({
                            nombre: `Grupo de ${criatura.nombre} (3–5)`,
                            rango: SIGUIENTE_RANGO[criatura.rango],
                            notas: criatura.tacticas
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-iron-800 hover:bg-iron-700 text-xs text-parchment-muted hover:text-parchment border border-iron-700 cursor-pointer"
                        title="Combina 3 a 5 enemigos subiendo el rango en +1"
                      >
                        <Users className="w-3.5 h-3.5" />
                        <span>Grupo (+1 rango)</span>
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}