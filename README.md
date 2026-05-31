# 🌡️ Temperature Converter

A beautiful, real-time temperature converter that lets you switch between **Celsius**, **Fahrenheit**, and **Kelvin** with instant visual feedback, animated gauges, conversion history, and a fully responsive design.

---

## ✨ Features

- **Real-time conversion** — results update as you type, no button clicks needed
- **Bidirectional conversion** — pick any unit as the source (°C → °F/K, °F → °C/K, K → °C/°F)
- **Animated thermometer gauge** — a colour-coded visual thermometer that reflects the temperature level
- **Temperature context card** — tells you what the temperature *means* in real-world terms (body temp, boiling point, absolute zero, etc.)
- **Quick presets** — one-click buttons for Freezing, Boiling, Body Temperature, and Absolute Zero
- **Clipboard copy** — copy any result value with a single click
- **Conversion history** — a running log of your last 15 conversions with timestamps
- **Formula reference** — expandable panel showing all six conversion formulas
- **Fully responsive** — works beautifully on desktop, tablet, and mobile
- **Accessible** — keyboard navigable, ARIA-labelled, proper roles and live regions
- **Reduced-motion safe** — respects `prefers-reduced-motion` for users who need it
- **Pure HTML/CSS/JS** — zero dependencies, no build step, just open and go

---

## 🚀 Getting Started

No installation or build step is needed. Simply open `index.html` in any modern browser:

```bash
# Option 1 — open directly
open index.html

# Option 2 — serve with a local server (recommended)
npx serve .
# or
python3 -m http.server 8080
```

Then navigate to `http://localhost:8080` (or whichever port your server uses).

---

## 📁 Project Structure

```
Temperature_Converter/
├── index.html      # Main page — structure and semantic markup
├── style.css       # All visual styles — glassmorphism, animations, responsive layout
├── script.js       # Conversion logic, UI interactivity, history management
└── README.md       # You are here
```

---

## 🔢 Conversion Formulas

The converter uses exact, scientifically standard formulas:

| From | To | Formula |
|------|-----|---------|
| °C | °F | `(°C × 9/5) + 32` |
| °F | °C | `(°F − 32) × 5/9` |
| °C | K | `°C + 273.15` |
| K | °C | `K − 273.15` |
| °F | K | `(°F − 32) × 5/9 + 273.15` |
| K | °F | `(K − 273.15) × 9/5 + 32` |

Results are displayed with up to **4 decimal places**, with trailing zeros stripped for readability.

---

## 🎨 Design Decisions

- **Dark glassmorphic theme** — a deep navy background with semi-transparent frosted-glass cards. The colour palette uses carefully chosen HSL values rather than plain primaries.
- **Floating orbs** — three animated radial gradients in the background add depth and life without being distracting.
- **Unit accent colours** — Celsius is cyan (`#06b6d4`), Fahrenheit is amber (`#f59e0b`), and Kelvin is violet (`#a78bfa`). These consistently identify each unit across tabs, result cards, history dots, and progress bars.
- **Micro-animations** — result values pop in on change, cards lift on hover, the thermometer fill transitions smoothly, and presets bounce slightly on click.
- **Typography** — `Space Grotesk` for display headings and numeric values (its geometric style reads well at large sizes), and `Inter` for all body text.

---

## ♿ Accessibility

- All interactive elements have `aria-label` or visible labels.
- The results section uses `aria-live="polite"` so screen readers announce changes without interrupting.
- Tab panels use correct `role="tablist"`, `role="tab"`, `aria-selected`, and `aria-controls` attributes.
- Arrow keys navigate between unit tabs (`ArrowLeft`/`ArrowRight`).
- The thermometer has a `role="progressbar"` with `aria-valuemin`, `aria-valuemax`, and `aria-valuenow`.
- All focus states are clearly visible.
- Animations respect `@media (prefers-reduced-motion: reduce)`.

---

## 🌡️ Temperature Reference Points

Here are some useful reference temperatures to try in the converter:

| Description | °C | °F | K |
|-------------|----|----|---|
| Absolute Zero | −273.15 | −459.67 | 0 |
| Dry Ice (CO₂ sublimation) | −78.5 | −109.3 | 194.65 |
| Water Freezing | 0 | 32 | 273.15 |
| Room Temperature | 20–22 | 68–72 | 293–295 |
| Human Body Temperature | 37 | 98.6 | 310.15 |
| Water Boiling (sea level) | 100 | 212 | 373.15 |
| Iron Melting Point | 1,538 | 2,800 | 1,811 |
| Sun Surface | ~5,500 | ~9,932 | ~5,773 |

---

## 🛠️ Technical Notes

### Validation
- The input accepts any decimal number (including negatives and scientific notation).
- Values below absolute zero (−273.15 °C / −459.67 °F / 0 K) show a warning but still display converted results, since the formula is mathematically valid.
- Pure Kelvin input rejects negative numbers immediately.

### History
- Stores up to 15 recent conversions in memory (not persisted to localStorage by design, keeping the app simple).
- Duplicate consecutive entries are automatically skipped.

### Clipboard
- Uses the modern `navigator.clipboard.writeText` API.
- Falls back to `document.execCommand('copy')` for older browsers.

### Responsive Layout
- On screens ≤ 640px wide:
  - The result cards stack vertically in a row layout.
  - The thermometer rotates from vertical to horizontal.
  - Preset grid shifts from 4 columns to 2 columns.

---

## 🤝 Contributing

This project is intentionally simple — pure HTML, CSS, and JavaScript with no build tools. If you'd like to improve it:

1. Fork the repository
2. Make your changes
3. Test across browsers (Chrome, Firefox, Safari)
4. Open a pull request with a clear description of what you changed and why

Suggestions welcome — especially for additional temperature reference points, new preset temperatures, or improved accessibility!

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

You're free to use, modify, and distribute it in personal or commercial projects. Attribution is appreciated but not required.

---

*Made with 💡 — converting temperatures, one degree at a time.*
