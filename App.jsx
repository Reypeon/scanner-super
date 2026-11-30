import { useEffect, useState } from "react";
import Scanner from "./src/scanner.jsx";
import PricePicker from "./src/PricePicker.jsx";
import CartList from "./src/CartList.jsx";
import { useCart } from "./src/cart.js";
import { scanPrice, warmUp } from "./src/api.js";
import { formatMoney } from "./src/format.js";
import styles from "./app.module.css";

function App() {
  const cart = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [picker, setPicker] = useState(null); // { candidates, image }

  // Despierta el servicio OCR apenas se abre la app
  useEffect(() => {
    warmUp();
  }, []);

  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(""), 4000);
    return () => clearTimeout(t);
  }, [error]);

  const handleCapture = async (blob, image) => {
    setBusy(true);
    setError("");
    try {
      const candidates = await scanPrice(blob);
      navigator.vibrate?.(40);
      setPicker({ candidates, image });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmPrice = (value) => {
    cart.addItem(value, picker?.image);
    setPicker(null);
  };

  return (
    <div className={styles.app}>
      <header className={styles.topbar}>
        <div className={styles.brand}>
          <span className={styles.logo}>$</span>
          <span>ScanPrice</span>
        </div>
        <button
          type="button"
          className={styles.manualBtn}
          onClick={() => setPicker({ candidates: [], image: null, manualOnly: true })}
        >
          + Manual
        </button>
      </header>

      <main className={styles.main}>
        <Scanner onCapture={handleCapture} busy={busy} />

        {error && (
          <div className={styles.toast} role="alert">
            {error}
          </div>
        )}

        <CartList
          items={cart.items}
          onQty={cart.updateQty}
          onRemove={cart.removeItem}
          onClear={() => {
            if (window.confirm("¿Vaciar el carrito?")) cart.clear();
          }}
        />
      </main>

      <footer className={styles.totalBar}>
        <div>
          <span className={styles.totalLabel}>
            Total · {cart.count} {cart.count === 1 ? "producto" : "productos"}
          </span>
          <span className={styles.totalValue}>{formatMoney(cart.total)}</span>
        </div>
      </footer>

      {picker && (
        <PricePicker
          candidates={picker.candidates}
          image={picker.image}
          manualOnly={picker.manualOnly}
          onConfirm={confirmPrice}
          onCancel={() => setPicker(null)}
        />
      )}
    </div>
  );
}

export default App;
