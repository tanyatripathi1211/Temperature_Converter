# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project uses [Semantic Versioning](https://semver.org/).

---

## [1.0.0] — 2026-05-31

### Added
- Initial release of the Temperature Converter
- Real-time conversion between Celsius, Fahrenheit, and Kelvin
- Animated thermometer gauge with colour-coded fill
- Temperature context card with 15 real-world reference descriptions
- Quick preset buttons: Freezing, Boiling, Body Temperature, Absolute Zero
- Conversion history log (last 15 conversions with timestamps)
- One-click copy-to-clipboard for each result unit
- Expandable formula reference panel showing all six conversion formulas
- Keyboard navigation: Arrow keys for switching between unit tabs
- Fully responsive layout for desktop, tablet, and mobile
- ARIA attributes, live regions, and proper role assignments for screen readers
- Respects `prefers-reduced-motion` for users who need reduced animation
- Glassmorphic dark UI with animated background orbs
- Input validation with inline error messages for below-absolute-zero values
- Kelvin zero guard (rejects negative Kelvin input immediately)
- Progressive bar indicators on each result card
- Toast notification on successful clipboard copy
- MIT License

---

## Roadmap (Planned)

### v1.1.0
- [ ] Persist history to `localStorage` across page reloads
- [ ] Add Rankine (°Ra) and Delisle (°De) as extended units
- [ ] Support switching between light and dark themes
- [ ] Allow input in scientific notation (e.g. `1.5e3`)

### v1.2.0
- [ ] PWA support (offline-capable via Service Worker)
- [ ] "Share conversion" feature — generate a shareable link with the value pre-filled
- [ ] Batch conversion: paste a list of values and convert all at once
- [ ] Keyboard shortcut to switch units (1 = °C, 2 = °F, 3 = K)

---

*This changelog is maintained by hand. For the full commit history, see the Git log.*
