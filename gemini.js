const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini API with API key from environment
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Clean and extract JSON from potentially malformed Gemini response
 * @param {string} responseText - Raw response from Gemini
 * @returns {object|null} - Parsed JSON object or null if extraction fails
 */
function extractJSON(responseText) {
  console.log('🔍 Extracting JSON from response...');
  
  let text = responseText;

  // Remove common markdown wrappers
  text = text.replace(/```json\n?/gi, '');
  text = text.replace(/```\n?/gi, '');
  text = text.replace(/`/g, '');
  
  // Remove "json and " if present
  text = text.replace(/json\s+and\s+/gi, '');
  
  // Trim whitespace
  text = text.trim();
  
  console.log('📋 Cleaned text (first 150 chars):', text.substring(0, 150));

  // Try direct JSON parse first
  try {
    console.log('  ✓ Attempting direct JSON parse...');
    const parsed = JSON.parse(text);
    console.log('  ✓ Direct parse succeeded!');
    return parsed;
  } catch (e) {
    console.log('  ✗ Direct parse failed:', e.message);
  }

  // Try extracting JSON object using regex
  try {
    console.log('  ✓ Attempting regex extraction...');
    const jsonMatch = text.match(/{[\s\S]*}/);
    
    if (!jsonMatch) {
      console.error('  ✗ No JSON object found in response');
      return null;
    }

    const extracted = jsonMatch[0];
    console.log('  ✓ JSON extracted (length:', extracted.length + ')');
    
    const parsed = JSON.parse(extracted);
    console.log('  ✓ Regex extraction succeeded!');
    return parsed;
  } catch (e) {
    console.error('  ✗ Regex extraction failed:', e.message);
    return null;
  }
}

/**
 * Validate and normalize the parsed response
 * @param {object} response - The parsed JSON response
 * @param {string} originalText - Original input text for fallback
 * @returns {object} - Validated response with correct structure
 */
function validateResponse(response, originalText) {
  console.log('✅ Validating response structure...');

  // Ensure structured_notes exists and is a string
  let structuredNotes = response.structured_notes;
  if (!structuredNotes || typeof structuredNotes !== 'string') {
    console.warn('  ⚠ structured_notes invalid, using original text');
    structuredNotes = originalText;
  }
  structuredNotes = structuredNotes.trim();

  // Ensure missing_context exists and is an array of strings
  let missingContext = response.missing_context;
  if (!Array.isArray(missingContext)) {
    console.warn('  ⚠ missing_context is not array, converting...');
    if (typeof missingContext === 'string') {
      missingContext = [missingContext];
    } else {
      missingContext = [];
    }
  }

  // Filter to ensure all items are strings
  missingContext = missingContext
    .filter(item => typeof item === 'string' && item.trim().length > 0)
    .map(item => item.trim());

  console.log('  ✓ Response validated successfully');
  console.log('    - structured_notes: ' + structuredNotes.length + ' chars');
  console.log('    - missing_context: ' + missingContext.length + ' items');

  return {
    structured_notes: structuredNotes,
    missing_context: missingContext
  };
}

/**
 * Generate structured notes and identify missing context using Google Gemini
 * @param {string} inputText - Raw notes or lecture content
 * @returns {Promise<Object>} - Object with structured_notes and missing_context
 */
async function generateNotes(inputText) {
  try {
    // Validate input
    if (!inputText || inputText.trim().length === 0) {
      console.warn('⚠ Empty input provided');
      return {
        structured_notes: '',
        missing_context: []
      };
    }

    console.log('\n📝 Starting note generation...');
    console.log('Input length:', inputText.length, 'characters');

    // Use gemini-1.5-pro model (better for deep analysis)
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

    // DEEP ANALYTICAL PROMPT - Expert reasoning + structured output
    const prompt = `You are an expert teacher and academic advisor.

Your job is to TRANSFORM raw student notes into fully explained, well-structured study material.

---

CRITICAL TRANSFORMATION RULES:

* You are NOT allowed to reuse or copy the original phrasing.
* You MUST rewrite everything in a new, expanded, explanatory format.
* If the output is similar to the input, you MUST internally regenerate and improve it.

---

EXPANSION RULES:

* Convert every short phrase into a full explanation.
* Each concept must be explained in at least 2–3 sentences.
* Add definitions for all important terms.
* Add context and clarity wherever needed.
* Add simple examples where helpful.

---

TEACHER MODE:

* Explain concepts as if teaching a beginner student.
* Make the content clear, structured, and easy to revise.

---

STRUCTURE RULES:

* Organize content using clear headings and subtopics.
* Group related ideas logically.
* Improve readability significantly compared to input.

---

MISSING CONTEXT RULE:

* Identify deeper conceptual gaps.
* Always generate at least 3 meaningful missing concepts.
* Do NOT repeat what is already clearly explained in the notes.

---

QUALITY REQUIREMENT:

* The structured_notes MUST be significantly more detailed than the input.
* The output must be clearly longer, clearer, and more informative than the original notes.

---

OUTPUT RULES:

* Return ONLY valid JSON
* No explanations
* No markdown
* No extra text

Return EXACTLY this format:

{
"structured_notes": "Fully rewritten, expanded, and well-structured notes",
"missing_context": [
"First meaningful conceptual gap",
"Second meaningful conceptual gap",
"Third meaningful conceptual gap"
]
}

---

NOTES TO TRANSFORM:
${inputText}
`;

    console.log('📡 Calling Gemini API with deep analysis prompt...');
    
    // Call Gemini API
    const result = await model.generateContent(prompt);

    // Raw output debug
    const rawText = result.response.text();
    console.log('\n===== GEMINI RAW OUTPUT =====\n');
    console.log(rawText);
    console.log('\n=============================\n');

    // Continue existing logic using rawText
    let text = rawText;

    console.log('📥 Received response from Gemini');
    console.log('Response length:', text.length, 'characters');
    console.log('Response (first 300 chars):\n', text.substring(0, 300));

    // Extract and parse JSON
    const parsedResponse = extractJSON(text);

    if (!parsedResponse) {
      console.error('\n❌ Failed to extract JSON from response!');
      console.error('Raw response:', text);
      
      // Return safe fallback
      return {
        structured_notes: inputText,
        missing_context: []
      };
    }

    // Log parsed output
    console.log('\n===== PARSED OUTPUT =====\n');
    console.log(parsedResponse);
    console.log('\n=========================\n');

    // Validate and normalize
    const finalResponse = validateResponse(parsedResponse, inputText);

    // If structured_notes is basically unchanged from input, apply local fallback improvement
    let structuredNotes = finalResponse.structured_notes;
    let missingContext = finalResponse.missing_context;

    if (structuredNotes.trim() === inputText.trim()) {
      console.warn('⚠ structured_notes unchanged from input; applying local fallback reformat.');
      const lines = inputText.split('\n').map(line => line.trim()).filter(line => line.length > 0);
      const formatted = lines.map((line, idx) => {
        if (line.toLowerCase().startsWith('topic:')) {
          return `## ${line.replace(/^topic:\s*/i, '')}`;
        }
        return `- ${line}`;
      }).join('\n');

      structuredNotes = `🛠️ Fallback improved notes:\n${formatted}`;

      if (!Array.isArray(missingContext) || missingContext.length === 0) {
        missingContext = [
          'Model returned unchanged notes; local fallback formatting applied.',
          'Check Gemini model availability and prompt instructions for better results.',
          'Improve the prompt to force deeper conceptual explanation from the model.'
        ];
      }
    }

    // Ensure at least 3 missing context items for consistency
    if (!Array.isArray(missingContext)) {
      missingContext = [];
    }
    while (missingContext.length < 3) {
      missingContext.push('No additional missing context identified, but check core topics for clarity.');
    }

    const resultWithRaw = {
      structured_notes: structuredNotes,
      missing_context: missingContext,
      raw: text
    };

    console.log('\n===== PARSED FINAL RESPONSE =====\n');
    console.log(resultWithRaw);
    console.log('\n===============================\n');

    console.log('✓✓✓ Note generation completed successfully!\n');
    return resultWithRaw;

  } catch (error) {
    console.error('\n❌ Gemini API Error:', error.message);
    console.error('Stack:', error.stack);
    
    // Return safe fallback response on any error
    return {
      structured_notes: inputText,
      missing_context: []
    };
  }
}

module.exports = { generateNotes };
