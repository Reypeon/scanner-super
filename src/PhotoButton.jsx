/**
 * @file Botón que abre la cámara del celu y devuelve la foto achicada.
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
import React, { useRef } from "react";
import { toDataUrl } from "./image.js";

/** Botón que abre la cámara del celu y devuelve la foto achicada. */
const PhotoButton = ({ onPhoto, className, children, ariaLabel = "Sacar foto" }) => {
  const ref = useRef(null);

  const onChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      onPhoto(await toDataUrl(file, 360, 0.7));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <button
        type="button"
        className={className}
        aria-label={ariaLabel}
        onClick={(e) => {
          e.stopPropagation();
          ref.current?.click();
        }}
      >
        {children}
      </button>
      <input
        ref={ref}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={onChange}
      />
    </>
  );
};

export default PhotoButton;
