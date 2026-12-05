/**
 * Smart Categorization Engine
 * ----------------------------
 * Suggests a category for an expense based on its description text.
 * This is a lightweight, explainable keyword-scoring model — no external
 * API calls, so it works offline and is trivially demoable in an interview
 * ("here's exactly why it picked that category").
 *
 * Each category name maps to a list of keywords. The description is scored
 * against every category's keyword list; the highest-scoring category wins.
 * Ties / no matches fall back to "Other".
 */

const KEYWORD_MAP = {
  "Food & Dining": [
    "restaurant", "cafe", "coffee", "lunch", "dinner", "breakfast",
    "pizza", "burger", "swiggy", "zomato", "doordash", "uber eats",
    "starbucks", "mcdonald", "food", "grocery", "groceries", "snack",
  ],
  "Transport": [
    "uber", "lyft", "taxi", "cab", "fuel", "petrol", "gas station",
    "metro", "bus", "train", "parking", "toll", "ola",
  ],
  "Shopping": [
    "amazon", "flipkart", "mall", "clothes", "clothing", "shoes",
    "electronics", "shopping", "store", "purchase",
  ],
  "Bills & Utilities": [
    "electricity", "water bill", "internet", "wifi", "phone bill",
    "rent", "insurance", "subscription", "utility", "utilities",
  ],
  "Entertainment": [
    "movie", "netflix", "spotify", "concert", "game", "gaming",
    "cinema", "theatre", "theater", "party",
  ],
  "Health": [
    "doctor", "pharmacy", "medicine", "hospital", "gym", "fitness",
    "dentist", "clinic", "health",
  ],
  "Travel": [
    "flight", "hotel", "airbnb", "vacation", "trip", "booking",
    "airline", "airport",
  ],
};

/**
 * @param {string} description
 * @returns {{ category: string, confidence: number, matchedKeywords: string[] }}
 */
function suggestCategory(description = "") {
  const text = description.toLowerCase();
  let best = { category: "Other", score: 0, matchedKeywords: [] };

  for (const [category, keywords] of Object.entries(KEYWORD_MAP)) {
    const matched = keywords.filter((kw) => text.includes(kw));
    if (matched.length > best.score) {
      best = { category, score: matched.length, matchedKeywords: matched };
    }
  }

  // Simple confidence heuristic: more/longer keyword matches = higher confidence.
  const confidence = best.score === 0 ? 0 : Math.min(0.5 + best.score * 0.2, 0.95);

  return {
    category: best.category,
    confidence,
    matchedKeywords: best.matchedKeywords,
  };
}

module.exports = { suggestCategory };
