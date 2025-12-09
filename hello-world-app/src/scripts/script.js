// COVID-19 Data Analysis - Main Script

const API_BASE = 'https://disease.sh/v3/covid-19';
const SAMPLE_DATA_URL = 'sample-data.json';

let trendChart = null, maChart = null, topChart = null, deathChart = null;
let allCountries = [];
let currentCountry = 'global';
let currentData = null;

document.addEventListener('DOMContentLoaded', async () => {
  Theme.init();
  initCharts();
  initTabs();
  await populateCountries();
  bindUI();
  await loadGlobalSnapshot();
  await loadTopCountries();
  el('lastUpdate').textContent = new Date().toLocaleTimeString();
});

function bindUI() {
  el('refreshBtn').addEventListener('click', async () => {
    Toast.info('Fetching latest data...');
    DataCache.clear();
    if (currentCountry === 'global') await loadGlobalSnapshot();
    else await loadCountrySnapshot(currentCountry);
    await loadTopCountries();
    Toast.success('Data refreshed!');
  });

  el('daysSelect').addEventListener('change', async () => {
    if (currentCountry === 'global') await loadGlobalHistory();
    else await loadCountryHistory(currentCountry);
  });

  el('countrySearch').addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase();
    const res = el('searchResults');
    if (!val) {
      res.innerHTML = '';
      return;
    }
    const matches = allCountries.filter(c => c.country.toLowerCase().includes(val)).slice(0, 6);
    res.innerHTML = matches.map(c => 
      `<div class="search-item" onclick="selectCountry('${c.country}')">${c.country}</div>`
    ).join('');
  });

  el('exportBtn').addEventListener('click', () => {
    if (!allCountries || allCountries.length === 0) {
      Toast.error('No data to export yet.');
      return;
    }
    const data = allCountries.map(c => ({
      country: c.country,
      cases: c.cases,
      deaths: c.deaths,
      recovered: c.recovered || 'N/A',
      todayCases: c.todayCases,
      casesPer100k: (c.casesPerOneMillion / 10).toFixed(2),
      deathRate: ((c.deaths / c.cases) * 100).toFixed(2) + '%',
      recoveryRate: ((c.recovered / c.cases) * 100).toFixed(2) + '%'
    }));
    exportCSV(`covid-data-${new Date().toISOString().split('T')[0]}.csv`, data);
    Toast.success('CSV exported!');
  });

  el('clearCacheBtn').addEventListener('click', () => {
    DataCache.clear();
    Toast.success('Cache cleared');
  });

  el('compareBtn').addEventListener('click', compareCountries);
}

async function populateCountries() {
  try {
    const data = await cachedFetch(`${API_BASE}/countries?sort=cases`);
    allCountries = data;
    Toast.success(`Loaded ${allCountries.length} countries`);
  } catch (err) {
    console.error('Failed to load countries:', err);
    Toast.error('Failed to load country list');
    allCountries = [];
  }
}

function selectCountry(country) {
  currentCountry = country;
  el('countrySearch').value = country;
  el('searchResults').innerHTML = '';
  loadCountrySnapshot(country);
}

async function loadGlobalSnapshot() {
  try {
    const d = await cachedFetch(`${API_BASE}/all`);
    currentData = d;
    updateStats(d.cases, d.deaths, d.recovered, d.todayCases, d.tests);
    await loadGlobalHistory();
  } catch (e) {
    console.warn('Live API failed, trying sample:', e);
    Toast.warn('Using cached/sample data');
    await loadSampleData();
  }
}

async function loadCountrySnapshot(country) {
  try {
    const d = await cachedFetch(`${API_BASE}/countries/${encodeURIComponent(country)}?strict=true`);
    currentData = d;
    updateStats(d.cases, d.deaths, d.recovered, d.todayCases, d.tests);
    await loadCountryHistory(country);
    Toast.success(`Loaded ${country}`);
  } catch (e) {
    Toast.error('Country data unavailable');
  }
}

async function loadSampleData() {
  try {
    const sample = await fetch(SAMPLE_DATA_URL).then(r => r.json());
    currentData = sample;
    updateStats(sample.cases, sample.deaths, sample.recovered, sample.todayCases);
    renderTrend(
      Object.keys(sample.historical.cases),
      Object.values(sample.historical.cases),
      Object.values(sample.historical.deaths)
    );
  } catch (e) {
    Toast.error('Failed to load sample data');
  }
}

function updateStats(cases, deaths, recovered, todayCases, tests) {
  el('totalCases').textContent = format(cases);
  el('totalDeaths').textContent = format(deaths);
  el('todayCases').textContent = format(todayCases);
  
  const recoveryRate = (cases && recovered) ? pct(recovered, cases) + '%' : '—';
  el('recoveryRate').textContent = recoveryRate;

  const prevCases = cases / 1.01;
  const prevDeaths = deaths / 1.01;
  const caseChange = percentChange(cases, prevCases);
  const deathChange = percentChange(deaths, prevDeaths);
  
  el('casesChange').textContent = caseChange > 0 ? `📈 +${caseChange}%` : `📉 ${caseChange}%`;
  el('deathsChange').textContent = deathChange > 0 ? `📈 +${deathChange}%` : `📉 ${deathChange}%`;
  el('growthRate').textContent = `+${pct(todayCases, cases)}%`;
}

async function loadGlobalHistory() {
  const days = el('daysSelect').value;
  const last = days === 'all' ? 'all' : days;
  try {
    const d = await cachedFetch(`${API_BASE}/historical/all?lastdays=${last}`);
    const labels = Object.keys(d.cases);
    const cases = Object.values(d.cases);
    const deaths = Object.values(d.deaths);
    renderTrend(labels, cases, deaths);
    renderMA(labels, cases, deaths);
  } catch (e) {
    Toast.error('Failed to load history');
  }
}

