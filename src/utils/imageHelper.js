/**
 * Comprime y recorta al centro una imagen subida por el usuario a un formato cuadrado ligero (Base64).
 * Ideal para guardar retratos en localStorage y respaldos JSON sin agotar la cuota del navegador.
 */
export function comprimirImagen(archivo, { tamano = 360, calidad = 0.78 } = {}) {
  return new Promise((resolve, reject) => {
    if (!archivo) {
      reject(new Error('No se seleccionó ninguna imagen.'));
      return;
    }

    if (!archivo.type || !archivo.type.startsWith('image/')) {
      reject(new Error('El archivo seleccionado no es una imagen válida.'));
      return;
    }

    const lector = new FileReader();

    lector.onload = (evento) => {
      const img = new Image();

      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = tamano;
          canvas.height = tamano;
          const ctx = canvas.getContext('2d');

          if (!ctx) {
            reject(new Error('No se pudo procesar la imagen en este navegador.'));
            return;
          }

          // Recorte centrado cuadrado (cover)
          const ladoMenor = Math.min(img.width, img.height);
          const sx = (img.width - ladoMenor) / 2;
          const sy = (img.height - ladoMenor) / 2;

          ctx.fillStyle = '#141210';
          ctx.fillRect(0, 0, tamano, tamano);
          ctx.drawImage(img, sx, sy, ladoMenor, ladoMenor, 0, 0, tamano, tamano);

          // Intenta WebP primero (más ligero); si el navegador no soporta codificar WebP, cae a JPEG
          let dataUrl = canvas.toDataURL('image/webp', calidad);
          if (!dataUrl.startsWith('data:image/webp')) {
            dataUrl = canvas.toDataURL('image/jpeg', calidad);
          }

          resolve(dataUrl);
        } catch {
          reject(new Error('Error al comprimir la imagen.'));
        }
      };

      img.onerror = () => reject(new Error('No se pudo cargar la imagen seleccionada.'));
      img.src = evento.target.result;
    };

    lector.onerror = () => reject(new Error('No se pudo leer el archivo de imagen.'));
    lector.readAsDataURL(archivo);
  });
}