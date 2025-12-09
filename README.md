# 🦠 COVID-19 Analytics Dashboard

A beautiful, production-ready COVID-19 data analysis dashboard featuring:

✅ **Real-time Global Data** — Johns Hopkins dataset via disease.sh API  
✅ **Interactive Visualizations** — Chart.js trends, 7-day MA, top countries  
✅ **Global Map** — Leaflet heatmap with per-country markers  
✅ **Country Search** — Typeahead autocomplete  
✅ **Country Comparison** — Side-by-side analysis  
✅ **Dark/Light Theme** — Auto-persists to localStorage  
✅ **Data Caching** — Offline support + 5-min cache  
✅ **CSV Export** — Download data for Excel/Power BI  
✅ **Responsive Design** — Mobile-first, animations  
✅ **Spark-Ready Backend** — Python Flask + future Pandas/Spark jobs  

## Quick Start

### Option 1: Browser (Recommended)
```bash
# from project root
python -m http.server 5500 --directory "hello-world-app\src"
# then open: http://localhost:5500
```

### Option 2: Docker
```bash
docker-compose up
# then open: http://localhost:5500
```

### Option 3: Flask Backend
```bash
pip install flask requests
python backend.py
# then open: http://localhost:8000
```

## Files
- `hello-world-app/src/` — Frontend (HTML/CSS/JS)
- `backend.py` — Flask API server
- `requirements.txt` — Python dependencies
- `Dockerfile` — Container config

## Features
1. **Charts**: Trend lines, moving averages, bar charts
2. **Map**: Interactive Leaflet with case circles
3. **Data**: Search, filter, export, cache, compare
4. **Theme**: Toggle dark/light mode
5. **Analytics**: Growth rates, recovery metrics, per-capita

## Future Enhancements
- Spark job for large-scale aggregations
- Power BI connector
- Historical snapshots (time-travel)
- Predictive models (ARIMA/Prophet)
- Multi-language support

---
Built with ❤️ using Chart.js, Leaflet, Flask | Data: Johns Hopkins University 