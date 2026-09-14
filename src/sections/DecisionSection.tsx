import React, { useState } from 'react';
import { WhatIfPreview } from '../components/WhatIfPreview';
import { DecisionCard } from '../components/DecisionCard';
import { CropPreview } from '../components/CropPreview';
import { WhatIfSimulatorModal } from '../components/simulator/WhatIfSimulatorModal';
import { FarmMemoryModal } from '../components/memory/FarmMemoryModal';

export const DecisionSection: React.FC = () => {
  const [isSimulatorOpen, setIsSimulatorOpen] = useState(false);
  const [isMemoryOpen, setIsMemoryOpen] = useState(false);

  return (
    <section id="simulator" className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-16">
      
      {/* Feature: What-If Simulator */}
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
              SIMULATION ENGINE
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-semibold text-text-primary">
              Simulate Real Outcomes Before You Act
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-text-secondary max-w-md">
            Compare water expenditure, electricity tariffs, and rain probability side-by-side with clear rupee savings.
          </p>
        </div>

        <WhatIfPreview onOpenSimulator={() => setIsSimulatorOpen(true)} />
      </div>

      <WhatIfSimulatorModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
      />

      {/* Feature: Explainable Decision Card */}
      <div className="space-y-8 pt-8 border-t border-border-subtle">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
              EXPLAINABLE DECISION CORE
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-semibold text-text-primary">
              Explainable Decision Architecture
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-text-secondary max-w-md">
            No black-box mystery. Every recommendation clearly explains: Why this choice, Why NOT the alternative, confidence, and what triggers a revision.
          </p>
        </div>

        <DecisionCard
          recommendation="WAIT 12 HOURS"
          why="Soil moisture is adequate at 38%. Weather radar predicts a 75% chance of evening showers across your block."
          whyNot="Immediate pumping uses 1,800L of groundwater and ₹140 in electricity, with risk of nutrient runoff if rain hits."
          confidence={78}
          whatWouldChange="If relative humidity drops below 40% by 4:00 PM or cloud cover moves eastward, KisanAI will immediately prompt for a 45-minute drip cycle."
        />
      </div>

      {/* Feature: Crop Health & Farm Memory */}
      <div className="space-y-8 pt-8 border-t border-border-subtle">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-xl">
            <div className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
              FARM MEMORY & OBSERVATION
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-semibold text-text-primary">
              Crop Health & Visual Farm Memory
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-text-secondary max-w-md">
            Connecting past AI advice to farmer actions and subsequent plant recovery. Proving that the AI learns alongside you.
          </p>
        </div>

        <CropPreview onOpenMemory={() => setIsMemoryOpen(true)} />
      </div>

      <FarmMemoryModal
        isOpen={isMemoryOpen}
        onClose={() => setIsMemoryOpen(false)}
      />

    </section>
  );
};
