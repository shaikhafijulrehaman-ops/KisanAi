import React, { useEffect, useState } from 'react';
import { Satellite, Info } from 'lucide-react';
import { FarmProfile } from '../../types';
import {
  fetchSatelliteIntelligence,
  SatelliteIntelligenceReport,
} from '../../services/satellite/satelliteService';

interface SatelliteArchitectureCardProps {
  profile: FarmProfile;
}

export const SatelliteArchitectureCard: React.FC<SatelliteArchitectureCardProps> = ({ profile }) => {
  const [report, setReport] = useState<SatelliteIntelligenceReport | null>(null);
  const [loading, setLoading] = useState(false);

  const lat = profile.farmer.coordinates?.lat;
  const lng = profile.farmer.coordinates?.lng;

  useEffect(() => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    const ctrl = new AbortController();
    setLoading(true);
    fetchSatelliteIntelligence(lat!, lng!, ctrl.signal).then((r) => {
      setReport(r);
      setLoading(false);
    });
    return () => ctrl.abort();
  }, [lat, lng]);

  return (
    <div className="p-5 rounded-2xl border border-border-subtle bg-surface-1 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Satellite className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-ui text-sm font-semibold text-text-primary">Satellite Observation Metadata</h3>
            <div className="text-[11px] font-mono text-text-muted">
              Sentinel-2 L2A STAC + NASA POWER (Layers Pending Reference Screenshot)
            </div>
          </div>
        </div>
      </div>

      {loading && <div className="text-xs font-mono text-text-muted">Checking latest Sentinel-2 passes...</div>}

      {report?.latestClearScene && (
        <div className="p-3 rounded-xl bg-surface-2/50 border border-border-subtle space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-text-primary">{report.latestClearScene.product}</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface-1 border border-border-subtle text-text-muted">
              {report.latestClearScene.spatialResolutionMeters} m resolution
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
            <div>Acquired: <strong>{report.latestClearScene.acquisitionDate.slice(0, 10)}</strong></div>
            <div>Cloud Cover: <strong>{report.latestClearScene.cloudCoverPct}%</strong></div>
            <div>Quality: <strong>{report.latestClearScene.imageQuality}</strong></div>
            <div>Age: <strong>{report.latestClearScene.ageDays} day(s)</strong></div>
          </div>
          <div className="text-[10px] font-mono text-text-muted">
            Provider: {report.latestClearScene.provider}
          </div>
        </div>
      )}

      {report?.nasaPower.available && report.nasaPower.recentDays.length > 0 && (
        <div className="p-3 rounded-xl bg-surface-2/40 border border-border-subtle text-[11px] font-mono space-y-1">
          <div className="font-semibold text-text-primary font-ui text-xs">
            NASA POWER Past Agro-Met ({report.nasaPower.spatialResolution})
          </div>
          <div>
            Latest ({report.nasaPower.recentDays[report.nasaPower.recentDays.length - 1].date}):{' '}
            Temp {report.nasaPower.recentDays[report.nasaPower.recentDays.length - 1].tempC ?? '—'}°C ·{' '}
            Solar {report.nasaPower.recentDays[report.nasaPower.recentDays.length - 1].solarIrradianceMJ ?? '—'} MJ/m²
          </div>
        </div>
      )}

      <div className="p-2.5 rounded-lg bg-surface-sunken border border-border-subtle text-[11px] text-text-muted flex items-start gap-2">
        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-brand" />
        <span>
          Satellite observations show historical surface passes only (not future rainfall). Specific NDVI/map layers and visual overlays await your reference screenshot.
        </span>
      </div>
    </div>
  );
};
