import React, { useEffect, useRef, useState } from "react";
import styles from "./scanner.module.css";

// Tamaño del recuadro guía (fracción del visor). Debe coincidir con el CSS.
const BOX_W = 0.8;
const BOX_H = 0.3;

/**
 * Muestra la cámara con un recuadro guía. Al escanear, recorta exactamente
 * lo que se ve dentro del recuadro y llama a onCapture(blob, miniatura).
 */
const Scanner = ({ onCapture, busy }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const fileRef = useRef(null);

  const [cameraState, setCameraState] = useState("loading"); // loading | ready | error
  const [cameraError, setCameraError] = useState("");
  const [torchOn, setTorchOn] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const start = async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraState("error");
        setCameraError(
          window.isSecureContext
            ? "Este navegador no permite usar la cámara."
            : "La cámara necesita HTTPS. Abrí la app con https://"
        );
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const track = stream.getVideoTracks()[0];
        const caps = track.getCapabilities?.() || {};
        setHasTorch(Boolean(caps.torch));
        if (caps.focusMode?.includes("continuous")) {
          track.applyConstraints({ advanced: [{ focusMode: "continuous" }] }).catch(() => {});
        }

        const video = videoRef.current;
        video.srcObject = stream;
        await video.play().catch(() => {});
        setCameraState("ready");
      } catch (err) {
        console.error(err);
        setCameraState("error");
        setCameraError(
          err.name === "NotAllowedError"
            ? "Permiso de cámara denegado. Habilitalo en el navegador."
            : "No se pudo acceder a la cámara."
        );
      }
    };

    start();
    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const toggleTorch = async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    try {
      await track.applyConstraints({ advanced: [{ torch: !torchOn }] });
      setTorchOn((v) => !v);
    } catch {
      setHasTorch(false);
    }
  };

  const makeThumb = (source, sx, sy, sw, sh) => {
    const c = document.createElement("canvas");
    const scale = Math.min(1, 160 / sw);
    c.width = Math.round(sw * scale);
    c.height = Math.round(sh * scale);
    c.getContext("2d").drawImage(source, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.6);
  };

  const capture = async () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2 || !video.videoWidth) return;

    // El video usa object-fit: cover, así que parte del frame queda fuera de
    // pantalla. Convertimos el recuadro visible a coordenadas del video real.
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
    let thumb = null;
    try {
      const bmp = await createImageBitmap(file);
      thumb = makeThumb(bmp, 0, 0, bmp.width, bmp.height);
    } catch {
      /* sin miniatura */
    }
    onCapture(file, thumb);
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
