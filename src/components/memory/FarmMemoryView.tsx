import React, { useState } from 'react';
import {
  FarmProfile,
  CropObservation,
  CropComparisonResult,
  DecisionRecommendation,
  SimulationHistoryItem,
  FarmMemoryEvent,
  MemoryEventType,
} from '../../types';
import { BookOpen, Mic, X } from 'lucide-react';
import { getFarmMemoryData } from './memoryData';
import { MemorySummaryBar } from './MemorySummaryBar';
import { LearningLoopStrip } from './LearningLoopStrip';
import { MemoryFilterBar } from './MemoryFilterBar';
import { MemoryTimeline } from './MemoryTimeline';
import { MemoryEventDetailDrawer } from './MemoryEventDetailDrawer';
import { MemoryLearningsCard } from './MemoryLearningsCard';

interface FarmMemoryViewProps {
  profile?: FarmProfile | null;
  latestObservation?: CropObservation | null;
  comparisonResult?: CropComparisonResult | null;
  latestDecision?: DecisionRecommendation | null;
  simHistory?: SimulationHistoryItem[] | null;
  recordedMarketAction?: string | null;
  onOpenCropCamera?: () => void;
  onOpenDecisionEngine?: () => void;
  onOpenSimulator?: () => void;
  onOpenVoiceWithPrompt?: (prompt: string) => void;
  onClose?: () => void;
}

export const FarmMemoryView: React.FC<FarmMemoryViewProps> = ({
  profile,
  latestObservation,
  comparisonResult,
  latestDecision,
  simHistory,
  recordedMarketAction,
  onOpenCropCamera,
  onOpenDecisionEngine,
  onOpenSimulator,
  onOpenVoiceWithPrompt,
  onClose,
}) => {
  const [completedActions, setCompletedActions] = useState<Record<string, { completedAt: string }>>({});
  const [activeFilter, setActiveFilter] = useState<MemoryEventType | 'ALL'>('ALL');
  const [selectedEvent, setSelectedEvent] = useState<FarmMemoryEvent | null>(null);

  const { events, summary } = getFarmMemoryData(
    profile,
    latestObservation,
    comparisonResult,
    latestDecision,
    simHistory,
    completedActions,
    recordedMarketAction
  );

  const handleActionComplete = (eventId: string) => {
    setCompletedActions((prev) => ({
      ...prev,
      [eventId]: { completedAt: 'Today, ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
    }));
  };

  const handleOpenOriginalModule = (event: FarmMemoryEvent) => {
    if (event.type === 'OBSERVATION' || event.type === 'FOLLOW_UP') {
      if (onOpenCropCamera) onOpenCropCamera();
    } else if (event.type === 'DECISION') {
      if (onOpenDecisionEngine) onOpenDecisionEngine();
    } else if (event.type === 'SIMULATION') {
      if (onOpenSimulator) onOpenSimulator();
    } else {
      if (onOpenDecisionEngine) onOpenDecisionEngine();
    }
  };

  // Filter events
  const filteredEvents = activeFilter === 'ALL'
    ? events
    : events.filter((e) => e.type === activeFilter);

  // Compute filter counts
  const counts: Record<string, number> = { ALL: events.length };
  events.forEach((e) => {
    counts[e.type] = (counts[e.type] || 0) + 1;
  });

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6 py-2">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-6 h-6 text-brand" />
            <h2 className="text-xl md:text-2xl font-serif font-bold tracking-tight text-text-primary">
              Farm History & Decision Timeline
            </h2>
          </div>
          <p className="text-xs md:text-sm text-text-secondary mt-0.5">
            See how your decisions and KisanAI recommendations changed your farm over time.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onOpenVoiceWithPrompt && (
            <button
              onClick={() => onOpenVoiceWithPrompt("Explain yesterday's irrigation decision and today's recovery.")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-brand/30 bg-brand/10 text-brand text-xs font-semibold hover:bg-brand/20 transition-all"
            >
              <Mic className="w-3.5 h-3.5" />
              <span>Ask About Timeline</span>
            </button>
          )}

          {onClose && (
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl border border-border-subtle bg-surface-muted text-text-secondary text-xs font-medium hover:text-text-primary transition-colors inline-flex items-center gap-1.5"
            >
              <span>Close</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 1. Agricultural Learning Loop Progress */}
      <LearningLoopStrip />

      {/* 2. Top Summary Bar with 4 Metrics */}
      <MemorySummaryBar summary={summary} />

      {/* 3. Filter Segmented Controls */}
      <div className="pt-2">
        <MemoryFilterBar
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          counts={counts}
        />
      </div>

      {/* 4. Editorial Archive 2-Column (Desktop) / Stacked (Mobile) Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Connected Timeline (8 Cols on Desktop) */}
        <div className="lg:col-span-7 space-y-6">
          <MemoryTimeline
            events={filteredEvents}
            selectedEventId={selectedEvent?.id}
            onSelectEvent={setSelectedEvent}
            onActionComplete={handleActionComplete}
            onOpenDetail={handleOpenOriginalModule}
          />
        </div>

        {/* Right Column: Selected Detail Drawer + AI Learning Card (5 Cols on Desktop) */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">
          <MemoryEventDetailDrawer
            event={selectedEvent || events[0]}
            onOpenOriginalModule={handleOpenOriginalModule}
            onClose={() => setSelectedEvent(null)}
          />

          <MemoryLearningsCard />
        </div>
      </div>
    </div>
  );
};
