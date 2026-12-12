import React, { useState, useEffect } from 'react';
import {
  CloudRain,
  Sun,
  Droplets,
  Wind,
  Mic,
  MapPin,
  RefreshCw,
  AlertTriangle,
  Clock,
  Compass,
} from 'lucide-react';
import { FarmProfile } from '../../types';
import {
  fetchLiveWeather,
  synthesizeCropWeatherAction,
  WeatherData,
  CropWeatherAction,
} from '../../services/weather/weatherService';

interface WeatherContextCardProps {
  profile: FarmProfile;
  onOpenVoiceWithPrompt?: (prompt: string) => void;
}

export const WeatherContextCard: React.FC<WeatherContextCardProps> = ({
  profile,
  onOpenVoiceWithPrompt,
}) => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [action, setAction] = useState<CropWeatherAction | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [usingDeviceLocation, setUsingDeviceLocation] = useState<boolean>(false);
  const [deviceLocationError, setDeviceLocationError] = useState<boolean>(false);

  const village = profile.farmer.village || 'Madanapalle';
  const district = profile.farmer.district || 'Annamayya';
  const mandal = profile.farmer.mandal || village;
  const state = profile.farmer.state || 'Andhra Pradesh';
  const farmLocationLabel = `Farm: ${village}, ${district}`;

  const loadWeather = async (coords?: { lat: number; lng: number }, forceRefresh = false) => {
    setIsLoading(true);
    const data = await fetchLiveWeather(
      village,
      district,
      mandal,
      state,
      coords || profile.farmer.coordinates,
      { forceRefresh }
    );
    setWeather(data);
    const act = synthesizeCropWeatherAction(profile, data, profile.farmer.language || 'te');
    setAction(act);
    setIsLoading(false);
  };

  useEffect(() => {
    loadWeather();
  }, [profile.farmer.village, profile.farmer.district, profile.farmer.coordinates?.lat, profile.farmer.coordinates?.lng, profile.crop.name, profile.crop.stage]);

  // Farmer explicitly requests device GPS location
  const handleUseDeviceLocation = () => {
    if (!navigator.geolocation) {
      setDeviceLocationError(true);
      return;
    }
    setDeviceLocationError(false);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUsingDeviceLocation(true);
        loadWeather({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        // Silently fall back to saved farm location without blocking or alerting
        setDeviceLocationError(true);
        setUsingDeviceLocation(false);
      },
      { timeout: 8000, enableHighAccuracy: false }
    );
  };

  const handleExplain = () => {
    if (!action) return;
    const voicePrompt = action.voiceExplanation;
    if (onOpenVoiceWithPrompt) {
      onOpenVoiceWithPrompt(voicePrompt);
    }
  };

  const getBadgeStyle = (badge?: string) => {
    switch (badge) {
      case 'WAIT':
        return 'bg-amber-500/15 border-amber-500/30 text-amber-700 dark:text-amber-400';
      case 'PREPARE':
        return 'bg-blue-500/15 border-blue-500/30 text-blue-700 dark:text-blue-400';
      case 'ACTION MAY BE REQUIRED':
        return 'bg-rose-500/15 border-rose-500/30 text-rose-700 dark:text-rose-400';
      case 'UNKNOWN':
        return 'bg-stone-500/15 border-stone-500/30 text-text-muted';
      case 'MONITOR':
      default:
        return 'bg-emerald-500/15 border-emerald-500/30 text-emerald-700 dark:text-emerald-400';
    }
  };

  return (
    <div
      className="p-5 rounded-2xl border border-border-subtle bg-surface-1 shadow-sm space-y-4"
      role="region"
      aria-label="Local Farm Weather Context"
    >
      {/* Top Header Strip with Farm Location */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
            <Sun className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-ui text-sm font-semibold text-text-primary">
              Farm Weather & Micro-Advisory
            </h3>
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-text-muted">
              <MapPin className="w-3 h-3 text-brand" />
              <span>{farmLocationLabel}</span>
              {usingDeviceLocation && (
                <span className="text-[10px] px-1.5 py-0.2 rounded bg-brand/15 text-brand font-semibold">
                  GPS
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!usingDeviceLocation && (
            <button
              type="button"
              onClick={handleUseDeviceLocation}
              title="Use current device GPS location"
              className="text-[11px] font-mono text-text-muted hover:text-brand px-2 py-1 rounded-lg border border-border-subtle hover:border-brand/30 bg-surface-2 transition-colors flex items-center gap-1"
            >
              <Compass className="w-3 h-3" />
              <span className="hidden sm:inline">Use My Current Location</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => loadWeather()}
            disabled={isLoading}
            className="p-1.5 rounded-lg border border-border-subtle hover:bg-surface-2 text-text-muted hover:text-text-primary transition-colors"
            title="Refresh Live Weather"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {deviceLocationError && (
        <div className="text-[11px] font-mono text-text-muted bg-surface-sunken p-2 rounded-lg border border-border-subtle">
          Device GPS unavailable. Falling back seamlessly to saved farm location ({village}, {district}).
        </div>
      )}

      {/* Weather State Check */}
      {weather && !weather.isAvailable ? (
        <div className="p-4 rounded-xl bg-surface-sunken border border-border-subtle space-y-2 text-center">
          <div className="flex items-center justify-center gap-1.5 text-xs font-mono text-amber-600 dark:text-amber-400 font-semibold">
            <AlertTriangle className="w-4 h-4" />
            <span>Weather data is currently unavailable.</span>
          </div>
          <p className="text-xs text-text-muted font-ui">
            {weather.error || 'Unable to connect to live OpenWeather service.'}
          </p>
          <button
            type="button"
            onClick={() => loadWeather(undefined, true)}
            className="text-xs font-mono px-3 py-1.5 rounded-lg bg-surface-2 hover:bg-surface-3 text-text-primary transition-colors"
          >
            Retry Connection
          </button>
        </div>
      ) : weather ? (
        <>
          {/* Temperature & Current Conditions */}
          <div className="flex items-baseline justify-between pt-0.5">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="font-editorial text-4xl sm:text-5xl font-semibold text-text-primary tracking-tight">
                  {weather.current.tempC}°C
                </span>
                <span className="text-xs font-ui font-medium text-text-secondary">
                  {weather.current.conditionText}
                </span>
              </div>
              <div className="text-xs font-mono text-text-muted mt-0.5">
                High {weather.current.maxTempC}°C · Low {weather.current.minTempC}°C · Cloud {weather.current.cloudCoverPct}%
              </div>
            </div>

            <div className="flex flex-col items-end space-y-1">
              <div className="flex items-center gap-1 text-xs font-mono font-medium text-blue-600 dark:text-blue-400">
                <Droplets className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{weather.current.humidity}% Humidity</span>
              </div>
              <div className="flex items-center gap-1 text-xs font-mono text-text-muted">
                <Wind className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{weather.current.windSpeedKmh} km/h {weather.current.windDirectionLabel}</span>
              </div>
              {weather.current.precipitationMm > 0 && (
                <div className="flex items-center gap-1 text-xs font-mono text-amber-600">
                  <CloudRain className="w-3.5 h-3.5" />
                  <span>{weather.current.precipitationMm} mm rain</span>
                </div>
              )}
            </div>
          </div>

          {/* 3-Part Weather Forecast Strip: Today | Tomorrow | Next Few Days */}
          <div className="grid grid-cols-3 gap-2 pt-1 border-t border-border-subtle">
            {/* Today */}
            <div className="p-2.5 rounded-xl bg-surface-sunken border border-border-subtle text-center">
              <span className="text-[10px] font-mono text-text-muted block uppercase">Today</span>
              <span className="text-xs font-bold text-text-primary block mt-0.5">
                {weather.today.maxTempC}°C
              </span>
              <span className="text-[11px] font-ui text-text-muted truncate block">
                {weather.today.rainStatus}
              </span>
            </div>

            {/* Tomorrow */}
            <div className="p-2.5 rounded-xl bg-surface-sunken border border-border-subtle text-center">
              <span className="text-[10px] font-mono text-text-muted block uppercase">Tomorrow</span>
              <span className="text-xs font-bold text-text-primary block mt-0.5">
                {weather.tomorrow.maxTempC}°C
              </span>
              <span className={`text-[11px] font-mono font-semibold block ${weather.tomorrow.rainProbability >= 40 ? 'text-blue-600 dark:text-blue-400' : 'text-text-muted'}`}>
                {weather.tomorrow.rainProbability}% Rain
              </span>
            </div>

            {/* Next 3 Days Trend */}
            <div className="p-2.5 rounded-xl bg-surface-sunken border border-border-subtle text-center">
              <span className="text-[10px] font-mono text-text-muted block uppercase">Trend</span>
              <span className="text-xs font-bold text-text-primary block mt-0.5">
                {weather.nextFewDays[1]?.maxTempC || weather.tomorrow.maxTempC}°C
              </span>
              <span className="text-[10px] font-ui text-text-muted truncate block" title={weather.trendSummary}>
                {weather.trendSummary.slice(0, 18)}...
              </span>
            </div>
          </div>

          {/* Crop-Specific Action Advisory with ONE Dominant Badge */}
          {action && (
            <div className="p-3.5 rounded-xl bg-surface-2 border border-border-subtle space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-mono uppercase font-bold text-text-muted">
                  <CloudRain className="w-3.5 h-3.5 text-brand" />
                  <span>Today's Weather Action</span>
                </div>

                {/* ONE Dominant Action Badge (Wait / Prepare / Monitor) */}
                <span
                  className={`text-xs font-mono px-2.5 py-0.5 rounded-full border font-bold uppercase tracking-wider ${getBadgeStyle(
                    action.badge
                  )}`}
                >
                  {action.badge}
                </span>
              </div>

              <div>
                <h4 className="text-sm font-ui font-bold text-text-primary">
                  {action.headline}
                </h4>
                <p className="text-xs font-ui text-text-secondary leading-relaxed mt-1">
                  {action.reason}
                </p>
              </div>

              {/* Clean Farmer Voice Explain Button */}
              <div className="pt-2 border-t border-border-subtle flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-text-muted truncate">
                  {profile.crop.name} • {profile.crop.stage || 'Active Growth'}
                </span>

                <button
                  type="button"
                  onClick={handleExplain}
                  className="px-3 py-1.5 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-ui font-semibold flex items-center gap-1.5 shadow-sm shadow-brand/20 transition-all active:scale-95"
                >
                  <Mic className="w-3.5 h-3.5" />
                  <span>Explain</span>
                </button>
              </div>
            </div>
          )}
        </>
      ) : null}

      {/* Bottom Traceability */}
      <div className="space-y-1 border-t border-border-subtle pt-2">
        <div className="flex items-center justify-between text-[10px] font-mono text-text-muted">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-brand" />
            <span>{weather?.isAvailable ? `OpenWeather · ${weather.apiLocationName || weather.locationName}` : 'OpenWeather Live Gateway'}</span>
          </span>
          <span>{weather ? new Date(weather.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Syncing...'}</span>
        </div>
        {weather?.isAvailable && (
          <div className="text-[10px] font-ui text-text-muted leading-snug">
            {weather.resolutionDisclaimer}
          </div>
        )}
      </div>
    </div>
  );
};
