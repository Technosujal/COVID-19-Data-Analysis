import pandas as pd
import requests
from datetime import datetime

class CovidDataLoader:
    """Load COVID-19 data from Johns Hopkins dataset"""
    
    def __init__(self):
        self.base_url = "https://disease.sh/v3/covid-19"
        self.data = None
    
    def fetch_global_data(self):
        """Fetch global COVID-19 statistics"""
        try:
            response = requests.get(f"{self.base_url}/all")
            return response.json()
        except Exception as e:
            print(f"Error fetching global data: {e}")
            return None
    
    def fetch_countries_data(self):
        """Fetch country-level COVID-19 data"""
        try:
            response = requests.get(f"{self.base_url}/countries?sort=cases")
            return response.json()
        except Exception as e:
            print(f"Error fetching countries data: {e}")
            return None
    
    def to_dataframe(self, data):
        """Convert data to pandas DataFrame"""
        return pd.DataFrame(data)