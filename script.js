/**
 * Temperature Converter — script.js
 * =====================================================
 * Handles all conversion logic, UI updates, history,
 * clipboard copy, and thermometer animation.
 *
 * Supported units: Celsius (°C), Fahrenheit (°F), Kelvin (K)
 * Author: Temperature Converter Project
 * =====================================================
 */

'use strict';

/* ──────────────────────────────────────────
   1. CONVERSION CORE
   ────────────────────────────────────────── */

/**
 * Convert any temperature to all three units.
 * Returns an object with { celsius, fahrenheit, kelvin }.
 * Input value is the raw number; unit is 'celsius' | 'fahrenheit' | 'kelvin'.
 */
function convertAll(value, fromUnit) {
  let celsius;

  switch (fromUnit) {
    case 'celsius':
      celsius = value;
      break;
    case 'fahrenheit':
      celsius = (value - 32) * (5 / 9);
      break;
    case 'kelvin':
      celsius = value - 273.15;
      break;
    default:
      throw new Error(`Unknown unit: ${fromUnit}`);
  }

  return {
    celsius,
    fahrenheit: celsius * (9 / 5) + 32,
    kelvin:     celsius + 273.15,
  };
}

/**
 * Format a number nicely for display.
 * Keeps up to 4 decimal places, strips unnecessary trailing zeros.
 */
function formatValue(num) {
  if (!isFinite(num)) return 'N/A';
  const fixed = parseFloat(num.toFixed(4));
  // Add thousands separator for large numbers
  return fixed.toLocaleString('en-US', { maximumFractionDigits: 4 });
}

/* ──────────────────────────────────────────
   2. DOM REFERENCES
   ────────────────────────────────────────── */

const tempInput       = document.getElementById('temp-input');
const clearBtn        = document.getElementById('clear-btn');
const inputUnitBadge  = document.getElementById('input-unit-badge');
const inputHint       = document.getElementById('input-hint');

const scaleTabs       = document.querySelectorAll('.scale-tab');
const presetBtns      = document.querySelectorAll('.preset-btn');

const celsiusValue    = document.getElementById('celsius-value');
const fahrenheitValue = document.getElementById('fahrenheit-value');
const kelvinValue     = document.getElementById('kelvin-value');

const celsiusBar      = document.getElementById('celsius-bar');
const fahrenheitBar   = document.getElementById('fahrenheit-bar');
const kelvinBar       = document.getElementById('kelvin-bar');

const resultCards     = document.querySelectorAll('.result-card');
const copyBtns        = document.querySelectorAll('.copy-btn');

const thermFill       = document.getElementById('therm-fill');
const thermBulb       = document.getElementById('therm-bulb');
const contextEmoji    = document.getElementById('context-emoji');
const contextText     = document.getElementById('context-text');

const historyList     = document.getElementById('history-list');
const historyEmpty    = document.getElementById('history-empty');
const clearHistoryBtn = document.getElementById('clear-history-btn');

const toast           = document.getElementById('toast');
const toastMsg        = document.getElementById('toast-msg');

const presetFreezeVal = document.getElementById('preset-freeze-val');
const presetBoilVal   = document.getElementById('preset-boil-val');
const presetBodyVal   = document.getElementById('preset-body-val');
const presetAbsVal    = document.getElementById('preset-abs-val');

/* ──────────────────────────────────────────
   3. STATE
   ────────────────────────────────────────── */

let activeUnit   = 'celsius';
let lastResults  = null;
let toastTimeout = null;
let historyItems = [];

/* ──────────────────────────────────────────
   4. UNIT SWITCHING
   ────────────────────────────────────────── */

const UNIT_SYMBOLS = {
  celsius:    '°C',
  fahrenheit: '°F',
  kelvin:     'K',
};

