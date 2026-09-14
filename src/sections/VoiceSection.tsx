import React from 'react';
import { VoicePreview } from '../components/VoicePreview';

export const VoiceSection: React.FC = () => {
  return (
    <section id="talk-to-kisanai" className="py-16 md:py-24 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 max-w-xl">
          <div className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
            Feature Spotlight 02
          </div>
          <h2 className="font-editorial text-3xl sm:text-4xl md:text-5xl font-semibold text-text-primary">
            Voice Is Your Primary Tool in the Field
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-text-secondary max-w-md">
          Mud on your fingers? Direct sunlight? Simply press and speak in Telugu, Hindi, Tamil, or your native dialect. Hear and see the decision instantly.
        </p>
      </div>

      <VoicePreview />
    </section>
  );
};
