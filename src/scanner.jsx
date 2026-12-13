/**
 * @file Visor de cámara con recuadro guía y botón de escanear.
 * 🤖 Modularizado por IA (Claude): la cámara pasó a `hooks/useCamera.js` y el
 * cálculo del recorte a `lib/crop.js`. Este archivo queda solo con la vista.
 */
import React, { useRef } from "react";
import styles from "./scanner.module.css";
import { toDataUrl, toJpegBlob } from "./image.js";
import { useCamera } from "./hooks/useCamera.js";
import { guideBoxInVideo, makeThumb } from "./lib/crop.js";

/**
 * Muestra la cámara con un recuadro guía. Al escanear, recorta exactamente
 * lo que se ve dentro del recuadro y llama a onCapture(blob, miniatura).
 * @param {{ onCapture: (blob: Blob, thumb: string|null) => void, busy: boolean }} props
 */
const Scanner = ({ onCapture, busy }) => {
  const canvasRef = useRef(null);
  const fileRef = useRef(null);
  // 🤖 Toda la lógica de la cámara (permisos, iPhone, linterna) vive en useCamera.
  const { videoRef, cameraState, cameraError, hasTorch, torchOn, toggleTorch } = useCamera();

  /** 🤖 Recorta lo que está dentro del recuadro guía y lo manda a `onCapture`. */
  const capture = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2 || !video.videoWidth) return;

    const { sx, sy, sw, sh } = guideBoxInVideo(video);

    canvas.width = Math.round(sw);
    canvas.height = Math.round(sh);
    canvas.getContext("2d").drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.92));
    if (blob) onCapture(blob, makeThumb(canvas, 0, 0, canvas.width, canvas.height));
  };

  // Alternativa: sacar/subir una foto (sirve aunque la cámara en vivo falle)
  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    let blob = file;
    let thumb = null;
    try {
      // convierte HEIC del iPhone a JPEG y la achica
      blob = await toJpegBlob(file);
      thumb = await toDataUrl(blob, 480, 0.7);
    } catch {
      /* mandamos el archivo tal cual */
    }
    onCapture(blob, thumb);
  };

  return (
    <section className={styles.scanner}>
      <div className={styles.viewport}>
        <video ref={videoRef} autoPlay playsInline muted className={styles.video} />

        {cameraState === "ready" && (
          <div className={`${styles.overlay} ${busy ? styles.busy : ""}`}>
            <div className={styles.guide}>
              <span className={styles.cornerTL} />
              <span className={styles.cornerTR} />
              <span className={styles.cornerBL} />
              <span className={styles.cornerBR} />
              {busy && <span className={styles.laser} />}
            </div>
            <p className={styles.hint}>
              {busy ? "Leyendo precio…" : "Encuadrá la etiqueta dentro del recuadro"}
            </p>
          </div>
        )}

        {cameraState === "loading" && <div className={styles.status}>Iniciando cámara…</div>}
        {cameraState === "error" && (
          <div className={styles.status}>
            <span className={styles.statusIcon}>📷</span>
            {cameraError}
            <small>Podés subir una foto o cargar el precio a mano.</small>
          </div>
        )}

        {hasTorch && (
          <button
            type="button"
            className={`${styles.torch} ${torchOn ? styles.torchOn : ""}`}
            onClick={toggleTorch}
            aria-label="Linterna"
          >
            ⚡
          </button>
        )}
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.secondary}
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          aria-label="Subir foto"
        >
          🖼️
        </button>
        <button
          type="button"
          onClick={capture}
          disabled={busy || cameraState !== "ready"}
          className={styles.shutter}
        >
          {busy ? <span className={styles.spinner} /> : "Escanear precio"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          hidden
          onChange={onFile}
        />
      </div>

      <canvas ref={canvasRef} hidden />
    </section>
  );
};

export default Scanner;
