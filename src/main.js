import './style.css';

const dateInput = document.querySelector('#firstDoseDate');
const todayButton = document.querySelector('#todayButton');
const copyButton = document.querySelector('#copyButton');
const doseGrid = document.querySelector('#doseGrid');
const copyFeedback = document.querySelector('#copyFeedback');

// Day 0 is the actual first-dose date. Later visits are calculated by
// adding the labelled number of full calendar days to that date.
const VISITS = [
  { day: 0, offset: 0, caption: 'First vaccine visit', tag: 'FIRST DOSE', number: '00', className: 'dose-start' },
  { day: 3, offset: 3, caption: 'Second vaccine visit', tag: 'NEXT VISIT', number: '03', className: '' },
  { day: 7, offset: 7, caption: 'Third vaccine visit', tag: 'NEXT VISIT', number: '07', className: '' },
  { day: 28, offset: 28, caption: 'Fourth vaccine visit', tag: 'FINAL VISIT', number: '28', className: 'dose-final' },
];

const pad = (value) => String(value).padStart(2, '0');

function localDateToISO(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseISODate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day) return null;
  return parsed;
}

function addDaysUTC(date, days) {
  const result = new Date(date.getTime());
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function formatDate(date) {
  return `${pad(date.getUTCDate())}/${pad(date.getUTCMonth() + 1)}/${String(date.getUTCFullYear()).slice(-2)}`;
}

function formatLongDate(date) {
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(date);
}

let currentSchedule = [];

function renderSchedule() {
  const firstDate = parseISODate(dateInput.value);
  if (!firstDate) {
    currentSchedule = [];
    copyButton.disabled = true;
    doseGrid.innerHTML = VISITS.map((visit) => `
      <article class="dose-card ${visit.className}">
        <div class="dose-card-top"><span class="dose-number">${visit.number}</span><span class="dose-tag">${visit.tag}</span></div>
        <p class="dose-day">Day ${visit.day}</p><p class="dose-date">${visit.day === 0 ? 'Choose a date' : '—'}</p><p class="dose-caption">${visit.caption}</p>
      </article>`).join('');
    return;
  }

  currentSchedule = VISITS.map((visit) => ({
    ...visit,
    date: addDaysUTC(firstDate, visit.offset),
  }));

  doseGrid.innerHTML = currentSchedule.map((visit) => `
    <article class="dose-card ${visit.className}">
      <div class="dose-card-top"><span class="dose-number">${visit.number}</span><span class="dose-tag">${visit.tag}</span></div>
      <p class="dose-day">Day ${visit.day}</p>
      <p class="dose-date">${formatDate(visit.date)}</p>
      <p class="dose-caption">${visit.caption}</p>
      <p class="dose-long-date">${formatLongDate(visit.date)}</p>
    </article>`).join('');

  copyButton.disabled = false;
  copyFeedback.textContent = '';
}

function setToday() {
  dateInput.value = localDateToISO(new Date());
  try { localStorage.setItem('rabiesDoseFirstDate', dateInput.value); } catch { /* Storage may be unavailable. */ }
  renderSchedule();
}

function persistDate() {
  try { localStorage.setItem('rabiesDoseFirstDate', dateInput.value); } catch { /* Storage may be unavailable. */ }
  renderSchedule();
}

async function copySchedule() {
  if (!currentSchedule.length) return;
  const lines = [
    'Rabies vaccine visit date planner',
    ...currentSchedule.map((visit) => `Day ${visit.day}: ${formatDate(visit.date)} (${formatLongDate(visit.date)})`),
    '',
    'Date calculation: Day 0 is the first-dose date; later dates are first-dose date plus 3, 7 and 28 calendar days. Follow the treating vaccination clinic instructions if they differ.',
  ];
  const text = lines.join('\n');
  try {
    await navigator.clipboard.writeText(text);
    copyFeedback.textContent = 'Schedule copied.';
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const copied = document.execCommand('copy');
    area.remove();
    copyFeedback.textContent = copied ? 'Schedule copied.' : 'Copy not available on this device.';
  }
}

dateInput.addEventListener('change', persistDate);
todayButton.addEventListener('click', setToday);
copyButton.addEventListener('click', copySchedule);

// Restore the last selected date or default to the device's local date.
let savedDate = '';
try { savedDate = localStorage.getItem('rabiesDoseFirstDate') || ''; } catch { /* Storage may be unavailable. */ }
dateInput.value = parseISODate(savedDate) ? savedDate : localDateToISO(new Date());
renderSchedule();

// Register a local service worker for offline use in the browser/PWA build.
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/service-worker.js').catch(() => {}));
}
