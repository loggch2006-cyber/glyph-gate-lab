import {spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {copyFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {cases,passage} from './cases.mjs';
import {at,bin,cli,opts,read,root,run,save} from './runtime.mjs';

const config = at('box.config.json'), mount = at('knolo-mcp.json');
const box = (cmd,...args)=>run(bin('box','knolo-box'),cmd,'--config',config,...args);
for (const dir of ['managed-skills','audit','image']) mkdirSync(at(dir));
for(const item of cases) {
  mkdirSync(at('skills',item.key),{recursive:true});
  writeFileSync(at('skills',item.key,'SKILL.md'),passage(item)+'\n');
}
box('init','--skills',at('skills'),'--managed-skills',at('managed-skills'),'--agent','publisher');
box('build');
const source = at('.knolo','box');
box('export','--out',at('export'),'--license','Apache-2.0');
const pin = read(join(source,'pins.json')).scopes.skills;
console.log(pin);
for (const file of ['skills.v5','policy.json']) copyFileSync(join(source,file),at('image',file));
const pack = at('image','skills.v5');
cli('verify',pack);
cli('mount','add','sha256:'+pin.sha256,'--path',pack,'--policy',at('image','policy.json'),
    '--config',mount,'--id','skills','--agent','receiver','--audit-dir',at('audit'));

const proc = spawn(process.execPath,[bin('mcp','knolo-mcp'),'--config',mount],{
  ...opts,stdio:['pipe','pipe','inherit'],timeout:90000
});
const lines = createInterface({input:proc.stdout})[Symbol.asyncIterator]();
let sequence = 0;
async function rpc(method,params,notify=false) {
  const id = notify ? undefined : ++sequence;
  proc.stdin.write(JSON.stringify({jsonrpc:'2.0',id,method,params})+'\n');
  if(notify) return;
  for (;;) {
    const {value,done} = await lines.next();
    if(done) throw Error('MCP exited before response');
    const reply = JSON.parse(value);
    if(reply.id!==id) continue;
    if(reply.error || reply.result.isError) throw Error(value);
    return reply.result;
  }
}
try {
  await rpc('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'glyph-gate',version:'1.0.0'}});
  await rpc('notifications/initialized',{},true);
  for (const item of cases) {
    const result = await rpc('tools/call',{name:'knolo_search',arguments:{query:item.key,imageIds:['skills'],limit:1}});
    const data = JSON.parse(result.content[0].text);
    const [hit] = data.hits;
    if (data.hits.length!==1 || hit.stateRoot!==pin.stateRoot || !hit.excerpt.includes(passage(item)))
      throw Error('Unexpected evidence for '+item.key);
    cli('receipt','export',hit.receiptId,'--config',mount,'--out',at('image',item.key+'.receipt.json'));
    console.log(item.key, hit.receiptId);
  }
} finally { proc.stdin.end(); proc.kill(); }
const out = join(root,'rebuilt');
mkdirSync(out,{recursive:true});
for(const file of ['skills.v5',...cases.map(c=>c.key+'.receipt.json')])
  copyFileSync(at('image',file),join(out,file));
save(join(out,'pin.json'),{sha256:pin.sha256,stateRoot:pin.stateRoot});
