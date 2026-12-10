'use strict';
const assert = require('node:assert/strict');
const {create} = require('../report.js');
assert.equal(process.env.TZ, 'Europe/Stockholm');
const health={storageOK:true,swControlled:true};
for (const [now,from,to] of [[new Date(2026,2,30,12),'2026-03-24','2026-03-30'],[new Date(2026,9,26,12),'2026-10-20','2026-10-26']]) {
  const r=create({wLog:[{d:from},{d:to}]},now,'manual',health);
  assert.equal(r.from,from);assert.equal(r.to,to);assert.equal(r.loggedDays,2);
}
console.log('OK: sju lokala kalenderdagar genom sommar- och vintertid i Stockholm.');
