/**
 * @file Hook que maneja la cámara trasera: permisos, reinicio en iPhone y linterna.
 * 🤖 Extraído y documentado por IA (Claude) desde `scanner.jsx`.
 */
import { useEffect, useRef, useState } from "react";

/**
 * 🤖 Abre la cámara trasera y la conecta a un `<video>`.
 *
 * @returns {{
 *   videoRef: import("react").RefObject<HTMLVideoElement>,
 *   cameraState: "loading" | "ready" | "error",
 *   cameraError: string,
 *   hasTorch: boolean,
 *   torchOn: boolean,
 *   toggleTorch: () => Promise<void>,
 * }}
 */
export function useCamera() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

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

    // iPhone: al volver de otra app (o de sacar una foto) la cámara queda
    // negra porque iOS corta el stream. La reiniciamos.
    const onVisible = () => {
      if (document.visibilityState !== "visible" || cancelled) return;
      const track = streamRef.current?.getVideoTracks()[0];
      if (!track || track.readyState === "ended" || track.muted) {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        start();
      } else {
        videoRef.current?.play().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onVisible);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onVisible);
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  /** 🤖 Prende/apaga la linterna; si el celu no la soporta, oculta el botón. */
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

  return { videoRef, cameraState, cameraError, hasTorch, torchOn, toggleTorch };
}