function setActiveUnit(unit) {
  activeUnit = unit;

  // Update tabs
  scaleTabs.forEach(tab => {
    const isActive = tab.dataset.unit === unit;
    tab.classList.toggle('active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  });

  // Update badge
  inputUnitBadge.textContent = UNIT_SYMBOLS[unit];
  inputUnitBadge.style.color = getUnitColour(unit);

  // Highlight the source result card
  resultCards.forEach(card => {
    card.classList.toggle('is-source', card.dataset.unit === unit);
  });

  // Update preset labels
  updatePresetLabels(unit);

  // Re-run conversion if there's a value
  if (tempInput.value.trim() !== '') {
    runConversion();
  }
}

function getUnitColour(unit) {
  return {
    celsius:    'var(--clr-celsius)',
    fahrenheit: 'var(--clr-fahrenheit)',
    kelvin:     'var(--clr-kelvin)',
  }[unit];
}

/* ──────────────────────────────────────────
   5. PRESET LABELS (update shown values based on active unit)
   ────────────────────────────────────────── */

const PRESETS = [
  { btnValue: 0,       labelEl: presetFreezeVal, labelCelsius: '0°C',       labelFahrenheit: '32°F',    labelKelvin: '273.15 K' },
  { btnValue: 100,     labelEl: presetBoilVal,   labelCelsius: '100°C',     labelFahrenheit: '212°F',   labelKelvin: '373.15 K' },
  { btnValue: 37,      labelEl: presetBodyVal,   labelCelsius: '37°C',      labelFahrenheit: '98.6°F',  labelKelvin: '310.15 K' },
  { btnValue: -273.15, labelEl: presetAbsVal,    labelCelsius: '−273.15°C', labelFahrenheit: '−459.67°F', labelKelvin: '0 K' },
];

function updatePresetLabels(unit) {
  PRESETS.forEach(preset => {
    if (unit === 'celsius')     preset.labelEl.textContent = preset.labelCelsius;
    if (unit === 'fahrenheit')  preset.labelEl.textContent = preset.labelFahrenheit;
    if (unit === 'kelvin')      preset.labelEl.textContent = preset.labelKelvin;
  });
}

/* ──────────────────────────────────────────
   6. CONVERSION & DISPLAY
   ────────────────────────────────────────── */

function runConversion() {
  const raw = tempInput.value.trim();

  if (raw === '' || raw === '-') {
    resetResults();
    return;
  }

  const value = parseFloat(raw);

  if (isNaN(value)) {
    showInputError('Please enter a valid number');
    resetResults();
    return;
  }

  // Kelvin validation
  if (activeUnit === 'kelvin' && value < 0) {
    showInputError('Kelvin cannot be negative (absolute zero is 0 K)');
    resetResults();
    return;
  }

  // Kelvin from Celsius validation
  if (activeUnit === 'celsius' && value < -273.15) {
    showInputError('Below absolute zero! (−273.15 °C is the minimum)');
  } else if (activeUnit === 'fahrenheit' && value < -459.67) {
    showInputError('Below absolute zero! (−459.67 °F is the minimum)');
  } else {
    clearInputError();
  }

  const results = convertAll(value, activeUnit);
  lastResults   = results;

  displayResults(results);
  updateThermometer(results.celsius);
  updateContextCard(results.celsius);
  addToHistory(value, results);
}

function displayResults(results) {
  const units = ['celsius', 'fahrenheit', 'kelvin'];
  const valueEls = {
    celsius:    celsiusValue,
    fahrenheit: fahrenheitValue,
    kelvin:     kelvinValue,
  };

  units.forEach(unit => {
    const el  = valueEls[unit];
    const val = results[unit];
    const formatted = formatValue(val);

    if (el.textContent !== formatted) {
      el.textContent = formatted;
      el.classList.remove('animate-in');
      // Force reflow to restart animation
      void el.offsetWidth;
      el.classList.add('animate-in');
    }
  });

  // Update progress bars (normalize to 0–100% visually between −100 and 200 °C)
  const MIN_C = -100, MAX_C = 200;
  const celsius = results.celsius;
  const pct = Math.min(100, Math.max(0, ((celsius - MIN_C) / (MAX_C - MIN_C)) * 100));

  celsiusBar.style.width     = `${pct}%`;
  fahrenheitBar.style.width  = `${pct}%`;
  kelvinBar.style.width      = `${pct}%`;
}

function resetResults() {
  [celsiusValue, fahrenheitValue, kelvinValue].forEach(el => {
    el.textContent = '—';
  });
  [celsiusBar, fahrenheitBar, kelvinBar].forEach(bar => {
    bar.style.width = '0%';
  });
  thermFill.style.height = '0%';
  thermBulb.style.background     = 'var(--clr-cyan)';
  thermBulb.style.boxShadow      = '0 0 16px var(--clr-cyan)';
  contextEmoji.textContent = '🌡️';
  contextText.textContent  = 'Enter a temperature to see its context';
  lastResults = null;
}

/* ──────────────────────────────────────────
   7. THERMOMETER ANIMATION
   ────────────────────────────────────────── */

function updateThermometer(celsius) {
  const isMobile = window.innerWidth <= 640;

  // Range: −100 °C to 200 °C → 0–100%
  const MIN_C = -100, MAX_C = 200;
  const pct = Math.min(100, Math.max(0, ((celsius - MIN_C) / (MAX_C - MIN_C)) * 100));

  if (isMobile) {
    thermFill.style.width  = `${pct}%`;
    thermFill.style.height = '100%';
  } else {
    thermFill.style.height = `${pct}%`;
    thermFill.style.width  = '100%';
  }

  // Bulb colour by temperature
  let bulbColour, bulbGlow;
  if (celsius <= -50) {
    bulbColour = '#a78bfa'; bulbGlow = '0 0 20px rgba(167,139,250,0.7)';
  } else if (celsius <= 0) {
    bulbColour = '#06b6d4'; bulbGlow = '0 0 20px rgba(6,182,212,0.7)';
  } else if (celsius <= 25) {
    bulbColour = '#10b981'; bulbGlow = '0 0 20px rgba(16,185,129,0.7)';
  } else if (celsius <= 60) {
    bulbColour = '#f59e0b'; bulbGlow = '0 0 20px rgba(245,158,11,0.7)';
  } else {
    bulbColour = '#ef4444'; bulbGlow = '0 0 24px rgba(239,68,68,0.8)';
  }

  thermBulb.style.background = bulbColour;
  thermBulb.style.boxShadow  = bulbGlow;
}

/* ──────────────────────────────────────────
   8. CONTEXT CARD
   ────────────────────────────────────────── */

const TEMPERATURE_CONTEXTS = [
  { max: -273.15, emoji: '❄️',  text: 'Absolute zero — the coldest possible temperature. All molecular motion stops.' },
  { max: -89,     emoji: '🥶',  text: 'Lowest temperature ever recorded on Earth (−89.2 °C, Vostok Station, Antarctica).' },
  { max: -50,     emoji: '🌨️',  text: 'Extreme polar cold — well below the freezing point of most substances.' },
  { max: -20,     emoji: '❄️',  text: 'Deep freeze — common inside a commercial freezer.' },
  { max: 0,       emoji: '🧊',  text: 'Freezing point of water — ice begins to form at standard pressure.' },
  { max: 10,      emoji: '🧥',  text: 'Very cold — heavy jacket weather in most climates.' },
  { max: 20,      emoji: '🌤️',  text: 'Cool and comfortable — a pleasant spring day.' },
  { max: 25,      emoji: '😊',  text: 'Room temperature — comfortable and ideal for most indoor environments.' },
  { max: 37,      emoji: '🫀',  text: 'Normal human body temperature (37 °C / 98.6 °F).' },
  { max: 45,      emoji: '☀️',  text: 'Hot — extreme heat wave territory. Dangerous without hydration.' },
  { max: 60,      emoji: '🔥',  text: 'Very hot — approaching scalding. Bacteria start dying above this range.' },
  { max: 100,     emoji: '♨️',  text: 'Boiling point of water — water turns to steam at sea level.' },
  { max: 200,     emoji: '🌋',  text: 'Extremely hot — approaching temperatures in volcanic fumaroles.' },
  { max: 1000,    emoji: '🔆',  text: 'Molten metal territory — iron melts at around 1538 °C.' },
  { max: Infinity, emoji: '🌟', text: 'Stellar temperatures — approaching conditions inside stars.' },
];

function updateContextCard(celsius) {
  const context = TEMPERATURE_CONTEXTS.find(c => celsius <= c.max) || TEMPERATURE_CONTEXTS[TEMPERATURE_CONTEXTS.length - 1];
  contextEmoji.textContent = context.emoji;
  contextText.textContent  = context.text;
}

/* ──────────────────────────────────────────
   9. HISTORY
   ────────────────────────────────────────── */

const MAX_HISTORY = 15;

function addToHistory(inputValue, results) {
  const sym    = UNIT_SYMBOLS[activeUnit];
  const now    = new Date();
  const time   = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

  const entry = {
    id:         Date.now(),
    unit:       activeUnit,
    inputValue,
    sym,
    results,
    time,
    main:       `${formatValue(inputValue)}${sym}`,
    sub:        `${formatValue(results.celsius)}°C  ·  ${formatValue(results.fahrenheit)}°F  ·  ${formatValue(results.kelvin)} K`,
  };

  // Avoid duplicate consecutive entries
  if (historyItems.length > 0) {
    const last = historyItems[0];
    if (last.main === entry.main && last.unit === entry.unit) return;
  }

  historyItems.unshift(entry);
  if (historyItems.length > MAX_HISTORY) historyItems.pop();

  renderHistory();
}

function renderHistory() {
  if (historyItems.length === 0) {
    historyEmpty.style.display = 'flex';
    // Remove all history items
    Array.from(historyList.querySelectorAll('.history-item')).forEach(el => el.remove());
    return;
  }

  historyEmpty.style.display = 'none';

  // Remove all existing items and re-render (small list, fast enough)
  Array.from(historyList.querySelectorAll('.history-item')).forEach(el => el.remove());

  historyItems.forEach(entry => {
    const li = document.createElement('li');
    li.className  = 'history-item';
    li.setAttribute('aria-label', `Converted ${entry.main} — ${entry.sub}`);

    li.innerHTML = `
      <div class="history-dot" style="background: ${getUnitCssColour(entry.unit)};
           box-shadow: 0 0 6px ${getUnitCssColour(entry.unit)};"></div>
      <div class="history-content">
        <div class="history-main">${escHtml(entry.main)}</div>
        <div class="history-sub">${escHtml(entry.sub)}</div>
      </div>
      <div class="history-time">${escHtml(entry.time)}</div>
    `;

    historyList.appendChild(li);
  });
}

function getUnitCssColour(unit) {
  return { celsius: '#06b6d4', fahrenheit: '#f59e0b', kelvin: '#a78bfa' }[unit];
}

function escHtml(str) {
  const d = document.createElement('div');
  d.appendChild(document.createTextNode(str));
  return d.innerHTML;
}

/* ──────────────────────────────────────────
   10. INPUT ERROR / HINT
   ────────────────────────────────────────── */

function showInputError(msg) {
  inputHint.textContent = msg;
  inputHint.classList.add('error');
}

function clearInputError() {
  inputHint.textContent = 'Type a value and watch the results update instantly';
  inputHint.classList.remove('error');
}

/* ──────────────────────────────────────────
   11. CLIPBOARD COPY
   ────────────────────────────────────────── */

function copyToClipboard(unit) {
  if (!lastResults) return;

  const sym  = UNIT_SYMBOLS[unit];
  const val  = lastResults[unit];
  const text = `${formatValue(val)}${sym}`;

  navigator.clipboard.writeText(text).then(() => {
    showToast(`Copied ${text}`);
    // Briefly animate the button
    const btn = document.querySelector(`.copy-btn[data-target="${unit}"]`);
    if (btn) {
      btn.classList.add('copied');
      setTimeout(() => btn.classList.remove('copied'), 1500);
    }
  }).catch(() => {
    // Fallback for older browsers
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast(`Copied ${text}`);
  });
}

/* ──────────────────────────────────────────
   12. TOAST
   ────────────────────────────────────────── */

function showToast(msg) {
  toastMsg.textContent = msg;
  toast.classList.add('show');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 2200);
}

/* ──────────────────────────────────────────
   13. EVENT LISTENERS
   ────────────────────────────────────────── */

// Temperature input
tempInput.addEventListener('input', () => {
  const hasValue = tempInput.value.trim() !== '';
  clearBtn.classList.toggle('visible', hasValue);
  tempInput.classList.toggle('has-value', hasValue);
  runConversion();
});

// Keyboard: Enter key refocuses for quick re-use
tempInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') tempInput.select();
});

