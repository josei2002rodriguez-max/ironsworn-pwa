export const IMPULSO_MIN = -6;
export const IMPULSO_MAX_BASE = 10;

export function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Calcula los límites de impulso según el número de debilidades activas.
 * - Impulso máximo: 10 - debilidades activas
 * - Impulso inicial (restablecimiento): +2 (0 debilidades), +1 (1 debilidad), 0 (2+ debilidades)
 */
export function calcularLimitesImpulso(debilidades = {}) {
  const activas = Object.values(debilidades).filter(Boolean).length;
  const max = Math.max(0, IMPULSO_MAX_BASE - activas);
  const inicial = activas === 0 ? 2 : activas === 1 ? 1 : 0;
  return { activas, max, inicial, min: IMPULSO_MIN };
}

/**
 * Evalúa una puntuación (total de acción o progreso) contra dos dados de desafío (D10).
 * Los empates favorecen a los dados de desafío (debe ser estrictamente mayor).
 */
export function evaluarResultado(puntuacion, desafio1, desafio2) {
  const vence1 = puntuacion > desafio1;
  const vence2 = puntuacion > desafio2;
  const coincidencias = desafio1 === desafio2;

  let resultado = 'fallo';
  if (vence1 && vence2) {
    resultado = 'exito_total';
  } else if (vence1 || vence2) {
    resultado = 'exito_parcial';
  }

  return {
    resultado,
    vence1,
    vence2,
    coincidencia: coincidencias
  };
}

/**
 * Ejecuta una tirada de acción: 1D6 + característica + bono (tope 10) vs 2D10.
 * Si el impulso es negativo y su valor absoluto coincide con el D6, el D6 se cancela (vale 0).
 */
export function ejecutarTiradaAccion({
  etiqueta = 'Tirada de acción',
  valorStat = 0,
  bono = 0,
  impulsoActual = 2
}) {
  const dadoAccion = randomInt(1, 6);
  const desafio1 = randomInt(1, 10);
  const desafio2 = randomInt(1, 10);

  const dadoAccionCancelado = impulsoActual < 0 && Math.abs(impulsoActual) === dadoAccion;
  const accionEfectiva = dadoAccionCancelado ? 0 : dadoAccion;
  const totalBruto = accionEfectiva + Number(valorStat) + Number(bono);
  const totalAccion = Math.min(10, Math.max(0, totalBruto));

  const evaluacion = evaluarResultado(totalAccion, desafio1, desafio2);

  return {
    id: `roll-${Date.now()}-${randomInt(100, 999)}`,
    tipo: 'accion',
    etiqueta,
    fecha: new Date().toISOString(),
    dadoAccion,
    dadoAccionCancelado,
    valorStat: Number(valorStat),
    bono: Number(bono),
    totalAccion,
    desafio1,
    desafio2,
    impulsoEnTirada: impulsoActual,
    impulsoQuemado: false,
    ...evaluacion
  };
}

/**
 * Ejecuta una tirada de progreso: casillas completas (0-10) vs 2D10.
 * El impulso (positivo o negativo) no se tiene en cuenta en tiradas de progreso.
 */
export function ejecutarTiradaProgreso({
  etiqueta = 'Tirada de progreso',
  progreso = 0
}) {
  const puntuacion = Math.min(10, Math.max(0, Math.floor(Number(progreso))));
  const desafio1 = randomInt(1, 10);
  const desafio2 = randomInt(1, 10);
  const evaluacion = evaluarResultado(puntuacion, desafio1, desafio2);

  return {
    id: `prog-${Date.now()}-${randomInt(100, 999)}`,
    tipo: 'progreso',
    etiqueta,
    fecha: new Date().toISOString(),
    totalAccion: puntuacion,
    desafio1,
    desafio2,
    impulsoQuemado: false,
    ...evaluacion
  };
}

/**
 * Comprueba si aprovechar (quemar) el impulso actual mejoraría el resultado de la última tirada de acción.
 */
export function simularQuemadoImpulso(tirada, impulsoActual) {
  if (!tirada || tirada.tipo !== 'accion' || tirada.impulsoQuemado || impulsoActual <= 0) {
    return { puedeMejorar: false, nuevoResultado: tirada?.resultado || 'fallo' };
  }

  const cancela1 = tirada.desafio1 < impulsoActual;
  const cancela2 = tirada.desafio2 < impulsoActual;

  const vence1 = tirada.vence1 || cancela1;
  const vence2 = tirada.vence2 || cancela2;

  let nuevoResultado = 'fallo';
  if (vence1 && vence2) {
    nuevoResultado = 'exito_total';
  } else if (vence1 || vence2) {
    nuevoResultado = 'exito_parcial';
  }

  const jerarquia = { fallo: 0, exito_parcial: 1, exito_total: 2 };
  const puedeMejorar = jerarquia[nuevoResultado] > jerarquia[tirada.resultado];

  return {
    puedeMejorar,
    nuevoResultado,
    cancela1,
    cancela2,
    vence1,
    vence2
  };
}

export const ETIQUETAS_RESULTADO = {
  exito_total: {
    texto: 'Éxito total',
    claseBadge: 'bg-moss/20 text-lime-300 border-moss/50',
    claseBorde: 'border-moss/60'
  },
  exito_parcial: {
    texto: 'Éxito parcial',
    claseBadge: 'bg-ember/20 text-amber-300 border-ember/50',
    claseBorde: 'border-ember/60'
  },
  fallo: {
    texto: 'Fallo',
    claseBadge: 'bg-blood/25 text-red-300 border-blood/60',
    claseBorde: 'border-blood/60'
  }
};