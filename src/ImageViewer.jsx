/**
 * @file Visor de imagen a pantalla completa.
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
import React from "react";
import styles from "./ui.module.css";

/** Foto en pantalla completa (para mostrar la etiqueta al cajero). */
const ImageViewer = ({ src, onClose }) => (
  <div className={styles.viewer} onClick={onClose}>
    <img src={src} alt="Etiqueta" />
    <span>Tocá para cerrar</span>
  </div>
);

export default ImageViewer;
