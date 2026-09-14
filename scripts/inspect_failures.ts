import fs from 'fs';
import { classifyQuestionType } from '../src/services/ai/questionTypeClassifier';
import { extractAgriculturalConcepts } from '../src/services/ai/conceptMatcher';
import { classifyAgriculturalTopic } from '../src/services/ai/topicClassifier';

const testSuite = JSON.parse(fs.readFileSync('knowledge/tests/question-bank-v2-validation.json', 'utf8')).testCases;

let qTypeMisses = 0;
let topicMisses = 0;

console.log('--- INSPECTING QUESTION TYPE MISMATCHES ---');
for (const tc of testSuite) {
  const actual = classifyQuestionType(tc.query);
  if (actual !== tc.expectedQuestionType) {
    if (qTypeMisses < 12) {
      console.log(`Query: "${tc.query}"`);
      console.log(`  Expected QType: ${tc.expectedQuestionType} | Actual: ${actual}`);
      qTypeMisses++;
    }
  }
}

console.log('\n--- INSPECTING TOPIC MISMATCHES ---');
for (const tc of testSuite) {
  const extraction = extractAgriculturalConcepts(tc.query, tc.expectedCrop !== 'UNKNOWN' ? tc.expectedCrop : 'Tomato');
  const actualTopic = classifyAgriculturalTopic(extraction, tc.query).primaryTopic;
  let isMatch = actualTopic === tc.expectedTopic;
  if (!isMatch && tc.expectedSecondaryTopics) {
    for (const sec of tc.expectedSecondaryTopics) {
      if (actualTopic.includes(sec) || tc.expectedTopic.includes(sec)) {
        isMatch = true;
        break;
      }
    }
  }
  if (!isMatch) {
    if (topicMisses < 12) {
      console.log(`Query: "${tc.query}"`);
      console.log(`  Expected Topic: ${tc.expectedTopic} | Actual: ${actualTopic} | Concepts: ${extraction.concepts.map(c => c.conceptId).join(', ')}`);
      topicMisses++;
    }
  }
}
