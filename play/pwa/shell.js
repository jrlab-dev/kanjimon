(function(){
  'use strict';
  const L=window.KanjimonLanguage||{t:(_k,p,s)=>s.replace(/\{(p\d+)\}/g,(_,k)=>String(p[k])),error:e=>e?.message||String(e)};
  const $=id=>document.getElementById(id),B=KanjimonBackup;
  let owned=false,available=false,recoveryBlocked=false,epoch=0,gameActive=false,busy=false,registration=null;
  let manifestFailed=false;
  let expected=null,release=null,manifest=null,pending=null,downloadId=0,downloadJob=null,installPrompt=null;
  const status=text=>{$('status').textContent=text;};
  const notify=error=>status(L.error(error));
  const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('kanjimon-save-state'):null;
  const migrationKey='kanjimon-pwa-migration-ack-v1';
  const entryParams=new URLSearchParams(location.search);
  let autoStart=entryParams.get('autostart')==='1',entryReady=false,languageReady=false,autoQueued=false;
  const homeConfirmed=entryParams.get('migration')==='confirmed';
  const requestedLanguage=['ja','en'].includes(entryParams.get('lang'))?entryParams.get('lang'):null;
  if(autoStart||homeConfirmed){
    const clean=new URL(location.href);clean.searchParams.delete('autostart');clean.searchParams.delete('migration');
    try{history.replaceState(history.state,'',clean.href);}catch(e){autoStart=false;}
  }
  try{$('closed').checked=localStorage.getItem(migrationKey)==='1';}catch(e){}
  // First visit on this device (no game record, no interrupted restore): the migration check is only for
  // players coming from an older version, so skip it and go straight to the start button.
  try{
    if(!$('closed').checked&&B.KEYS.concat(B.JOURNAL).every(k=>localStorage.getItem(k)===null)){
      $('closed').checked=true;$('migration').dataset.skip='fresh';localStorage.setItem(migrationKey,'1');
    }
  }catch(e){}
  $('migration').hidden=$('closed').checked;
  // 2026-12-10：pwa.html は確認欄を shell.css で隠して始まる（記録の無い端末に一瞬も見せない）。出すかどうかは上の1行が決める。
  $('migration').dataset.ready='1';
  // 2026-12-10：日本語で始めるときは pwa/assets.json を待たない。ゲームの場所は pwa.html の <html data-game> に書いてある
  // （assets.json の "game" と同じ値。届いたら assets.json の値を使う）。英語で始めるときと data-game の無い古い画面は今まで通り待つ。
  const defaultGame=document.documentElement.dataset.game||'';
  let englishAtBoot=requestedLanguage==='en';
  try{if(!requestedLanguage)englishAtBoot=localStorage.getItem('kanjimon-display-language-v1')==='en';}catch(e){}
  if(entryParams.get('languagePreview')==='1')englishAtBoot=true;
  const gameUrl=()=>manifest?.game||(englishAtBoot?'':defaultGame);
  // 英語用の i18n/regional-contract.js・game-loader.js は英語のときだけ読む（読み込み役は pwa.html の head にある）。
  const loadEnglishScripts=()=>window.KanjimonLoadEnglish?window.KanjimonLoadEnglish():Promise.resolve();
  let manifestWait=null,lockSettled=false,docReady=false;
  // 自動で押すのは、入口の全スクリプト（計測を含む）が動いた後＝DOMContentLoaded の後だけ（shell_start を数えそこねないため）。
  document.addEventListener('DOMContentLoaded',()=>{docReady=true;refresh();},{once:true});
  addEventListener('load',()=>{if(!docReady){docReady=true;refresh();}},{once:true});
  // 2026-12-10：トップのボタン（autostart=1）から来たとき、ゲームが操作を受け付けるまで「じゅんびちゅう」を1枚だけ重ねる。
  // 外す合図＝ゲームの game-bridge.js が KanjimonShell.gameReady を呼び、ゲームの DOMContentLoaded（名前入力・主人公えらびを開く処理）が
  // 済み、ゲームの絵の読み込み画面（#imageLoading）が無いこと。保険＝始まる前15秒・全体40秒で必ず外す。失敗・中断・確認が要る時はすぐ外す（今までの画面に戻る）。
  const boot=(()=>{
    const root=document.documentElement,box=$('boot'),bar=$('boot-bar');
    let on=!!(box&&bar&&root.classList.contains('km-boot'));
    const born=Date.now();let startedAt=0,starting=false,childStarted=false,target=.15,shown=.05,timer=null,watcher=null;
    function set(v){if(v>target)target=Math.min(v,1);}
    function done(){
      if(!on)return;on=false;clearInterval(timer);watcher?.disconnect();
      box.setAttribute('aria-busy','false');box.classList.add('leaving');
      setTimeout(()=>{root.classList.remove('km-boot','km-boot-en');box.hidden=true;},320);
    }
    // 遊べるようになったら、その場で押せるようにする（覆いは押せない状態にしてから0.3秒で消える）
    function finish(){if(!on)return;target=shown=1;bar.style.width='100%';done();}
    function inspect(){
      let d;
      try{d=$('game').contentDocument;}catch(e){done();return;}
      if(!d||d.URL==='about:blank')return;
      if(!d.getElementById('screen-title')){if(d.readyState!=='loading')done();return;}   // ゲームでない頁（通信の失敗など）
      set(.45);
      if(!childStarted)return;
      const loading=d.getElementById('imageLoading');
      if(!loading){finish();return;}
      const retry=d.getElementById('imageLoadingRetry');
      if(retry&&!retry.hidden){done();return;}   // 絵が読めなかった＝ゲーム自身の「もういちど よみこむ」を見せる
      const m=/(\d+)\s*\/\s*(\d+)/.exec(d.getElementById('imageLoadingText')?.textContent||'');
      if(m&&+m[2]>0)set(.7+.28*Math.min(1,m[1]/m[2]));
    }
    function step(){
      if(!on)return;
      const now=Date.now();
      if(now-born>40000||(!startedAt&&now-born>15000)){done();return;}
      if(startedAt)inspect();
      if(!on)return;
      const cap=Math.min(.97,target+.08);
      shown+=target>shown?(target-shown)*.25:Math.max(0,cap-shown)*.015;
      bar.style.width=(shown*100).toFixed(1)+'%';
    }
    if(on){
      timer=setInterval(step,200);step();
      $('game').addEventListener('load',()=>{
        if(!on||!startedAt)return;
        let d=null;try{d=$('game').contentDocument;}catch(e){}
        if(!d||d.URL==='about:blank'||!d.getElementById('screen-title')){done();return;}
        childStarted=true;inspect();
      });
    }
    return {
      get on(){return on;},
      starting(){starting=true;},
      childReady(){
        if(!on)return;
        set(.7);
        try{
          const d=$('game').contentDocument;
          // ゲームの絵の読み込み画面（#imageLoading）は body の直下に足し・外される。外れた瞬間に気づけるよう body を見張る
          watcher=new MutationObserver(()=>{if(childStarted)inspect();});watcher.observe(d.body||d.documentElement,{childList:true});
          if(d.readyState==='complete')childStarted=true;
          else d.addEventListener('DOMContentLoaded',()=>{childStarted=true;inspect();},{once:true});
        }catch(e){done();}
      },
      sync(){
        if(!on)return;
        if(gameActive){if(!startedAt)startedAt=Date.now();set(.3);return;}
        if(startedAt||starting){if(!busy)done();return;}   // 始めようとして始まらなかった・ゲームを閉じた
        if(!autoStart||!$('migration').hidden){done();return;}
        if(entryReady)set(.22);
        if(entryReady&&lockSettled&&$('start').disabled&&!busy&&!L.busy&&!downloadJob)done();   // 押せないまま止まる理由がある（別の画面・古いブラウザ・記録の問題など）
      }
    };
  })();
  function readyStatus(){
    if(owned&&available&&entryReady&&!languageReady){
      status('English could not be loaded. Select English in settings to retry. ');
      const link=document.createElement('a');
      link.href='pwa.html?lang=ja&autostart=1';link.textContent='Play in Japanese / 日本語ではじめる';
      $('status').append(link);return;
    }
    if(owned&&available&&!gameActive&&L.locale==='en'&&!L.gameReady()){
      status('English save settings are ready. The adventure is not available in English yet.');return;
    }
    if(owned&&available&&!gameActive)status(gameUrl()?($('closed').checked?L.t("shell.7af7bb1c4d0938c8",{},"じゅんびが できたよ！"):L.t("shell.da81c69d1f91557f",{},"はじめの かくにんを してね。")):manifestFailed?L.t("shell.977f948fbd830825",{},"ゲームの準備情報を読み込めませんでした。通信を確認して、この画面を開き直してください。"):L.t("shell.7ff47b87f14d2743",{},"ゲームの じゅんび中だよ。少しまってね。"));
  }
  function refresh(){
    $('start').disabled=!entryReady||!languageReady||!gameUrl()||!owned||!available||!$('closed').checked||busy||!!downloadJob||!!L.busy||!!(L.gameReady&&!L.gameReady());
    L.sync?.();
    if(autoStart&&entryReady&&docReady&&!autoQueued&&!$('start').disabled&&(!requestedLanguage||requestedLanguage===L.locale)){
      autoQueued=true;queueMicrotask(()=>{
        autoQueued=false;
        if(!autoStart||$('start').disabled||gameActive)return;
        autoStart=false;boot.starting();$('start').click();
      });
    }
    boot.sync();
    $('import').disabled=!owned||!(available||recoveryBlocked)||!$('closed').checked||busy||!!downloadJob;
    $('export').disabled=busy||!!downloadJob;
    $('update').disabled=busy||!!downloadJob;
    $('check-update').disabled=!registration?.active||!!downloadJob;
    $('retry').hidden=owned&&available;
    try{
      const raw=localStorage.getItem(B.KEY);
      if(raw===null){$('summary').textContent=L.t("shell.23e29b1f626cce9a",{},"この端末には、まだ記録がありません。");return;}
      const d=B.validateSave(JSON.parse(raw));
      $('summary').textContent=L.t("shell.bfc95f210a1ba82d",{p0:(d.caught.length),p1:(d.unlocked),p2:((d.newGamePlus?.cycle||0)+1)},"なかま {p0}体・到達した場所 {p1}・{p2}しゅうめの たび");
    }catch(e){$('summary').textContent=L.t("shell.243b93effd6301f2",{},"記録を確認できません。ファイルから復元できます。");}
  }
  function assertOwner(token,repair=false){
    if(!owned||!(available||repair&&recoveryBlocked&&!gameActive)||token!==epoch)throw Error(L.t("shell.7ef48ca2cbf06103",{},"記録の編集権がありません。ゲームを開き直してください。"));
    for(const k of B.KEYS)if(localStorage.getItem(k)!==expected[k]){
      available=false;saveFailed(epoch);refresh();
      throw Error(L.t("shell.780f3f7624560f69",{},"別の画面で記録が変わりました。今の記録をファイルに保存してください。"));
    }
  }
  // 第5弾 P1：子どもには「このまま あそべる」ことだけを伝え、とじて続けられるようにする。理由と書き出しは「おうちの かたへ」の中。
  // とじたあとは、ゲームが次に保存するとき（save()）に自動で もう一度ためす。別の画面で記録が変わったとき（available=false）は続けても保存できないので、とじるボタンは出さない。
  function saveErrorReason(error){$('save-error-reason').textContent=error?L.t("shell.8943651c34c49dab",{p0:L.error(error)},"理由：{p0}"):'';}
  function saveFailed(token,error){
    if(token!==epoch||!gameActive)return;
    const fresh=$('save-error').hidden;
    $('game').inert=true;$('save-error').hidden=false;
    if(fresh){$('save-error-message').textContent=available?L.t("shell.a1f5f1502b524d21",{},"このまま あそべるよ。ページを とじると、さいごに ほぞんした ところに もどるよ。"):L.t("shell.0886409e03c3b200",{},"おうちの かたを よんでね。");$('save-error-adult').open=!available;saveErrorReason(error);}
    else if(error)saveErrorReason(error);
    $('save-error-close').hidden=!available;
    setTimeout(()=>{
      if(token===epoch&&$('game').contentWindow.KanjimonStoryOutcome?.locked)$('retry-save').textContent=L.t("shell.ec5e9b6327e82bf6",{},"ゲームの保存画面へ もどる");
    },0);
    (available?$('save-error-close'):$('rescue')).focus();
  }
  function closeSaveError(){
    $('game').inert=false;$('save-error').hidden=true;
    $('game').contentWindow.document.getElementById('writing-save-retry')?.focus();
  }
  // The records/settings bar only appears while the game shows its title screen (the only place it can be used),
  // so it never covers the field or battle controls.
  function onTitleScreen(){
    try{
      const d=$('game').contentWindow.document;
      return !!d.getElementById('screen-title')?.classList.contains('active')&&!d.querySelector('.nm-overlay.show,.op1-overlay.show,#heroSelectOverlay.first.show,#openingMovie:not([hidden])');   // 序盤改善 第4弾 H1：初めての主人公えらびも名前入力と同じく帯を出さない
    }catch(e){return false;}
  }
  let titleTimer=null;
  function watchTitle(){
    clearInterval(titleTimer);
    const tick=()=>{const on=gameActive&&onTitleScreen();if($('play').classList.contains('on-title')!==on)$('play').classList.toggle('on-title',on);};
    tick();titleTimer=setInterval(tick,300);
  }
  window.KanjimonShell={
    get epoch(){return epoch;},
    owns:token=>owned&&available&&token===epoch,
    read(token,k){if(!B.KEYS.includes(k))throw Error('Unknown save key');assertOwner(token);return localStorage.getItem(k);},
    write(token,k,v){
      if(!B.KEYS.includes(k)||!gameActive)throw Error('Game is not active');
      assertOwner(token);
      try{B.validateSave(JSON.parse(v));localStorage.setItem(k,v);if(localStorage.getItem(k)!==v)throw Error(L.t("shell.08e2591afde55edc",{},"記録を保存できませんでした。"));expected[k]=v;}
      catch(e){saveFailed(token,e);throw e;}
    },
    remove(token,k){
      if(!B.KEYS.includes(k)||!gameActive)throw Error('Game is not active');
      assertOwner(token);
      try{localStorage.removeItem(k);expected[k]=null;}catch(e){saveFailed(token,e);throw e;}
    },
    saveFailed,
    gameReady(token){if(token!==epoch)return;$('manage').disabled=false;boot.childReady();}
  };
  function initialize(){
    try{
      B.recover(localStorage);
      if(localStorage.getItem(B.JOURNAL)!==null)throw Error(L.t("shell.0c66773b6e5ba37f",{},"中断した復元の控えを確認できませんでした。"));
      expected=B.read(localStorage);
      for(const raw of Object.values(expected))if(raw!==null)B.validateSave(JSON.parse(raw));
      available=true;recoveryBlocked=false;
      if(homeConfirmed){
        localStorage.setItem(migrationKey,'1');$('closed').checked=true;$('migration').hidden=true;
      }
      // A corrupt record may be restored, but must never boot as a new game.
      readyStatus();
    }catch(e){
      available=false;recoveryBlocked=false;
      try{expected=B.read(localStorage);recoveryBlocked=true;}catch(readError){}
      notify(e);
      $('settings').open=true;
    }
    refresh();
  }
  async function acquire(){
    if(owned){initialize();return;}
    if(!navigator.locks?.request){lockSettled=true;status(L.t("shell.9bed01e8bf9e67c4",{},"このブラウザでは記録を安全に編集できません。新しいSafariまたはChromeで開いてください。記録の書き出しはできます。"));refresh();return;}
    $('retry').disabled=true;
    try{
      await navigator.locks.request('kanjimon-save-writer',{mode:'exclusive',ifAvailable:true},async lock=>{
        $('retry').disabled=false;
        if(!lock){lockSettled=true;status(L.t("shell.50f4af7dd93bed41",{},"別の画面で開いています。そちらを閉じてから「もういちど かくにん」を押してください。"));refresh();return;}
        owned=true;lockSettled=true;initialize();channel?.postMessage('owned');
        await new Promise(resolve=>{release=resolve;});
        available=false;owned=false;release=null;refresh();channel?.postMessage('released');
      });
    }catch(e){$('retry').disabled=false;lockSettled=true;notify(e);refresh();}
  }
  function download(text,name){
    const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
  function exportSave(emergency=false){
    try{
      if(localStorage.getItem(B.JOURNAL)!==null&&!emergency){
        download(localStorage.getItem(B.JOURNAL),'kanjimon-recovery.json');
        status(L.t("shell.877421919f4666d6",{},"中断した復元の控えを保存しました。通常の引き継ぎファイルではありません。"));return;
      }
      let storage=localStorage;
      if(emergency){
        const current=$('game').contentWindow.KanjimonPwaGame?.emergency();
        B.validateSave(current);
        storage={getItem:k=>k===B.KEY?JSON.stringify(current):localStorage.getItem(k)};
      }
      download(B.exportText(storage,manifest?.version||''),'kanjimon-backup.json');
      if(!emergency)status(L.t("shell.01e5288159c912c7",{},"記録ファイルの保存を開きました。端末の保存先を確認してください。"));
    }catch(e){notify(e);if(emergency)$('save-error-reason').textContent=L.t("shell.8d04b9c7c790fc6a",{},"書き出しできませんでした。もう一度お試しください。");}
  }
  function closeGame(){
    autoStart=false;
    const bridge=$('game').contentWindow.KanjimonPwaGame;
    bridge?.stop();epoch++;gameActive=false;clearInterval(titleTimer);$('play').classList.remove('on-title');
    $('game').src='about:blank';$('play').hidden=true;$('home').hidden=false;
    $('game').inert=false;refresh();
    $('settings').open=true;
    $('migration').hidden=$('closed').checked;
  }
  $('start').onclick=async()=>{
    if($('start').disabled||gameActive)return;
    autoStart=false;
    try{
      assertOwner(epoch);
      if(!gameUrl())throw Error(L.t("shell.977f948fbd830825",{},"ゲームの準備情報を読み込めませんでした。通信を確認して、この画面を開き直してください。"));
      for(const raw of Object.values(expected))if(raw!==null)B.validateSave(JSON.parse(raw));
      busy=true;refresh();
      if(L.locale==='en'){
        const raw=expected[B.KEY],record=raw?JSON.parse(raw):null;
        await loadEnglishScripts();assertOwner(epoch);
        await KanjimonGamePacks.ensure(Math.max(record?.field?.zone||record?.fieldZone||1,record?.unlocked||1));
        assertOwner(epoch);window.KanjimonGameLanguage=KanjimonGamePacks.bundle;
      }else window.KanjimonGameLanguage=null;
      epoch++;gameActive=true;$('manage').disabled=true;$('home').hidden=true;$('play').hidden=false;watchTitle();
      $('game').src=gameUrl()+(location.search||'')+(location.hash||'');
      navigator.storage?.persist?.().catch(()=>{});
    }catch(e){notify(e);}finally{busy=false;refresh();}
  };
  $('manage').onclick=()=>{
    try{
      const bridge=$('game').contentWindow.KanjimonPwaGame;
      if(!bridge?.safe()){alert(L.t("shell.eeefb0fc53cee472",{},"ゲームのタイトル画面へもどってから開いてください。"));return;}
      bridge.snapshot();closeGame();status(L.t("shell.34254de9bb3fca48",{},"記録を保存しました。"));
    }catch(e){saveFailed(epoch);}
  };
  $('rescue').onclick=()=>exportSave(true);
  $('save-error-close').onclick=()=>{if(available)closeSaveError();};
  $('retry-save').onclick=()=>{
    try{
      assertOwner(epoch);
      const child=$('game').contentWindow;
      if(child.KanjimonStoryOutcome?.locked){$('game').inert=false;$('save-error').hidden=true;child.document.getElementById('writing-save-retry')?.focus();return;}
      const d=child.KanjimonPwaGame.emergency();B.validateSave(d);
      KanjimonShell.write(epoch,B.KEY,JSON.stringify(d));
      $('game').inert=false;$('save-error').hidden=true;
    }catch(e){$('save-error-message').textContent=available?L.t("shell.83baf2289bae462e",{},"まだ ほぞん できなかったよ。このまま あそべるよ。"):L.t("shell.0886409e03c3b200",{},"おうちの かたを よんでね。");saveErrorReason(e);}
  };
  // 書き出しは assets.json の版番号を書き込むので、まだ届いていなければ少し（最長4秒）待つ。
  $('export').onclick=async()=>{
    if(!manifest&&manifestWait)await Promise.race([manifestWait,new Promise(r=>setTimeout(r,4000))]);
    exportSave();
  };
  $('retry').onclick=()=>acquire();
  $('closed').onchange=()=>{
    try{localStorage.setItem(migrationKey,$('closed').checked?'1':'0');}catch(e){}
    if(owned&&available)readyStatus();
    refresh();
  };
  $('import').onclick=()=>{if(!$('import').disabled)$('file').click();};
  $('file').onchange=async()=>{
    const file=$('file').files[0];$('file').value='';if(!file)return;
    busy=true;refresh();
    try{
      assertOwner(epoch,true);
      if(file.size>B.MAX)throw Error(L.t("shell.78dcbbf56ef974b2",{},"記録ファイルは8MBまでです。"));
      const text=await file.text();assertOwner(epoch,true);
      const doc=B.parse(text);pending=text;
      $('restore-summary').textContent=L.t("shell.cd17c2b0e52d8c84",{p0:(doc.records[B.KEY].caught.length),p1:(doc.records[B.KEY].unlocked)},"なかま {p0}体・場所 {p1}までの記録に戻します。");
      if(recoveryBlocked&&localStorage.getItem(B.JOURNAL)!==null)$('restore-summary').textContent+=L.t("shell.3a94b67f5c56ce62",{}," 中断した復元の控えをファイルに退避し、この記録で置き換えます。");
      $('restore').hidden=false;
    }catch(e){pending=null;notify(e);}
    finally{busy=false;refresh();}
  };
  $('cancel-restore').onclick=()=>{pending=null;$('restore').hidden=true;refresh();};
  $('confirm-restore').onclick=()=>{
    if(!pending||busy||gameActive)return;
    busy=true;refresh();
    try{
      assertOwner(epoch,true);epoch++;
      if(recoveryBlocked&&localStorage.getItem(B.JOURNAL)!==null)download(localStorage.getItem(B.JOURNAL),'kanjimon-recovery.json');
      B.restore(localStorage,pending,{replaceInterrupted:recoveryBlocked});
      pending=null;$('restore').hidden=true;expected=B.read(localStorage);
      available=true;recoveryBlocked=false;
      status(L.t("shell.bc8713919911c816",{},"記録を戻しました。「ゲームを はじめる」から続けられます。"));
    }catch(e){
      try{B.recover(localStorage);expected=B.read(localStorage);if(localStorage.getItem(B.JOURNAL)!==null)available=false;}catch(recovery){available=false;}
      notify(e);
    }finally{busy=false;refresh();}
  };
  addEventListener('storage',e=>{
    if(owned&&B.KEYS.includes(e.key)&&e.newValue!==expected?.[e.key]){
      available=false;saveFailed(epoch);status(L.t("shell.5625ada67b7d723d",{},"別の画面で記録が変わりました。先に開いていたゲームを閉じてください。"));refresh();
    }
  });
  addEventListener('pagehide',()=>{epoch++;gameActive=false;release?.();});
  addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
  function message(worker,type,extra={}){
    return new Promise((resolve,reject)=>{
      if(!worker){reject(Error(L.t("shell.161f29359890724d",{},"保存の準備ができていません。")));return;}
      const port=new MessageChannel(),timer=setTimeout(()=>{port.port1.close();reject(Error(L.t("shell.88ca2a8bad7ccfa2",{},"通信が途切れました。もう一度試してください。")));},180000);
      port.port1.onmessage=e=>{
        const d=e.data;
        if(d.progress!==undefined){if(extra.id===downloadId){$('progress').value=d.progress;$('download-status').textContent=L.t("shell.6bc84aa43689f571",{p0:(Math.round(d.progress*100))},"{p0}% 保存中");}return;}
        clearTimeout(timer);port.port1.close();
        if(d.ok)resolve(d);else reject(Error(d.error||L.t("shell.7806e5bb59b4312c",{},"保存できませんでした。")));
      };
      worker.postMessage({type,...extra},[port.port2]);
    });
  }
  async function prepare(group){
    if(downloadJob||busy)return;
    const id=++downloadId,job={id,cancelled:false};downloadJob=job;refresh();
    const check=()=>{if(job.cancelled||id!==downloadId)throw Error(L.t("shell.83d00474e059f79f",{},"ダウンロードを停止しました。途中までの素材は次回に利用できます。"));};
    $('download').disabled=true;$('movie').disabled=true;$('cancel-download').hidden=false;
    $('progress').hidden=false;$('progress').value=0;$('cancel-download').disabled=false;
    try{
      if(!registration?.active){
        registration=await navigator.serviceWorker.register('sw.js',{scope:'./',updateViaCache:'none'});
        observeRegistration();
        if(job.cancelled)registration.installing?.postMessage({type:'CANCEL_INSTALL'});
        check();
        const worker=registration.installing||registration.waiting;
        if(worker&&worker.state!=='activated')await new Promise((resolve,reject)=>{
          const timer=setTimeout(()=>reject(Error(L.t("shell.9193c0bed8f634f6",{},"保存に時間がかかっています。通信を確認して再試行してください。"))),180000);
          const check=()=>{
            if(worker.state==='activated'){clearTimeout(timer);resolve();}
            if(worker.state==='redundant'){clearTimeout(timer);reject(Error(L.t("shell.e31cd8d1ff2984f5",{},"基本の保存を完了できませんでした。途中までの素材は再試行に利用できます。")));}
          };
          worker.addEventListener('statechange',check);check();
        });
      }
      check();
      await message(registration?.active,'CACHE',{group,id});
      check();
      if(group==='core'&&L.locale==='en'){
        for(const languageGroup of KanjimonGamePacks.groups){await message(registration?.active,'CACHE',{group:languageGroup,id});check();}
      }
      if(id===downloadId)$('download-status').textContent=L.t("shell.a9dba977b43f0315",{},"保存が完了しました。");
    }catch(e){if(id===downloadId)$('download-status').textContent=L.error(e);}
    finally{if(downloadJob===job){downloadJob=null;$('download').disabled=false;$('movie').disabled=false;$('cancel-download').hidden=true;$('progress').hidden=true;refresh();}}
  }
  $('download').onclick=()=>prepare('core');
  $('movie').onclick=()=>prepare('movie');
  $('cancel-download').onclick=()=>{
    if(!downloadJob)return;
    downloadJob.cancelled=true;const cancelledId=downloadJob.id;downloadId++;
    registration?.installing?.postMessage({type:'CANCEL_INSTALL'});
    registration?.active?.postMessage({type:'CANCEL',id:cancelledId});
    $('cancel-download').disabled=true;
    $('download-status').textContent=L.t("shell.83d00474e059f79f",{},"ダウンロードを停止しました。途中までの素材は次回に利用できます。");
  };
  $('check-update').onclick=async()=>{
    if(downloadJob||busy||gameActive||!registration)return;
    $('check-update').disabled=true;
    try{await registration.update();$('update').hidden=!registration.waiting;$('update-status').textContent=registration.waiting?L.t("shell.6990f5bb0d3e8569",{},"新しい版の準備ができました。"):L.t("shell.03f4d76f9af411b1",{},"更新の確認を開始しました。");}
    catch(e){$('update-status').textContent=L.t("shell.b337d41031fc028a",{},"通信できませんでした。今の版はそのまま使えます。");}
    finally{$('check-update').disabled=false;}
  };
  $('update').onclick=async()=>{
    if(gameActive||busy||downloadJob||!owned)return;
    $('update').disabled=true;
    try{
      assertOwner(epoch);
      const worker=registration.waiting;
      await message(worker,'ACTIVATE');
      if(worker.state!=='activated')await new Promise((resolve,reject)=>{
        const timer=setTimeout(()=>reject(Error(L.t("shell.f8b58f574d635550",{},"更新の準備を待っています。少し後でもう一度お試しください。"))),15000);
        worker.addEventListener('statechange',()=>{if(worker.state==='activated'){clearTimeout(timer);resolve();}});
      });
      location.reload();
    }catch(e){$('update-status').textContent=L.error(e);$('update').disabled=false;}
  };
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false;});
  $('install').onclick=async()=>{if(!installPrompt)return;await installPrompt.prompt();installPrompt=null;$('install').hidden=true;};
  function fetchManifest(){
    // 2026-12-10：no-store → no-cache（変わっていなければ 304 で済む。更新は毎回たしかめるので届く）
    if(!manifestWait)manifestWait=(async()=>{
      try{const r=await fetch('pwa/assets.json',{cache:'no-cache'});if(!r.ok)throw Error();const m=await r.json();if(!m?.game)throw Error();manifest=m;}
      catch(e){manifest=null;manifestFailed=true;$('download-status').textContent=L.t("shell.1751cb26aabfa67a",{},"通信できないため、保存の準備ができませんでした。");}
      return manifest;
    })();
    return manifestWait;
  }
  const canChangeLanguage=()=>!gameActive&&!busy&&!downloadJob&&!pending;
  function entryOpened(){
    entryReady=true;
    languageReady=!requestedLanguage||requestedLanguage===L.locale;
    if(requestedLanguage&&requestedLanguage!==L.locale){
      autoStart=false;
      $('settings').open=true;
      status('English could not be loaded. Select English in settings to retry, or choose 日本語.');
      refresh();
    }
    readyStatus();refresh();
  }
  async function setup(){
    if(englishAtBoot||!defaultGame){
      // 英語・古い画面：今まで通り assets.json と言語の準備がそろってから押せる
      try{await loadEnglishScripts();}catch(e){}
      await fetchManifest();
      if(manifest)await L.connect?.(manifest,canChangeLanguage);
      entryOpened();
    }else{
      // 日本語：すぐ押せる。assets.json は裏で読み、届いたら言語の設定欄などを用意する
      // 2026-12-30：自動で始めるときは、ゲームの通信をじゃましないよう少し後（または設定を開いた時）に読む
      const later=autoStart;
      entryOpened();
      if(later)await new Promise(resolve=>{setTimeout(resolve,25000);$('settings').addEventListener('toggle',resolve,{once:true});});
      await fetchManifest();
      if(manifest)await L.connect?.(manifest,canChangeLanguage);
      readyStatus();refresh();
    }
    if('serviceWorker' in navigator&&isSecureContext){
      try{
        registration=await navigator.serviceWorker.getRegistration('pwa.html');
        $('download').disabled=false;$('movie').disabled=false;
        if(registration)observeRegistration();
        $('download-status').textContent=manifest?L.t("shell.bb00683f31c99c01",{p0:((manifest.files.filter(f=>f.group==='core').reduce((n,f)=>n+f.bytes,0)/1000000).toFixed(1))},"基本の画面は約{p0}MB、動画は約18.8MBです。"):L.t("shell.aa6ea18641ff5423",{},"保存を始めると基本画面をダウンロードします。");
      }catch(e){$('download-status').textContent=L.t("shell.9e07464fd78e6c8d",{},"保存の準備に失敗しました。通信を確認して、この画面を開き直してください。");}
    }else $('download-status').textContent=L.t("shell.bc44033f404580c4",{},"この開き方では素材を保存できません。公開後のHTTPS画面で利用できます。");
  }
  function observeRegistration(){
    const state=()=>{
      $('check-update').disabled=!registration.active||!!downloadJob;
      $('update').hidden=!registration.waiting;
      if(registration.waiting)$('update-status').textContent=L.t("shell.d817612063a5f1c3",{},"新しい版の準備ができました。ゲームを閉じたこの画面で更新できます。");
      else if($('update-status').textContent===L.t("shell.d817612063a5f1c3",{},"新しい版の準備ができました。ゲームを閉じたこの画面で更新できます。"))$('update-status').textContent='';
    };
    registration.addEventListener('updatefound',()=>registration.installing?.addEventListener('statechange',state));
    registration.installing?.addEventListener('statechange',state);state();
  }
  navigator.serviceWorker?.addEventListener('message',e=>{
    if(e.source!==registration?.installing||downloadJob?.cancelled)return;
    if(e.data?.type==='INSTALL_PROGRESS'){
      $('progress').value=e.data.progress;
      $('download-status').textContent=L.t("shell.43c819bfd8bb8135",{p0:(Math.round(e.data.progress*100))},"基本の画面 {p0}% 保存中");
    }
  });
  // 設定で English を選んだとき、英語用のスクリプトがまだなら先に読んでから切り替える
  document.addEventListener('change',e=>{
    const select=e.target;
    if(select?.id!=='language-choice'||select.value!=='en'||(window.KanjimonGamePacks&&window.KanjimonRegionalContract))return;
    e.stopImmediatePropagation();
    select.disabled=true;
    loadEnglishScripts().then(()=>L.change?.('en')).catch(()=>{
      select.value=L.locale;
      if($('language-error'))$('language-error').textContent='English could not be enabled. Check your connection and select English to retry. / 英語に切り替えられませんでした。再度選び直してください。';
    }).finally(()=>{L.sync?.();refresh();});
  },true);
  addEventListener('kanjimon-language-change',()=>{if(entryReady)languageReady=true;readyStatus();refresh();});
  addEventListener('kanjimon-language-busy',()=>refresh());
  acquire();setup();
})();
