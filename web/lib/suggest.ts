// How many single letter changes turn a into b (Levenshtein distance). "berln" to "berlin" is 1.
export function editDistance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(
        row[j]! + 1, // delete a letter
        next[j - 1]! + 1, // add a letter
        row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1), // swap a letter, free when equal
      );
    }
    row = next;
  }
  return row[b.length]!;
}

// Fixes typing mistakes using words we know, like cities and activities.
// "kayk berln" gives "kayak Berlin". Null when there is nothing to fix.
export function suggest(query: string, phrases: string[]) {
  const known = [...new Set(phrases.flatMap((p) => p.split(/\s+/)))];
  let changed = false;

  const words = query.trim().split(/\s+/).map((word) => {
    const w = word.toLowerCase();
    if (w.length < 3 || known.some((k) => k.toLowerCase().includes(w))) return word;

    const limit = w.length <= 4 ? 1 : 2; // short words must be closer, or everything matches
    let best: string | null = null;
    let bestDistance = limit + 1;
    for (const k of known) {
      const d = editDistance(w, k.toLowerCase());
      if (d < bestDistance) {
        best = k;
        bestDistance = d;
      }
    }
    if (!best) return word;
    changed = true;
    return best;
  });

  return changed ? words.join(" ") : null;
}
