const { extractWithAI } = require("../services/aiService");
const { BATCH_SIZE } = require("../utils/constants");

async function processBatches(records) {
  const imported = [];
  const skipped = [];

  for (let i = 0; i < records.length; i += BATCH_SIZE) {
    const batch = records.slice(i, i + BATCH_SIZE);
    const results = await extractWithAI(batch);

    // Guard: if AI returns fewer items than input, mark the missing ones as skipped
    if (results.length < batch.length) {
      for (let j = results.length; j < batch.length; j++) {
        skipped.push({ skip_reason: "AI did not return a result for this record", original: batch[j] });
      }
    }

    for (const item of results) {
      if (item && item.skipped) {
        skipped.push({ skip_reason: item.skip_reason || "Skipped by AI", original: item.original || {} });
      } else if (item) {
        imported.push(item);
      }
    }
  }

  return { imported, skipped };
}

module.exports = { processBatches };
