import React, { useState } from 'react';
import { MapPin, Search, Compass, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import {
  searchVillageLocations,
  reverseGeocodeCoordinates,
  GeocodedLocationCandidate,
} from '../../services/weather/geocodingService';

interface VillageLocationPickerProps {
  village: string;
  mandal?: string;
  district: string;
  state: string;
  pincode?: string;
  gramPanchayat?: string;
  coordinates?: { lat: number; lng: number };
  onSelectLocation: (selected: {
    village?: string;
    mandal?: string;
    district?: string;
    state?: string;
    pincode?: string;
    coordinates: { lat: number; lng: number };
    locationLabel: string;
  }) => void;
}

export const VillageLocationPicker: React.FC<VillageLocationPickerProps> = ({
  village,
  mandal,
  district,
  state,
  pincode,
  gramPanchayat,
  coordinates,
  onSelectLocation,
}) => {
  const [searching, setSearching] = useState(false);
  const [candidates, setCandidates] = useState<GeocodedLocationCandidate[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [showMapTuner, setShowMapTuner] = useState(false);
  const [manualLat, setManualLat] = useState<string>(coordinates ? String(coordinates.lat) : '');
  const [manualLng, setManualLng] = useState<string>(coordinates ? String(coordinates.lng) : '');

  const handleSearch = async () => {
    setSearching(true);
    setSearchError(null);
    const res = await searchVillageLocations({
      village,
      mandal,
      district,
      state,
      pincode,
      gramPanchayat,
    });
    setSearching(false);
    if (!res.ok) {
      setSearchError(res.error || 'Could not search locations.');
      setCandidates([]);
      return;
    }
    if (res.candidates.length === 0) {
      setSearchError('No matching village found. Check spelling, add District/Pincode, or use GPS.');
      setCandidates([]);
      return;
    }
    // Always show disambiguation list if multiple villages match; if single match, let farmer confirm or auto-bind clearly
    setCandidates(res.candidates);
  };

  const handleChooseCandidate = (c: GeocodedLocationCandidate) => {
    const coords = { lat: Number(c.lat.toFixed(5)), lng: Number(c.lon.toFixed(5)) };
    setManualLat(String(coords.lat));
    setManualLng(String(coords.lng));
    onSelectLocation({
      village: c.name || village,
      mandal: c.mandal || mandal,
      district: c.district || district,
      state: c.state || state,
      pincode: c.pincode || pincode,
      coordinates: coords,
      locationLabel: c.displayName,
    });
    setCandidates([]);
    setSearchError(null);
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setSearchError('Device GPS is not supported by this browser.');
      return;
    }
    setSearching(true);
    setSearchError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(5));
        const lng = Number(pos.coords.longitude.toFixed(5));
        setManualLat(String(lat));
        setManualLng(String(lng));
        const rev = await reverseGeocodeCoordinates(lat, lng);
        setSearching(false);
        onSelectLocation({
          village: rev?.name || village,
          district: rev?.district || district,
          state: rev?.state || state,
          coordinates: { lat, lng },
          locationLabel: rev?.displayName || `GPS (${lat}, ${lng})`,
        });
      },
      () => {
        setSearching(false);
        setSearchError('Location permission denied or GPS unavailable. Enter village/pincode and search instead.');
      },
      { timeout: 8000 }
    );
  };

  const handleApplyPin = () => {
    const lat = parseFloat(manualLat);
    const lng = parseFloat(manualLng);
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      setSearchError('Enter valid latitude (-90..90) and longitude (-180..180).');
      return;
    }
    onSelectLocation({
      coordinates: { lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) },
      locationLabel: `${village || 'Custom Pin'} (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
    });
    setSearchError(null);
  };

  // Bounding box for embedded OSM preview iframe around confirmed coordinates
  const activeLat = coordinates?.lat ?? (parseFloat(manualLat) || 13.556);
  const activeLng = coordinates?.lng ?? (parseFloat(manualLng) || 78.501);
  const delta = 0.015;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${activeLng - delta}%2C${activeLat - delta}%2C${activeLng + delta}%2C${activeLat + delta}&layer=mapnik&marker=${activeLat}%2C${activeLng}`;

  return (
    <div className="p-4 rounded-xl border border-border-medium bg-surface-1 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="text-xs font-mono font-bold uppercase text-brand flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            <span>Verify Village Coordinates</span>
          </div>
          <p className="text-[11px] text-text-muted font-ui">
            Search your village/pincode to resolve exact coordinates and avoid nearby-city mismatches.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleUseGps}
            disabled={searching}
            className="px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-2 hover:border-brand/40 text-xs font-ui font-medium text-text-primary flex items-center gap-1"
          >
            <Compass className="w-3.5 h-3.5 text-brand" />
            <span>Use GPS</span>
          </button>
          <button
            type="button"
            onClick={handleSearch}
            disabled={searching || (!village.trim() && !(pincode || '').trim())}
            className="px-3 py-1.5 rounded-lg bg-brand hover:bg-brand-hover disabled:opacity-50 text-white text-xs font-ui font-semibold flex items-center gap-1.5"
          >
            {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            <span>Find Village</span>
          </button>
        </div>
      </div>

      {coordinates && (
        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-xs">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-300 font-medium">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              Verified Pin: <strong>{coordinates.lat.toFixed(4)}, {coordinates.lng.toFixed(4)}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowMapTuner((v) => !v)}
            className="text-[11px] font-mono text-brand hover:underline"
          >
            {showMapTuner ? 'Hide Map Pin Tuner' : 'Fine-Tune Farm Marker'}
          </button>
        </div>
      )}

      {searchError && (
        <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{searchError}</span>
        </div>
      )}

      {/* Disambiguation selector when 1 or more matching villages return */}
      {candidates.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[11px] font-mono uppercase text-text-muted font-semibold">
            Select Exact Matching Location ({candidates.length} found):
          </div>
          <div className="max-h-48 overflow-y-auto space-y-1.5">
            {candidates.map((c, idx) => (
              <button
                key={`${c.lat}-${c.lon}-${idx}`}
                type="button"
                onClick={() => handleChooseCandidate(c)}
                className="w-full text-left p-2.5 rounded-lg border border-border-subtle hover:border-brand bg-surface-2/60 hover:bg-brand/5 transition-colors flex items-start justify-between gap-2"
              >
                <div>
                  <div className="text-xs font-semibold text-text-primary">{c.displayName}</div>
                  <div className="text-[10px] font-mono text-text-muted">
                    {c.source} · {c.lat.toFixed(4)}, {c.lon.toFixed(4)}
                  </div>
                </div>
                <span className="text-[11px] font-mono text-brand font-semibold shrink-0">Select</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Interactive map marker preview + fine-tuner */}
      {showMapTuner && (
        <div className="space-y-2.5 pt-2 border-t border-border-subtle">
          <iframe
            title="Farm Location Map Marker"
            src={osmEmbedUrl}
            className="w-full h-44 rounded-lg border border-border-subtle"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end">
            <div>
              <label className="block text-[10px] font-mono text-text-muted mb-1">Latitude</label>
              <input
                type="number"
                step="0.0001"
                value={manualLat}
                onChange={(e) => setManualLat(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-0 text-xs font-mono text-text-primary"
              />
            </div>
            <div>
              <label className="block text-[10px] font-mono text-text-muted mb-1">Longitude</label>
              <input
                type="number"
                step="0.0001"
                value={manualLng}
                onChange={(e) => setManualLng(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-border-subtle bg-surface-0 text-xs font-mono text-text-primary"
              />
            </div>
            <button
              type="button"
              onClick={handleApplyPin}
              className="px-3 py-1.5 rounded-lg bg-brand text-white text-xs font-ui font-semibold hover:bg-brand-hover"
            >
              Save Pin Coordinates
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
