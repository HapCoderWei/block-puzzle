// Immutable v1 links. Classic levels use the original level number. Daily
// puzzles have a separate seed space so a large date never becomes a level.
(function (root) {
  'use strict';
  const site='https://puzzleblocktorture.com';
  const host='https://game.puzzleblocktorture.com';
  const today=(date=new Date())=>date.toISOString().slice(0,10).replaceAll('-','');
  function validDate(id){
    if(!/^20\d{6}$/.test(id))return false;
    const d=new Date(Date.UTC(+id.slice(0,4),Number(id.slice(4,6))-1,+id.slice(6)));
    return today(d)===id;
  }
  const levelNumber=v=>/^[1-9]\d{0,4}$/.test(String(v))?Number(v):0;
  const friendCode=n=>'v1-'+n.toString(36).toUpperCase();
  function parse(query){
    const p=new URLSearchParams(query);
    const count=p.getAll('daily').length+p.getAll('challenge').length;
    if(!count)return {mode:'classic',query:''};
    const d=p.get('daily'), c=p.get('challenge');
    if(count===1 && d && validDate(d)){
      const seed=Math.imul(+d,0x9e3779b1)>>>0;
      return {mode:'daily',key:d,query:'?daily='+d,level:1,seed};
    }
    if(count===1 && c && /^v1-[0-9A-Z]{1,4}$/.test(c)){
      const level=levelNumber(parseInt(c.slice(3),36));
      if(level && friendCode(level)===c)return {mode:'friend',level,key:c,query:'?challenge='+c};
    }
    return {mode:'classic',query:'',invalid:true};
  }
  const scope='bpt.v1.';
  function read(k){try{return JSON.parse(localStorage.getItem(scope+k))}catch{return null}}
  function write(k,v){try{localStorage.setItem(scope+k,JSON.stringify(v));return true}catch{return false}}
  const restored=()=>levelNumber(read('restored'))||1;
  function restore(n,frontier){
    const target=levelNumber(n);
    if(!target || target<=Math.max(restored(),frontier))return 'invalid';
    return write('restored',target)?'ok':'storage';
  }
  function bestKey(x){return 'best.'+x.mode+'.'+x.key}
  function best(x){const t=read(bestKey(x));return Number.isSafeInteger(t)&&t>0?t:0}
  function finish(x,ms){
    if(x.mode==='classic')return;
    return write(bestKey(x),Math.min(best(x)||Infinity,Math.max(1,Math.round(ms))));
  }
  function streak(date=new Date()){
    const day=new Date(date);
    if(!best(parse('?daily='+today(day))))day.setUTCDate(day.getUTCDate()-1);
    let n=0;
    while(n<36600 && best(parse('?daily='+today(day)))){
      day.setUTCDate(day.getUTCDate()-1);n++;
    }
    return n;
  }
  // A challenge can never open or update the campaign database.
  function session(x){
    const memory=new Map();
    return {
      getItem(k){return x.mode==='classic'?localStorage.getItem(k):memory.get(k)??null},
      setItem(k,v){if(x.mode==='classic')localStorage.setItem(k,v);else memory.set(k,String(v))}
    };
  }
  function scoreKey(k){
    const match=/^best\.(daily|friend)\.([a-zA-Z0-9-]+)$/.exec(k);
    if(!match)return false;
    const x=parse((match[1]==='daily'?'daily=':'challenge=')+match[2]);
    return x.mode!=='classic' && bestKey(x)===k;
  }
  function backup(frontier){
    const scores={};
    for(const k of Object.keys(localStorage)){
      if(!k.startsWith(scope))continue;
      const id=k.slice(scope.length), t=read(id);
      if(scoreKey(id)&&Number.isSafeInteger(t)&&t>0)scores[id]=t;
    }
    return {format:'bpt-progress-v1',level:Math.max(restored(),frontier),scores};
  }
  function merge(data,frontier){
    if(data?.format!=='bpt-progress-v1'||!Number.isInteger(data.level)||!levelNumber(data.level)||
      !data.scores||typeof data.scores!=='object'||Array.isArray(data.scores))throw Error();
    const rows=Object.entries(data.scores);
    if(rows.some(([k,t])=>!scoreKey(k)||!Number.isSafeInteger(t)||t<1))throw Error();
    for(const [k,t] of rows)if(!write(k,Math.min(t,read(k)||Infinity)))return false;
    return data.level<=Math.max(restored(),frontier)||restore(data.level,frontier)==='ok';
  }
  const api={backup,merge,site,host,today,parse,friendCode,levelNumber,restore,restored,best,finish,streak,session};
  if(typeof module==='object')module.exports=api;
  else root.Challenge=api;
})(globalThis);
