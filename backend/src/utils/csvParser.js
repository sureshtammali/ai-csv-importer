const Papa = require("papaparse");

function parseCSV(buffer) {
  const csvString = buffer.toString("utf-8");
  const result = Papa.parse(csvString, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  if (result.errors.length > 0) {
    const fatal = result.errors.find((e) => e.type === "Delimiter" || e.type === "Quotes");
    if (fatal) throw new Error(`CSV parse error: ${fatal.message}`);
  }

  return result.data;
}

module.exports = { parseCSV };
