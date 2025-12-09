from flask import Flask, jsonify, send_from_directory
import requests
import json
from datetime import datetime

app = Flask(__name__, static_folder='hello-world-app/src')

API_BASE = 'https://disease.sh/v3/covid-19'
CACHE = {}
CACHE_TIME = {}

@app.route('/')
def serve_frontend():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/api/global')
def api_global():
    try:
        res = requests.get(f'{API_BASE}/all', timeout=10)
        return jsonify(res.json())
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/countries')
def api_countries():
    try:
        res = requests.get(f'{API_BASE}/countries?sort=cases', timeout=10)
        return jsonify(res.json())
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/analytics')
def api_analytics():
    """Compute analytics (infection growth, recovery trends)"""
    try:
        res = requests.get(f'{API_BASE}/countries?sort=cases', timeout=10)
        data = res.json()
        
        analytics = {
            'top_growth': sorted(data, key=lambda x: x.get('todayCases', 0), reverse=True)[:5],
            'top_recovery': sorted(data, key=lambda x: (x.get('recovered', 0) / x.get('cases', 1)) if x.get('cases') else 0, reverse=True)[:5],
            'timestamp': datetime.now().isoformat()
        }
        return jsonify(analytics)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/export')
def api_export():
    """Generate CSV for Power BI"""
    try:
        res = requests.get(f'{API_BASE}/countries?sort=cases', timeout=10)
        data = res.json()
        
        csv_lines = ['country,cases,deaths,recovered,recovery_rate,per_capita']
        for c in data:
            recovery = (c.get('recovered', 0) / c.get('cases', 1) * 100) if c.get('cases') else 0
            per_cap = (c.get('casesPerOneMillion', 0) / 10)
            csv_lines.append(f'{c["country"]},{c["cases"]},{c["deaths"]},{c.get("recovered", 0)},{recovery:.2f},{per_cap:.0f}')
        
        return '\n'.join(csv_lines), 200, {'Content-Type': 'text/csv'}
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=8000)