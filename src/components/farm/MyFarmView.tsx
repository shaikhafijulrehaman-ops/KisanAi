import React, { useState, useEffect } from 'react';
import { FarmProfile, CropObservation, CropComparisonResult } from '../../types';
import { FarmHeader } from './FarmHeader';
import { FarmContextStrip } from './FarmContextStrip';
import { TodaysPlanSection } from './TodaysPlanSection';
import { FarmSnapshot } from './FarmSnapshot';
import { WeatherContextCard } from './WeatherContextCard';
import { SoilIntelligenceCard } from './SoilIntelligenceCard';
import { SatelliteArchitectureCard } from './SatelliteArchitectureCard';
import { WhyThisPlanCard } from './WhyThisPlanCard';
import { RecentContextTimeline } from './RecentContextTimeline';
import { WhatShouldIDoNowModal } from './WhatShouldIDoNowModal';
import { VoiceCopilotModal } from '../voice/VoiceCopilotModal';
import { CropHealthModal } from './CropHealthModal';
import { WhatIfSimulatorModal } from '../simulator/WhatIfSimulatorModal';
import { FarmMemoryModal } from '../memory/FarmMemoryModal';
import { MarketDecisionCard } from '../decision/MarketDecisionCard';
import { FarmerHarvestOpportunity } from '../marketplace/FarmerHarvestOpportunity';
import { FarmerPermissionModal } from '../marketplace/FarmerPermissionModal';
import { FarmerListingStatusCard } from '../marketplace/FarmerListingStatusCard';
import { MySalesSection } from './MySalesSection';
import { CropInsuranceCTA } from '../insurance/CropInsuranceCTA';
import { CropInsuranceModal } from '../insurance/CropInsuranceModal';
import { CropPhotosModal } from '../photos/CropPhotosModal';
import { useMarketplace } from '../../context/MarketplaceContext';
import { ArrowLeft, Edit3, Mic, Camera, HelpCircle, Sparkles, ChevronRight, Brain, BookOpen, TrendingUp, ShoppingBag, LayoutDashboard, DollarSign, Image } from 'lucide-react';

interface MyFarmViewProps {
  profile: FarmProfile;
  initialTab?: 'plan' | 'sales';
  onEditProfile: () => void;
  onNavigateHome: () => void;
  onNavigateToStore?: () => void;
  onUpdateCrop?: (cropName: string) => void;
}

