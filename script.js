const translations = {
  en: {
    language: 'Language',
    currency: 'Currency',
    campaignStart: 'Campaign Start',
    campaignEnd: 'Campaign End',
    totalRevenue: 'Total Revenue',
    avgOrderValue: 'Avg. Order Value',
    months: 'Months',
    prospects: 'Prospects',
    leads: 'Leads',
    customers: 'Customers',
    leadRate: 'Lead Response Rate',
    prospectRate: 'Prospect Response Rate',
    people: 'people',
    month: 'Month',
  },
  bg: {
    language: 'Език',
    currency: 'Валута',
    campaignStart: 'Начало на кампанията',
    campaignEnd: 'Край на кампанията',
    totalRevenue: 'Общ оборот',
    avgOrderValue: 'Средна стойност на поръчка',
    months: 'Месеци',
    prospects: 'Контакти',
    leads: 'Потенциални клиенти',
    customers: 'Клиенти',
    leadRate: 'Процент отговори от потенциални клиенти',
    prospectRate: 'Процент отговори от контакти',
    people: 'души',
    month: 'Месец',
  },
};

const flags = {
  en: `<svg viewBox="0 0 60 42" aria-hidden="true">
    <rect width="60" height="42" fill="#b22234"/>
    <g fill="#fff">
      <rect y="3.2" width="60" height="3.2"/><rect y="9.7" width="60" height="3.2"/>
      <rect y="16.2" width="60" height="3.2"/><rect y="22.6" width="60" height="3.2"/>
      <rect y="29.1" width="60" height="3.2"/><rect y="35.6" width="60" height="3.2"/>
    </g>
    <rect width="24" height="22.6" fill="#3c3b6e"/>
    <g fill="#fff">
      <circle cx="4" cy="4" r="1.3"/><circle cx="10" cy="4" r="1.3"/><circle cx="16" cy="4" r="1.3"/><circle cx="22" cy="4" r="1.3"/>
      <circle cx="7" cy="8.5" r="1.3"/><circle cx="13" cy="8.5" r="1.3"/><circle cx="19" cy="8.5" r="1.3"/>
      <circle cx="4" cy="13" r="1.3"/><circle cx="10" cy="13" r="1.3"/><circle cx="16" cy="13" r="1.3"/><circle cx="22" cy="13" r="1.3"/>
      <circle cx="7" cy="17.5" r="1.3"/><circle cx="13" cy="17.5" r="1.3"/><circle cx="19" cy="17.5" r="1.3"/>
    </g>
  </svg>`,
  bg: `<svg viewBox="0 0 60 42" aria-hidden="true">
    <rect width="60" height="14" fill="#fff"/>
    <rect y="14" width="60" height="14" fill="#00966e"/>
    <rect y="28" width="60" height="14" fill="#d62612"/>
  </svg>`,
};

const els = {
  language: document.getElementById('language'),
  languageFlag: document.getElementById('languageFlag'),
  currency: document.getElementById('currency'),
  campaignStart: document.getElementById('campaignStart'),
  campaignEnd: document.getElementById('campaignEnd'),
  totalRevenue: document.getElementById('totalRevenue'),
  avgOrderValue: document.getElementById('avgOrderValue'),
  leadRate: document.getElementById('leadRate'),
  prospectRate: document.getElementById('prospectRate'),
  leadRateValue: document.getElementById('leadRateValue'),
  prospectRateValue: document.getElementById('prospectRateValue'),
  prospectsValue: document.getElementById('prospectsValue'),
  leadsValue: document.getElementById('leadsValue'),
  customersValue: document.getElementById('customersValue'),
  prospectsPercent: document.getElementById('prospectsPercent'),
  leadsPercent: document.getElementById('leadsPercent'),
  customersPercent: document.getElementById('customersPercent'),
  prospectsBar: document.getElementById('prospectsBar'),
  leadsBar: document.getElementById('leadsBar'),
  customersBar: document.getElementById('customersBar'),
  chartRows: document.getElementById('chartRows'),
  chartGrid: document.getElementById('chartGrid'),
  chartAxis: document.getElementById('chartAxis'),
  tooltip: document.getElementById('tooltip'),
  currencySymbols: document.querySelectorAll('.currency-symbol'),
};

function t(key) {
  return translations[els.language.value][key];
}

function readInputs() {
  return {
    revenue: Math.max(0, Number(els.totalRevenue.value) || 0),
    avgOrder: Math.max(0, Number(els.avgOrderValue.value) || 0),
    leadRate: Number(els.leadRate.value),
    prospectRate: Number(els.prospectRate.value),
    start: new Date(els.campaignStart.value),
    end: new Date(els.campaignEnd.value),
  };
}

// Formula 01: customers = revenue / average order value
// Formula 02: leads = customers * 100 / lead response rate
// Formula 03: prospects = leads * 100 / prospect response rate
function calculate({ revenue, avgOrder, leadRate, prospectRate }) {
  const customers = avgOrder > 0 ? revenue / avgOrder : 0;
  const leads = (customers * 100) / leadRate;
  const prospects = (leads * 100) / prospectRate;
  return {
    customers: Math.ceil(customers),
    leads: Math.ceil(leads),
    prospects: Math.ceil(prospects),
  };
}

