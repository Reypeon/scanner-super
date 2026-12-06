/**
 * @file Carrito de compras: hook `useCart` (persistido en localStorage) e `itemStatus` para el modo caja.
 * 🤖 Encabezado de documentación agregado por IA (Claude).
 */
import { useCallback, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "scanner_cart";

/*
  Ítem del carrito:
  {
    id, price, qty,
    name:          "Yerba" (opcional)
    source:        "scan" | "manual"   -> de dónde salió el precio
    labelImage:    foto de la etiqueta de góndola (prueba del precio)
    productPhoto:  foto del producto que sacó el usuario
    registerPrice: precio que cobraron en caja (null si no se verificó)
  }
*/

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    // migración de la versión anterior (campo "image")
    return saved.map((i) => ({
      name: "",
      source: i.image ? "scan" : "manual",
      labelImage: i.image ?? null,
      productPhoto: null,
      registerPrice: null,
      ...i,
    }));
  } catch {
    return [];
  }
};

export const itemStatus = (item) => {
  if (item.registerPrice == null) return "pending";
  return Math.abs(item.registerPrice - item.price) < 0.01 ? "ok" : "diff";
};

export function useCart() {
  const [items, setItems] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // localStorage lleno: guardamos sin fotos de producto
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(items.map(({ productPhoto, ...rest }) => rest))
        );
      } catch {
        /* nada más que hacer */
      }
    }
  }, [items]);

  const addItem = useCallback(({ price, labelImage = null, source = "scan", name = "" }) => {
    const value = Number(price);
    if (!Number.isFinite(value) || value <= 0) return null;
    const item = {
      id: Date.now() + Math.random(),
      price: value,
      qty: 1,
      name,
      source,
      labelImage,
      productPhoto: null,
      registerPrice: null,
    };
    setItems((prev) => [item, ...prev]);
    return item;
  }, []);

  const updateItem = useCallback((id, patch) => {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...patch } : i)));
  }, []);

  const updateQty = useCallback((id, change) => {
    setItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + change } : i))
        .filter((i) => i.qty > 0)
    );
  }, []);

  const removeItem = useCallback((id) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const total = useMemo(() => items.reduce((acc, i) => acc + i.price * i.qty, 0), [items]);
  const count = useMemo(() => items.reduce((acc, i) => acc + i.qty, 0), [items]);

  return { items, total, count, addItem, updateItem, updateQty, removeItem, clear };
}