export const MyFarmView: React.FC<MyFarmViewProps> = ({
  profile,
  initialTab = 'plan',
  onEditProfile,
  onNavigateHome,
  onNavigateToStore,
  onUpdateCrop,
}) => {
  const {
    farmerListing,
    isStoreActive,
    pauseListing,
    resumeListing,
    removeListing,
    updateListingPrice,
    grantPermissionAndList,
    syncWithProfile,
  } = useMarketplace();

  const isStoreListingActive = isStoreActive;

  const [activeTab, setActiveTab] = useState<'plan' | 'sales'>(
    initialTab === 'sales' && isStoreActive ? 'sales' : 'plan'
  );

  useEffect(() => {
    if (initialTab === 'sales' && isStoreActive) {
      setActiveTab('sales');
    }
  }, [initialTab, isStoreActive]);
  const [isDoNowModalOpen, setIsDoNowModalOpen] = useState(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [isPhotosModalOpen, setIsPhotosModalOpen] = useState(false);
  const [isSimulatorModalOpen, setIsSimulatorModalOpen] = useState(false);
  const [simulatorInitialScenario, setSimulatorInitialScenario] = useState<'irrigation' | 'crop_monitoring' | 'market'>('irrigation');
  const [isMemoryModalOpen, setIsMemoryModalOpen] = useState(false);
  const [isPermissionModalOpen, setIsPermissionModalOpen] = useState(false);
  const [isOpportunityDismissed, setIsOpportunityDismissed] = useState(false);
  const [recordedMarketAction, setRecordedMarketAction] = useState<string | null>(null);
  const [latestCropObservation, setLatestCropObservation] = useState<CropObservation | null>(null);
  const [latestComparisonResult, setLatestComparisonResult] = useState<CropComparisonResult | null>(null);
  const [voiceInitialPrompt, setVoiceInitialPrompt] = useState<string>('');
  const [isInsuranceModalOpen, setIsInsuranceModalOpen] = useState<boolean>(false);

  React.useEffect(() => {
    syncWithProfile(profile);
  }, [profile]);

  return (
    <div className="min-h-screen bg-surface-0 text-text-primary pb-28 md:pb-16 transition-colors duration-200">
      
      {/* Top Farm App Navigation Bar */}
      <nav className="sticky top-0 z-30 border-b border-border-subtle bg-surface-0/90 backdrop-blur-md px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
          
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onNavigateHome}
              className="p-1.5 rounded-lg border border-border-subtle hover:border-brand/40 text-text-secondary hover:text-text-primary text-xs font-mono flex items-center gap-1 transition-colors"
              aria-label="Back to landing page"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Landing</span>
            </button>

            <div className="h-4 w-px bg-border-subtle hidden sm:block" />

            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-brand" />
              <span className="font-editorial text-lg font-bold tracking-tight text-text-primary">
                KisanAI
              </span>
              <span className="text-xs font-mono text-text-muted hidden md:inline">
                / My Farm
              </span>
            </div>
          </div>

          {/* Center/Right Nav links */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => {
                setSimulatorInitialScenario('irrigation');
                setIsSimulatorModalOpen(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border-subtle hover:border-brand/40 bg-surface-1 text-xs font-ui font-medium text-text-secondary hover:text-text-primary transition-colors"
            >
              <Brain className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Compare Choices</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMemoryModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border-subtle hover:border-brand/40 bg-surface-1 text-xs font-ui font-medium text-text-secondary hover:text-text-primary transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>Farm History</span>
            </button>

            <button
              type="button"
              onClick={() => setIsVoiceModalOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-brand/10 border border-brand/30 text-brand hover:bg-brand/20 text-xs font-ui font-semibold transition-colors"
            >
              <Mic className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">Talk to KisanAI</span>
            </button>

            {onNavigateToStore && (
              <button
                type="button"
                onClick={onNavigateToStore}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/30 hover:border-emerald-500/60 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-ui font-semibold transition-colors"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Farm Store</span>
              </button>
            )}

            <div className="h-4 w-px bg-border-subtle mx-1 hidden sm:block" />

            <button
              type="button"
              onClick={onEditProfile}
              className="px-2.5 py-1.5 rounded-lg border border-border-subtle hover:border-brand/40 bg-surface-1 text-xs font-ui font-medium text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors"
            >
              <Edit3 className="w-3.5 h-3.5 text-brand" />
              <span className="hidden md:inline">Edit Setup</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        
        {/* Farm Header */}
        <FarmHeader profile={profile} />

        {/* Dynamic Context Strip */}
        <FarmContextStrip profile={profile} onEditContext={onEditProfile} onSelectCrop={onUpdateCrop} />

        {/* 8 Core Farmer Experience Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('plan')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-ui font-semibold transition-all ${
                activeTab === 'plan'
                  ? 'bg-brand text-text-inverse shadow-sm'
                  : 'bg-surface-1 text-text-secondary hover:text-text-primary border border-border-subtle'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Today's Plan & Copilot</span>
            </button>

            {isStoreListingActive && (
              <button
                type="button"
                onClick={() => setActiveTab('sales')}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-ui font-semibold transition-all ${
                  activeTab === 'sales'
                    ? 'bg-brand text-text-inverse shadow-sm'
                    : 'bg-surface-1 text-text-secondary hover:text-text-primary border border-border-subtle'
                }`}
              >
                <DollarSign className="w-4 h-4" />
                <span>My Store</span>
                {farmerListing.soldStockKg > 0 && (
                  <span className="ml-1 text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-400 text-stone-900 font-bold">
                    {farmerListing.soldStockKg} kg
                  </span>
                )}
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsPermissionModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-ui font-semibold hover:bg-emerald-500/20 transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Sell My Produce</span>
            </button>
          </div>
        </div>

        {/* Central Layout: Left Column (Action Plan or My Sales) + Right Column (Snapshot, Weather, Quick Tools) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Primary Column (Span 2) */}
          <div className="lg:col-span-2 space-y-6">
            {activeTab === 'sales' && isStoreListingActive ? (
              <MySalesSection
                profile={profile}
                onOpenSellModal={() => setIsPermissionModalOpen(true)}
                onNavigateToStore={onNavigateToStore}
              />
            ) : (
              <>
                {/* Today's Farm Plan */}
                <TodaysPlanSection
                  profile={profile}
                  onViewCrop={() => setIsPhotosModalOpen(true)}
                  onReviewDecision={() => setIsDoNowModalOpen(true)}
                  onViewMarket={() => setIsVoiceModalOpen(true)}
                  onVoiceExplainCategory={(action) => {
                    const prompt =
                      profile.farmer.language === 'te'
                        ? `${action.crop} పంట కోసం ${action.categoryLabel} సలహాను వివరించు: ${action.what}. దీనికి కారణం ఏమిటి మరియు రైతు ఏమి చేయాలి?`
                        : `Explain ${action.categoryLabel} for ${action.crop}: ${action.what}. Why is this shown and what should the farmer do?`;
                    setVoiceInitialPrompt(prompt);
                    setIsVoiceModalOpen(true);
                  }}
                />

                {/* Why This Plan Card (Explainability) */}
                <WhyThisPlanCard profile={profile} />

                {/* Permission-Based Produce Selling Flow */}
                {farmerListing.status === 'PENDING_PERMISSION' && !isOpportunityDismissed && (
                  <FarmerHarvestOpportunity
                    listing={farmerListing}
                    onOpenPermissionModal={() => setIsPermissionModalOpen(true)}
                    onDismiss={() => setIsOpportunityDismissed(true)}
                  />
                )}

                {(farmerListing.status === 'LISTED' ||
                  farmerListing.status === 'PAUSED' ||
                  farmerListing.status === 'SOLD_OUT') && (
                  <FarmerListingStatusCard
                    listing={farmerListing}
                    onPause={pauseListing}
                    onResume={resumeListing}
                    onRemove={removeListing}
                    onUpdatePrice={updateListingPrice}
                    onViewInStore={onNavigateToStore}
                  />
                )}

                {/* Recent Context Timeline */}
                <RecentContextTimeline
                  profile={profile}
                  onOpenMemory={() => setIsMemoryModalOpen(true)}
                />

                {/* Decision Economics Spotlight: Sell Today vs Wait 3 Days */}
                <MarketDecisionCard
                  profile={profile}
                  onOpenDecisionEngine={() => setIsDoNowModalOpen(true)}
                  onOpenSimulator={() => {
                    setSimulatorInitialScenario('market');
                    setIsSimulatorModalOpen(true);
                  }}
                  onRecordDecision={(actionTitle) => {
                    setRecordedMarketAction(actionTitle);
                  }}
                />
              </>
            )}
          </div>

          {/* Secondary Column (Span 1) */}
          <div className="space-y-6">
            
            {/* What Should I Do Now Hero Card for Desktop */}
            <div className="p-5 rounded-2xl border-2 border-brand/40 bg-gradient-to-br from-brand/10 to-surface-1 shadow-md space-y-3 relative overflow-hidden">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-brand animate-pulse" />
                <span className="text-xs font-mono uppercase tracking-wider text-brand font-bold">
                  Instant Farm Copilot
                </span>
              </div>

              <h3 className="font-editorial text-2xl font-semibold text-text-primary leading-tight">
                What Should I Do Now?
              </h3>

              <p className="text-xs text-text-secondary font-ui leading-relaxed">
                Press whenever you are standing in the field and need a clear, synthesized decision with trade-offs.
              </p>

              <button
                type="button"
                onClick={() => setIsDoNowModalOpen(true)}
                className="w-full py-3 px-4 rounded-xl bg-brand hover:bg-brand-hover text-white text-sm font-ui font-semibold shadow-lg shadow-brand/20 transition-all flex items-center justify-center gap-2 group"
              >
                <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                <span>Get Instant Verdict</span>
                <ChevronRight className="w-4 h-4 ml-auto" />
              </button>
            </div>

            {/* Farm Snapshot Indicators */}
            <FarmSnapshot profile={profile} />

            {/* Weather Context Card */}
            <WeatherContextCard
              profile={profile}
              onOpenVoiceWithPrompt={(prompt) => {
                setVoiceInitialPrompt(prompt);
                setIsVoiceModalOpen(true);
              }}
            />

            {/* Coordinate-Based Soil Intelligence & Lab Card */}
            <SoilIntelligenceCard profile={profile} />

            {/* Satellite Architecture Metadata Card */}
            <SatelliteArchitectureCard profile={profile} />

            {/* Small Clean Insurance Entry Card (Requirement 2) */}
            <CropInsuranceCTA onOpenModal={() => setIsInsuranceModalOpen(true)} />

            {/* Quick Action Tiles */}
            <div className="p-5 rounded-2xl border border-border-subtle bg-surface-1 shadow-sm space-y-3">
              <div className="text-xs font-mono uppercase text-text-muted tracking-wider">
                Farmer Tools
              </div>

              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => setIsVoiceModalOpen(true)}
                  className="w-full p-3 rounded-xl border border-border-subtle hover:border-brand/40 bg-surface-2/40 hover:bg-surface-2 text-left flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-brand/10 text-brand flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Mic className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold font-ui text-text-primary">
                        Talk to KisanAI
                      </div>
                      <div className="text-[11px] font-mono text-text-muted">
                        Voice in {profile.farmer.language.toUpperCase()}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-brand transition-colors" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsCropModalOpen(true)}
                  className="w-full p-3 rounded-xl border border-border-subtle hover:border-brand/40 bg-surface-2/40 hover:bg-surface-2 text-left flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Camera className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold font-ui text-text-primary">
                        Check Leaf Symptoms
                      </div>
                      <div className="text-[11px] font-mono text-text-muted">
                        Visual Crop AI Diagnosis
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-brand transition-colors" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsPhotosModalOpen(true)}
                  className="w-full p-3 rounded-xl border border-border-subtle hover:border-amber-500/40 bg-surface-2/40 hover:bg-surface-2 text-left flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Image className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold font-ui text-text-primary">
                        Crop Photos & Observations
                      </div>
                      <div className="text-[11px] font-mono text-text-muted">
                        Stored Photos, Changes & 24h Review
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-brand transition-colors" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsSimulatorModalOpen(true)}
                  className="w-full p-3 rounded-xl border border-border-subtle hover:border-brand/40 bg-surface-2/40 hover:bg-surface-2 text-left flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <Brain className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold font-ui text-text-primary">
                        What-If Simulator
                      </div>
                      <div className="text-[11px] font-mono text-text-muted">
                        Simulate Choices A vs B
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-brand transition-colors" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsMemoryModalOpen(true)}
                  className="w-full p-3 rounded-xl border border-border-subtle hover:border-brand/40 bg-surface-2/40 hover:bg-surface-2 text-left flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold font-ui text-text-primary">
                        Farm Memory & Story
                      </div>
                      <div className="text-[11px] font-mono text-text-muted">
                        Timeline of Actions & Recovery
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-brand transition-colors" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSimulatorInitialScenario('market');
                    setIsSimulatorModalOpen(true);
                  }}
                  className="w-full p-3 rounded-xl border border-border-subtle hover:border-brand/40 bg-surface-2/40 hover:bg-surface-2 text-left flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-600/10 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold font-ui text-text-primary">
                        Sell or Wait?
                      </div>
                      <div className="text-[11px] font-mono text-text-muted">
                        Market Decision Economics
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-brand transition-colors" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!farmerListing.farmerPermissionGranted || farmerListing.status === 'PENDING_PERMISSION') {
                      setIsOpportunityDismissed(false);
                      setIsPermissionModalOpen(true);
                    } else if (onNavigateToStore) {
                      onNavigateToStore();
                    }
                  }}
                  className="w-full p-3 rounded-xl border border-border-subtle hover:border-emerald-500/40 bg-surface-2/40 hover:bg-surface-2 text-left flex items-center justify-between transition-colors group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                      <ShoppingBag className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold font-ui text-text-primary flex items-center gap-1.5">
                        <span>Sell Produce via KisanAI</span>
                        {farmerListing.status === 'LISTED' && (
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        )}
                      </div>
                      <div className="text-[11px] font-mono text-text-muted">
                        {farmerListing.status === 'LISTED'
                          ? `${farmerListing.availableStockKg} kg Active in Store`
                          : 'Permission-Based Store Listing'}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-brand transition-colors" />
                </button>

                {isStoreListingActive && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('sales');
                      window.scrollTo({ top: 120, behavior: 'smooth' });
                    }}
                    className="w-full p-3 rounded-xl border border-border-subtle hover:border-purple-500/40 bg-surface-2/40 hover:bg-surface-2 text-left flex items-center justify-between transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold font-ui text-text-primary">
                          My Sales & Orders
                        </div>
                        <div className="text-[11px] font-mono text-text-muted">
                          {farmerListing.soldStockKg} kg Sold · View Customer Orders
                        </div>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-brand transition-colors" />
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* Sticky Mobile Bottom Thumb-Zone Bar */}
      <aside
        className="fixed bottom-0 inset-x-0 z-40 bg-surface-1/95 backdrop-blur-md border-t border-border-subtle p-3 shadow-2xl md:hidden"
        aria-label="Mobile Action Bar"
      >
        <div className="flex items-center justify-between gap-2 max-w-lg mx-auto">
          
          {/* Voice Button */}
          <button
            type="button"
            onClick={() => setIsVoiceModalOpen(true)}
            className="flex-1 py-3 px-3 rounded-xl border border-border-medium bg-surface-2 text-text-primary text-xs font-ui font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-all"
            aria-label="Open voice copilot"
          >
            <Mic className="w-4 h-4 text-brand" />
            <span>Voice</span>
          </button>

          {/* Central What Should I Do Now (Thumb Focus) */}
          <button
            type="button"
            onClick={() => setIsDoNowModalOpen(true)}
            className="flex-[2] py-3 px-3 rounded-xl bg-brand hover:bg-brand-hover text-white text-xs font-ui font-bold shadow-lg shadow-brand/30 flex items-center justify-center gap-1.5 active:scale-95 transition-all"
            aria-label="What should I do now decision engine"
          >
            <HelpCircle className="w-4 h-4" />
            <span>WHAT SHOULD I DO?</span>
          </button>

          {/* Leaf Camera Button */}
          <button
            type="button"
            onClick={() => setIsCropModalOpen(true)}
            className="flex-1 py-3 px-3 rounded-xl border border-border-medium bg-surface-2 text-text-primary text-xs font-ui font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition-all"
            aria-label="Open crop camera scan"
          >
            <Camera className="w-4 h-4 text-amber-500" />
            <span>Check</span>
          </button>

        </div>
      </aside>

      {/* Modals */}
      <WhatShouldIDoNowModal
        isOpen={isDoNowModalOpen}
        onClose={() => setIsDoNowModalOpen(false)}
        profile={profile}
        latestObservation={latestCropObservation}
        comparisonResult={latestComparisonResult}
        onEditProfile={onEditProfile}
        onSimulate={() => {
          setIsDoNowModalOpen(false);
          setIsSimulatorModalOpen(true);
        }}
      />

      <VoiceCopilotModal
        isOpen={isVoiceModalOpen}
        onClose={() => {
          setIsVoiceModalOpen(false);
          setVoiceInitialPrompt('');
        }}
        profile={profile}
        initialPrompt={voiceInitialPrompt}
        activeObservation={latestCropObservation}
      />

      <CropHealthModal
        isOpen={isCropModalOpen}
        onClose={() => setIsCropModalOpen(false)}
        profile={profile}
        onOpenVoiceWithPrompt={(promptText) => {
          setVoiceInitialPrompt(promptText || '');
          setIsCropModalOpen(false);
          setIsVoiceModalOpen(true);
        }}
        onSaveObservation={(obs, comp) => {
          setLatestCropObservation(obs);
          setLatestComparisonResult(comp || null);
        }}
      />

      <WhatIfSimulatorModal
        isOpen={isSimulatorModalOpen}
        onClose={() => setIsSimulatorModalOpen(false)}
        profile={profile}
        latestObservation={latestCropObservation}
        initialScenarioId={simulatorInitialScenario}
        onRecordMarketAction={(action) => setRecordedMarketAction(action)}
      />

      <FarmMemoryModal
        isOpen={isMemoryModalOpen}
        onClose={() => setIsMemoryModalOpen(false)}
        profile={profile}
        latestObservation={latestCropObservation}
        comparisonResult={latestComparisonResult}
        recordedMarketAction={recordedMarketAction}
        onOpenCropCamera={() => {
          setIsMemoryModalOpen(false);
          setIsCropModalOpen(true);
        }}
        onOpenDecisionEngine={() => {
          setIsMemoryModalOpen(false);
          setIsDoNowModalOpen(true);
        }}
        onOpenSimulator={() => {
          setIsMemoryModalOpen(false);
          setIsSimulatorModalOpen(true);
        }}
        onOpenVoiceWithPrompt={(prompt) => {
          setIsMemoryModalOpen(false);
          setIsVoiceModalOpen(true);
          console.log('Voice prompt:', prompt);
        }}
      />

      {/* Explicit Farmer Listing Permission Modal */}
      <FarmerPermissionModal
        isOpen={isPermissionModalOpen}
        onClose={() => setIsPermissionModalOpen(false)}
        listing={farmerListing}
        profile={profile}
        onConfirmListing={(customPrice, customStock) => {
          grantPermissionAndList(customPrice, customStock);
          setIsOpportunityDismissed(false);
        }}
      />

      {/* Crop Insurance Plans Modal (Opens only on click, never automatically) */}
      <CropInsuranceModal
        isOpen={isInsuranceModalOpen}
        onClose={() => setIsInsuranceModalOpen(false)}
        profile={profile}
        onCropChange={onUpdateCrop}
      />

      {/* Persistent Crop Photos & Observations Modal */}
      <CropPhotosModal
        isOpen={isPhotosModalOpen}
        onClose={() => setIsPhotosModalOpen(false)}
        profile={profile}
        onOpenVoiceWithPrompt={(prompt) => {
          setVoiceInitialPrompt(prompt);
          setIsVoiceModalOpen(true);
        }}
        onOpenFullDiagnosticModal={() => setIsCropModalOpen(true)}
      />

    </div>
  );
};
