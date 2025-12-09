import requests
import csv
from datetime import datetime

API_URL = "https://disease.sh/v3/covid-19/countries?sort=cases"
OUT_CSV = "covid_analysis_results.csv"

def fetch_countries():
    resp = requests.get(API_URL, timeout=15)
    resp.raise_for_status()
    return resp.json()

def format_num(n):
    try:
        return f"{int(n):,}"
    except Exception:
        return str(n)

def main():
    try:
        countries = fetch_countries()
    except Exception as e:
        print("Failed to fetch data:", e)
        return

    total_cases = sum(c.get("cases", 0) for c in countries)
    total_deaths = sum(c.get("deaths", 0) for c in countries)
    total_recovered = sum(c.get("recovered", 0) for c in countries if c.get("recovered") is not None)

    # Compute per-country rates and top 10
    for c in countries:
        cases = c.get("cases", 0) or 0
        recovered = c.get("recovered", 0) or 0
        today_cases = c.get("todayCases", 0) or 0
        c["recovery_rate"] = round((recovered / cases * 100), 2) if cases else None
        c["growth_rate"] = today_cases

    top10 = sorted(countries, key=lambda x: x.get("cases", 0), reverse=True)[:10]

    print("\n=== TOP 10 COUNTRIES BY CASES ===")
    for i, c in enumerate(top10, 1):
        print(f"{i}. {c.get('country')} — {format_num(c.get('cases'))} cases, {format_num(c.get('deaths'))} deaths, recovery_rate: {c.get('recovery_rate')}%")

    print("\n=== GLOBAL STATISTICS (simple sums) ===")
    print("Total Cases:", format_num(total_cases))
    print("Total Deaths:", format_num(total_deaths))
    if total_cases:
        avg_recovery_rate = round((total_recovered / total_cases) * 100, 2) if total_cases else None
        print("Approx. Average Recovery Rate:", f"{avg_recovery_rate}%")

    # Save CSV (safe fallback without pandas)
    fields = ["country", "cases", "deaths", "recovered", "recovery_rate", "growth_rate"]
    try:
        with open(OUT_CSV, "w", newline="", encoding="utf-8") as f:
            writer = csv.DictWriter(f, fieldnames=fields)
            writer.writeheader()
            for c in countries:
                row = {k: c.get(k) for k in fields}
                writer.writerow(row)
        print(f"\nResults saved to: {OUT_CSV}")
    except Exception as e:
        print("Failed to write CSV:", e)

if __name__ == "__main__":
    main()