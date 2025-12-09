import pandas as pd
import numpy as np
from typing import Optional


def rolling_zscore(series: pd.Series, window: int = 14) -> pd.Series:
    x = series.astype(float)
    roll_mean = x.rolling(window, min_periods=5).mean()
    roll_std = x.rolling(window, min_periods=5).std(ddof=0)
    z = (x - roll_mean) / (roll_std.replace(0, np.nan))
    return z


def detect_anomalies(series: pd.Series, window: int = 14, threshold: float = 3.0) -> pd.DataFrame:
    """
    Returns a DataFrame with columns: date, value, zscore, is_anomaly
    """
    if series.empty:
        return pd.DataFrame(columns=["date", "value", "zscore", "is_anomaly"])    
    idx = series.index
    if not isinstance(idx, (pd.DatetimeIndex)):
        idx = pd.to_datetime(idx)
        series.index = idx
    z = rolling_zscore(series, window=window)
    df = pd.DataFrame({
        'date': series.index,
        'value': series.values,
        'zscore': z.values
    })
    df['is_anomaly'] = df['zscore'].abs() >= threshold
    return df
