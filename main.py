from analysis import CovidAnalysis

if __name__ == "__main__":
    print("Starting COVID-19 Data Analysis...")
    analyzer = CovidAnalysis()
    results = analyzer.analyze_all()
    
    if results is not None:
        print("\n✓ Analysis completed successfully!")
        results.to_csv('covid_analysis_results.csv', index=False)
        print("Results saved to: covid_analysis_results.csv")