import { extractAgriculturalConcepts } from '../src/services/ai/conceptMatcher';
import { classifyAgriculturalTopic } from '../src/services/ai/topicClassifier';
import { classifyQuestionType } from '../src/services/ai/questionTypeClassifier';
import { buildConceptAwareResponse } from '../src/services/ai/responseBuilder';

console.log('Real Runtime Functions Loaded:');
console.log('- extractAgriculturalConcepts:', typeof extractAgriculturalConcepts);
console.log('- classifyAgriculturalTopic:', typeof classifyAgriculturalTopic);
console.log('- classifyQuestionType:', typeof classifyQuestionType);
console.log('- buildConceptAwareResponse:', typeof buildConceptAwareResponse);

const testQuery = 'Tomato ki ivala neellu pettala?';
const mockContext = {
  cropName: 'Tomato',
  stage: 'Flowering',
  soilMoisture: 'Adequate',
  farmerName: 'Ramesh',
  area: '2.5',
  areaUnit: 'Acre' as const,
  irrigationSource: 'Borewell',
  landType: 'Red Soil',
  variety: 'Arka Rakshak',
  sowingDate: '2026-06-15',
  irrigationFrequency: 'Every 3 days',
  soilType: 'Red Sandy Loam',
  lastIrrigation: '3 days ago'
};

const res = buildConceptAwareResponse(testQuery, mockContext, 'te');
console.log('Test Query Result:', JSON.stringify({
  detectedLanguage: res.trace.extraction.detectedLanguage,
  detectedCrop: res.trace.extraction.detectedCrop,
  primaryTopic: res.trace.topicClassification.primaryTopic,
  subtopic: res.trace.topicClassification.subtopic,
  questionType: res.trace.questionType,
  shortAnswer: res.response.decision.shortAnswer
}, null, 2));
