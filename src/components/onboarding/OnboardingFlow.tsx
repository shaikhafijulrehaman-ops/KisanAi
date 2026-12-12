import React, { useState } from 'react';
import { FarmProfile, OnboardingStep, Language } from '../../types';
import { OnboardingShell } from './OnboardingShell';
import { ProgressIndicator } from './ProgressIndicator';
import { StepNavigation } from './StepNavigation';
import { Screen1Language } from './Screen1Language';
import { Screen2FarmerWelcome } from './Screen2FarmerWelcome';
import { Screen3FarmBasics } from './Screen3FarmBasics';
import { Screen4CropInfo } from './Screen4CropInfo';
import { Screen5IrrigationStage } from './Screen5IrrigationStage';
import { Screen6Conditions } from './Screen6Conditions';
import { Screen7Review } from './Screen7Review';
import { Screen8FarmCreated } from './Screen8FarmCreated';

interface OnboardingFlowProps {
  initialLanguage?: Language;
  onExit: () => void;
  onComplete: (profile: FarmProfile) => void;
}

const STEP_EDITORIAL_CONTENT: Record<OnboardingStep, { title: string; quote: string; image: string }> = {
  language: {
    title: "Speaking the Farmer's Native Dialect",
    quote: "When advice is in your mother tongue, decisions are faster and uncertainty disappears.",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=80"
  },
  farmer: {
    title: "Rooted in Your Village and Soil",
    quote: "Every acre has a guardian. Every village has a voice. We calibrate to your local micro-climate.",
    image: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1000&q=80"
  },
  farm: {
    title: "Water and Land Stewardship",
    quote: "Knowing your exact acreage and borewell status enables liter-by-liter pump optimization.",
    image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1000&q=80"
  },
  crop: {
    title: "Nurturing This Season's Harvest",
    quote: "Whether hybrid tomatoes or drought-tolerant paddy, variety dictates water potential.",
    image: "https://images.unsplash.com/photo-1592417817098-8f3d6910985b?auto=format&fit=crop&w=1000&q=80"
  },
  irrigation: {
    title: "The Physiological Growth Cycle",
    quote: "A flowering vine requires gentler moisture than vegetative green growth. We prevent blossom drop.",
    image: "https://images.unsplash.com/photo-1574943320219-553eb213f72d?auto=format&fit=crop&w=1000&q=80"
  },
  conditions: {
    title: "Optional Ground Truth",
    quote: "Never worry if you don't know technical clay metrics. We cross-check with satellite scans.",
    image: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1000&q=80"
  },
  review: {
    title: "Verify Before We Calibrate",
    quote: "Confidence is knowing why before deciding what. Review your farm context with complete transparency.",
    image: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=1000&q=80"
  },
  created: {
    title: "Your Farm Copilot Is Online",
    quote: "Observation, understanding, simulation, decision, action, and continuous learning begin today.",
    image: "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=1000&q=80"
  }
};

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialLanguage = 'te',
  onExit,
  onComplete,
}) => {
  const [currentStep, setCurrentStep] = useState<OnboardingStep>('language');
  const [profile, setProfile] = useState<FarmProfile>({
    farmer: {
      name: '',
      village: '',
      mandal: '',
      district: '',
      state: 'Andhra Pradesh',
      farmLocation: '',
      language: initialLanguage,
    },
    farm: {
      area: '2.5',
      areaUnit: 'Acre',
      irrigationSource: 'Borewell',
      landType: 'Plain',
    },
    crop: {
      name: 'Tomato',
      variety: 'US-440 Hybrid',
      sowingDate: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      stage: 'Flowering',
      irrigationFrequency: 'Every 2-3 days',
    },
    conditions: {
      soilType: 'Loamy',
      soilMoisture: 'Normal',
      lastIrrigation: 'Yesterday',
    },
  });

  const updateFarmer = (field: keyof FarmProfile['farmer'], value: any) => {
    setProfile(prev => ({
      ...prev,
      farmer: { ...prev.farmer, [field]: value }
    }));
  };

  const updateFarmerBatch = (patch: Partial<FarmProfile['farmer']>) => {
    setProfile(prev => ({
      ...prev,
      farmer: { ...prev.farmer, ...patch }
    }));
  };

  const updateFarm = <K extends keyof FarmProfile['farm']>(field: K, value: FarmProfile['farm'][K]) => {
    setProfile(prev => ({
      ...prev,
      farm: { ...prev.farm, [field]: value }
    }));
  };

  const updateCrop = <K extends keyof FarmProfile['crop']>(field: K, value: FarmProfile['crop'][K]) => {
    setProfile(prev => ({
      ...prev,
      crop: { ...prev.crop, [field]: value }
    }));
  };

  const updateConditions = <K extends keyof FarmProfile['conditions']>(field: K, value: FarmProfile['conditions'][K]) => {
    setProfile(prev => ({
      ...prev,
      conditions: { ...prev.conditions, [field]: value }
    }));
  };

  // Step Validation logic
  const canContinue = (): { valid: boolean; reason?: string } => {
    if (currentStep === 'farmer') {
      if (!profile.farmer.name.trim()) {
        return { valid: false, reason: 'Please enter your name.' };
      }
      if (!profile.farmer.village.trim()) {
        return { valid: false, reason: 'Please enter your village.' };
      }
      if (!profile.farmer.district.trim()) {
        return { valid: false, reason: 'Please enter your district.' };
      }
    }
    if (currentStep === 'farm') {
      if (!profile.farm.area || parseFloat(profile.farm.area) <= 0) {
        return { valid: false, reason: 'Please enter a valid farm size.' };
      }
      if (!profile.farm.irrigationSource) {
        return { valid: false, reason: 'Please select an irrigation source.' };
      }
    }
    if (currentStep === 'crop') {
      if (!profile.crop.name.trim()) {
        return { valid: false, reason: 'Please choose or specify a crop.' };
      }
    }
    return { valid: true };
  };

  const handleNext = () => {
    const check = canContinue();
    if (!check.valid) return;

    if (currentStep === 'language') setCurrentStep('farmer');
    else if (currentStep === 'farmer') setCurrentStep('farm');
    else if (currentStep === 'farm') setCurrentStep('crop');
    else if (currentStep === 'crop') setCurrentStep('irrigation');
    else if (currentStep === 'irrigation') setCurrentStep('conditions');
    else if (currentStep === 'conditions') setCurrentStep('review');
    else if (currentStep === 'review') setCurrentStep('created');
  };

  const handleBack = () => {
    if (currentStep === 'farmer') setCurrentStep('language');
    else if (currentStep === 'farm') setCurrentStep('farmer');
    else if (currentStep === 'crop') setCurrentStep('farm');
    else if (currentStep === 'irrigation') setCurrentStep('crop');
    else if (currentStep === 'conditions') setCurrentStep('irrigation');
    else if (currentStep === 'review') setCurrentStep('conditions');
    else if (currentStep === 'language') onExit();
  };

  const validation = canContinue();
  const editorial = STEP_EDITORIAL_CONTENT[currentStep] || STEP_EDITORIAL_CONTENT.language;

  // Step 8: "Farm Created" has dedicated layout
  if (currentStep === 'created') {
    return (
      <OnboardingShell
        currentLanguage={profile.farmer.language}
        onExit={onExit}
        editorialTitle={editorial.title}
        editorialQuote={editorial.quote}
        editorialImage={editorial.image}
        stepBadge="Farm Profile Active"
      >
        <Screen8FarmCreated
          profile={profile}
          onEnterFarm={() => onComplete(profile)}
          onExploreLanding={onExit}
        />
      </OnboardingShell>
    );
  }

  return (
    <OnboardingShell
      currentLanguage={profile.farmer.language}
      onExit={onExit}
      editorialTitle={editorial.title}
      editorialQuote={editorial.quote}
      editorialImage={editorial.image}
      stepBadge={`Step ${currentStep.toUpperCase()}`}
    >
      <div className="space-y-6">
        {/* Progress Tracker */}
        <ProgressIndicator currentStep={currentStep} />

        {/* Step Views */}
        <div className="min-h-[300px]">
          {currentStep === 'language' && (
            <Screen1Language
              selectedLanguage={profile.farmer.language}
              onSelectLanguage={(lang) => updateFarmer('language', lang)}
            />
          )}

          {currentStep === 'farmer' && (
            <Screen2FarmerWelcome
              farmer={profile.farmer}
              onChange={updateFarmer}
              onBatchChange={updateFarmerBatch}
              language={profile.farmer.language}
            />
          )}

          {currentStep === 'farm' && (
            <Screen3FarmBasics
              farm={profile.farm}
              onChange={updateFarm}
            />
          )}

          {currentStep === 'crop' && (
            <Screen4CropInfo
              crop={profile.crop}
              onChange={updateCrop}
            />
          )}

          {currentStep === 'irrigation' && (
            <Screen5IrrigationStage
              crop={profile.crop}
              onChange={updateCrop}
            />
          )}

          {currentStep === 'conditions' && (
            <Screen6Conditions
              conditions={profile.conditions}
              onChange={updateConditions}
            />
          )}

          {currentStep === 'review' && (
            <Screen7Review
              profile={profile}
              onEditStep={(step) => setCurrentStep(step)}
            />
          )}
        </div>

        {/* Step Navigation Controls */}
        <StepNavigation
          onContinue={handleNext}
          onBack={handleBack}
          canContinue={validation.valid}
          continueDisabledMessage={validation.reason}
          continueLabel={currentStep === 'review' ? 'Create My Farm' : 'Continue'}
          showBack={true}
        />
      </div>
    </OnboardingShell>
  );
};
