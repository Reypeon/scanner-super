import { useCallback, useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "scanner_cart";

const load = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

/** Carrito guardado en localStorage. */
export function useCart() {
  const [items, setItems] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // localStorage lleno: guardamos sin fotos
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(items.map(({ image, ...rest }) => rest))
      );
    }
  }, [items]);

  const addItem = useCallback((price, image = null) => {
    const value = Number(price);
    if (!Number.isFinite(value) || value <= 0) return;
    setItems((prev) => [
      { id: Date.now() + Math.random(), price: value, qty: 1, image },
      ...prev,
    ]);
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

  const total = useMemo(
    () => items.reduce((acc, i) => acc + i.price * i.qty, 0),
    [items]
  );
  const count = useMemo(() => items.reduce((acc, i) => acc + i.qty, 0), [items]);

  return { items, total, count, addItem, updateQty, removeItem, clear };
}
