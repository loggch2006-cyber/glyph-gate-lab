import {test} from 'node:test';
import assert from 'node:assert/strict';
import {cases, inspect} from './cases.mjs';

const expected = {lostroute:'BLOCK',newcopy:'BLOCK',legacygap:'DEBT',restored:'CLEAR',
  accentwatch:'REVIEW',variantwatch:'REVIEW',fallbackok:'CLEAR'};
for (const [key,decision] of Object.entries(expected))
  test(key,()=>assert.equal(inspect(cases.find(c=>c.key===key)).decision,decision));

test('one scalar lost without a text edit',()=>{
  const c = cases[0], r = inspect(c);
  assert.equal(c.before,c.after);
  assert.deepEqual(r.blockers,['U+20000']);
  assert.equal(r.old.at(-1).face,'Extension');
  assert.equal(r.current.at(-1).i,3);
  assert.equal(r.current[1].cp,'U+8336');
});
test('scalar indices, first matching face, unique losses and visible debt',()=>{
  const r = inspect({before:'茶', after:'𠀀𠀀\n茶A\u200D', oldStack:{}, stack:{a:'A',b:'A'}});
  assert.deepEqual(r.blockers,['U+20000']);
  assert.deepEqual(r.debt,['U+8336']);
  assert.deepEqual(r.review,[5]);
  assert.equal(r.current[3].face,'a');
  assert.equal(r.decision,'BLOCK');
});
test('no implicit normalization or missing variation glyph',()=>{
  const r = inspect(cases[4]);
  assert.deepEqual(r.current.map(x=>x.cp),['U+0065','U+0301']);
  assert.deepEqual(inspect(cases[5]).blockers,[]);
});
test('reject malformed Unicode',()=>assert.throws(()=>inspect({...cases[0],after:'\ud800'}),/surrogate/));
