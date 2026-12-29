/**
 * Catalogue search ranking.
 *
 * Pure functions with no database access, so they can be unit-tested and
 * shared by the catalogue page and the live-suggestion endpoint.
 *
 * What makes it forgiving:
 *   - every word in the query must be accounted for, in any order;
 *   - everyday words map to catalogue terms ("bp" finds blood pressure
 *     monitors, "sugar" finds glucose monitors);
 *   - one typing mistake is tolerated in words of four letters or more;
 *   - matches in the product name and SKU outrank matches elsewhere.
 *
 * Integration point: this ranks an in-memory list, which is right for a
 * single-store catalogue. If the live inventory grows into tens of thousands
 * of SKUs, replace `rankProducts` with a call to a search service and keep
 * the same return shape.
 */

export type SearchDoc = {
  id: string;
  name: string;
  sku: string;
  genericName: string;
  manufacturer: string;
  brand: string;
  category: string;
};

/** Words customers use, mapped to the words the catalogue uses. */
const SYNONYMS: Record<string, string[]> = {
  bp: ["blood", "pressure"],
  hypertension: ["blood", "pressure"],
  sugar: ["glucose", "diabetes"],
  diabetic: ["diabetes", "glucose"],
  glucometer: ["glucose"],
  vit: ["vitamin"],
  vitamins: ["vitamin"],
  multivit: ["multivitamin"],
  supplement: ["supplements", "vitamin"],
  spo2: ["oximeter"],
  oxygen: ["oximeter"],
  infant: ["baby"],
  newborn: ["baby"],
  kids: ["baby"],
  skincare: ["personal", "serum", "cream"],
  skin: ["personal", "serum", "cream"],
  moisturiser: ["moisturising"],
  moisturizer: ["moisturising"],
  ayurveda: ["ayurvedic"],
  herbal: ["ayurvedic"],
  gut: ["digestive", "probiotic"],
  stomach: ["digestive"],
  digestion: ["digestive"],
  firstaid: ["first", "aid"],
  bandage: ["first", "aid"],
  dressing: ["first", "aid"],
  fish: ["omega"],
  gym: ["protein", "fitness"],
  workout: ["protein", "fitness"],
  device: ["devices", "monitor"],
  rx: ["prescription"],
};

export function normalise(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function tokenise(value: string): string[] {
  const normalised = normalise(value);
  return normalised ? normalised.split(" ") : [];
}

/** True when the two words differ by at most one insert, delete or swap. */
export function withinOneEdit(a: string, b: string): boolean {
  if (a === b) return true;
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < la && j < lb) {
    if (a[i] === b[j]) {
      i += 1;
      j += 1;
      continue;
    }
    edits += 1;
    if (edits > 1) return false;
    if (la > lb) i += 1;
    else if (lb > la) j += 1;
    else {
      i += 1;
      j += 1;
    }
  }
  return edits + (la - i) + (lb - j) <= 1;
}

type Field = { tokens: string[]; weight: number };

function matchToken(token: string, field: Field): number {
  let best = 0;
  for (const word of field.tokens) {
    let quality = 0;
    if (word === token) quality = 1;
    else if (word.startsWith(token)) quality = 0.75;
    else if (token.length >= 3 && word.includes(token)) quality = 0.45;
    else if (token.length >= 4 && withinOneEdit(token, word)) quality = 0.35;
    if (quality > best) best = quality;
  }
  return best * field.weight;
}

/** Score of one product for a tokenised query. Zero means "not a match". */
export function scoreDocument(queryTokens: string[], doc: SearchDoc): number {
  if (queryTokens.length === 0) return 1;
  const fields: Field[] = [
    { tokens: tokenise(doc.name), weight: 10 },
    { tokens: tokenise(doc.sku), weight: 12 },
    { tokens: tokenise(doc.genericName), weight: 6 },
    { tokens: tokenise(doc.brand), weight: 5 },
    { tokens: tokenise(doc.manufacturer), weight: 4 },
    { tokens: tokenise(doc.category), weight: 4 },
  ];
  // A SKU typed without its dashes should still be found.
  const compactSku = normalise(doc.sku).replace(/ /g, "");

  let total = 0;
  for (const token of queryTokens) {
    let best = 0;
    for (const field of fields) best = Math.max(best, matchToken(token, field));
    if (compactSku && token.length >= 3 && compactSku.startsWith(token)) {
      best = Math.max(best, 9);
    }
    // Synonyms count for slightly less than the customer's own word.
    for (const alias of SYNONYMS[token] ?? []) {
      for (const field of fields) best = Math.max(best, matchToken(alias, field) * 0.8);
    }
    if (best === 0) return 0;
    total += best;
  }
  return total;
}

/** Products that match the query, best first. Ties keep their input order. */
export function rankProducts<T extends SearchDoc>(query: string, docs: T[]): T[] {
  const tokens = tokenise(query);
  if (tokens.length === 0) return docs;
  return docs
    .map((doc, index) => ({ doc, index, score: scoreDocument(tokens, doc) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.doc);
}
