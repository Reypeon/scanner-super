# 🎰 scanner-precios: la app (React 19 + Vite 7)

> 🤖 **Documentación escrita por IA (Claude).** Todo lo marcado con 🤖 en la
> app fue creado o documentado por IA. Ver [`../IA.md`](../IA.md).

App web instalable (PWA) que usa la cámara del celular para leer precios,
armar el carrito, verificar en caja y sumar XP.

## Estructura

```
scanner-precios/
├── index.html / main.jsx      Entrada: monta <App/>, ajustes iPhone, service worker
├── App.jsx                    Composición de la pantalla (sin lógica de negocio)
├── app.module.css             Estilos de la pantalla principal
├── vite.config.js             HTTPS en desarrollo y proxy /api → localhost:3001
├── public/                    manifest, iconos y sw.js (app instalable)
└── src/
    ├── hooks/                 🤖 nuevo: lógica reutilizable
    │   ├── useShoppingActions.js   Escanear, confirmar precio, fotos, modo caja
    │   ├── useCelebration.js       Confeti, vibración y sonidos del juego
    │   ├── useCamera.js            Cámara trasera, reinicio en iPhone, linterna
    │   ├── useInstallPrompt.js     Botón "Instalar" en Android
    │   ├── useTimedMessage.js      Aviso de error que se borra solo
    │   └── usePayment.js       🤖 Pagar con tarjeta (Mobbex) y leer el resultado
    ├── lib/crop.js            🤖 nuevo: recorte del recuadro guía + miniatura
    ├── components/            🤖 nuevo: TopBar.jsx y TotalBar.jsx
    │   ├── PayButton.jsx       🤖 Botón "💳 Pagar" del modo caja
    │   └── PaymentResult.jsx   🤖 Aviso "Pago aprobado / rechazado" al volver
    ├── scanner.jsx            Visor de cámara (solo la vista)
    ├── PricePicker.jsx        Elegir/corregir el precio leído
    ├── CartList.jsx           Lista del carrito
    ├── ItemSheet.jsx          Detalle de un producto
    ├── CheckoutSheet.jsx      Modo caja
    ├── GameHud.jsx, GameToasts.jsx, Achievements.jsx, Confetti.jsx, SlotNumber.jsx
    ├── IosInstallTip.jsx, ImageViewer.jsx, PhotoButton.jsx
    ├── api.js                 Llamadas al server (/api/scan, /api/warmup)
    ├── payments.js            🤖 Llamada a /api/payments/checkout y lectura de la vuelta
    ├── cart.js                Carrito (localStorage)
    ├── game.js                XP, niveles, logros
    ├── format.js, image.js, sfx.js   Utilidades
    └── *.module.css           Estilos por componente
```

## Flujo de un escaneo

`scanner.jsx` recorta la etiqueta → `useShoppingActions.handleCapture` →
`api.scanPrice` → `PricePicker` → `confirmPrice` agrega al carrito (`cart.js`)
y suma XP (`game.js`) → `useCelebration` lanza confeti y sonido.

## 🤖 Flujo de un pago (tarjeta de crédito en cuotas o débito)

> 🤖 Sección agregada por IA (Claude), 2026-12-06.

Modo caja → **💳 Pagar $X** (`PayButton`) → `usePayment.pay` → `POST /api/payments/checkout`
→ la app redirige a la página de pago de **Mobbex**, donde el cliente elige crédito
(con las cuotas que tenga activas la cuenta) o débito → Mobbex vuelve a la app con
`?pago=mobbex&status=200…` → `PaymentResult` muestra el resultado.
El carrito no se pierde en el camino porque está en `localStorage`.

Se cobra el total de la columna **Cobrado** (precio de caja si lo corregiste, si no el de góndola).
`VITE_PAYMENTS_TEST=false` oculta el cartel "MODO PRUEBA" cuando cobres de verdad.

## Comandos

```bash
npm install
npm run dev       # https://localhost:5173 (y la IP de la red para el celu)
npm run build
```

En producción configurá `VITE_API_URL` (ver `.env.example`).

**HTTPS obligatorio:** la cámara (`getUserMedia`) solo funciona en `https://` o en
`localhost`; en producción hace falta un certificado SSL válido.

## 🤖 Publicada

> 🤖 Sección agregada por IA (Claude), 2026-12-06.

- App: https://scanner-super.vercel.app (Vercel, se publica sola con cada push a `main`)
- Server: https://scann-server.onrender.com (Render, `VITE_API_URL` en Vercel apunta acá)
- OCR: https://scann-ocr.onrender.com (Render, Docker)

En el plan gratis de Render los servicios se duermen a los 15 minutos sin uso:
el primer escaneo después de un rato puede tardar cerca de un minuto.
