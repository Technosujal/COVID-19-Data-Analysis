let mapInstance = null;
let markers = [];

function initMap() {
  if (mapInstance) return;
  
  mapInstance = L.map('mapContainer').setView([20, 0], 2);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap',
    maxZoom: 19
  }).addTo(mapInstance);
}

async function renderMap() {
  if (!mapInstance) initMap();
  
  // Clear old markers
  markers.forEach(m => mapInstance.removeLayer(m));
  markers = [];

  try {
    const res = await fetch('https://disease.sh/v3/covid-19/countries');
    const countries = await res.json();

    countries.forEach(c => {
      if (!c.countryInfo || !c.countryInfo.lat) return;

      const size = Math.sqrt(c.cases) / 5000;
      const color = c.deaths > 100000 ? '#ef4444' : c.deaths > 50000 ? '#f97316' : '#eab308';

      const circle = L.circleMarker([c.countryInfo.lat, c.countryInfo.lng], {
        radius: Math.min(size, 50),
        fillColor: color,
        color: color,
        weight: 2,
        opacity: 0.8,
        fillOpacity: 0.6
      }).addTo(mapInstance);

      circle.bindPopup(`
        <strong>${c.country}</strong><br>
        Cases: ${c.cases.toLocaleString()}<br>
        Deaths: ${c.deaths.toLocaleString()}<br>
        Recovered: ${(c.recovered || 0).toLocaleString()}<br>
        <small>Recovery: ${((c.recovered / c.cases) * 100).toFixed(1)}%</small>
      `);

      markers.push(circle);
    });
  } catch (e) {
    console.error('Map render failed:', e);
  }
}

// Re-render when switching to map tab
document.addEventListener('DOMContentLoaded', () => {
  const mapTabBtn = document.querySelector('[data-tab="map"]');
  if (mapTabBtn) {
    mapTabBtn.addEventListener('click', () => {
      setTimeout(() => {
        if (mapInstance) mapInstance.invalidateSize();
        renderMap();
      }, 100);
    });
  }
});