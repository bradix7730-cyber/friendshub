import React, { useEffect, useState } from 'react';
import { Sun, Cloud, CloudRain, CloudLightning, AlertTriangle, MapPin, ExternalLink } from 'lucide-react';

interface Place {
  lat: number;
  lon: number;
  name: string;
}

// Used when the browser location is unavailable or denied
const DEFAULT_PLACE: Place = { lat: 14.5995, lon: 120.9842, name: 'Metro Manila' };

interface Day {
  date: string;
  code: number;
  tMax: number;
  tMin: number;
  rainChance: number;
}

interface Forecast {
  temp: number;
  code: number;
  days: Day[];
}

// WMO weather codes from Open-Meteo
const conditionOf = (code: number) => {
  if (code >= 95) return { label: 'Thunderstorms', Icon: CloudLightning };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return { label: 'Rain', Icon: CloudRain };
  if (code >= 3) return { label: 'Cloudy', Icon: Cloud };
  return { label: 'Clear', Icon: Sun };
};

const fetchForecast = async (place: Place, signal: AbortSignal): Promise<Forecast> => {
  const params = new URLSearchParams({
    latitude: String(place.lat),
    longitude: String(place.lon),
    current: 'temperature_2m,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    timezone: 'auto',
    forecast_days: '4',
  });
  const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, { signal });
  if (!res.ok) throw new Error(`Weather request failed: ${res.status}`);
  const data = await res.json();

  return {
    temp: Math.round(data.current.temperature_2m),
    code: data.current.weather_code,
    days: data.daily.time.map((date: string, i: number) => ({
      date,
      code: data.daily.weather_code[i],
      tMax: Math.round(data.daily.temperature_2m_max[i]),
      tMin: Math.round(data.daily.temperature_2m_min[i]),
      rainChance: data.daily.precipitation_probability_max[i] ?? 0,
    })),
  };
};

export const WeatherUpdate: React.FC = () => {
  const [place, setPlace] = useState<Place>(DEFAULT_PLACE);
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Ask for the user's location. If they say no, the default place stays.
  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPlace({ lat: pos.coords.latitude, lon: pos.coords.longitude, name: 'Your location' });
      },
      () => {
        /* keep the default place */
      },
      { timeout: 8000, maximumAge: 10 * 60 * 1000 }
    );
  }, []);

  // Refetch when the place changes and refresh every 30 minutes
  useEffect(() => {
    let controller = new AbortController();
    const load = () => {
      controller.abort();
      controller = new AbortController();
      setError(null);
      fetchForecast(place, controller.signal)
        .then(setForecast)
        .catch((err: Error) => {
          if (err.name !== 'AbortError') setError('Weather is unavailable right now. Try again later.');
        });
    };
    load();
    const timer = window.setInterval(load, 30 * 60 * 1000);
    return () => {
      window.clearInterval(timer);
      controller.abort();
    };
  }, [place]);

  const upcoming = forecast?.days.slice(0, 2) ?? [];
  const stormSoon = forecast
    ? forecast.code >= 95 || upcoming.some((d) => d.code >= 95)
    : false;
  const heavyRainSoon = upcoming.some((d) => d.rainChance >= 70);

  const warning = stormSoon
    ? 'Thunderstorms are possible. Stay indoors and avoid flooded roads.'
    : heavyRainSoon
    ? 'High chance of rain in the next two days. Bring an umbrella.'
    : null;

  const current = forecast ? conditionOf(forecast.code) : null;
  const CurrentIcon = current?.Icon ?? Cloud;

  return (
    <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/70 mb-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-slate-900 tracking-tight">Weather update</h3>
        <span className="flex items-center gap-1 text-[11px] text-slate-500">
          <MapPin className="w-3 h-3" />
          {place.name}
        </span>
      </div>

      {error && <p className="text-xs text-rose-600 font-medium">{error}</p>}

      {!error && !forecast && <p className="text-xs text-slate-500">Loading forecast…</p>}

      {forecast && current && (
        <>
          <div className="flex items-center gap-3 mb-3">
            <CurrentIcon className="w-9 h-9 text-blue-500" />
            <div>
              <p className="text-2xl font-extrabold text-slate-900 leading-none">{forecast.temp}°C</p>
              <p className="text-xs text-slate-600 mt-1">{current.label} right now</p>
            </div>
          </div>

          {warning && (
            <div className="flex items-start gap-2 p-2.5 mb-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <p className="text-xs font-medium">{warning}</p>
            </div>
          )}

          <div className="grid grid-cols-4 gap-2">
            {forecast.days.map((day, i) => {
              const { Icon } = conditionOf(day.code);
              const dayName =
                i === 0
                  ? 'Today'
                  : new Date(`${day.date}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' });
              return (
                <div key={day.date} className="flex flex-col items-center text-center p-2 rounded-xl bg-slate-50 border border-slate-100">
                  <span className="text-[11px] font-semibold text-slate-600">{dayName}</span>
                  <Icon className="w-5 h-5 my-1 text-blue-500" />
                  <span className="text-[11px] text-slate-800 font-medium">
                    {day.tMax}° / {day.tMin}°
                  </span>
                  <span className={`text-[10px] mt-0.5 font-semibold ${day.rainChance >= 70 ? 'text-blue-700' : 'text-slate-400'}`}>
                    {day.rainChance}% rain
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}

      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <p className="text-[11px] text-slate-500">Typhoon (bagyo) bulletins are official only on PAGASA.</p>
        <a
          href="https://www.pagasa.dost.gov.ph"
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 flex items-center gap-1 text-[11px] font-semibold text-purple-600 hover:underline"
        >
          PAGASA
          <ExternalLink className="w-3 h-3" />
        </a>
      </div>
    </div>
  );
};