async function loadCountryHistory(country) {
  const days = el('daysSelect').value;
  const last = days === 'all' ? 'all' : days;
  try {
    const d = await cachedFetch(`${API_BASE}/historical/${encodeURIComponent(country)}?lastdays=${last}`);
    const timeline = d.timeline || d;
    const labels = Object.keys(timeline.cases);
    const cases = Object.values(timeline.cases);
    const deaths = Object.values(timeline.deaths);
    renderTrend(labels, cases, deaths);
    renderMA(labels, cases, deaths);
  } catch (e) {
    Toast.error('Country history failed');
  }
}

async function loadTopCountries() {
  try {
    const data = await cachedFetch(`${API_BASE}/countries?sort=cases`);
    const top10 = data.slice(0, 10);
    renderTopChart(top10.map(c => c.country), top10.map(c => c.cases));
    renderDeathChart(top10.map(c => c.country), top10.map(c => c.deaths));
    renderPerCapita(data.slice(0, 10));
  } catch (e) {
    Toast.error('Top countries failed');
  }
}

async function compareCountries() {
  const c1 = el('compareCountry1').value;
  const c2 = el('compareCountry2').value;

  if (!c1 || !c2) {
    Toast.error('Enter 2 countries to compare');
    return;
  }

  try {
    const d1 = await cachedFetch(`${API_BASE}/countries/${encodeURIComponent(c1)}?strict=true`);
    const d2 = await cachedFetch(`${API_BASE}/countries/${encodeURIComponent(c2)}?strict=true`);

    const result = el('compareResult');
    result.innerHTML = `
      <div class="compare-item">
        <h4>${d1.country}</h4>
        <p><strong>Cases:</strong> ${format(d1.cases)}</p>
        <p><strong>Deaths:</strong> ${format(d1.deaths)}</p>
        <p><strong>Recovery Rate:</strong> ${pct(d1.recovered, d1.cases)}%</p>
        <p><strong>Per 100k:</strong> ${(d1.casesPerOneMillion / 10).toFixed(0)}</p>
      </div>
      <div class="compare-item">
        <h4>${d2.country}</h4>
        <p><strong>Cases:</strong> ${format(d2.cases)}</p>
        <p><strong>Deaths:</strong> ${format(d2.deaths)}</p>
        <p><strong>Recovery Rate:</strong> ${pct(d2.recovered, d2.cases)}%</p>
        <p><strong>Per 100k:</strong> ${(d2.casesPerOneMillion / 10).toFixed(0)}</p>
      </div>
    `;
    Toast.success('Comparison loaded');
  } catch (e) {
    Toast.error('Comparison failed');
  }
}

function initCharts() {
  trendChart = new Chart(el('trendChart').getContext('2d'), {
    type: 'line',
    data: { labels: [], datasets: [] },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: { legend: { display: true } },
      scales: { y: { beginAtZero: true, ticks: { callback: v => v.toLocaleString() } } }
    }
  });

  maChart = new Chart(el('maChart').getContext('2d'), {
    type: 'line',
    data: { labels: [], datasets: [] },
    options: { responsive: true, maintainAspectRatio: false, scales: { y: { ticks: { callback: v => v.toLocaleString() } } } }
  });

  topChart = new Chart(el('topChart').getContext('2d'), {
    type: 'bar',
    data: { labels: [], datasets: [{ label: 'Cases', data: [], backgroundColor: '#7c3aed' }] },
    options: { responsive: true, maintainAspectRatio: false, scales: { y: { ticks: { callback: v => v.toLocaleString() } } } }
  });

  deathChart = new Chart(el('deathChart').getContext('2d'), {
    type: 'bar',
    data: { labels: [], datasets: [{ label: 'Deaths', data: [], backgroundColor: '#ef4444' }] },
    options: { responsive: true, maintainAspectRatio: false, scales: { y: { ticks: { callback: v => v.toLocaleString() } } } }
  });
}

function renderTrend(labels, cases, deaths) {
  trendChart.data.labels = labels;
  trendChart.data.datasets = [
    { label: 'Cases', data: cases, borderColor: '#60a5fa', backgroundColor: 'rgba(96,165,250,0.08)', tension: 0.3, pointRadius: 0, fill: true },
    { label: 'Deaths', data: deaths, borderColor: '#f87171', backgroundColor: 'rgba(248,113,113,0.06)', tension: 0.3, pointRadius: 0, fill: true }
  ];
  trendChart.update();
}

function renderMA(labels, cases, deaths) {
  const maCases = movingAverage(cases, 7);
  const maDeaths = movingAverage(deaths, 7);
  maChart.data.labels = labels;
  maChart.data.datasets = [
    { label: '7-day MA (Cases)', data: maCases, borderColor: '#10b981', tension: 0.3, pointRadius: 0 },
    { label: '7-day MA (Deaths)', data: maDeaths, borderColor: '#ef4444', tension: 0.3, pointRadius: 0 }
  ];
  maChart.update();
}

function renderTopChart(labels, data) {
  topChart.data.labels = labels;
  topChart.data.datasets[0].data = data;
  topChart.update();
}

function renderDeathChart(labels, data) {
  deathChart.data.labels = labels;
  deathChart.data.datasets[0].data = data;
  deathChart.update();
}

function renderPerCapita(countries) {
  const list = el('perCapitaList');
  const top = countries.sort((a, b) => (b.casesPerOneMillion || 0) - (a.casesPerOneMillion || 0)).slice(0, 10);
  list.innerHTML = top.map((c, i) => 
    `<div class="list-item"><span>${i+1}. ${c.country}</span><strong>${(c.casesPerOneMillion / 10).toFixed(0)}</strong></div>`
  ).join('');
}