#!/usr/bin/env node

/**
 * Test script to verify Gemini API integration
 * Run: node test-gemini.js
 */

require('dotenv').config();
const { generateNotes } = require('./gemini');

// Test data
const testNotes = `
JavaScript is a versatile programming language used for web development.
It runs in browsers and also on servers using Node.js.
Key features include:
- Dynamic typing
- Prototypal inheritance
- First-class functions

Applications: Web apps, mobile apps, server backends, game development.
`;

async function runTest() {
  console.log('🧪 Testing Gemini API Integration...\n');

  // Check API key
  if (!process.env.GEMINI_API_KEY) {
    console.error('❌ GEMINI_API_KEY not found in .env file');
    console.error('   Please create .env file with your API key');
    process.exit(1);
  }

  console.log('✓ API Key configured');
  console.log('📝 Input Notes:', testNotes);
  console.log('\n⏳ Processing with Gemini...\n');

  try {
    const result = await generateNotes(testNotes);

    if (result.error) {
      console.error('❌ Error:', result.error);
      console.error('   Details:', result.details);
      process.exit(1);
    }

    console.log('✓ Processing complete!\n');
    console.log('📋 Structured Notes:');
    console.log('─'.repeat(50));
    console.log(result.structured_notes);
    console.log('─'.repeat(50));

    console.log('\n⚠️  Missing Context:');
    console.log('─'.repeat(50));
    if (Array.isArray(result.missing_context)) {
      result.missing_context.forEach((item, i) => {
        console.log(`${i + 1}. ${item}`);
      });
    } else {
      console.log(result.missing_context);
    }
    console.log('─'.repeat(50));

    console.log('\n✅ Gemini API is working correctly!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

runTest();
