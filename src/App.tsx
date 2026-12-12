import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './sections/HeroSection';
import { PhilosophySection } from './sections/PhilosophySection';
import { CoreLoopSection } from './sections/CoreLoopSection';
import { FarmPlanSection } from './sections/FarmPlanSection';
import { VoiceSection } from './sections/VoiceSection';
import { DecisionSection } from './sections/DecisionSection';
import { FinalCTA } from './sections/FinalCTA';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { MyFarmView } from './components/farm/MyFarmView';
import { VoiceCopilotModal } from './components/voice/VoiceCopilotModal';
import { CropHealthModal } from './components/crop-health/CropHealthModal';
import { FarmStoreView } from './components/marketplace/FarmStoreView';
import { MarketplaceProvider } from './context/MarketplaceContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AuthModal } from './components/auth/AuthModal';
import {
  applyPartialCropUpdate,
  fetchCloudFarmActivities,
  loadCloudFarmProfile,
  loadLocalFarmProfile,
  persistCloudFarmProfile,
  persistPartialCropCloud,
  saveLocalFarmProfile,
} from './services/supabase/farmPersistenceService';
import {
  setActiveFarmWorkScope,
  hydrateFarmWorkFromCloud,
  clearProtectedFarmWorkMemory,
} from './services/memory/farmWorkService';
import { FarmProfile, Language, CropObservation } from './types';
import { useMarketplace } from './context/MarketplaceContext';
import { Mic, ArrowRight, Sprout } from 'lucide-react';

const DEFAULT_FARM_PROFILE: FarmProfile = {
  farmer: {
    name: 'Your Farm',
    village: 'Madanapalle',
    mandal: 'Madanapalle',
    district: 'Annamayya',
    state: 'Andhra Pradesh',
    farmLocation: 'Madanapalle North Block',
    coordinates: { lat: 13.556, lng: 78.501 },
    language: 'te',
  },
  farm: {
    area: '3.5',
    areaUnit: 'Acre',
    irrigationSource: 'Borewell',
    landType: 'Dryland/Open',
  },
  crop: {
    name: 'Groundnut',
    variety: 'Kadiri-6',
    sowingDate: '2026-08-01',
    stage: 'Pod Development',
    irrigationFrequency: 'Every 7-10 days',
  },
  conditions: {
    soilType: 'Red Loamy',
    soilMoisture: 'Adequate',
    lastIrrigation: 'Yesterday morning',
  },
};

