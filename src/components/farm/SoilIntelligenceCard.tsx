import React, { useEffect, useState } from 'react';
import { Layers, FileCheck2, AlertCircle, Upload, Trash2 } from 'lucide-react';
import { FarmProfile } from '../../types';
import {
  fetchSoilIntelligence,
  SoilIntelligenceReport,
  SoilHealthCardLabReport,
  saveSoilHealthCard,
  clearSoilHealthCard,
} from '../../services/soil/soilService';

interface SoilIntelligenceCardProps {
  profile: FarmProfile;
}

export const SoilIntelligenceCard: React.FC<SoilIntelligenceCardProps> = ({ profile }) => {
  const [report, setReport] = useState<SoilIntelligenceReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [showLabForm, setShowLabForm] = useState(false);
  const [labName, setLabName] = useState('District Soil Testing Lab');
  const [sampleDate, setSampleDate] = useState(new Date().toISOString().slice(0, 10));
  const [soilTexture, setSoilTexture] = useState(profile.conditions.soilType || 'Red Loamy');
  const [soilPh, setSoilPh] = useState('');
  const [nitrogen, setNitrogen] = useState('');
  const [phosphorus, setPhosphorus] = useState('');
  const [potassium, setPotassium] = useState('');
  const [organicCarbon, setOrganicCarbon] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState<string | undefined>(undefined);

  const lat = profile.farmer.coordinates?.lat;
  const lng = profile.farmer.coordinates?.lng;

  const loadSoil = async (signal?: AbortSignal) => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
    setLoading(true);
    const data = await fetchSoilIntelligence(lat!, lng!, signal);
    setReport(data);
    setLoading(false);
  };

  useEffect(() => {
    const ctrl = new AbortController();
    loadSoil(ctrl.signal);
    return () => ctrl.abort();
  }, [lat, lng]);

  const handleSaveLab = (e: React.FormEvent) => {
    e.preventDefault();
    const saved: SoilHealthCardLabReport = {
      id: `shc-${Date.now()}`,
      labName: labName.trim() || 'Soil Health Card Lab',
      sampleDate,
      fileName: uploadedFileName,
      soilType: profile.conditions.soilType,
      soilTexture: soilTexture.trim() || undefined,
      soilPh: soilPh ? parseFloat(soilPh) : undefined,
      nitrogenKgHa: nitrogen ? parseFloat(nitrogen) : undefined,
      phosphorusKgHa: phosphorus ? parseFloat(phosphorus) : undefined,
      potassiumKgHa: potassium ? parseFloat(potassium) : undefined,
      organicCarbonPct: organicCarbon ? parseFloat(organicCarbon) : undefined,
      savedAt: new Date().toISOString(),
    };
    saveSoilHealthCard(saved);
    setShowLabForm(false);
    setReport((prev) => (prev ? { ...prev, labReport: saved } : prev));
  };

  const handleClearLab = () => {
    clearSoilHealthCard();
    setReport((prev) => (prev ? { ...prev, labReport: null } : prev));
  };

  return (
    <div className="p-5 rounded-2xl border border-border-subtle bg-surface-1 shadow-sm space-y-4">
      <div className="flex items-center justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-700/10 text-amber-700 dark:text-amber-400 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-ui text-sm font-semibold text-text-primary">Soil Intelligence</h3>
            <div className="text-[11px] font-mono text-text-muted">
              {report?.labReport ? 'Measured Soil Health Card + Regional Model' : 'Regional Estimate · Upload Lab Card for Precision'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowLabForm((v) => !v)}
          className="px-2.5 py-1 rounded-lg border border-brand/30 bg-brand/5 hover:bg-brand/10 text-brand text-[11px] font-ui font-semibold flex items-center gap-1"
        >
          <Upload className="w-3 h-3" />
          <span>{report?.labReport ? 'Update Soil Card' : 'Add Soil Health Card'}</span>
        </button>
      </div>

      {loading && (
        <div className="text-xs font-mono text-text-muted">Loading coordinate-based soil profile...</div>
      )}

      {/* 1. Farmer Soil Health Card (Measured Lab Data) */}
      {report?.labReport && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
              <FileCheck2 className="w-4 h-4" />
              <span>MEASURED: Soil Health Card</span>
            </span>
            <button
              type="button"
              onClick={handleClearLab}
              className="text-text-muted hover:text-rose-500 p-1"
              title="Remove Soil Health Card"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
            <div>Texture: <strong>{report.labReport.soilTexture || '—'}</strong></div>
            <div>pH: <strong>{report.labReport.soilPh ?? '—'}</strong></div>
            <div>OC: <strong>{report.labReport.organicCarbonPct !== undefined ? `${report.labReport.organicCarbonPct}%` : '—'}</strong></div>
            <div>N: <strong>{report.labReport.nitrogenKgHa !== undefined ? `${report.labReport.nitrogenKgHa} kg/ha` : '—'}</strong></div>
            <div>P: <strong>{report.labReport.phosphorusKgHa !== undefined ? `${report.labReport.phosphorusKgHa} kg/ha` : '—'}</strong></div>
            <div>K: <strong>{report.labReport.potassiumKgHa !== undefined ? `${report.labReport.potassiumKgHa} kg/ha` : '—'}</strong></div>
          </div>
          <div className="text-[10px] font-mono text-text-muted">
            Lab: {report.labReport.labName} · Sampled: {report.labReport.sampleDate}
            {report.labReport.fileName ? ` · File: ${report.labReport.fileName}` : ''}
          </div>
        </div>
      )}

      {/* 2. Soil Moisture (Estimated Model) */}
      {report?.moisture && (
        <div className="p-3 rounded-xl bg-surface-2/50 border border-border-subtle space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-text-primary">Root-Zone Soil Moisture (0–9 cm)</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface-1 border border-border-subtle text-text-muted">
              {report.moisture.available ? 'ESTIMATED' : 'UNAVAILABLE'}
            </span>
          </div>
          {report.moisture.available ? (
            <>
              <div className="grid grid-cols-3 gap-2 font-mono text-[11px] pt-1">
                <div>Status: <strong className="text-brand">{report.moisture.moistureBand}</strong></div>
                <div>Volumetric: <strong>{report.moisture.rootZoneMoistureM3} m³/m³</strong></div>
                <div>Soil Temp: <strong>{report.moisture.surfaceTempC}°C</strong></div>
              </div>
              <div className="text-[10px] font-mono text-text-muted">
                Source: {report.moisture.source} · {report.moisture.spatialResolution}
              </div>
            </>
          ) : (
            <div className="text-[11px] text-text-muted">{report.moisture.limitations}</div>
          )}
        </div>
      )}

      {/* 3. Regional Texture & Fertility Grid (ISRIC SoilGrids — never invented if unavailable) */}
      {report?.regionalGrid && (
        <div className="p-3 rounded-xl bg-surface-2/50 border border-border-subtle space-y-1.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-text-primary">Regional Texture &amp; pH Profile</span>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface-1 border border-border-subtle text-text-muted">
              {report.regionalGrid.available ? 'REGIONAL ESTIMATE' : 'UNAVAILABLE'}
            </span>
          </div>
          {report.regionalGrid.available ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                <div>Class: <strong>{report.regionalGrid.soilTextureClass || profile.conditions.soilType}</strong></div>
                <div>Sand/Silt/Clay: <strong>{report.regionalGrid.sandPct ?? '—'}/{report.regionalGrid.siltPct ?? '—'}/{report.regionalGrid.clayPct ?? '—'}%</strong></div>
                <div>pH: <strong>{report.regionalGrid.soilPh ?? '—'}</strong></div>
              </div>
              <div className="text-[10px] font-mono text-text-muted">
                {report.regionalGrid.source} · {report.regionalGrid.spatialResolution}
              </div>
            </>
          ) : (
            <div className="flex items-start gap-1.5 text-[11px] text-text-muted">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-500" />
              <span>{report.regionalGrid.unavailableReason}</span>
            </div>
          )}
        </div>
      )}

      {/* Soil Health Card Upload / Entry Form */}
      {showLabForm && (
        <form onSubmit={handleSaveLab} className="p-3.5 rounded-xl border border-brand/30 bg-surface-0 space-y-3 text-xs">
          <div className="font-semibold text-text-primary">Enter Soil Health Card / Lab Test Values</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Lab Name"
              value={labName}
              onChange={(e) => setLabName(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-1"
            />
            <input
              type="date"
              value={sampleDate}
              onChange={(e) => setSampleDate(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-1"
            />
            <input
              type="text"
              placeholder="Texture (e.g. Red Sandy Loam)"
              value={soilTexture}
              onChange={(e) => setSoilTexture(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-1"
            />
            <input
              type="number"
              step="0.1"
              placeholder="Soil pH (e.g. 6.8)"
              value={soilPh}
              onChange={(e) => setSoilPh(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-1"
            />
            <input
              type="number"
              step="0.1"
              placeholder="Nitrogen N (kg/ha)"
              value={nitrogen}
              onChange={(e) => setNitrogen(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-1"
            />
            <input
              type="number"
              step="0.1"
              placeholder="Phosphorus P (kg/ha)"
              value={phosphorus}
              onChange={(e) => setPhosphorus(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-1"
            />
            <input
              type="number"
              step="0.1"
              placeholder="Potassium K (kg/ha)"
              value={potassium}
              onChange={(e) => setPotassium(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-1"
            />
            <input
              type="number"
              step="0.01"
              placeholder="Organic Carbon (%)"
              value={organicCarbon}
              onChange={(e) => setOrganicCarbon(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-1"
            />
          </div>
          <div>
            <label className="block text-[10px] font-mono text-text-muted mb-1">Attach Lab Report Photo/PDF (Optional)</label>
            <input
              type="file"
              accept="image/*,.pdf"
              onChange={(e) => setUploadedFileName(e.target.files?.[0]?.name)}
              className="text-[11px]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setShowLabForm(false)} className="px-3 py-1.5 rounded-lg border border-border-subtle">
              Cancel
            </button>
            <button type="submit" className="px-3 py-1.5 rounded-lg bg-brand text-white font-semibold">
              Save Lab Profile
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
