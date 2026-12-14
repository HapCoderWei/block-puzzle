const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const {today,parse}=require('./challenges.js');
function load(html){
 const base=html.match(/window\.__PUZZLES__=(\[.*?\]);<\/script>/)[1];
 const code=html.slice(html.indexOf('const clamp ='),html.indexOf('/* ---------- 0b. three.js helpers'));
 return vm.runInNewContext(code+';({buildPuzzle,levelSpec,partsFor})',{window:{__PUZZLES__:JSON.parse(base)}},{timeout:5000});
}
const original=load(execFileSync('git',['show','ec502be56365d18635325f2e5deb587c0bea42c3:index.html'],{encoding:'utf8',maxBuffer:4e6}));
const current=load(fs.readFileSync('index.html','utf8'));
function check(p){
 const board=new Set();let cuts=0;
 function add(cells,pos){
   if(!pos)return;
   for(const [x,y] of cells){
     const i=x+pos.x,j=y+pos.y;
     assert(i>=0&&j>=0&&i<p.n&&j<p.n);
     const id=i+p.n*j;assert(!board.has(id));board.add(id);
   }
 }
 for(const b of p.pieces){
   if(!b.mod){add(b.cells,b.sol);continue}
   cuts++;
   const {seam,keep}=b.mod;
   for(const part of current.partsFor(b.cells,seam.axis,seam.k))add(part.cells,keep[part.side]);
 }
 assert.equal(board.size,p.n*p.n);
 assert(cuts<=p.cuts);
}
for(let i=1;i<=100;i++){
 const board=current.buildPuzzle(current.levelSpec(i));
 assert.equal(JSON.stringify(board),JSON.stringify(original.buildPuzzle(original.levelSpec(i))));
 check(board);
}
const seeds=new Set();
for(let i=0;i<366;i++){
 const day=today(new Date(Date.UTC(2026,11,14+i))), x=parse('?daily='+day);
 assert(!seeds.has(x.seed));seeds.add(x.seed);
 const spec={L:1,tier:2+(x.seed&1),seed:x.seed,cuts:1,src:'gen'};
 const p=current.buildPuzzle(spec);
 assert.equal(JSON.stringify(p),JSON.stringify(current.buildPuzzle(spec)));check(p);
}
console.log('PASS classic 1–100 identical to ec502be and valid. 366 daily seeds unique, repeatable and valid.');