// Clear button
clearBtn.addEventListener('click', () => {
  tempInput.value = '';
  tempInput.focus();
  clearBtn.classList.remove('visible');
  tempInput.classList.remove('has-value');
  resetResults();
  clearInputError();
});

// Unit tab switching
scaleTabs.forEach(tab => {
  tab.addEventListener('click', () => {
    setActiveUnit(tab.dataset.unit);
  });

  // Keyboard arrow navigation across tabs
  tab.addEventListener('keydown', e => {
    const tabs = [...scaleTabs];
    const idx  = tabs.indexOf(tab);
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      tabs[(idx + 1) % tabs.length].focus();
    }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      tabs[(idx - 1 + tabs.length) % tabs.length].focus();
    }
  });
});

// Preset buttons
presetBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const val = btn.dataset.value;
    tempInput.value = val;
    clearBtn.classList.add('visible');
    tempInput.classList.add('has-value');
    runConversion();
    tempInput.focus();
  });
});

// Copy buttons
copyBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    copyToClipboard(btn.dataset.target);
  });
});

// Clear history
clearHistoryBtn.addEventListener('click', () => {
  historyItems = [];
  renderHistory();
});

// Resize: update thermometer direction
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if (lastResults) {
      updateThermometer(lastResults.celsius);
    }
  }, 150);
});

/* ──────────────────────────────────────────
   14. INIT
   ────────────────────────────────────────── */

function init() {
  setActiveUnit('celsius');
  renderHistory();
  tempInput.focus();
}

init();
