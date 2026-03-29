require("dotenv").config();
const { InferenceClient } = require("@huggingface/inference");

// ---------- INIT ----------
const hfApiKey = process.env.HF_API_KEY;

if (!hfApiKey || hfApiKey.trim().length === 0) {
  console.error("✗ HF_API_KEY is missing!");
}

const client = new InferenceClient(hfApiKey);

// ---------- JSON EXTRACT ----------
function extractJSON(text) {
  if (!text) return null;

  text = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  try {
    return JSON.parse(text);
  } catch {}

  const match = text.match(/{[\s\S]*}/);
  if (match) {
    try {
      return JSON.parse(match[0]);
    } catch {}
  }

  return null;
}

// ---------- VALIDATION ----------
function validate(parsed, inputText) {
  return {
    structured_notes: parsed?.structured_notes || inputText,
    missing_context:
      parsed?.missing_context?.length > 0
        ? parsed.missing_context
        : [
            "Concept relationships not fully explained",
            "Missing deeper explanation of key terms",
            "Examples not provided for better understanding"
          ]
  };
}

// ---------- MAIN FUNCTION ----------
async function generateNotes(inputText) {
  if (!inputText || !inputText.trim()) {
    return { structured_notes: "", missing_context: [] };
  }

  try {
    console.log("HF KEY:", hfApiKey ? "OK ✅" : "MISSING ❌");

    const response = await client.textGeneration({
      model: "Qwen/Qwen2.5-7B-Instruct",

      inputs: `
You must return ONLY valid JSON.

Format:
{
  "structured_notes": "",
  "missing_context": []
}

Rules:
- No markdown
- No extra text
- No backticks
- Use headings and bullet points inside structured_notes

Notes:
${inputText}
`,

      parameters: {
        max_new_tokens: 1200,
        temperature: 0.3
      }
    });

    const rawText = response.generated_text;

    console.log("\n===== RAW OUTPUT =====\n");
    console.log(rawText);
    console.log("\n======================\n");

    const parsed = extractJSON(rawText);

    if (!parsed) {
      console.error("❌ JSON PARSE FAILED");
    }

    console.log("\n===== PARSED =====\n");
    console.log(parsed);
    console.log("\n==================\n");

    return validate(parsed, inputText);

  } catch (err) {
    console.error("🔥 FULL ERROR:", err);

    return {
      structured_notes: inputText,
      missing_context: [
        "Model failed to generate output",
        "Check API key and model",
        "Retry request"
      ]
    };
  }
}

module.exports = { generateNotes };