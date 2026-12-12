function longestWord(text) {
  const words = String(text).match(/[\p{L}\p{N}]+/gu) || [];
  return words.reduce((longest, word) => word.length > longest.length ? word : longest, "");
}

module.exports = { longestWord };
