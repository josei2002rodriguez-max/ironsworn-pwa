/**
 * Genera y descarga un archivo JSON en el navegador.
 */
export function descargarJson(datos, nombreArchivo) {
  const contenido = JSON.stringify(datos, null, 2);
  const blob = new Blob([contenido], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}

function fechaCorta() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Exporta datos según el modo: 'todo' | 'campana' | 'homebrew'
 */
export function exportarRespaldo(estadoGlobal, campanaActiva, modo = 'todo') {
  const fecha = fechaCorta();

  if (modo === 'campana') {
    const paquete = {
      formato: 'ironsworn-pwa-backup',
      version: 1,
      tipo: 'campana',
      exportadoEn: new Date().toISOString(),
      datos: campanaActiva
    };
    const slug = (campanaActiva?.nombre || 'campana')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    descargarJson(paquete, `ironsworn-campana-${slug || 'activa'}-${fecha}.json`);
    return;
  }

  if (modo === 'homebrew') {
    const paquete = {
      formato: 'ironsworn-pwa-backup',
      version: 1,
      tipo: 'homebrew',
      exportadoEn: new Date().toISOString(),
      datos: estadoGlobal.homebrew
    };
    descargarJson(paquete, `ironsworn-homebrew-${fecha}.json`);
    return;
  }

  const paquete = {
    formato: 'ironsworn-pwa-backup',
    version: 1,
    tipo: 'todo',
    exportadoEn: new Date().toISOString(),
    datos: estadoGlobal
  };
  descargarJson(paquete, `ironsworn-respaldo-total-${fecha}.json`);
}

/**
 * Lee y valida un archivo JSON subido por el usuario.
 */
export function leerArchivoRespaldo(archivo) {
  return new Promise((resolve, reject) => {
    if (!archivo) {
      reject(new Error('No se seleccionó ningún archivo.'));
      return;
    }

    const lector = new FileReader();
    lector.onload = (evento) => {
      try {
        const parsed = JSON.parse(evento.target.result);
        if (!parsed || parsed.formato !== 'ironsworn-pwa-backup' || !parsed.tipo || !parsed.datos) {
          reject(new Error('El archivo no es un respaldo válido de Ironsworn PWA.'));
          return;
        }
        resolve(parsed);
      } catch {
        reject(new Error('El archivo JSON está dañado o tiene un formato inválido.'));
      }
    };
    lector.onerror = () => reject(new Error('No se pudo leer el archivo seleccionado.'));
    lector.readAsText(archivo);
  });
}