import React, { useState } from 'react';
import { CropSpecificAction } from '../../types/cropIntelligence';
import { Sprout, Droplets, Bug, CloudRain, TrendingUp, Mic, ChevronDown, ChevronUp } from 'lucide-react';
import { Language } from '../../types';

interface ActionCategoryCardProps {
  action: CropSpecificAction;
  language?: Language;
  onVoiceExplain?: (action: CropSpecificAction) => void;
  onActionClick?: (action: CropSpecificAction) => void;
  isPrimaryDoNow?: boolean;
}

const ICON_MAP = {
  Sprout: Sprout,
  Droplets: Droplets,
  Bug: Bug,
  CloudRain: CloudRain,
  TrendingUp: TrendingUp,
};

export const ActionCategoryCard: React.FC<ActionCategoryCardProps> = ({
  action,
  language = 'te',
  onVoiceExplain,
  onActionClick,
  isPrimaryDoNow = false,
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const IconComponent = ICON_MAP[action.iconName] || Sprout;

  const isUrgent = action.badgeVariant === 'urgent';
  const isWarning = action.badgeVariant === 'warning';
  const isSafe = action.badgeVariant === 'safe';

  return (
    <article
      className={`rounded-2xl transition-all duration-200 overflow-hidden ${
        isPrimaryDoNow
          ? 'p-5 sm:p-6 border-2 border-decision-doNow/60 bg-gradient-to-br from-decision-doNowBg/25 via-surface-1 to-surface-1 shadow-md hover:border-decision-doNow'
          : 'p-4 sm:p-5 border border-border-subtle bg-surface-1 hover:border-border-medium shadow-sm'
      }`}
    >
      {/* Top Header / Eyebrow */}
      <div className="flex items-center justify-between gap-2 border-b border-border-subtle/60 pb-3">
        <div className="flex items-center gap-2">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              isUrgent
                ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                : isWarning
                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                : isSafe
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'bg-brand/10 text-brand'
            }`}
          >
            <IconComponent className="w-4 h-4" />
          </div>
          <span className="text-xs font-mono uppercase tracking-wider text-text-muted font-semibold">
            {action.categoryLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold uppercase tracking-wider ${
              isUrgent
                ? 'bg-decision-doNow text-white shadow-sm'
                : isWarning
                ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                : isSafe
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                : 'bg-surface-2 text-text-secondary border border-border-subtle'
            }`}
          >
            {action.statusBadge}
          </span>

          {/* Voice explanation button for this specific card */}
          {onVoiceExplain && (
            <button
              type="button"
              onClick={() => onVoiceExplain(action)}
              className="p-1.5 rounded-lg border border-brand/30 hover:border-brand bg-brand/10 hover:bg-brand/20 text-brand transition-colors flex items-center gap-1 text-xs font-ui font-medium"
              title={language === 'te' ? 'ఈ కార్డు గురించి వివరించు' : 'Explain this card with voice'}
              aria-label="Voice explain"
            >
              <Mic className="w-3.5 h-3.5" />
              <span className="hidden xs:inline text-[11px] font-semibold">
                {language === 'te' ? 'వినండి' : 'Explain'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Core WHAT / WHY / NEXT Grid */}
      <div className="pt-3.5 space-y-2.5">
        {/* WHAT */}
        <div>
          <h3
            className={`font-ui font-bold text-text-primary leading-snug ${
              isPrimaryDoNow ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
            }`}
          >
            {action.what}
          </h3>
        </div>

        {/* Optional quick metrics */}
        {action.metrics && action.metrics.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {action.metrics.map((m, idx) => (
              <div
                key={idx}
                className="px-2.5 py-1 rounded-lg bg-surface-2/60 border border-border-subtle text-xs font-mono flex items-center gap-1.5"
              >
                <span className="text-text-muted">{m.label}:</span>
                <span className="font-bold text-text-primary">{m.value}</span>
                {m.trend && <span className="text-brand font-semibold">{m.trend}</span>}
              </div>
            ))}
          </div>
        )}

        {/* WHY & NEXT Concise Rows */}
        <div className="space-y-1.5 text-xs sm:text-sm font-ui leading-relaxed">
          <p className="text-text-secondary">
            <strong className="text-text-primary font-semibold font-mono uppercase text-xs mr-1">
              {language === 'te' ? 'కారణం:' : 'WHY:'}
            </strong>
            {action.why}
          </p>

          <p className="text-text-secondary">
            <strong className="text-brand font-semibold font-mono uppercase text-xs mr-1">
              {language === 'te' ? 'తదుపరి పని:' : 'NEXT:'}
            </strong>
            {action.next}
          </p>
        </div>
      </div>

      {/* Footer Actions: [View Details] & Primary Action */}
      <div className="pt-3 mt-3 border-t border-border-subtle/60 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setShowDetails(!showDetails)}
          className="text-xs font-ui font-semibold text-text-secondary hover:text-text-primary flex items-center gap-1 py-1 transition-colors"
          aria-expanded={showDetails}
        >
          <span>{showDetails ? (language === 'te' ? 'వివరాలు దాచు' : 'Hide Details') : (language === 'te' ? 'పూర్తి వివరాలు' : 'View Details')}</span>
          {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {onActionClick && (
          <button
            type="button"
            onClick={() => onActionClick(action)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-ui font-semibold transition-all ${
              isPrimaryDoNow
                ? 'bg-decision-doNow hover:opacity-90 text-white shadow-sm'
                : 'bg-surface-2 hover:bg-surface-3 text-text-primary border border-border-subtle'
            }`}
          >
            {isPrimaryDoNow
              ? language === 'te'
                ? 'పరిశీలించండి'
                : 'Check Now'
              : language === 'te'
              ? 'తనిఖీ చేయండి'
              : 'Review'}
          </button>
        )}
      </div>

      {/* Expandable Details Drawer */}
      {showDetails && (
        <div className="pt-3 border-t border-border-subtle space-y-2 text-xs font-ui animate-fade-in">
          <div className="p-3 rounded-xl bg-surface-2/40 border border-border-subtle space-y-2">
            <div>
              <span className="font-mono uppercase text-[10px] text-text-muted font-bold block">
                {language === 'te' ? 'ఇది ఏమిటి?' : 'WHAT IS THIS?'}
              </span>
              <span className="text-text-secondary">{action.fullExplanation.whatIsThis}</span>
            </div>
            <div>
              <span className="font-mono uppercase text-[10px] text-text-muted font-bold block">
                {language === 'te' ? 'ఎందుకు చూపబడుతోంది?' : 'WHY IS THIS SHOWN?'}
              </span>
              <span className="text-text-secondary">{action.fullExplanation.whyShown}</span>
            </div>
            <div>
              <span className="font-mono uppercase text-[10px] text-text-muted font-bold block">
                {language === 'te' ? 'రైతు ఏమి చేయాలి?' : 'WHAT SHOULD THE FARMER DO?'}
              </span>
              <span className="text-text-primary font-medium">{action.fullExplanation.whatFarmerShouldDo}</span>
            </div>
          </div>
        </div>
      )}
    </article>
  );
};
