/**
 * "Did you mean …?" for email addresses: catches common typos in the part after the @
 * (gmail.come, gmial.com, hotmial.com, yahoo.con) so a confirmation email doesn't bounce.
 * Only suggests; never changes what the person typed by itself.
 */

/** Popular mail domains a typo is compared against. */
const POPULAR = [
  "gmail.com",
  "googlemail.com",
  "hotmail.com",
  "outlook.com",
  "live.com",
  "yahoo.com",
  "icloud.com",
  "me.com",
  "msn.com",
  "aol.com",
  "protonmail.com",
  "proton.me",
];

/** Real domains that sit close to a popular one and must never be "corrected". */
const REAL = new Set([
  ...POPULAR,
  "mail.com",
  "gmx.com",
  "ymail.com",
  "mac.com",
  "hotmail.co.uk",
  "yahoo.co.uk",
  "outlook.sa",
  "live.co.uk",
  "email.com",
]);

/** Misspellings of ".com" (not real endings like .co, .cm or .om, which are countries). */
const COM_TYPOS = new Set(["con", "cmo", "comm", "come", "coom", "cpm", "vom", "xom", "ocm", "c0m"]);

/** Edit distance where swapping two neighbouring letters counts as one edit. */
function distance(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0]![j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, d[i - 2]![j - 2]! + 1);
      d[i]![j] = v;
    }
  }
  return d[a.length]![b.length]!;
}

/** The corrected address if the domain looks like a typo, otherwise null. */
export function suggestEmail(input: string): string | null {
  const email = input.trim();
  const at = email.lastIndexOf("@");
  if (at < 1 || at === email.length - 1) return null;
  const local = email.slice(0, at);
  const domain = email.slice(at + 1).toLowerCase();
  if (REAL.has(domain)) return null;

  // Closest popular domain, allowing two edits for longer names and one for short ones.
  let best: string | null = null;
  let bestDist = Infinity;
  for (const p of POPULAR) {
    const dist = distance(domain, p);
    if (dist < bestDist) {
      best = p;
      bestDist = dist;
    }
  }
  if (best && bestDist > 0 && bestDist <= (best.length >= 9 ? 2 : 1)) return `${local}@${best}`;

  // Any other domain with ".com" misspelled (name.con → name.com).
  const dot = domain.lastIndexOf(".");
  if (dot > 0 && COM_TYPOS.has(domain.slice(dot + 1))) return `${local}@${domain.slice(0, dot)}.com`;
  return null;
}
