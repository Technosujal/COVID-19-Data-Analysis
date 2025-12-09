import pandas as pd
import numpy as np
from typing import Tuple, Dict

def moving_average(series: pd.Series, window: int = 7) -> pd.Series:
    return series.rolling(window=window, min_periods=1, center=False).mean()

def simple_forecast(series: pd.Series, horizon: int = 14) -> pd.DataFrame:
    """
    Produce a naive but robust forecast using last-window moving average and recent trend.
    Returns a DataFrame with 'date', 'forecast', 'lower', 'upper'.
    """
    series = series.astype(float)
    if series.empty:
        return pd.DataFrame(columns=["date", "forecast", "lower", "upper"])    
    idx = series.index
    if not isinstance(idx, (pd.DatetimeIndex)):
        idx = pd.to_datetime(idx)
        series.index = idx

    # Compute a smoothed baseline and a simple linear trend from last 14 days
    smoothed = moving_average(series, window=7)
    last_window = smoothed.tail(14)
    x = np.arange(len(last_window))
    if len(last_window) >= 2:
        # Linear regression: y = a*x + b
        a = np.cov(x, last_window.values, bias=True)[0,1] / (np.var(x) if np.var(x) != 0 else 1)
        b = last_window.values.mean() - a * x.mean()
        trend_next = [a*(len(last_window)+i) + b for i in range(1, horizon+1)]
    else:
        trend_next = [float(last_window.values[-1])] * horizon

    # Uncertainty bands from recent residuals
    residuals = (series - smoothed).dropna().tail(28)
    sigma = residuals.std() if not residuals.empty else (0.1 * (series.tail(7).mean() or 1))
    future_dates = pd.date_range(series.index[-1] + pd.Timedelta(days=1), periods=horizon)

    forecast = np.clip(trend_next, a_min=0, a_max=None)
    lower = np.clip(np.array(forecast) - 1.96*sigma, a_min=0, a_max=None)
    upper = np.clip(np.array(forecast) + 1.96*sigma, a_min=0, a_max=None)

    return pd.DataFrame({
        'date': future_dates,
        'forecast': forecast,
        'lower': lower,
        'upper': upper
    })
