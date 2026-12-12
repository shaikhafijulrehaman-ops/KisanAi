import React from 'react';
import { FarmerInfo, Language } from '../../types';
import { User, MapPin } from 'lucide-react';
import { VillageLocationPicker } from '../location/VillageLocationPicker';

interface Screen2FarmerWelcomeProps {
  farmer: FarmerInfo;
  onChange: (field: keyof FarmerInfo, value: any) => void;
  onBatchChange?: (patch: Partial<FarmerInfo>) => void;
  language: Language;
}

const GREETINGS: Record<Language, string> = {
  te: 'మీ ఫార్మ్ని అర్థం చేసుకోవడం ప్రారంభిద్దాం.',
  hi: 'आइए आपके खेत को समझना शुरू करें।',
  en: "Let's understand your farm.",
  ta: 'உங்கள் பண்ணையைப் புரிந்து கொள்ள ஆரம்பிக்கலாம்.',
  kn: 'ನಿಮ್ಮ ಜಮೀನನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಲು ಪ್ರಾರಂಭಿಸೋಣ.',
  mr: 'तुमची शेती समजून घेण्यास सुरुवात करूया.',
};

export const Screen2FarmerWelcome: React.FC<Screen2FarmerWelcomeProps> = ({
  farmer,
  onChange,
  onBatchChange,
  language,
}) => {
  return (
    <div className="space-y-6" role="region" aria-labelledby="screen-farmer-title">
      <div className="space-y-2">
        <div className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
          Step 02 // Farmer Introduction
        </div>
        <h2 id="screen-farmer-title" className="font-editorial text-3xl sm:text-4xl font-semibold text-text-primary">
          Let's understand your farm.
        </h2>

        <p className="text-base text-brand font-editorial italic">
          "{GREETINGS[language]}"
        </p>

        <p className="text-sm text-text-secondary leading-relaxed font-ui">
          Tell KisanAI about yourself and verify your exact village coordinates so weather and soil intelligence match your field.
        </p>
      </div>

      <div className="space-y-4 pt-2">
        {/* Farmer Name */}
        <div className="space-y-1.5">
          <label htmlFor="farmer-name" className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
            Your Name / మీ పేరు <span className="text-decision-doNow">*</span>
          </label>
          <div className="relative">
            <input
              id="farmer-name"
              type="text"
              required
              value={farmer.name}
              onChange={(e) => onChange('name', e.target.value)}
              placeholder="e.g. Anand Kumar / Ravi Reddy"
              className="w-full px-4 py-3.5 pl-11 rounded-xl border border-border-strong bg-surface-sunken text-text-primary text-sm font-ui placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand transition-all"
            />
            <User className="w-4 h-4 text-text-muted absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
          </div>
        </div>

        {/* Village & Mandal Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="farmer-village" className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
              Village / గ్రామం <span className="text-decision-doNow">*</span>
            </label>
            <div className="relative">
              <input
                id="farmer-village"
                type="text"
                required
                value={farmer.village}
                onChange={(e) => onChange('village', e.target.value)}
                placeholder="e.g. Madanapalle"
                className="w-full px-4 py-3.5 pl-11 rounded-xl border border-border-strong bg-surface-sunken text-text-primary text-sm font-ui placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand transition-all"
              />
              <MapPin className="w-4 h-4 text-text-muted absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="farmer-mandal" className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
              Mandal / Tehsil / Block
            </label>
            <input
              id="farmer-mandal"
              type="text"
              value={farmer.mandal || ''}
              onChange={(e) => onChange('mandal', e.target.value)}
              placeholder="e.g. Madanapalle"
              className="w-full px-4 py-3.5 rounded-xl border border-border-strong bg-surface-sunken text-text-primary text-sm font-ui placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand transition-all"
            />
          </div>
        </div>

        {/* District & Pincode Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="farmer-district" className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
              District / జిల్లా <span className="text-decision-doNow">*</span>
            </label>
            <input
              id="farmer-district"
              type="text"
              required
              value={farmer.district}
              onChange={(e) => onChange('district', e.target.value)}
              placeholder="e.g. Annamayya / Chittoor"
              className="w-full px-4 py-3.5 rounded-xl border border-border-strong bg-surface-sunken text-text-primary text-sm font-ui placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="farmer-pincode" className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
              Pincode (Optional)
            </label>
            <input
              id="farmer-pincode"
              type="text"
              maxLength={6}
              value={farmer.pincode || ''}
              onChange={(e) => onChange('pincode', e.target.value)}
              placeholder="e.g. 517325"
              className="w-full px-4 py-3.5 rounded-xl border border-border-strong bg-surface-sunken text-text-primary text-sm font-ui placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand transition-all"
            />
          </div>
        </div>

        {/* Gram Panchayat & Landmark */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="farmer-gp" className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
              Gram Panchayat (Optional)
            </label>
            <input
              id="farmer-gp"
              type="text"
              value={farmer.gramPanchayat || ''}
              onChange={(e) => onChange('gramPanchayat', e.target.value)}
              placeholder="e.g. Basinikonda"
              className="w-full px-4 py-3.5 rounded-xl border border-border-strong bg-surface-sunken text-text-primary text-sm font-ui placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand transition-all"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="farmer-location" className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
              Farm Landmark / Survey No (Optional)
            </label>
            <input
              id="farmer-location"
              type="text"
              value={farmer.farmLocation || ''}
              onChange={(e) => onChange('farmLocation', e.target.value)}
              placeholder="e.g. Near Lake / Survey 42"
              className="w-full px-4 py-3.5 rounded-xl border border-border-strong bg-surface-sunken text-text-primary text-sm font-ui placeholder:text-text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand transition-all"
            />
          </div>
        </div>

        {/* State Selection */}
        <div className="space-y-1.5">
          <label htmlFor="farmer-state" className="block text-xs font-semibold uppercase tracking-wider font-ui text-text-primary">
            State / రాష్ట్రం
          </label>
          <select
            id="farmer-state"
            value={farmer.state}
            onChange={(e) => onChange('state', e.target.value)}
            className="w-full px-4 py-3.5 rounded-xl border border-border-strong bg-surface-sunken text-text-primary text-sm font-ui focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand transition-all"
          >
            <option value="Andhra Pradesh">Andhra Pradesh (ఆంధ్రప్రదేశ్)</option>
            <option value="Telangana">Telangana (తెలంగాణ)</option>
            <option value="Karnataka">Karnataka (ಕರ್ನಾಟಕ)</option>
            <option value="Maharashtra">Maharashtra (महाराष्ट्र)</option>
            <option value="Tamil Nadu">Tamil Nadu (தமிழ்நாடு)</option>
            <option value="Uttar Pradesh">Uttar Pradesh (उत्तर प्रदेश)</option>
            <option value="Other">Other State</option>
          </select>
        </div>

        {/* Village Geocoding & Map Pin Verification */}
        <VillageLocationPicker
          village={farmer.village}
          mandal={farmer.mandal}
          district={farmer.district}
          state={farmer.state}
          pincode={farmer.pincode}
          gramPanchayat={farmer.gramPanchayat}
          coordinates={farmer.coordinates}
          onSelectLocation={(sel) => {
            if (onBatchChange) {
              onBatchChange({
                coordinates: sel.coordinates,
                locationLabel: sel.locationLabel,
                pincode: sel.pincode || farmer.pincode,
              });
            } else {
              onChange('coordinates', sel.coordinates);
              onChange('locationLabel', sel.locationLabel);
            }
          }}
        />
      </div>
    </div>
  );
};
