'use strict';
const round = Challenge.parse(location.search);
const special = round.mode !== 'classic';
const progressStore = Challenge.session(round);
const catalog = {
  en: ['Daily challenge','Challenge a friend','Restore progress','Previous level','Enter the level you reached. This unlocks earlier boards. Your old tower and scraps stay on the original site.','Restore level','Back','Enter a higher level, up to 99999.','Browser storage is unavailable.','Play again','Classic game','Best','Hints','Cuts','Copy link','Link copied','Share','Day streak','Original game','This link is invalid. Start a classic game or choose a daily puzzle.','Can you beat my time?','Try this board!','Level','Friend challenge','New puzzle','Play this board','Resets at 00:00 UTC','Progress backup','Export','Import','Invalid backup.','Imported','Personal bests and unlocked levels only. Imports keep higher levels and faster times.'],
  'zh-Hans':['每日挑战','挑战好友','恢复进度','之前玩到的关卡','输入之前玩到的关卡，同时解锁前面的关卡。原有方块塔和废块仍保留在旧站。','恢复关卡','返回','请输入更高的关卡，最大 99999。','无法保存，请检查浏览器存储设置。','再玩一次','普通闯关','最佳','提示','剪切','复制链接','已复制链接','分享','连续天数','原版游戏','链接无效，请开始闯关或选择每日挑战。','你能比我更快吗？','试试这道题！','关卡','好友挑战','新题目','挑战这道题','北京时间每天 08:00 更新','进度备份','导出','导入','备份无效。','已导入','仅备份已解锁关卡和挑战最佳用时。导入时保留更高关卡和更快成绩。'],
  'zh-Hant':['每日挑戰','挑戰好友','恢復進度','之前玩到的關卡','輸入之前玩到的關卡，同時解鎖前面的關卡。原有方塊塔和廢塊仍保留在舊站。','恢復關卡','返回','請輸入更高的關卡，最大 99999。','無法儲存，請檢查瀏覽器設定。','再玩一次','普通闖關','最佳','提示','剪切','複製連結','已複製連結','分享','連續天數','原版遊戲','連結無效，請選擇其他模式。','你能比我更快嗎？','試試這道題！','關卡','好友挑戰','新題目','挑戰這道題','每天 00:00 UTC 更新','進度備份','匯出','匯入','備份無效。','已匯入','只備份已解鎖關卡和最佳時間。匯入時保留較高關卡和較快成績。'],
  ja:['デイリーチャレンジ','友達に挑戦','進行状況を復元','以前のレベル','到達したレベルを入力すると前のレベルも解放されます。以前の塔や切れ端は移行されません。','レベルを復元','戻る','今より高いレベルを入力してください（最大99999）。','保存できません。','もう一度','通常モード','ベスト','ヒント','カット','リンクをコピー','コピーしました','共有','連続日数','元のゲーム','リンクが無効です。別のモードを選択してください。','私のタイムを破れる？','この問題に挑戦！','レベル','友達の挑戦','新しい問題','この問題で遊ぶ','毎日 00:00 UTC に更新','バックアップ','書き出す','読み込む','無効なデータです。','読み込み完了','解放したレベルとベストタイムのみ。良い方の記録を残します。'],
  ko:['오늘의 도전','친구에게 도전','진행 상황 복구','이전 레벨','도달한 레벨을 입력하면 이전 레벨도 열립니다. 기존 탑과 조각은 옮겨지지 않아요.','레벨 복구','뒤로','더 높은 레벨을 입력하세요 (최대 99999).','저장할 수 없습니다.','다시 도전','일반 게임','최고 기록','힌트','자르기','링크 복사','복사 완료','공유','연속 일수','원작 게임','잘못된 링크입니다. 다른 모드를 선택하세요.','내 기록을 깰 수 있나요?','이 퍼즐에 도전하세요!','레벨','친구 도전','새 퍼즐','이 퍼즐 시작','매일 UTC 00:00 갱신','진행 기록 백업','내보내기','가져오기','잘못된 백업입니다.','가져오기 완료','해제된 레벨과 최고 기록만 저장하며 더 나은 기록을 유지합니다.']
};
const tr=i=>(catalog[document.documentElement.lang]||catalog.en)[i];
const byId=id=>document.getElementById(id);
const fmt=ms=>Math.floor(ms/60000)+':'+String(Math.floor(ms/1000)%60).padStart(2,'0')+'.'+String(Math.floor(ms/10)%100).padStart(2,'0');
const slug=d=>d.slice(0,4)+'-'+d.slice(4,6)+'-'+d.slice(6);
const classicLink=n=>'?challenge='+Challenge.friendCode(n);
const modeLabel=()=>round.mode==='daily'?tr(0)+' · '+slug(round.key):tr(23)+' · '+round.level;
let shareBase=location.origin+'/', parentOrigin;
// Keep standalone links manual. An embedded daily board starts on the host handshake.
if(parent!==window && round.mode==='daily'){
  byId('titleDlg').style.visibility='hidden';
  setTimeout(()=>{byId('titleDlg').style.visibility=''},3500);
}
function report(action,method){
  if(parentOrigin && (special || action==='share')){
    parent.postMessage({type:'bpt:event',query:round.query,action,method},parentOrigin);
  }
}
function announce(){
  if(parent!==window)parent.postMessage({type:'bpt:ready',query:round.query,lang:document.documentElement.lang},Challenge.site);
}
window.addEventListener('message',e=>{
  if(e.source!==parent || parent===window || ![Challenge.site,'https://www.puzzleblocktorture.com'].includes(e.origin))return;
  if(e.data?.type!=='bpt:host'||e.data.path!=='/challenges'||e.data.query!==round.query||parentOrigin)return;
  parentOrigin=e.origin;
  shareBase=Challenge.site+'/challenges';
  if(round.mode==='daily' && e.data.autoStart===true){
    const start=()=>{
      if(document.hidden)return;
      document.removeEventListener('visibilitychange',start);
      if(byId('titleDlg').classList.contains('open'))byId('startBtn').click();
      byId('titleDlg').style.visibility='';
    };
    document.addEventListener('visibilitychange',start);
    start();
  }
});
function go(query=''){
  if(parentOrigin)parent.postMessage({type:'bpt:change',query},parentOrigin);
  location.replace('/'+query);
}
function btn(container,id,i,fn,style='secondary'){
  const b=document.createElement('button');
  b.id=id;b.type='button';b.className=style;b.dataset.word=i;b.onclick=fn;
  container.append(b);return b;
}
function text(container,id){
  const p=document.createElement('p');p.id=id;p.className='challenge-note';container.append(p);return p;
}
const run={
  start:0,hints:0,result:null,
  begin(){this.start=performance.now();this.hints=0;this.result=null;report('start')},
  done(g){
    const ms=Math.max(1,Math.round(performance.now()-this.start));
    this.result={ms,cuts:g.cutsTotal-g.cutsLeft,hints:this.hints,level:g.level};
    if(special){
      this.saved=Challenge.finish(round,ms);
      report('complete');
    }
  },
  stats(){const r=this.result;return fmt(r.ms)+' · '+tr(13)+' '+r.cuts+' · '+tr(12)+' '+r.hints}
};
function installModes(g){
  const title=document.querySelector('.title-card'), pause=document.querySelector('#pauseDlg .card'), clear=document.querySelector('#clearDlg .card');
  const deck=document.createElement('div');deck.id='modes';
  title.querySelector('.language-setting').before(deck);
  const info=text(deck,'modeInfo');
  const label=document.createElement('strong');label.id='modeLabel';title.querySelector('h2').after(label);
  const source=document.createElement('a');source.href='https://aaffffffffff123-lang.github.io/block-puzzle/';source.rel='noopener noreferrer';source.target='_blank';source.className='source';title.append(source);
  const modal=byId('tools'), form=byId('restoreForm'), share=byId('shareBox'), msg=byId('notice');
  function panel(show){
    form.hidden=show!==form;share.hidden=show!==share;msg.textContent='';
    modal.showModal();
  }
  function invite(finished){
    const url=shareBase+(special?round.query:classicLink(g.level));
    const title='Puzzle Block Torture · '+(special?modeLabel():tr(22)+' '+g.level);
    const body=finished?run.stats()+'\n'+tr(20):tr(21);
    byId('inviteLabel').textContent=title;
    byId('inviteBody').textContent=body;
    const field=byId('link');field.value=url;
    const native=byId('native');
    native.hidden=!navigator.share;
    native.onclick=async()=>{try{await navigator.share({title,text:title+'\n'+body,url});report('share','native')}catch(e){if(e.name!=='AbortError')field.select()}};
    byId('copy').onclick=async()=>{
      try{await navigator.clipboard.writeText(finished?title+'\n'+body+'\n'+url:url)}
      catch{field.focus();field.select();if(!document.execCommand('copy'))return}
      msg.textContent=tr(15);report('share','copy');
    };
    panel(share);
  }
  if(!special){
    btn(deck,'daily',0,()=>go('?daily='+Challenge.today()),'day');
    deck.append(info);
    btn(deck,'friend',1,()=>invite(false));
    btn(deck,'restore',2,()=>{byId('oldLevel').value='';panel(form)},'plain');
    form.onsubmit=e=>{
      e.preventDefault();
      const result=Challenge.restore(byId('oldLevel').value,g.frontier);
      if(result==='ok')go();
      else msg.textContent=tr(result==='storage'?8:7);
    };
    byId('export').onclick=()=>backup(g.frontier,msg);
    byId('import').onchange=async e=>{
      const f=e.target.files[0];if(!f)return;e.target.value='';
      try{
        if(f.size>2000000)throw Error();
        const result=Challenge.merge(JSON.parse(await f.text()),g.frontier);
        if(!result){msg.textContent=tr(8);return}
        msg.textContent=tr(31);go();
      }catch{msg.textContent=tr(30)}
    };
  }else{
    document.body.classList.add('challenge');
    btn(deck,'classic',10,()=>go());
    btn(clear,'retry',9,()=>go(round.query),'primary');
    btn(pause,'leave',10,()=>go());
    btn(clear,'leaveClear',10,()=>go(),'plain');
    byId('nextBtn').hidden=true;
  }
  btn(pause,'invite',1,()=>invite(false));
  btn(clear,'sendResult',16,()=>invite(true));
  if(special)clear.append(byId('leaveClear'));
  btn(share,'another',24,()=>go(classicLink(7+crypto.getRandomValues(new Uint16Array(1))[0]%78)),'plain');
  const summary=text(clear,'finalScore');clear.querySelector('h2').after(summary);
  byId('dismiss').onclick=()=>modal.close();
  function render(){
    document.querySelectorAll('[data-word]').forEach(e=>e.textContent=tr(+e.dataset.word));
    source.textContent=tr(18);
    label.hidden=!special;
    if(special){
      label.textContent=modeLabel();
      const pb=Challenge.best(round);
      info.textContent=[pb?tr(11)+' '+fmt(pb):'',round.mode==='daily'?tr(17)+' '+Challenge.streak():''].filter(Boolean).join(' · ');
      byId('startBtn').textContent=tr(25);
      for(const id of ['levelLabel','clearSub','pauseSub','redoSub'])byId(id).textContent=modeLabel();
    }else{
      const pb=Challenge.best(Challenge.parse('?daily='+Challenge.today()));
      info.textContent=round.invalid?tr(19):pb?tr(11)+' '+fmt(pb)+' · '+tr(17)+' '+Challenge.streak():tr(26);
    }
    if(run.result)summary.textContent=run.stats()+(special?'\n'+(run.saved?tr(11)+' '+fmt(Challenge.best(round)):tr(8)):'');
  }
  render();
  new MutationObserver(()=>{
    render();
    if(parentOrigin)parent.postMessage({type:'bpt:language',query:round.query,lang:document.documentElement.lang},parentOrigin);
  }).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  if(!special)setInterval(()=>{if(g.mode==='title')render()},60000);
  announce();
  return render;
}
function backup(frontier,msg){
  try{
    const data=Challenge.backup(frontier);
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
    a.download='puzzle-progress-'+Challenge.today()+'.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  }catch{msg.textContent=tr(8)}
}
