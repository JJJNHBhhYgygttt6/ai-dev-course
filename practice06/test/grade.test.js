const test = require('node:test');
const assert = require('node:assert/strict');
const { averageGrade } = require('../src/grade');
test('normal average and rounding', () => { assert.equal(averageGrade([80, 91]), 85.5); assert.equal(averageGrade([0, 1]), 0.5); });
test('empty list', () => assert.equal(averageGrade([]), 0));
test('inclusive boundaries', () => { assert.equal(averageGrade([0,100]), 50); });
test('invalid container', () => assert.throws(() => averageGrade(null), TypeError));
test('out of range, fractional and non-finite values rejected', () => { for (const x of [-1, 101, 2.5, NaN, Infinity]) assert.throws(() => averageGrade([x]), RangeError); });
