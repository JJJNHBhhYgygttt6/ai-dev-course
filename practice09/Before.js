function summarizeScores(students) {
  let s = 0; let n = 0; let best = null;
  for (const x of students) {
    if (x && Array.isArray(x.scores)) {
      for (const y of x.scores) { if (typeof y === 'number' && Number.isFinite(y)) { s += y; n++; } }
    }
    if (x && Array.isArray(x.scores) && x.scores.length) {
      const a = x.scores.reduce((u,v)=>u+v,0)/x.scores.length;
      if (!best || a > best.average) best = {name:x.fullName,average:a};
    }
  }
  return {average:n ? Math.round(s/n*10)/10 : null, best};
}
module.exports = { summarizeScores };