function campaignMonths(start, end) {
  if (isNaN(start) || isNaN(end) || end <= start) return 1;
  const days = (end - start) / (1000 * 60 * 60 * 24);
  return Math.max(1, Math.ceil(days / 30.4375));
}

function percent(part, whole) {
  if (!whole) return '0%';
  return `${Math.round((part / whole) * 100)}%`;
}

function niceStep(max) {
  const raw = max / 7;
  const magnitude = 10 ** Math.floor(Math.log10(raw || 1));
  const candidates = [1, 2, 5, 10].map((m) => m * magnitude);
  return candidates.find((c) => c >= raw) || candidates[candidates.length - 1];
}

function renderCards(result) {
  els.prospectsValue.textContent = result.prospects;
  els.leadsValue.textContent = result.leads;
  els.customersValue.textContent = result.customers;

  els.prospectsPercent.textContent = percent(result.prospects, result.prospects);
  els.leadsPercent.textContent = percent(result.leads, result.prospects);
  els.customersPercent.textContent = percent(result.customers, result.prospects);

  els.prospectsBar.style.width = percent(result.prospects, result.prospects);
  els.leadsBar.style.width = percent(result.leads, result.prospects);
  els.customersBar.style.width = percent(result.customers, result.prospects);
}

function renderChart(result, months) {
  const step = niceStep(result.prospects);
  // The scale ends at the real prospect total; ticks are placed at multiples of the step
  const axisMax = Math.max(result.prospects, step);
  const ticks = Math.floor(axisMax / step);

  els.chartGrid.innerHTML = '';
  els.chartAxis.innerHTML = '';
  for (let i = 0; i <= ticks; i++) {
    const position = `${((i * step) / axisMax) * 100}%`;

    const line = document.createElement('span');
    line.style.left = position;
    els.chartGrid.appendChild(line);

    const tick = document.createElement('span');
    tick.style.left = position;
    tick.textContent = `${i * step} ${t('people')}`;
    els.chartAxis.appendChild(tick);
  }

  els.chartRows.innerHTML = '';
  for (let m = 1; m <= months; m++) {
    // Cumulative growth: by month m the campaign reaches m/months of the totals
    const share = m / months;
    const data = {
      prospects: Math.ceil(result.prospects * share),
      leads: Math.ceil(result.leads * share),
      customers: Math.ceil(result.customers * share),
    };

    const row = document.createElement('div');
    row.className = 'chart-row';

    const label = document.createElement('span');
    label.className = 'row-label';
    label.textContent = m;

    const bars = document.createElement('div');
    bars.className = 'row-bars';
    ['prospects', 'leads', 'customers'].forEach((key) => {
      const bar = document.createElement('div');
      bar.className = `bar bar-${key}`;
      bar.style.width = `${(data[key] / axisMax) * 100}%`;
      bars.appendChild(bar);
    });

    bars.addEventListener('mouseenter', () => showTooltip(m, data));
    bars.addEventListener('mousemove', moveTooltip);
    bars.addEventListener('mouseleave', hideTooltip);

    row.append(label, bars);
    els.chartRows.appendChild(row);
  }
}

function showTooltip(month, data) {
  els.tooltip.innerHTML =
    `${t('month')} #${month}<br>` +
    `${t('prospects')}: ${data.prospects}<br>` +
    `${t('leads')}: ${data.leads}<br>` +
    `${t('customers')}: ${data.customers}`;
  els.tooltip.classList.remove('hidden');
}

function moveTooltip(event) {
  const chart = els.tooltip.parentElement.getBoundingClientRect();
  els.tooltip.style.left = `${event.clientX - chart.left}px`;
  els.tooltip.style.top = `${event.clientY - chart.top}px`;
}

function hideTooltip() {
  els.tooltip.classList.add('hidden');
}

function applyLanguage() {
  document.documentElement.lang = els.language.value;
  els.languageFlag.innerHTML = flags[els.language.value];
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
}

function applyCurrency() {
  const symbol = els.currency.selectedOptions[0].dataset.symbol;
  els.currencySymbols.forEach((el) => (el.textContent = symbol));
}

function update() {
  const inputs = readInputs();
  const result = calculate(inputs);
  const months = campaignMonths(inputs.start, inputs.end);

  els.leadRateValue.textContent = `${inputs.leadRate.toFixed(2)}%`;
  els.prospectRateValue.textContent = `${inputs.prospectRate.toFixed(2)}%`;

  renderCards(result);
  renderChart(result, months);
}

els.language.addEventListener('change', () => {
  applyLanguage();
  update();
});
els.currency.addEventListener('change', applyCurrency);

[els.campaignStart, els.campaignEnd, els.totalRevenue, els.avgOrderValue, els.leadRate, els.prospectRate]
  .forEach((el) => el.addEventListener('input', update));

applyLanguage();
applyCurrency();
update();
