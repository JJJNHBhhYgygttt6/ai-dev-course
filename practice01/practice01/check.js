/**
 * Повертає факторіал невід’ємного цілого числа n.
 * Для від’ємного або нецілого аргументу кидає RangeError.
 * @param {number} n
 * @returns {number}
 */
function factorial(n) {
  if (!Number.isInteger(n) || n < 0) {
    throw new RangeError('n має бути невід’ємним цілим числом');
  }
  let result = 1;
  for (let value = 2; value <= n; value += 1) result *= value;
  return result;
}

if (require.main === module) console.log(factorial(5));
module.exports = { factorial };
