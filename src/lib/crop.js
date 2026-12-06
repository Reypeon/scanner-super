/**
 * @file Cálculos para recortar el recuadro guía del visor de la cámara.
 * 🤖 Extraído y documentado por IA (Claude) desde `scanner.jsx`.
 */

/**
 * Tamaño del recuadro guía (fracción del visor). Debe coincidir con el CSS.
 * 🤖 Ver `.guide` en `scanner.module.css`.
 */
export const BOX_W = 0.8;
export const BOX_H = 0.3;

/**
 * 🤖 Convierte el recuadro visible en pantalla a coordenadas del frame real del video.
 *
 * El video usa object-fit: cover, así que parte del frame queda fuera de
 * pantalla. Convertimos el recuadro visible a coordenadas del video real.
 * @param {HTMLVideoElement} video Elemento `<video>` con la cámara.
 * @returns {{sx: number, sy: number, sw: number, sh: number}} Región a recortar, en píxeles del video.
 */
export function guideBoxInVideo(video) {
  const rect = video.getBoundingClientRect();
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const scale = Math.max(rect.width / vw, rect.height / vh);
  const offsetX = (rect.width - vw * scale) / 2;
  const offsetY = (rect.height - vh * scale) / 2;

  const boxW = rect.width * BOX_W;
  const boxH = rect.height * BOX_H;
  const boxX = (rect.width - boxW) / 2;
  const boxY = (rect.height - boxH) / 2;

  const sx = Math.max(0, (boxX - offsetX) / scale);
  const sy = Math.max(0, (boxY - offsetY) / scale);
  const sw = Math.min(vw - sx, boxW / scale);
  const sh = Math.min(vh - sy, boxH / scale);
  return { sx, sy, sw, sh };
}

/**
 * 🤖 Genera una miniatura JPEG (máx. 480 px de ancho) de una región de `source`.
 * @param {CanvasImageSource} source Imagen o canvas de origen.
 * @param {number} sx X de la región.
 * @param {number} sy Y de la región.
 * @param {number} sw Ancho de la región.
 * @param {number} sh Alto de la región.
 * @returns {string} dataURL JPEG.
 */
export function makeThumb(source, sx, sy, sw, sh) {
  const c = document.createElement("canvas");
  const scale = Math.min(1, 480 / sw);
  c.width = Math.round(sw * scale);
  c.height = Math.round(sh * scale);
  c.getContext("2d").drawImage(source, sx, sy, sw, sh, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.7);
}
