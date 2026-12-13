/**
 * @file Componente raíz de ScanPrice: arma la pantalla y conecta las hojas (modales).
 * 🤖 Modularizado por IA (Claude). Antes este archivo tenía toda la lógica;
 * ahora solo compone piezas:
 *   - `src/hooks/useShoppingActions.js`  escanear, confirmar precio, fotos, modo caja
 *   - `src/hooks/useCelebration.js`      confeti, vibración y sonidos del juego
 *   - `src/hooks/useInstallPrompt.js`    botón "Instalar" en Android
 *   - `src/hooks/useTimedMessage.js`     aviso de error que se borra solo
 *   - 🤖 `src/hooks/usePayment.js`       pagar con tarjeta (Mobbex). 🤖 2026-12-13: PAUSADO,
 *     el botón de pagar ya no se muestra en Modo caja; queda el código para un futuro plan Premium.
 *   - 🤖 `src/hooks/useTheme.js`         modo claro / oscuro
 *   - `src/components/TopBar.jsx` y `src/components/TotalBar.jsx`
 */
import { useEffect, useState } from "react";
import Scanner from "./src/scanner.jsx";
import PricePicker from "./src/PricePicker.jsx";
import CartList from "./src/CartList.jsx";
import ItemSheet from "./src/ItemSheet.jsx";
import CheckoutSheet from "./src/CheckoutSheet.jsx";
import ImageViewer from "./src/ImageViewer.jsx";
import GameToasts from "./src/GameToasts.jsx";
import Achievements from "./src/Achievements.jsx";
import Confetti from "./src/Confetti.jsx";
import IosInstallTip from "./src/IosInstallTip.jsx";
import TopBar from "./src/components/TopBar.jsx";
import TotalBar from "./src/components/TotalBar.jsx";
import PaymentResult from "./src/components/PaymentResult.jsx"; // 🤖 pagos
import { useCart } from "./src/cart.js";
import { useGame } from "./src/game.js";
import { warmUp } from "./src/api.js";
import { sfx } from "./src/sfx.js";
import { useInstallPrompt } from "./src/hooks/useInstallPrompt.js";
import { useTimedMessage } from "./src/hooks/useTimedMessage.js";
import { useCelebration } from "./src/hooks/useCelebration.js";
import { useShoppingActions } from "./src/hooks/useShoppingActions.js";
import { usePayment } from "./src/hooks/usePayment.js"; // 🤖 pagos
import { useTheme } from "./src/hooks/useTheme.js"; // 🤖 modo oscuro
import styles from "./app.module.css";

function App() {
  const cart = useCart();
  const game = useGame();
  const [error, setError] = useTimedMessage(4000);
  const { confetti, totalPulse, celebrate } = useCelebration(game, cart.items.length);
  const actions = useShoppingActions({ cart, game, celebrate, setError });
  const { canInstall, install } = useInstallPrompt();
  const payment = usePayment(); // 🤖 pagos con tarjeta
  const { theme, toggleTheme } = useTheme(); // 🤖 modo claro / oscuro

  // 🤖 Estado de las hojas (modales) abiertas
  const [openItem, setOpenItem] = useState(null);
  const [checkout, setCheckout] = useState(false);
  const [viewImage, setViewImage] = useState(null);
  const [trophies, setTrophies] = useState(false);
  const [muted, setMuted] = useState(sfx.isMuted());

  // 🤖 Despierta el servicio OCR apenas abre la app
  useEffect(() => {
    warmUp();
  }, []);

  const current = cart.items.find((i) => i.id === openItem);
  const { picker } = actions;

  return (
    <div className={styles.app}>
      <TopBar
        game={game}
        canInstall={canInstall}
        onInstall={install}
        onManual={actions.openManual}
        muted={muted}
        onToggleMute={() => {
          sfx.setMuted(!muted);
          setMuted(!muted);
        }}
        onTrophies={() => setTrophies(true)}
        theme={theme}
        onToggleTheme={() => {
          sfx.tap();
          toggleTheme();
        }}
      />

      <main className={styles.main}>
        <IosInstallTip />
        {/* 🤖 Resultado del pago al volver de Mobbex */}
        {payment.result && (
          <PaymentResult
            result={payment.result}
            onClose={payment.clearResult}
            onClearCart={() => {
              cart.clear();
              payment.clearResult();
            }}
          />
        )}
        <Scanner onCapture={actions.handleCapture} busy={actions.busy} />

        {error && (
          <div className={styles.toast} role="alert">
            {error}
          </div>
        )}

        <CartList
          items={cart.items}
          onQty={(id, d) => {
            sfx.tap();
            cart.updateQty(id, d);
          }}
          onRemove={cart.removeItem}
          onOpen={setOpenItem}
          onPhoto={actions.addPhoto}
          onCheckout={() => setCheckout(true)}
          onClear={() => {
            if (window.confirm("¿Vaciar el carrito?")) cart.clear();
          }}
        />
      </main>

      <TotalBar total={cart.total} count={cart.count} pulse={totalPulse} />

      <GameToasts events={game.events} />
      <Confetti trigger={confetti.n} big={confetti.big} />

      {picker && (
        <PricePicker
          candidates={picker.candidates}
          image={picker.image}
          product={picker.product}
          manualOnly={picker.manualOnly}
          onConfirm={actions.confirmPrice}
          onCancel={actions.closePicker}
        />
      )}

      {current && (
        <ItemSheet
          key={current.id}
          item={current}
          onPhoto={(img) => actions.addPhoto(current.id, img)}
          onViewImage={setViewImage}
          onRemove={() => {
            cart.removeItem(current.id);
            setOpenItem(null);
          }}
          onSave={(patch) => {
            if (patch.name && !current.name) game.onNamed();
            cart.updateItem(current.id, patch);
            sfx.coin();
            setOpenItem(null);
          }}
          onClose={() => setOpenItem(null)}
        />
      )}

      {checkout && (
        <CheckoutSheet
          items={cart.items}
          onVerify={actions.verify}
          onViewImage={setViewImage}
          onClose={() => setCheckout(false)}
          /* 🤖 2026-12-13: sin botón de pagar (los cobros quedan para un plan Premium más adelante).
             Para volver a activarlo: onPay={() => payment.pay(cart.items)} paying={payment.paying} payError={payment.payError} */
        />
      )}

      {trophies && <Achievements game={game} onClose={() => setTrophies(false)} />}
      {viewImage && <ImageViewer src={viewImage} onClose={() => setViewImage(null)} />}
    </div>
  );
}

export default App;
