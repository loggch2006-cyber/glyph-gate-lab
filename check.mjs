import assert from 'node:assert/strict';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {cases,inspect} from './cases.mjs';
import {cli,read,root,save,at} from './runtime.mjs';

const rebuilt = process.argv.includes('--rebuilt');
const dir = rebuilt ? join(root,'rebuilt') : root;
const pack = join(dir,'skills.v5');
const pin = read(join(root,'pin.json'));
assert.equal(createHash('sha256').update(readFileSync(pack)).digest('hex'),pin.sha256);
cli('verify',pack);
const results = {};
const seen = new Set();
for(const c of cases) {
  const name = c.key+'.receipt.json';
  const bundle = read(join(dir,name));
  const {receipt} = bundle;
  assert.equal(receipt.query,c.key);
  assert.equal(receipt.hitCount,1);
  assert.equal(receipt.returned.length,1);
  const id = receipt.returned[0].objectId;
  assert.equal(receipt.queryResult.hits[0].objectId,id);
  assert(!seen.has(id));
  seen.add(id);
  // Normalize checkout line endings before comparing the bundle file digest.
  save(at(name),bundle);
  const replay = mode=>JSON.parse(cli('receipt',mode,at(name),'--pack',pack));
  const verify = replay('verify'), cite = replay('cite');
  assert.equal(verify.ok,true);
  assert.equal(verify.receiptId,receipt.receiptId);
  assert.equal(verify.integrity,'record-and-replay');
  assert.equal(verify.decision,'allow');
  for (const p of [verify,cite.pack]) {
    assert.equal(p.byteSha256,pin.sha256);
    assert.equal(p.stateRoot,pin.stateRoot);
  }
  results[c.key]={objectId:id,verify,cite};
  console.log(c.key,inspect(c).decision,verify.receiptId,verify.integrity);
}
if (rebuilt) save(join(dir,'verification.json'),results);
else assert.deepEqual(results,read(join(root,'verification.json')));
