import {
  FarmProfile,
  CropObservation,
  CropComparisonResult,
  DecisionRecommendation,
  SimulationHistoryItem,
  FarmMemoryEvent,
  MemorySummary,
} from '../../types';

/**
 * Builds the derived Farm Memory timeline from live session state + deterministic demo baseline.
 * Clearly connects: Observation -> Decision -> Action -> Follow-up -> Outcome -> Learn.
 * In Phase 9, incorporates market decision economics events without assuming farmer actions.
 */
export function getFarmMemoryData(
  profile?: FarmProfile | null,
  latestObservation?: CropObservation | null,
  comparisonResult?: CropComparisonResult | null,
  decision?: DecisionRecommendation | null,
  simHistory?: SimulationHistoryItem[] | null,
  completedActions: Record<string, { completedAt: string }> = {},
  recordedMarketAction?: string | null
): { events: FarmMemoryEvent[]; summary: MemorySummary } {
  const cropName = profile?.crop.name || 'Crop';

  // Base deterministic demo timeline events (clearly labeled demo historical record)
  const defaultEvents: FarmMemoryEvent[] = [
    // 1. Yesterday Observation
    {
      id: 'mem-obs-yesterday',
      timestamp: '2026-09-11T16:20:00',
      dateGroup: 'YESTERDAY',
      timeLabel: 'Yesterday · 4:20 PM',
      type: 'OBSERVATION',
      title: 'Crop Stress Detected',
      summary: 'Camera scan of Plot B foliage detected early chlorosis and minor irregular leaf margins.',
      crop: cropName,
      source: 'camera',
      relatedObservationId: 'obs-yesterday-1',
      severity: 'Moderate',
      confidence: 81,
      badge: 'MODERATE STRESS',
      metadata: {
        condition: 'Early Leaf Chlorosis & Minor Blight Signs',
        symptoms: 'Yellowing leaf margins, small irregular spots on lower canopy',
        nextStep: 'Continue monitoring; hold spray intervention',
      },
    },

    // 2. Yesterday Decision
    {
      id: 'mem-dec-yesterday',
      timestamp: '2026-09-11T16:25:00',
      dateGroup: 'YESTERDAY',
      timeLabel: 'Yesterday · 4:25 PM',
      type: 'DECISION',
      title: 'KisanAI Recommendation: WAIT 12 HOURS',
      summary: 'Root zone moisture was adequate and evening radar indicated 60% probability of rain. Recommended holding irrigation to preserve pump power and prevent leaf humidity compounding.',
      crop: cropName,
      source: 'copilot',
      relatedDecisionId: 'dec-yesterday-1',
      confidence: 78,
      badge: 'WAIT',
      metadata: {
        recommendation: 'WAIT 12 HOURS',
        why: 'Moisture remains sufficient in root zone and rain probability is favorable.',
        whyNot: 'Immediate pump run expends ~4,200L borewell reserves and elevates overnight foliage humidity.',
      },
    },

    // 3. Yesterday Simulation
    {
      id: 'mem-sim-yesterday',
      timestamp: '2026-09-11T16:27:00',
      dateGroup: 'YESTERDAY',
      timeLabel: 'Yesterday · 4:27 PM',
      type: 'SIMULATION',
      title: 'What-If Simulation: Irrigate Now vs Wait 12 Hours',
      summary: 'Farmer tested Option A (Irrigate Immediately) against Option B (Wait 12 Hours). Compared ₹490 pump cost and 4,200L water against potential evening rainfall.',
      crop: cropName,
      source: 'simulator',
      relatedSimulationId: 'irrigation',
      confidence: 78,
      badge: 'EXPLORED',
      metadata: {
        scenarioTitle: 'Irrigation Timing',
        selectedOption: 'Wait 12 Hours',
        recommendedOption: 'Wait 12 Hours',
        aligned: true,
      },
    },

    // 4. Yesterday Farmer Action
    {
      id: 'mem-act-yesterday',
      timestamp: '2026-09-11T16:42:00',
      dateGroup: 'YESTERDAY',
      timeLabel: 'Yesterday · 4:42 PM',
      type: 'ACTION',
      title: 'Farmer Action: Waited Before Irrigation',
      summary: 'Farmer decided to hold the irrigation pump cycle until morning inspection.',
      crop: cropName,
      source: 'farmer',
      badge: 'COMPLETED',
      farmerAction: {
        id: 'action-hold-pump',
        title: 'Hold morning pump cycle',
        description: 'Keep the borewell pump off until soil check next morning.',
        status: completedActions['mem-act-yesterday'] ? 'completed' : 'completed',
        completedAt: completedActions['mem-act-yesterday']?.completedAt || 'Yesterday, 4:42 PM',
        targetDecisionId: 'mem-dec-yesterday',
      },
    },

    // 5. Today Follow-up Observation
    {
      id: 'mem-obs-today',
      timestamp: '2026-09-12T08:30:00',
      dateGroup: 'TODAY',
      timeLabel: 'Today · 8:30 AM',
      type: 'FOLLOW_UP',
      title: 'Follow-up Foliar Inspection',
      summary: 'New leaf scan uploaded. Comparing with yesterday shows lower visible chlorosis and contained lesion borders.',
      crop: cropName,
      source: 'camera',
      relatedObservationId: latestObservation?.id || 'obs-today-1',
      severity: 'Low',
      confidence: 84,
      badge: 'IMPROVING',
      outcome: {
        status: 'improving',
        headline: 'Condition Appears Improving',
        details: 'Visible yellowing decreased by ~24%. No new water-soaked margins observed.',
        cautiousNote: 'Based on available optical canopy observations under daylight.',
      },
    },

    // 6. Today Outcome
    {
      id: 'mem-out-today',
      timestamp: '2026-09-12T08:35:00',
      dateGroup: 'TODAY',
      timeLabel: 'Today · 8:35 AM',
      type: 'OUTCOME',
      title: 'Observed Trajectory: Improving Post-Monitoring',
      summary: 'The latest observation appears improved compared with the previous one after following the monitoring-first decision.',
      crop: cropName,
      source: 'system',
      badge: 'STABLE RECOVERY',
      outcome: {
        status: 'improving',
        headline: 'Crop Condition Appears Improved',
        details: 'Foliar recovery observed without premature fungicide expense or soil over-saturation.',
        cautiousNote: 'The latest observation appears improved after the previous monitoring decision. Not a deterministic causal proof.',
      },
    },

    // 7. Today Market Decision Economics (Phase 9 Integration)
    {
      id: 'mem-mkt-today',
      timestamp: '2026-09-12T11:15:00',
      dateGroup: 'TODAY',
      timeLabel: 'Today · 11:15 AM',
      type: 'SIMULATION',
      title: 'Market Decision Economics: Sell Today vs Wait 3 Days',
      summary: 'Simulated 480kg crate lot economics. Evaluated immediate cash (₹11,270 net) against weekend demand (+₹1,000 potential upside, ₹12,270 net with quality-loss exposure).',
      crop: cropName,
      source: 'simulator',
      relatedSimulationId: 'market',
      confidence: 72,
      badge: 'DECISION EXPLORED',
      metadata: {
        scenario: 'Sell Today vs Wait 3 Days',
        cropLot: `${cropName} 480kg`,
        gateToday: '₹24/kg',
        assumedWeekend: '₹27/kg',
        status: recordedMarketAction ? `Farmer recorded: ${recordedMarketAction}` : 'Recommendation shown • Action not recorded'
      },
    },
  ];

  // If farmer explicitly recorded a market decision action, add a concrete action card
  if (recordedMarketAction) {
    defaultEvents.push({
      id: 'mem-mkt-act-today',
      timestamp: '2026-09-12T11:20:00',
      dateGroup: 'TODAY',
      timeLabel: 'Today · 11:20 AM',
      type: 'ACTION',
      title: `Farmer Action: ${recordedMarketAction}`,
      summary: `Farmer explicitly recorded their selling decision in session memory. Status: ${recordedMarketAction}.`,
      crop: cropName,
      source: 'farmer',
      badge: 'RECORDED',
      farmerAction: {
        id: 'action-market-decision',
        title: recordedMarketAction,
        description: 'Explicit choice recorded by farmer in What-If Simulator.',
        status: 'completed',
        completedAt: 'Today, 11:20 AM',
        targetDecisionId: 'mem-mkt-today'
      }
    });
  }

  // If farmer actively checked crop in session (Phase 5), dynamically update or add live session events
  if (latestObservation) {
    const isLiveImproved = comparisonResult?.status === 'improving' || latestObservation.severity === 'Low';
    defaultEvents[4].title = `Live Follow-up: ${latestObservation.condition}`;
    defaultEvents[4].summary = latestObservation.whyMatters || defaultEvents[4].summary;
    defaultEvents[4].confidence = latestObservation.confidence;
    defaultEvents[4].severity = latestObservation.severity;
    defaultEvents[4].timeLabel = 'Today · ' + latestObservation.timeLabel;
    defaultEvents[4].badge = isLiveImproved ? 'IMPROVING' : 'MONITORING';

    if (defaultEvents[4].outcome) {
      defaultEvents[4].outcome.headline = comparisonResult?.headline || (isLiveImproved ? 'Condition Appears Improving' : 'Monitoring Symptoms');
      defaultEvents[4].outcome.details = comparisonResult?.summary || latestObservation.nextStep;
    }
  }

  // If live session decision is present, integrate its recommendation and confidence
  if (decision) {
    defaultEvents[1].title = `KisanAI Recommendation: ${decision.recommendation}`;
    defaultEvents[1].confidence = decision.confidence;
    if (defaultEvents[1].metadata) {
      defaultEvents[1].metadata.recommendation = decision.recommendation;
      defaultEvents[1].metadata.why = decision.why;
      defaultEvents[1].metadata.whyNot = decision.whyNot;
    }
  }

  // If live session simulation history is present, integrate the latest simulation
  if (simHistory && simHistory.length > 0) {
    const latestSim = simHistory[simHistory.length - 1];
    defaultEvents[2].title = `What-If Simulation: ${latestSim.scenarioTitle}`;
    if (defaultEvents[2].metadata) {
      defaultEvents[2].metadata.selectedOption = latestSim.selectedOptionName;
      defaultEvents[2].metadata.recommendedOption = latestSim.recommendedOptionName;
      defaultEvents[2].metadata.aligned = latestSim.alignedWithAI;
    }
  }

  // Integrate Marketplace Events (Phase 11: Permission-Based Farmer Store)
  try {
    const savedListingStr = typeof localStorage !== 'undefined' ? localStorage.getItem('kisanai_farmer_listing') : null;
    if (savedListingStr) {
      const listing = JSON.parse(savedListingStr);
      if (listing.farmerPermissionGranted && listing.status !== 'REMOVED') {
        defaultEvents.push({
          id: 'mem-mkt-listing-published',
          timestamp: listing.permissionGrantedAt || '2026-09-12T11:45:00',
          dateGroup: 'TODAY',
          timeLabel: 'Today · 11:45 AM',
          type: 'LISTING_PUBLISHED',
          title: 'Store Listing Authorized by Farmer',
          summary: `Farmer granted explicit permission to publish ${listing.cropName} (${listing.variety}) to KisanAI Direct Farm Store at ₹${listing.pricePerKg}/kg with authentic "Farm Fresh / Farmer Listed" trust badge.`,
          crop: listing.cropName,
          source: 'farmer',
          confidence: listing.harvestConfidence || 86,
          badge: 'STORE LISTED',
          metadata: {
            crop: listing.cropName,
            price: `₹${listing.pricePerKg}/kg`,
            initialBatch: `${listing.initialStockKg} kg`,
            trustBadge: listing.listingType,
            permissionStatus: 'Explicit Consent Verified',
          },
        });

        if (listing.soldStockKg > 0) {
          defaultEvents.push({
            id: 'mem-mkt-sale-completed',
            timestamp: new Date().toISOString(),
            dateGroup: 'TODAY',
            timeLabel: 'Today · Live Sync',
            type: 'SALE',
            title: `Direct Batch Purchase: ${listing.soldStockKg} kg Sold`,
            summary: `Customer batch order placed through KisanAI direct store. Remaining inventory automatically synced to ${listing.availableStockKg} kg. Direct farm payment credited without intermediary commission.`,
            crop: listing.cropName,
            source: 'system',
            confidence: 100,
            badge: 'SALE CONFIRMED',
            metadata: {
              crop: listing.cropName,
              quantitySold: `${listing.soldStockKg} kg`,
              revenueGenerated: `₹${listing.soldStockKg * listing.pricePerKg}`,
              remainingStock: `${listing.availableStockKg} kg`,
            },
          });
        }
      }
    }
  } catch (e) {
    // Ignore localStorage parse error
  }

  // Summary Metrics
  const summary: MemorySummary = {
    periodLabel: 'Last 7 Days',
    observationCount: latestObservation ? 4 : 3,
    decisionCount: decision ? 3 : 2,
    actionCompletedCount: 1 + Object.keys(completedActions).length + (recordedMarketAction ? 1 : 0),
    followUpCount: latestObservation ? 3 : 2,
    currentTrend: 'improving',
    farmStoryHeadline: 'Your Tomato Crop Is Showing Positive Recovery',
    farmStorySummary: 'Your tomato crop was observed with moderate stress yesterday. After a monitoring-first decision and holding pump expenditure, today’s follow-up image appears improved. Market economics and direct farmer store integrated.',
  };

  return { events: defaultEvents, summary };
}
