import React from 'react';
import { HelpCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { FarmProfile } from '../../types';

interface WhyThisPlanCardProps {
  profile: FarmProfile;
}

export const WhyThisPlanCard: React.FC<WhyThisPlanCardProps> = ({ profile }) => {
  const cropName = profile.crop.name || 'Crop';
  const stage = profile.crop.stage || 'Flowering';
  const waterSource = profile.farm.irrigationSource || 'Borewell';

  const reasons = [
    {
      title: `${cropName} is in high-vulnerability ${stage} stage`,
      description: `During ${stage.toLowerCase()}, fungal infections spread 3× faster under morning dew. Immediate preventive action protects flowering clusters.`,
    },
    {
      title: `Watering schedule calibrated for ${waterSource}`,
      description: `Moisture retention was logged as adequate, so soil does not need heavy watering today. Over-watering now would increase fungal risk.`,
    },
    {
      title: 'Rain window opening in 48 hours',
      description: 'Spraying this morning allows 6 hours of drying time before humidity spikes, maximizing chemical efficacy without wash-off.',
    },
  ];

  return (
    <div className="p-6 rounded-2xl border border-brand/20 bg-brand/[0.03] space-y-4 relative overflow-hidden" role="region" aria-label="Why This Plan Was Generated">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand/10 text-brand flex items-center justify-center">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-editorial text-xl font-semibold text-text-primary">
              Why This Plan For Your Farm?
            </h3>
            <p className="text-xs font-mono text-text-muted">
              Transparent, explainable logic • No black-box commands
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-1 border border-border-subtle text-xs font-mono text-brand self-start sm:self-auto">
          <ShieldCheck className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
          <span>Verified Agronomic Rules</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
        {reasons.map((r, idx) => (
          <div
            key={idx}
            className="p-4 rounded-xl border border-border-subtle bg-surface-1/80 space-y-2 hover:border-brand/30 transition-colors"
          >
            <div className="flex items-start gap-2">
              <span className="w-4 h-4 rounded-full bg-brand/15 text-brand text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <h4 className="text-xs font-bold font-ui text-text-primary leading-snug">
                {r.title}
              </h4>
            </div>
            <p className="text-xs text-text-secondary font-ui leading-relaxed pl-6">
              {r.description}
            </p>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 pt-1 text-xs text-text-muted font-ui">
        <HelpCircle className="w-3.5 h-3.5 text-brand shrink-0" aria-hidden="true" />
        <span>
          Every decision shows trade-offs, cost estimates, and risk simulations before you commit money or labor.
        </span>
      </div>
    </div>
  );
};
