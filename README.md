# Duet — Couple Personal Finance

A mobile-first personal finance web app designed for couples (**Esa & Sasksia**), built with plain HTML, CSS, and vanilla JavaScript with zero build dependencies.

**Live demo:** https://esafirm.github.io/devfest-bandung-2026-personal-finance/

<p align="center">
  <img src="screenshot-iphone-17-bezel.png" alt="Duet homescreen on iPhone 17" width="320" />
</p>

## Highlights

- **Shared & Personal Balance Vault** — Switch between **Shared**, **Esa**, and **Sasksia** balances with animated number transitions, a privacy mask toggle, monthly delta, and a live contribution split bar.
- **Quick Transaction Flows** — Log a **Transfer**, **Payment**, **Income**, or open **Others** (Goal Top-up, Split a Bill, Recurring Bill, Cash Expense) via drag-to-dismiss bottom sheets.
- **Current Shared Goal** — Track **Liburan ke Yerusolo** with a dual-partner SVG progress ring, partner contribution totals, and a one-tap **+ Add $100** boost with confetti feedback and live Dynamic Island updates.
- **Recent Activity & Navigation** — Unboxed ledger with partner attribution badges, tappable transaction details, and a 5-tab floating bottom navigation bar (`Home`, `Activity`, `Goals`, `Insights`, `Us`).
- **Mobile-First Presentation** — Edge-to-edge native viewport on mobile screens and a framed device preview on desktop.

## Running Locally

No build step or package installation is required. Open `index.html` directly in a browser, or serve the directory locally:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000` (use a mobile device or browser device toolbar for full-screen mobile mode).

## Project Structure

- `index.html` — App shell, Home screen, secondary menu views, bottom navigation, and bottom sheets
- `styles.css` — Mineral & Botanical Daylight palette, responsive mobile/desktop framing, and spring animations
- `app.js` — Interactive couple state, rolling balance counters, dual-arc SVG ring, and sheet drag physics
- `screenshot-iphone-17.png` — Exact iPhone 17 screen capture (`1206 × 2622 px`)
- `screenshot-iphone-17-bezel.png` — Framed iPhone 17 hardware bezel render (`1308 × 2706 px`)
