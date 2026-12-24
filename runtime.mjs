import {mkdtempSync,readFileSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';

export const root = import.meta.dirname;
export const work = mkdtempSync(join(tmpdir(),'glyphgate-'));
export const at = (...parts)=>join(work,...parts);
export const opts = {cwd:work,env:{
  ...(process.platform==='win32'? {SystemRoot:process.env.SystemRoot}:{}),
  HOME:work, USERPROFILE:work, LOCALAPPDATA:work, APPDATA:work, TMP:work, TEMP:work,
  XDG_CONFIG_HOME:work, XDG_DATA_HOME:work, PATH:process.env.PATH
}};
export const bin = (pkg,name)=>join(root,'node_modules','@knolo',pkg,'bin',name+'.mjs');
export function run(file,...args) {
  return execFileSync(process.execPath,[file,...args],{...opts,encoding:'utf8',timeout:60000}).trim();
}
export const cli = (...args)=>run(bin('cli','knolo'),...args);
export const read = path=>JSON.parse(readFileSync(path,'utf8'));
export const save = (path,data)=>writeFileSync(path,JSON.stringify(data,null,2)+'\n');
