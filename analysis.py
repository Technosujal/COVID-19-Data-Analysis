import pandas as pd
from pyspark.sql import SparkSession
from pyspark.sql.functions import col, when, round as spark_round
from data_loader import CovidDataLoader

class CovidAnalysis:
    """Analyze COVID-19 data using Spark and Pandas"""
    
    def __init__(self):
        self.spark = SparkSession.builder.appName("COVID19Analysis").getOrCreate()
        self.loader = CovidDataLoader()
    
    def calculate_infection_growth_rate(self, df):
        """Calculate infection growth rate"""
        # Ensure numeric and avoid division by zero/NaN
        df = df.copy()
        if 'todayCases' in df.columns:
            df['todayCases'] = pd.to_numeric(df['todayCases'], errors='coerce').fillna(0)
        if 'cases' in df.columns:
            df['cases'] = pd.to_numeric(df['cases'], errors='coerce').fillna(0)
        mask = df['cases'] > 0
        df['growth_rate'] = 0.0
        df.loc[mask, 'growth_rate'] = (df.loc[mask, 'todayCases'] / df.loc[mask, 'cases'] * 100).round(2)
        return df
    
    def calculate_recovery_trends(self, df):
        """Calculate recovery rate trends with robust handling when 'recovered' is missing or zero"""
        df = df.copy()
        for col in ['recovered', 'cases', 'deaths', 'active']:
            if col in df.columns:
                df[col] = pd.to_numeric(df[col], errors='coerce').fillna(0)
        # Estimate recovered when not provided by the API: cases - deaths - active
        if 'active' in df.columns:
            df['recovered_effective'] = df['recovered']
            est = (df['cases'] - df['deaths'] - df['active']).clip(lower=0)
            df.loc[df['recovered_effective'] <= 0, 'recovered_effective'] = est
        else:
            df['recovered_effective'] = df['recovered'].clip(lower=0)
        mask = df['cases'] > 0
        df['recovery_rate'] = 0.0
        df.loc[mask, 'recovery_rate'] = (df.loc[mask, 'recovered_effective'] / df.loc[mask, 'cases'] * 100).round(2)
        df['death_rate'] = 0.0
        df.loc[mask, 'death_rate'] = (df.loc[mask, 'deaths'] / df.loc[mask, 'cases'] * 100).round(2)
        return df
    
    def get_top_countries(self, df, limit=10):
        """Get top countries by cases"""
        cols = ['country', 'cases', 'deaths']
        if 'recovered_effective' in df.columns:
            cols += ['recovered_effective']
        if 'recovery_rate' in df.columns:
            cols += ['recovery_rate']
        return df.nlargest(limit, 'cases')[cols]
    
    def analyze_all(self):
        """Run complete analysis"""
        print("Fetching COVID-19 data...")
        countries_data = self.loader.fetch_countries_data()
        
        if countries_data:
            df = self.loader.to_dataframe(countries_data)
            df = self.calculate_infection_growth_rate(df)
            df = self.calculate_recovery_trends(df)
            
            print("\n=== TOP 10 COUNTRIES BY CASES ===")
            print(self.get_top_countries(df, 10))
            
            # Show India explicitly if present
            if 'country' in df.columns:
                india = df[df['country'].str.lower() == 'india']
                if not india.empty:
                    row = india.iloc[0]
                    print(f"\nIndia Recovery Rate: {row['recovery_rate']:.2f}% (recovered: {int(row['recovered_effective'])} / cases: {int(row['cases'])})")
            
            print("\n=== STATISTICS ===")
            print(f"Total Global Cases: {df['cases'].sum():,}")
            print(f"Total Deaths: {df['deaths'].sum():,}")
            print(f"Average Recovery Rate: {df['recovery_rate'].mean():.2f}%")
            
            return df
        return None
