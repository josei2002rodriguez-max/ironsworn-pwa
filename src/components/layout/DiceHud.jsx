import React, { useState } from 'react';
import {
  Dices,
  Flame,
  Heart,
  Brain,
  Backpack,
  ChevronUp,
  ChevronDown,
  Sparkles,
  RotateCcw,
  BookPlus,
  Minus,
  Plus
} from 'lucide-react';
import { useGame } from '../../context/GameContext.jsx';
import {
  ejecutarTiradaAccion,
  ejecutarTiradaProgreso,
  simularQuemadoImpulso,
  ETIQUETAS_RESULTADO
} from '../../utils/diceEngine.js';

const OPCIONES_STAT = [
  { clave: 'corazon', etiqueta: 'Corazón' },
  { clave: 'filo', etiqueta: 'Filo' },
  { clave: 'hierro', etiqueta: 'Hierro' },
  { clave: 'mente', etiqueta: 'Mente' },
  { clave: 'sombra', etiqueta: 'Sombra' },
  { clave: 'salud', etiqueta: 'Salud' },
  { clave: 'entereza', etiqueta: 'Entereza' },
  { clave: 'suministros', etiqueta: 'Suministros' },
  { clave: 'ninguna', etiqueta: 'Sin stat (0)' }
];

export default function DiceHud() {
  const {
    personaje,
    limitesImpulso,
    historialTiradas,
    ajustarMedidor,
    ajustarImpulso,
    restablecerImpulso,
    registrarTirada,
    actualizarUltimaTirada,
    agregarEntradaDiario
  } = useGame();

  const [abierto, setAbierto] = useState(false);
  const [modo, setModo] = useState('accion'); // 'accion' | 'progreso'
  const [statElegida, setStatElegida] = useState('hierro');
  const [bono, setBono] = useState(0);
  const [progreso, setProgreso] = useState(6);

  const ultimaTirada = historialTiradas[0] || null;
  const simulacionQuemado = simularQuemadoImpulso(ultimaTirada, personaje.impulso);

  const obtenerValorStat = (clave) => {
    if (clave === 'ninguna') return 0;
    if (clave in personaje.caracteristicas) return personaje.caracteristicas[clave];
    return personaje[clave] ?? 0;
  };

  const manejarTirar = () => {
    if (modo === 'accion') {
      const etiquetaStat =
        OPCIONES_STAT.find((s) => s.clave === statElegida)?.etiqueta || 'Acción';
      const tirada = ejecutarTiradaAccion({
        etiqueta: `+${etiquetaStat}${bono !== 0 ? ` (${bono > 0 ? '+' : ''}${bono})` : ''}`,
        valorStat: obtenerValorStat(statElegida),
        bono,
        impulsoActual: personaje.impulso
      });
      registrarTirada(tirada);
    } else {
      const tirada = ejecutarTiradaProgreso({
        etiqueta: `Progreso (${progreso})`,
        progreso
      });
      registrarTirada(tirada);
    }
  };

  const manejarAprovecharImpulso = () => {
    if (!ultimaTirada || !simulacionQuemado.puedeMejorar) return;
    const actualizada = {
      ...ultimaTirada,
      resultado: simulacionQuemado.nuevoResultado,
      vence1: simulacionQuemado.vence1,
      vence2: simulacionQuemado.vence2,
      impulsoQuemado: true,
      impulsoUsado: personaje.impulso
    };
    actualizarUltimaTirada(actualizada);
    restablecerImpulso();
  };

  const enviarTiradaAlDiario = (tirada) => {
    const info = ETIQUETAS_RESULTADO[tirada.resultado];
    const detalle =
      tirada.tipo === 'accion'
        ? `Acción ${tirada.totalAccion} (D6:${tirada.dadoAccion}${
            tirada.dadoAccionCancelado ? ' cancelado' : ''
          } + ${tirada.valorStat}${tirada.bono ? ` + ${tirada.bono}` : ''}) vs [${
            tirada.desafio1
          }, ${tirada.desafio2}]`
        : `Progreso ${tirada.totalAccion} vs [${tirada.desafio1}, ${tirada.desafio2}]`;

    agregarEntradaDiario({
      tipo: 'tirada',
      titulo: `${tirada.etiqueta} — ${info.texto}${tirada.coincidencia ? ' (Coincidencia)' : ''}`,
      texto: `${detalle}${tirada.impulsoQuemado ? ` · Impulso aprovechado (${tirada.impulsoUsado})` : ''}`
    });
  };

  const medidoresRapidos = [
    {
      clave: 'salud',
      etiqueta: 'Sal',
      valor: personaje.salud,
      icono: Heart,
      color: 'text-red-400',
      bloqueado: personaje.debilidades.herido
    },
    {
      clave: 'entereza',
      etiqueta: 'Ent',
      valor: personaje.entereza,
      icono: Brain,
      color: 'text-sky-400',
      bloqueado: personaje.debilidades.conmocionado
    },
    {
      clave: 'suministros',
      etiqueta: 'Sum',
      valor: personaje.suministros,
      icono: Backpack,
      color: 'text-amber-400',
      bloqueado: personaje.debilidades.sinSuministros
    }
  ];

  return (
    <div className="fixed bottom-14 md:bottom-4 right-0 md:right-4 left-0 md:left-auto z-40 md:w-[420px] px-2 md:px-0 pointer-events-none">
      <div className="pointer-events-auto rounded-xl border border-iron-700 bg-iron-900/95 backdrop-blur shadow-2xl overflow-hidden">
        {/* Barra compacta siempre visible */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 bg-iron-900 border-b border-iron-800">
          {/* Medidores rápidos */}
          <div className="flex items-center gap-2 sm:gap-3 text-xs">
            <div className="flex items-center gap-1 font-semibold text-amber-300" title="Impulso actual">
              <Flame className="w-3.5 h-3.5 text-ember" />
              <span>{personaje.impulso > 0 ? `+${personaje.impulso}` : personaje.impulso}</span>
            </div>
            {medidoresRapidos.map((m) => {
              const Icono = m.icono;
              return (
                <div
                  key={m.clave}
                  className={`flex items-center gap-1 ${m.bloqueado ? 'opacity-60' : ''}`}
                  title={`${m.etiqueta}: ${m.valor}${m.bloqueado ? ' (bloqueado por debilidad)' : ''}`}
                >
                  <Icono className={`w-3.5 h-3.5 ${m.color}`} />
                  <span className="font-semibold text-parchment">{m.valor}</span>
                </div>
              );
            })}
          </div>

          {/* Botón abrir/cerrar cajón de dados */}
          <button
            type="button"
            onClick={() => setAbierto((v) => !v)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-ember/20 hover:bg-ember/30 text-amber-300 border border-ember/40 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Dices className="w-3.5 h-3.5" />
            <span>Dados</span>
            {abierto ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Panel desplegable */}
        {abierto && (
          <div className="p-3.5 space-y-3.5 max-h-[70vh] overflow-y-auto">
            {/* Controles rápidos de medidores e Impulso */}
            <div className="grid grid-cols-4 gap-2">
              {/* Impulso */}
              <div className="rounded-lg bg-iron-950 border border-iron-800 p-2 text-center">
                <div className="text-[10px] uppercase tracking-wider text-amber-300/90 flex items-center justify-center gap-1">
                  <Flame className="w-3 h-3" /> Imp
                </div>
                <div className="text-base font-bold text-parchment my-0.5">
                  {personaje.impulso > 0 ? `+${personaje.impulso}` : personaje.impulso}
                </div>
                <div className="flex items-center justify-center gap-1">
                  <button
                    type="button"
                    onClick={() => ajustarImpulso(-1)}
                    className="p-1 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
                    aria-label="Restar impulso"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => ajustarImpulso(1)}
                    className="p-1 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
                    aria-label="Sumar impulso"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                <div className="text-[9px] text-iron-500 mt-1">
                  Máx +{limitesImpulso.max} · Ini +{limitesImpulso.inicial}
                </div>
              </div>

              {/* Salud, Entereza, Suministros */}
              {medidoresRapidos.map((m) => (
                <div
                  key={m.clave}
                  className="rounded-lg bg-iron-950 border border-iron-800 p-2 text-center"
                >
                  <div className="text-[10px] uppercase tracking-wider text-iron-400">
                    {m.etiqueta}
                  </div>
                  <div className="text-base font-bold text-parchment my-0.5">+{m.valor}</div>
                  <div className="flex items-center justify-center gap-1">
                    <button
                      type="button"
                      onClick={() => ajustarMedidor(m.clave, -1)}
                      className="p-1 rounded bg-iron-800 hover:bg-iron-700 text-parchment cursor-pointer"
                      aria-label={`Restar ${m.etiqueta}`}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => ajustarMedidor(m.clave, 1)}
                      disabled={m.bloqueado}
                      className="p-1 rounded bg-iron-800 hover:bg-iron-700 disabled:opacity-30 text-parchment cursor-pointer"
                      aria-label={`Sumar ${m.etiqueta}`}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  {m.bloqueado && (
                    <div className="text-[9px] text-red-400 mt-1 truncate">Bloqueado</div>
                  )}
                </div>
              ))}
            </div>

            {/* Selector de modo: Acción vs Progreso */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-iron-950 border border-iron-800">
              <button
                type="button"
                onClick={() => setModo('accion')}
                className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  modo === 'accion'
                    ? 'bg-iron-800 text-amber-300'
                    : 'text-iron-400 hover:text-parchment'
                }`}
              >
                Tirada de acción
              </button>
              <button
                type="button"
                onClick={() => setModo('progreso')}
                className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  modo === 'progreso'
                    ? 'bg-iron-800 text-amber-300'
                    : 'text-iron-400 hover:text-parchment'
                }`}
              >
                Tirada de progreso
              </button>
            </div>

            {/* Configuración de la tirada */}
            {modo === 'accion' ? (
              <div className="grid grid-cols-3 gap-2">
                <div className="col-span-2">
                  <label className="block text-[10px] uppercase tracking-wider text-iron-400 mb-1">
                    Característica / Medidor
                  </label>
                  <select
                    value={statElegida}
                    onChange={(e) => setStatElegida(e.target.value)}
                    className="w-full rounded-lg bg-iron-950 border border-iron-700 px-2.5 py-2 text-xs text-parchment focus:outline-none focus:border-ember"
                  >
                    {OPCIONES_STAT.map((op) => (
                      <option key={op.clave} value={op.clave}>
                        {op.etiqueta} (+{obtenerValorStat(op.clave)})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-iron-400 mb-1">
                    Bono
                  </label>
                  <div className="flex items-center justify-between rounded-lg bg-iron-950 border border-iron-700 px-1.5 py-1.5">
                    <button
                      type="button"
                      onClick={() => setBono((b) => Math.max(-5, b - 1))}
                      className="p-0.5 text-iron-400 hover:text-parchment cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="text-xs font-bold text-parchment">
                      {bono > 0 ? `+${bono}` : bono}
                    </span>
                    <button
                      type="button"
                      onClick={() => setBono((b) => Math.min(5, b + 1))}
                      className="p-0.5 text-iron-400 hover:text-parchment cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-[10px] uppercase tracking-wider text-iron-400">
                    Casillas completas de progreso
                  </span>
                  <span className="font-bold text-amber-300">{progreso} / 10</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={progreso}
                  onChange={(e) => setProgreso(Number(e.target.value))}
                  className="w-full accent-ember cursor-pointer"
                />
              </div>
            )}

            {/* Botón principal de lanzar */}
            <button
              type="button"
              onClick={manejarTirar}
              className="w-full py-2.5 rounded-lg bg-ember hover:bg-amber-600 text-iron-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Dices className="w-4 h-4" />
              <span>{modo === 'accion' ? 'Lanzar 1D6 vs 2D10' : 'Lanzar Progreso vs 2D10'}</span>
            </button>

            {/* Resultado de la última tirada */}
            {ultimaTirada && (
              <div
                className={`rounded-lg bg-iron-950 border p-3 space-y-2.5 ${
                  ETIQUETAS_RESULTADO[ultimaTirada.resultado].claseBorde
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-iron-400 truncate">{ultimaTirada.etiqueta}</span>
                  <span
                    className={`text-xs font-bold px-2 py-0.5 rounded border ${
                      ETIQUETAS_RESULTADO[ultimaTirada.resultado].claseBadge
                    }`}
                  >
                    {ETIQUETAS_RESULTADO[ultimaTirada.resultado].texto}
                  </span>
                </div>

                {/* Dados visuales */}
                <div className="flex items-center justify-between gap-2 text-center">
                  <div className="flex-1 rounded bg-iron-900 border border-iron-800 py-1.5 px-2">
                    <div className="text-[10px] text-iron-400 uppercase">
                      {ultimaTirada.tipo === 'accion' ? 'Acción' : 'Progreso'}
                    </div>
                    <div className="text-lg font-bold text-parchment">
                      {ultimaTirada.totalAccion}
                    </div>
                    {ultimaTirada.tipo === 'accion' && (
                      <div className="text-[10px] text-iron-500">
                        D6:{' '}
                        <span
                          className={
                            ultimaTirada.dadoAccionCancelado ? 'line-through text-red-400' : ''
                          }
                        >
                          {ultimaTirada.dadoAccion}
                        </span>{' '}
                        +{ultimaTirada.valorStat}
                        {ultimaTirada.bono !== 0
                          ? ` ${ultimaTirada.bono > 0 ? '+' : ''}${ultimaTirada.bono}`
                          : ''}
                      </div>
                    )}
                  </div>

                  <span className="text-xs font-bold text-iron-500">VS</span>

                  <div className="flex items-center gap-1.5">
                    {[
                      { val: ultimaTirada.desafio1, vencido: ultimaTirada.vence1 },
                      { val: ultimaTirada.desafio2, vencido: ultimaTirada.vence2 }
                    ].map((d, idx) => (
                      <div
                        key={idx}
                        className={`w-12 rounded border py-1.5 ${
                          d.vencido
                            ? 'bg-moss/15 border-moss/50 text-lime-300'
                            : 'bg-blood/15 border-blood/50 text-red-300'
                        }`}
                      >
                        <div className="text-[9px] uppercase opacity-75">D10</div>
                        <div className="text-lg font-bold">{d.val}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Avisos especiales */}
                {ultimaTirada.dadoAccionCancelado && (
                  <p className="text-[11px] text-red-300 bg-blood/15 border border-blood/40 rounded px-2 py-1">
                    Impulso negativo ({ultimaTirada.impulsoEnTirada}): el dado de acción quedó cancelado.
                  </p>
                )}

                {ultimaTirada.coincidencia && (
                  <p className="text-[11px] text-amber-300 bg-ember/15 border border-ember/40 rounded px-2 py-1 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>
                      <strong>¡Coincidencia!</strong> Introduce un giro o complicación inesperada.
                    </span>
                  </p>
                )}

                {ultimaTirada.impulsoQuemado && (
                  <p className="text-[11px] text-lime-300 bg-moss/15 border border-moss/40 rounded px-2 py-1">
                    Impulso aprovechado (+{ultimaTirada.impulsoUsado}) y restablecido a +
                    {limitesImpulso.inicial}.
                  </p>
                )}

                {/* Acciones post-tirada */}
                <div className="flex items-center gap-2 pt-1">
                  {simulacionQuemado.puedeMejorar && (
                    <button
                      type="button"
                      onClick={manejarAprovecharImpulso}
                      className="flex-1 py-1.5 px-2.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/50 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>
                        Aprovechar (+{personaje.impulso}) →{' '}
                        {ETIQUETAS_RESULTADO[simulacionQuemado.nuevoResultado].texto}
                      </span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => enviarTiradaAlDiario(ultimaTirada)}
                    className="py-1.5 px-2.5 rounded-lg bg-iron-800 hover:bg-iron-700 text-parchment-muted hover:text-parchment border border-iron-700 text-xs flex items-center gap-1 cursor-pointer"
                    title="Guardar resultado en el diario de sesión"
                  >
                    <BookPlus className="w-3.5 h-3.5" />
                    <span>Diario</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}