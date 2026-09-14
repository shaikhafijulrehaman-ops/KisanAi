import { ActiveFarmContext, AnswerTrace, Language } from '../../types';
import { extractAgriculturalConcepts, ConceptExtractionResult } from './conceptMatcher';
import { classifyAgriculturalTopic, TopicClassificationResult } from './topicClassifier';
import { classifyQuestionType, RecognizedQuestionType } from './questionTypeClassifier';
import { resolveAgriculturalDecision, resolveCropObservationDecision, ResolvedKnowledgeDecision } from './knowledgeResolver';
import { AIResponsePayload } from './aiService';

export interface ConceptPipelineTrace {
  extraction: ConceptExtractionResult;
  topicClassification: TopicClassificationResult;
  questionType: RecognizedQuestionType;
  resolution: ResolvedKnowledgeDecision;
  answerTrace: AnswerTrace;
}

/**
 * End-to-end Concept Recognition & Agronomic Knowledge Pipeline
 * Shared identically between Voice Copilot and Text Copilot.
 */
export function buildConceptAwareResponse(
  queryText: string,
  activeFarmContext: ActiveFarmContext,
  requestedLanguage: Language
): { response: AIResponsePayload; trace: ConceptPipelineTrace } {
  const activeCrop = activeFarmContext.cropName || 'Tomato';

  // Step 1: Concept Extraction & Language Normalization
  const extraction = extractAgriculturalConcepts(queryText, activeCrop);

  // Determine effective language (detected when confident, otherwise user's selected UI language)
  const effectiveLanguage = (extraction.confidence > 0.85 && extraction.detectedLanguage)
    ? extraction.detectedLanguage
    : requestedLanguage;

  // Step 2: Multi-Topic & Subtopic Classification
  const topicRes = classifyAgriculturalTopic(extraction, queryText);

  // Step 3: Question-Type Taxonomy Classification
  const qType = classifyQuestionType(queryText);

  // Step 4: Knowledge Resolution with Context Validation
  const queryLower = queryText.toLowerCase();

  // Multi-image comparison detection
  const isImageComparison =
    queryLower.includes('compare') ||
    queryLower.includes('పోల్చు') ||
    queryLower.includes('ముందు ఫోటోతో') ||
    queryLower.includes('క్రితం ఫోటోతో') ||
    queryLower.includes('మునుపటి ఫోటోతో') ||
    queryLower.includes('मुकाबला') ||
    queryLower.includes('तुलना') ||
    queryLower.includes('ஒப்பிடு');

  // Conversational observation explanation request (e.g. "what did you observe" / "explain photo")
  const isObservationInquiry =
    topicRes.subtopic === 'LATEST_OBSERVATION_EXPLANATION' ||
    qType === 'WHAT_DID_YOU_OBSERVE';

  // If the query is a direct modal-style scan analysis (only if not an observation inquiry and not comparison):
  const isDirectPhotoReview = !isImageComparison && !isObservationInquiry && activeFarmContext.latestObservation && (
    queryLower.includes('photo') ||
    queryLower.includes('ఫోటో') ||
    queryLower.includes('फोटो') ||
    queryLower.includes('scan') ||
    queryLower.includes('స్కాన్')
  );

  let resolution: ResolvedKnowledgeDecision;
  if (isDirectPhotoReview && activeFarmContext.latestObservation) {
    resolution = resolveCropObservationDecision(
      activeFarmContext.latestObservation,
      activeFarmContext,
      effectiveLanguage
    );
  } else {
    resolution = resolveAgriculturalDecision(
      extraction.detectedCrop,
      topicRes,
      qType,
      activeFarmContext,
      effectiveLanguage,
      queryText
    );
  }

  const isFollowUp = topicRes.subtopic === 'FOLLOW_UP_CLARIFICATION' || qType === 'FOLLOW_UP' || isImageComparison;
  const previousTurnUsed = Boolean(
    (isFollowUp && activeFarmContext.latestDecision) ||
    (isImageComparison && (activeFarmContext.recentImageObservations?.length ?? 0) >= 1)
  );
  const reasonForReuse = previousTurnUsed ? 'pronoun/follow-up resolution' : undefined;

  const answerTrace: AnswerTrace = {
    pipelineStage: 'CONCEPT_AWARE_KNOWLEDGE_RESOLVER',
    previousTurnUsed,
    reasonForReuse,
    conceptMatched: extraction.primaryConcept,
    cropDetected: extraction.detectedCrop,
    sourceConfidence: `${Math.round(extraction.confidence * 100)}%`
  };

  resolution.decision.answerTrace = answerTrace;

  const response: AIResponsePayload = {
    intent: topicRes.mappedAppIntent,
    decision: resolution.decision,
    spokenResponse: resolution.spokenText
  };

  return {
    response,
    trace: {
      extraction,
      topicClassification: topicRes,
      questionType: qType,
      resolution,
      answerTrace
    }
  };
}
