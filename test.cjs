const assert=require('node:assert/strict');
const api=require('./challenges.js');
global.localStorage={
  getItem(k){return this[k]??null},
  setItem(k,v){this[k]=String(v)}
};
assert.equal(api.today(new Date('2026-12-15T07:59:59+08:00')),'20261214');
assert.equal(api.today(new Date('2026-12-15T08:00:00+08:00')),'20261215');
for(const bad of ['daily=20260229','daily=','daily=20260101&daily=20260102','challenge=v1-0','challenge=v1-0001','challenge=v1-ZZZZ','daily=20261214&challenge=v1-F','challenge=https://example.com'])assert(api.parse(bad).invalid);
for(const n of [1,15,100,99999])assert.equal(api.parse('?challenge='+api.friendCode(n)).level,n);
assert.equal(api.restore(15,3),'ok');
assert.equal(api.restore(8,3),'invalid');
assert.equal(api.restore(45,50),'invalid');
const date=new Date('2026-12-15T00:00:00Z');
const a=api.parse('daily=20261214'),b=api.parse('daily=20261215'),f=api.parse('challenge=v1-1');
api.finish(a,60000);api.finish(a,80000);api.finish(b,70000);api.finish(f,4500);
assert.equal(api.best(a),60000);assert.equal(api.streak(date),2);
api.session(f).setItem('bp.level',5);
assert.equal(api.session(api.parse('')).getItem('bp.level'),null);
const saved=api.backup(22);
assert.equal(saved.level,22);
api.finish(a,2000);api.merge(saved,17);
assert.equal(api.restored(),22);assert.equal(api.best(a),2000);
assert.throws(()=>api.merge({...saved,scores:{'bp.level':21}},1));
delete global.localStorage;
assert.equal(api.restore(15,3),'storage');
assert.equal(api.finish(a,1000),false);
console.log('PASS UTC, links, invalid inputs, storage isolation, backups, restore, personal bests, streak, blocked storage');
