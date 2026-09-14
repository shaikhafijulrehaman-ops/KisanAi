import React, { useState } from 'react';
import { Mic, X, Volume2, Sparkles, MessageSquare } from 'lucide-react';
import { FarmProfile } from '../../types';

interface VoicePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: FarmProfile;
}

const SAMPLE_QUESTIONS: Record<string, string[]> = {
  te: [
    'టమోటా ఆకులపై పసుపు మచ్చలు కనిపిస్తున్నాయి, ఏం పిచికారీ చేయాలి?',
    'వర్షం పడే అవకాశం ఉంది కదా, ఇవాళ నీరు పెట్టవచ్చా?',
    'మదనపల్లె మార్కెట్లో ఇవాళ టమోటా ధర ఎంత ఉంది?',
  ],
  hi: [
    'टमाटर के पत्तों पर पीले धब्बे दिख रहे हैं, क्या छिड़काव करें?',
    'बारिश की संभावना है, क्या आज सिंचाई करनी चाहिए?',
    'आज की मंडी में टमाटर का भाव क्या चल रहा है?',
  ],
  ta: [
    'தக்காளி இலைகளில் மஞ்சள் புள்ளிகள் உள்ளன, என்ன தெளிக்க வேண்டும்?',
    'மழை வரும் வாய்ப்பு உள்ளது, இன்று நீர் பாய்ச்சலாமா?',
    'இன்றைய மார்க்கெட்டில் தக்காளி விலை என்ன?',
  ],
  kn: [
    'ಟೊಮ್ಯಾಟೊ ಎಲೆಗಳಲ್ಲಿ ಹಳದಿ ಕಲೆಗಳಿವೆ, ಯಾವ ಔಷಧಿ ಸಿಂಪಡಿಸಬೇಕು?',
    'ಮಳೆ ಬರುವ ಸಂಭವವಿದೆ, ಇಂದು ನೀರು ಹಾಯಿಸಬೇಕೇ?',
    'ಇಂದಿನ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಟೊಮ್ಯಾಟೊ ದರ ಎಷ್ಟು?',
  ],
  mr: [
    'टोमॅटोच्या पानांवर पिवळे डाग पडले आहेत, काय फवारावे?',
    'पावसाची शक्यता आहे, आज पाणी द्यावे का?',
    'आजच्या बाजारात टोमॅटोचा भाव काय आहे?',
  ],
  en: [
    'Yellow spots on lower tomato leaves, what should I spray?',
    'Rain is expected in 48 hours, should I irrigate today?',
    'What is the current tomato price at the nearest mandi?',
  ],
};

const LANGUAGE_LABELS: Record<string, string> = {
  te: 'తెలుగు (Telugu)',
  hi: 'हिन्दी (Hindi)',
  en: 'English',
  ta: 'தமிழ் (Tamil)',
  kn: 'ಕನ್ನಡ (Kannada)',
  mr: 'मराठी (Marathi)',
};

export const VoicePreviewModal: React.FC<VoicePreviewModalProps> = ({ isOpen, onClose, profile }) => {
  const [isListening, setIsListening] = useState(false);
  const langKey = profile.farmer.language || 'en';
  const questions = SAMPLE_QUESTIONS[langKey] || SAMPLE_QUESTIONS['en'];
  const langLabel = LANGUAGE_LABELS[langKey] || 'English';

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-modal-title"
    >
      <div className="relative w-full max-w-lg bg-surface-1 border border-border-medium rounded-3xl p-6 md:p-8 shadow-2xl space-y-6 overflow-hidden">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-text-muted hover:text-text-primary hover:bg-surface-2 transition-colors"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Tag */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand/10 border border-brand/25 text-brand text-xs font-mono font-semibold">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Voice-First Copilot • Real-time Speech</span>
          </div>
          <h2 id="voice-modal-title" className="font-editorial text-2xl sm:text-3xl font-semibold text-text-primary">
            Talk to KisanAI
          </h2>
          <p className="text-xs text-text-secondary font-ui">
            Configured for <strong className="text-text-primary">{langLabel}</strong> voice interaction.
          </p>
        </div>

        {/* Big Mic Interaction Center */}
        <div className="flex flex-col items-center justify-center py-6 space-y-4">
          <div className="relative flex items-center justify-center">
            {isListening && (
              <>
                <span className="absolute w-32 h-32 rounded-full bg-brand/20 animate-ping" />
                <span className="absolute w-24 h-24 rounded-full bg-brand/30 animate-pulse" />
              </>
            )}
            <button
              type="button"
              onClick={() => setIsListening(!isListening)}
              className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all transform active:scale-95 ${
                isListening
                  ? 'bg-red-500 text-white shadow-red-500/40 ring-4 ring-red-400/30'
                  : 'bg-brand text-white hover:bg-brand-hover shadow-brand/30 hover:scale-105'
              }`}
              aria-label={isListening ? 'Stop listening' : 'Start listening'}
            >
              <Mic className="w-8 h-8" />
            </button>
          </div>

          <div className="text-center space-y-1">
            <div className="text-sm font-semibold font-ui text-text-primary">
              {isListening ? 'Listening in your voice...' : 'Tap the microphone to speak'}
            </div>
            <div className="text-xs font-mono text-text-muted">
              {isListening ? 'Speak naturally in Telugu, Hindi or English' : 'Voice-first for hands-free field use'}
            </div>
          </div>
        </div>

        {/* Suggested Voice Queries in Farmer's Language */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-mono text-text-muted">
            <MessageSquare className="w-3.5 h-3.5 text-brand" aria-hidden="true" />
            <span>Example questions you can ask:</span>
          </div>
          <div className="space-y-2">
            {questions.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setIsListening(true)}
                className="w-full text-left p-3 rounded-xl bg-surface-2/60 hover:bg-surface-2 border border-border-subtle hover:border-brand/40 text-xs font-ui text-text-primary transition-all flex items-start gap-2 group"
              >
                <Volume2 className="w-3.5 h-3.5 text-brand shrink-0 mt-0.5 group-hover:scale-110 transition-transform" aria-hidden="true" />
                <span className="flex-1 italic">"{q}"</span>
              </button>
            ))}
          </div>
        </div>

        {/* Architecture Note */}
        <div className="p-3 rounded-xl bg-surface-sunken border border-border-subtle text-[11px] font-mono text-text-muted flex items-center justify-between">
          <span>Target Architecture: Indic Conformer + Llama 3</span>
          <span className="text-brand font-semibold">Offline Capable</span>
        </div>
      </div>
    </div>
  );
};