const MainApp: React.FC = () => {
  const { isStoreActive } = useMarketplace();
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState<'landing' | 'onboarding' | 'workspace' | 'store'>('landing');
  const [workspaceInitialTab, setWorkspaceInitialTab] = useState<'plan' | 'sales'>('plan');
  const [activeLanguage, setActiveLanguage] = useState<Language>('te');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [farmProfile, setFarmProfile] = useState<FarmProfile | null>(() => loadLocalFarmProfile());

  useEffect(() => {
    if (farmProfile) {
      saveLocalFarmProfile(farmProfile, user?.id);
    }
  }, [farmProfile, user?.id]);

  // Restore saved cloud profile & Farm Memory on login; skip onboarding if profile is already complete
  useEffect(() => {
    if (!user?.id) return;
    loadCloudFarmProfile(user.id).then(async ({ profile, onboardingCompleted, farmId }) => {
      setActiveFarmWorkScope(user.id, farmId);
      const activities = await fetchCloudFarmActivities(user.id);
      if (activities.length > 0) {
        hydrateFarmWorkFromCloud(activities);
      }
      if (profile) {
        setFarmProfile(profile);
        setActiveLanguage(profile.farmer.language);
        if (onboardingCompleted && currentView === 'landing') {
          setCurrentView('workspace');
        }
      }
    });
  }, [user?.id]);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState<boolean>(false);
  const [isCropModalOpen, setIsCropModalOpen] = useState<boolean>(false);
  const [voiceInitialPrompt, setVoiceInitialPrompt] = useState<string>('');
  const [latestCropObservation, setLatestCropObservation] = useState<CropObservation | null>(null);

  const handleStartFarm = () => {
    setCurrentView('onboarding');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMyFarm = () => {
    if (!farmProfile) {
      setFarmProfile(DEFAULT_FARM_PROFILE);
    }
    setWorkspaceInitialTab('plan');
    setCurrentView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenMyStore = () => {
    if (!farmProfile) {
      setFarmProfile(DEFAULT_FARM_PROFILE);
    }
    setWorkspaceInitialTab('sales');
    setCurrentView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenStore = () => {
    setCurrentView('store');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTalkClick = () => {
    setIsVoiceModalOpen(true);
  };

  const handleCropClick = () => {
    setIsCropModalOpen(true);
  };

  const handleOnboardingComplete = (newProfile: FarmProfile) => {
    setFarmProfile(newProfile);
    setActiveLanguage(newProfile.farmer.language);
    if (user?.id) {
      persistCloudFarmProfile(user.id, newProfile, true);
    }
    setCurrentView('workspace');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateCrop = (newCropName: string) => {
    setFarmProfile((prev) => {
      const base = prev || DEFAULT_FARM_PROFILE;
      return applyPartialCropUpdate(base, { name: newCropName });
    });
    if (user?.id) {
      persistPartialCropCloud(user.id, { name: newCropName });
    }
  };

  const handleAfterLogout = () => {
    clearProtectedFarmWorkMemory();
    setFarmProfile(null);
    setLatestCropObservation(null);
    setCurrentView('landing');
  };

  // View: Onboarding Flow (Phase 2 Core Objective)
  if (currentView === 'onboarding') {
    return (
      <OnboardingFlow
        initialLanguage={activeLanguage}
        onExit={() => {
          setCurrentView('landing');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onComplete={handleOnboardingComplete}
      />
    );
  }

  // View: Phase 3 My Farm & Today's Farm Plan
  if (currentView === 'workspace') {
    return (
      <MyFarmView
        profile={farmProfile || DEFAULT_FARM_PROFILE}
        initialTab={workspaceInitialTab}
        onNavigateHome={() => {
          setCurrentView('landing');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onEditProfile={() => {
          setCurrentView('onboarding');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateToStore={handleOpenStore}
        onUpdateCrop={handleUpdateCrop}
      />
    );
  }

  // View: Farmer-to-Consumer Direct Farm Store
  if (currentView === 'store') {
    return (
      <FarmStoreView
        onNavigateToFarmerView={handleOpenMyFarm}
      />
    );
  }

  // Default View: Phase 1 Cinematic Landing Page
  return (
    <div className="min-h-screen bg-bg-app text-text-primary transition-colors duration-200 selection:bg-brand selection:text-text-inverse">
      
      {/* Navigation Bar */}
      <Navbar
        onStartFarm={handleStartFarm}
        onTalkClick={handleTalkClick}
        onMyFarmClick={handleOpenMyFarm}
        onFarmStoreClick={isStoreActive ? handleOpenMyStore : undefined}
        onAuthClick={() => setIsAuthModalOpen(true)}
      />

      {/* Main Content Flow */}
      <main id="main-content">
        <HeroSection
          onStartFarm={handleStartFarm}
          onTalkClick={handleTalkClick}
          onCropClick={handleCropClick}
        />
        <PhilosophySection />
        <CoreLoopSection />
        <FarmPlanSection />
        <VoiceSection />
        <DecisionSection />
      </main>

      {/* Final Call to Action & Footer */}
      <FinalCTA onStartFarm={handleStartFarm} onTalkClick={handleTalkClick} />

      {/* Mobile-First Sticky Thumb Zone Primary Action Bar */}
      <aside
        className="md:hidden fixed bottom-0 left-0 right-0 p-3 z-40 bg-surface-1/95 backdrop-blur-md border-t border-border-strong shadow-modal"
        aria-label="Mobile Primary Action Bar"
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTalkClick}
            className="w-12 h-12 shrink-0 rounded-full bg-surface-2 border border-border-strong flex items-center justify-center text-brand hover:border-brand active:scale-95 transition-all"
            aria-label="Talk to KisanAI via Voice"
          >
            <Mic className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={handleStartFarm}
            className="flex-1 py-3 px-4 rounded-full font-ui text-xs font-bold uppercase tracking-wider bg-brand text-text-inverse flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all"
          >
            <Sprout className="w-4 h-4" />
            <span>Start Your Farm Setup</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>

      {/* Voice-First Experience Modal (Phase 4 Reusable Central Experience) */}
      <VoiceCopilotModal
        isOpen={isVoiceModalOpen}
        onClose={() => {
          setIsVoiceModalOpen(false);
          setVoiceInitialPrompt('');
        }}
        profile={farmProfile || DEFAULT_FARM_PROFILE}
        initialPrompt={voiceInitialPrompt}
        activeObservation={latestCropObservation}
      />

      {/* Crop Health Analysis Modal (Phase 5 Reusable Central Experience) */}
      <CropHealthModal
        isOpen={isCropModalOpen}
        onClose={() => setIsCropModalOpen(false)}
        profile={farmProfile || DEFAULT_FARM_PROFILE}
        onOpenVoiceWithPrompt={(promptText) => {
          setVoiceInitialPrompt(promptText || '');
          setIsCropModalOpen(false);
          setIsVoiceModalOpen(true);
        }}
        onSaveObservation={(obs) => {
          setLatestCropObservation(obs);
        }}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAfterLogout={handleAfterLogout}
      />

    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <MarketplaceProvider>
        <MainApp />
      </MarketplaceProvider>
    </AuthProvider>
  );
};
