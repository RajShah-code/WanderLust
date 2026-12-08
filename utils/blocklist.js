// Words that may not appear in a listing title. Matched as whole words
// (optionally plural), case-insensitive, after undoing common letter swaps
// like 3 -> e and @ -> a, so "Ep5te1n" is caught but "Sussex" is not.
// Keep this list short and add to it when something gets through.

const BLOCKED_WORDS = [
  'epstein',
  'hitler',
  'nazi',
  'porn',
  'porno',
  'rape',
  'rapist',
  'pedo',
  'paedo',
  'pedophile',
  'paedophile',
  'terrorist',
  'fuck',
  'fucking',
  'shit',
  'bitch',
  'cunt',
  'whore',
  'slut',
  'nigga',
  'nigger',
  'faggot',
  'retard',
];

const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '@': 'a', '$': 's' };

const normalize = (text) =>
  String(text || '')
    .toLowerCase()
    .replace(/[013457@$]/g, (c) => LEET[c]);

const pattern = new RegExp(`\\b(?:${BLOCKED_WORDS.join('|')})s?\\b`, 'i');

// Returns the first blocked word found in text, or null.
function findBlockedWord(text) {
  const match = normalize(text).match(pattern);
  return match ? match[0] : null;
}

module.exports = { BLOCKED_WORDS, findBlockedWord };
