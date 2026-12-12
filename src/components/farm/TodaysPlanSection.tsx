import React, { useState, useMemo } from 'react';
import { FarmProfile } from '../../types';
import { getCropSpecificDecisions } from '../../services/ai/cropSpecificDecisions';
import { ActionCategoryCard } from './ActionCategoryCard';
import { CropSpecificAction, ActionCategoryType } from '../../types/cropIntelligence';
import { FertilizerSuggestionCard } from '../fertilizer/FertilizerSuggestionCard';
import { evaluateFertilizerSuggestion } from '../../services/fertilizer/fertilizerService';
import { getLatestCachedWeather } from '../../services/weather/weatherService';

interface TodaysPlanSectionProps {
  profile: FarmProfile;
  onViewCrop: () => void;
  onReviewDecision: () => void;
  onViewMarket: () => void;
  onVoiceExplainCategory?: (action: CropSpecificAction) => void;
}

export const TodaysPlanSection: React.FC<TodaysPlanSectionProps> = ({
  profile,
  onViewCrop,
  onReviewDecision,
  onViewMarket,
  onVoiceExplainCategory,
}) => {
  const language = profile.farmer.language || 'te';
  const cropName = profile.crop.name || 'Groundnut';

  const [activeCategoryFilter, setActiveCategoryFilter] = useState<'ALL' | ActionCategoryType>('ALL');

  // Compute crop-specific decisions strictly for current crop + farm work + observations
  const intelligence = useMemo(() => {
    return getCropSpecificDecisions(profile, language);
  }, [profile, language]);

  const { doNowAction, categories } = intelligence;

  // Context-based fertilizer suggestion evaluated strictly for current crop, stage & acreage
  const liveWeather = getLatestCachedWeather();
  const fertilizer = useMemo(() => {
    return evaluateFertilizerSuggestion({
      cropName: profile.crop.name,
      stage: profile.crop.stage,
      condition: profile.crop.variety || 'Vegetative Growth',
      symptoms: [],
      farmAcreage: parseFloat(profile.farm.area) || 1,
      soilMoisture: profile.conditions.soilMoisture || 'Adequate',
      weather: liveWeather?.isAvailable
        ? {
            isRaining: liveWeather.current.isRaining,
            tomorrowRainProb: liveWeather.tomorrow.rainProbability,
            rainSumMm: liveWeather.tomorrow.rainSumMm,
          }
        : undefined,
      language,
    });
  }, [profile, language, liveWeather]);

  const handleFertilizerExplain = (voiceText: string) => {
    if (onVoiceExplainCategory) {
      onVoiceExplainCategory({
        id: 'action-fertilizer-explain',
        crop: profile.crop.name,
        category: 'HEALTH',
        categoryLabel: language === 'te' ? 'ఎరువుల సలహా' : 'Fertilizer Advisory',
        iconName: 'Sprout',
        statusBadge: fertilizer.applicationStatus === 'WAIT' ? 'WAIT' : 'APPLY NOW',
        badgeVariant: fertilizer.applicationStatus === 'WAIT' ? 'warning' : 'safe',
        what: `${fertilizer.suggestedFertilizer} (${fertilizer.totalFarmAmountKg} kg)`,
        why: voiceText || fertilizer.why,
        next: `${fertilizer.applicationStatus}: ${fertilizer.totalFarmAmountKg} kg`,
        fullExplanation: {
          whatIsThis: fertilizer.suggestedFertilizer,
          whyShown: fertilizer.problem,
          whatItMeans: voiceText,
          whyItMatters: fertilizer.reason,
          whatFarmerShouldDo: `${fertilizer.applicationStatus} ${fertilizer.totalFarmAmountKg} kg (${fertilizer.details.method})`,
        },
      });
    }
  };

  // Filter out any non-existent / empty category items
  const availableCategoryList = useMemo(() => {
    const list: { key: ActionCategoryType; action: CropSpecificAction }[] = [];
    if (categories.health && categories.health.id !== doNowAction.id) {
      list.push({ key: 'HEALTH', action: categories.health });
    }
    if (categories.water && categories.water.id !== doNowAction.id) {
      list.push({ key: 'WATER', action: categories.water });
    }
    if (categories.pests) {
      list.push({ key: 'PESTS', action: categories.pests });
    }
    if (categories.weather) {
      list.push({ key: 'WEATHER', action: categories.weather });
    }
    if (categories.harvest) {
      list.push({ key: 'HARVEST', action: categories.harvest });
    }
    return list;
  }, [categories, doNowAction]);

  const filteredCategories = useMemo(() => {
    if (activeCategoryFilter === 'ALL') {
      return availableCategoryList;
    }
    return availableCategoryList.filter((item) => item.key === activeCategoryFilter);
  }, [availableCategoryList, activeCategoryFilter]);

  const handleActionClick = (action: CropSpecificAction) => {
    if (action.category === 'HEALTH' || action.category === 'PESTS') {
      onViewCrop();
    } else if (action.category === 'WATER') {
      onReviewDecision();
    } else if (action.category === 'HARVEST') {
      onViewMarket();
    } else {
      onReviewDecision();
    }
  };

  return (
    <section className="space-y-6" aria-labelledby="todays-plan-title">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 border-b border-border-subtle pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono uppercase tracking-widest text-brand font-semibold">
              Daily Action Priorities
            </span>
            <span className="text-[10px] font-mono text-text-muted bg-surface-sunken px-2 py-0.5 rounded border border-border-subtle">
              {cropName} Intelligence
            </span>
          </div>
          <h2 id="todays-plan-title" className="font-editorial text-3xl sm:text-4xl md:text-5xl font-semibold text-text-primary tracking-tight">
            Today's Farm Plan
          </h2>
          <p className="text-sm text-text-secondary font-ui leading-relaxed">
            {language === 'te'
              ? `${cropName} పంట కోసం నిర్దిష్ట ప్రాధాన్యతలు. అత్యవసరమైన పనిని ముందుగా పూర్తి చేయండి.`
              : `Scoped exclusively to your active ${cropName} crop. Focus on what is most urgent first.`}
          </p>
        </div>

        {/* Priority legend */}
        <div className="flex items-center gap-2 text-xs font-mono text-text-muted shrink-0">
          <span className="flex items-center gap-1.5 text-decision-doNow font-semibold">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" /> High Priority
          </span>
          <span>&gt;</span>
          <span className="flex items-center gap-1.5 text-amber-600 dark:text-amber-400 font-semibold">
            <span className="w-2 h-2 rounded-full bg-amber-500" /> Secondary
          </span>
        </div>
      </div>

      {/* 1. DO NOW: One Clear Highest-Priority Action (Requirement 11 & 12) */}
      <div className="space-y-2">
        <div className="text-xs font-mono uppercase text-decision-doNow tracking-wider font-bold flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-decision-doNow" />
          <span>DO NOW — Highest Priority Action</span>
        </div>

        <ActionCategoryCard
          action={doNowAction}
          language={language}
          isPrimaryDoNow={true}
          onVoiceExplain={onVoiceExplainCategory}
          onActionClick={handleActionClick}
        />
      </div>

      {/* 2. CROP-SPECIFIC ACTION CATEGORIES (Requirement 1, 2 & 23) */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-border-subtle pt-4">
          <div>
            <h3 className="font-editorial text-xl sm:text-2xl font-bold text-text-primary">
              {language === 'te' ? 'పంట కేటగిరీల వారీగా చర్యలు' : 'Crop-Specific Action Categories'}
            </h3>
            <p className="text-xs text-text-muted font-ui">
              {language === 'te'
                ? 'వ్యవసాయ పరిశీలనలకు అనుగుణంగా వర్గీకరించబడిన పనులు'
                : 'Focused decisions organized by agronomic domain — no cluttered lists'}
            </p>
          </div>

          {/* Quick Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 shrink-0">
            <button
              type="button"
              onClick={() => setActiveCategoryFilter('ALL')}
              className={`px-3 py-1.5 rounded-lg text-xs font-ui font-medium transition-all ${
                activeCategoryFilter === 'ALL'
                  ? 'bg-brand text-white shadow-sm font-semibold'
                  : 'bg-surface-1 hover:bg-surface-2 text-text-secondary border border-border-subtle'
              }`}
            >
              All ({availableCategoryList.length})
            </button>

            {availableCategoryList.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveCategoryFilter(item.key)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-ui font-medium transition-all flex items-center gap-1 shrink-0 ${
                  activeCategoryFilter === item.key
                    ? 'bg-brand text-white shadow-sm font-semibold'
                    : 'bg-surface-1 hover:bg-surface-2 text-text-secondary border border-border-subtle'
                }`}
              >
                <span>{item.action.categoryLabel}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Render Category Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCategories.map((item) => (
            <ActionCategoryCard
              key={item.action.id}
              action={item.action}
              language={language}
              isPrimaryDoNow={false}
              onVoiceExplain={onVoiceExplainCategory}
              onActionClick={handleActionClick}
            />
          ))}
        </div>

        {/* 3. CONTEXT-BASED FERTILIZER SUGGESTION (Only shown when verified need exists) */}
        {fertilizer.isRelevant && (activeCategoryFilter === 'ALL' || activeCategoryFilter === 'HEALTH') && (
          <div className="pt-2">
            <FertilizerSuggestionCard
              suggestion={fertilizer}
              onExplain={handleFertilizerExplain}
            />
          </div>
        )}
      </div>
    </section>
  );
};
