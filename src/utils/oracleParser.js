/**
 * Genera un número entero entre 1 y 100 (tirada de oráculo 2D10).
 */
export function tirarD100() {
  return Math.floor(Math.random() * 100) + 1;
}

/**
 * En Ironsworn, una tirada D100 tiene coincidencia cuando ambos D10 muestran el mismo dígito:
 * 11, 22, 33, 44, 55, 66, 77, 88, 99 o 100 (00).
 */
export function esCoincidenciaD100(valor) {
  return valor === 100 || valor % 11 === 0;
}

/**
 * Busca el resultado correspondiente a una tirada (1-100) dentro de un oráculo.
 */
export function resolverOraculo(oraculo, tiradaForzada = null) {
  const tirada = tiradaForzada ?? tirarD100();
  const entrada = (oraculo?.entradas || []).find(
    (e) => tirada >= Number(e.min) && tirada <= Number(e.max)
  );

  return {
    oraculoId: oraculo?.id || 'desconocido',
    nombre: oraculo?.nombre || 'Oráculo',
    tirada,
    coincidencia: esCoincidenciaD100(tirada),
    resultado: entrada ? entrada.resultado : `Sin entrada definida para ${tirada}`
  };
}

/**
 * Tabla oficial de Pregunta al oráculo (Sí / No) - pág. 130 del manual.
 */
export const PROBABILIDADES_SINO = [
  { id: 'casi_seguro', etiqueta: 'Casi seguro', umbralSi: 11, detalle: '11 o más' },
  { id: 'probable', etiqueta: 'Probable', umbralSi: 26, detalle: '26 o más' },
  { id: 'cincuenta', etiqueta: '50/50', umbralSi: 51, detalle: '51 o más' },
  { id: 'improbable', etiqueta: 'Improbable', umbralSi: 76, detalle: '76 o más' },
  { id: 'raro', etiqueta: 'Raro', umbralSi: 91, detalle: '91 o más' }
];

export function tirarSiNo(probabilidadId = 'cincuenta') {
  const prob =
    PROBABILIDADES_SINO.find((p) => p.id === probabilidadId) || PROBABILIDADES_SINO[2];
  const tirada = tirarD100();
  const esSi = tirada >= prob.umbralSi;
  const coincidencia = esCoincidenciaD100(tirada);

  return {
    tirada,
    probabilidad: prob.etiqueta,
    umbralSi: prob.umbralSi,
    esSi,
    respuesta: esSi ? 'Sí' : 'No',
    coincidencia
  };
}

/**
 * Tabla oficial de Paga el precio - pág. 127 del manual.
 */
export const TABLA_PAGA_EL_PRECIO = {
  id: 'oraculo-paga-el-precio',
  origen: 'oficial',
  categoria: 'Destino',
  nombre: 'Paga el precio',
  entradas: [
    { min: 1, max: 2, resultado: 'Tira de nuevo. Aplica el nuevo resultado, pero agrávalo.' },
    { min: 3, max: 5, resultado: 'Una persona o comunidad en que confiabas pierde su fe en ti o actúa en tu contra.' },
    { min: 6, max: 9, resultado: 'Una persona o comunidad que te importan se ven expuestas al peligro.' },
    { min: 10, max: 16, resultado: 'Te separas de alguien o algo.' },
    { min: 17, max: 23, resultado: 'Tu acción provoca un efecto no deseado.' },
    { min: 24, max: 32, resultado: 'Pierdes o se destruye algo de valor.' },
    { min: 33, max: 41, resultado: 'La situación actual empeora.' },
    { min: 42, max: 50, resultado: 'Se revela un nuevo peligro u oponente.' },
    { min: 51, max: 59, resultado: 'Te demoras o quedas en situación de desventaja.' },
    { min: 60, max: 68, resultado: 'Te causa daño.' },
    { min: 69, max: 77, resultado: 'Te hace perder entereza.' },
    { min: 78, max: 85, resultado: 'Un acontecimiento sorprendente complica tu búsqueda.' },
    { min: 86, max: 90, resultado: 'Te hace gastar tus bienes (medios, equipo o riqueza).' },
    { min: 91, max: 94, resultado: 'Te obliga a actuar en contra de tus mejores intenciones.' },
    { min: 95, max: 98, resultado: 'Un amigo, compañero o aliado se cruza en mitad del peligro (o tú te cruzas, si no hay nadie más).' },
    { min: 99, max: 100, resultado: 'Tira dos veces más en esta tabla. Ambos resultados ocurren. Si se repite, agrávalo.' }
  ]
};

/**
 * Convierte una lista de texto (una línea por resultado) en entradas D100 equitativas (01-100).
 * Soporta hasta 100 líneas. Reparte el resto entre las primeras entradas para cubrir exactamente 1-100.
 */
export function convertirListaAEntradasD100(texto) {
  const lineas = String(texto || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 100);

  if (lineas.length === 0) return [];

  const total = lineas.length;
  const base = Math.floor(100 / total);
  const resto = 100 % total;

  const entradas = [];
  let cursor = 1;

  lineas.forEach((linea, idx) => {
    const ancho = base + (idx < resto ? 1 : 0);
    const min = cursor;
    const max = Math.min(100, cursor + ancho - 1);
    entradas.push({ min, max, resultado: linea });
    cursor = max + 1;
  });

  return entradas;
}