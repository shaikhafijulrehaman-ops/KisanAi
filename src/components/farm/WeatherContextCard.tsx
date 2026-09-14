import React from 'react';
import { CloudRain, Sun, Droplets, Wind, AlertCircle } from 'lucide-react';
import { FarmProfile } from '../../types';

interface WeatherContextCardProps {
  profile: FarmProfile;
}

export const WeatherContextCard: React.FC<WeatherContextCardProps> = ({ profile }) => {
  const location = profile.farmer.district || profile.farmer.village || 'Local Farm Micro-weather';

  return (
    <div className="p-5 rounded-2xl border border-border-subtle bg-surface-1 shadow-sm space-y-4" role="region" aria-label="Local Weather Context">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sun className="w-4 h-4 text-amber-500" aria-hidden="true" />
          <h3 className="font-ui text-sm font-semibold text-text-primary">
            Micro-Weather Forecast
          </h3>
        </div>
        <span className="text-[11px] font-mono text-text-muted truncate max-w-[130px]">
          {location}
        </span>
      </div>

      {/* Temperature & Today Status */}
      <div className="flex items-baseline justify-between pt-1">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-editorial text-4xl font-semibold text-text-primary tracking-tight">
              31°C
            </span>
            <span className="text-xs font-ui font-medium text-text-secondary">
              Partly Sunny
            </span>
          </div>
          <div className="text-xs font-mono text-text-muted mt-0.5">
            Feels like 33°C · High 34° / Low 22°
          </div>
        </div>

        <div className="flex flex-col items-end">
          <div className="flex items-center gap-1 text-xs font-mono font-medium text-blue-500">
            <Droplets className="w-3.5 h-3.5" aria-hidden="true" />
            <span>68% Humidity</span>
          </div>
          <div className="flex items-center gap-1 text-xs font-mono text-text-muted mt-1">
            <Wind className="w-3.5 h-3.5" aria-hidden="true" />
            <span>9 km/h NE</span>
          </div>
        </div>
      </div>

      {/* Weather Alert / Advisory for Decisions */}
      <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-1">
        <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-amber-600 dark:text-amber-400">
          <CloudRain className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Weather Advisory for Today</span>
        </div>
        <p className="text-xs text-text-secondary font-ui leading-relaxed">
          Rain expected in <strong>48 hours</strong> (15–20mm). Apply any required crop protection early today so it cures before evening showers.
        </p>
      </div>

      <div className="flex items-center justify-between text-[11px] font-mono text-text-muted border-t border-border-subtle pt-2">
        <span className="flex items-center gap-1">
          <AlertCircle className="w-3 h-3 text-brand" aria-hidden="true" />
          Linked to Daily Plan
        </span>
        <span>Updated 20m ago</span>
      </div>
    </div>
  );
};
