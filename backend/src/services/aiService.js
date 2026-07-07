const { GoogleGenerativeAI } = require("@google/generative-ai");
const { VALID_CRM_STATUSES, VALID_DATA_SOURCES, CRM_FIELDS } = require("../utils/constants");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

function buildPrompt(records) {
  return `You are a CRM data extraction assistant. Convert the following raw CSV records into GrowEasy CRM format.

CRM Fields to extract:
${CRM_FIELDS.join(", ")}

Rules:
1. You MUST return EXACTLY ${records.length} elements in the output array — one per input record, in the same order.
2. crm_status must be EXACTLY one of: ${VALID_CRM_STATUSES.join(", ")} — pick the closest match based on context, or leave as empty string "".
3. data_source must be EXACTLY one of: ${VALID_DATA_SOURCES.join(", ")} — only set if you are confident it matches, otherwise leave as empty string "".
4. created_at must be a valid ISO date string parseable by JavaScript's new Date(). If no date is present, use empty string "".
5. If multiple emails exist in a record, use the first as "email" and append the rest to "crm_note".
6. If multiple phone numbers exist, use the first as "mobile_without_country_code" and append the rest to "crm_note".
7. country_code must be in format +91, +1, +971, etc. Extract it from the phone number if needed.
8. mobile_without_country_code must NOT include the country code prefix.
9. Use crm_note for: remarks, follow-up notes, extra emails, extra phone numbers, or any useful info that doesn't fit other fields.
10. If a record has NEITHER an email NOR a mobile number, output: { "skipped": true, "skip_reason": "<reason>", "original": <the original record object> }
11. For valid records, output a flat object with only the CRM fields listed above. Do NOT include "skipped" key on valid records.
12. Do not invent or hallucinate data — only extract what is explicitly present in the input.

Input records (JSON array of ${records.length} items):
${JSON.stringify(records, null, 2)}

Respond ONLY with a valid JSON array of exactly ${records.length} elements. No explanation, no markdown, no code fences — just the raw JSON array.`;
}

function sanitizeRecord(record) {
  // Enforce valid enum values — blank out anything not in the allowed list
  if (record.crm_status && !VALID_CRM_STATUSES.includes(record.crm_status)) {
    record.crm_status = "";
  }
  if (record.data_source && !VALID_DATA_SOURCES.includes(record.data_source)) {
    record.data_source = "";
  }
  // Ensure all CRM fields exist (fill missing with "")
  const CRM_FIELDS_LIST = require("../utils/constants").CRM_FIELDS;
  for (const field of CRM_FIELDS_LIST) {
    if (!(field in record)) record[field] = "";
  }
  return record;
}

function extractJSON(text) {
  // Strip markdown code fences (```json ... ``` or ``` ... ```)
  let cleaned = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  // Find the first [ and last ] to extract just the array
  const start = cleaned.indexOf("[");
  const end = cleaned.lastIndexOf("]");
  if (start === -1 || end === -1) throw new Error("No JSON array found in AI response");
  return cleaned.slice(start, end + 1);
}

async function extractWithAI(records, retries = 3) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  const prompt = buildPrompt(records);

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const jsonText = extractJSON(text);
      const parsed = JSON.parse(jsonText);

      if (!Array.isArray(parsed)) throw new Error("AI response is not a JSON array");

      // Sanitize valid records
      return parsed.map((item) => {
        if (item.skipped) return item;
        return sanitizeRecord(item);
      });
    } catch (err) {
      if (attempt === retries) throw new Error(`AI extraction failed after ${retries} attempts: ${err.message}`);
      await new Promise((r) => setTimeout(r, 1000 * attempt));
    }
  }
}

module.exports = { extractWithAI };
