/* かんじモンRPG アクセス解析（GA4）。
 * ゲームの処理は書き換えず、決まった関数の呼び出しを外から見て記録だけを送る。
 * 個人が分かる情報（主人公の名前など）は送らない。
 * 数えない端末：?nocount=1 を一度開くと、その端末では読み込まない（?nocount=0 で戻す）。 */
(function () {
  'use strict';
  var ID = 'G-C0YDVCV847';
  var KEY = 'dev_nocount';

  function toast(msg) {
    var d = document.createElement('div');
    d.textContent = msg;
    d.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647;' +
      'background:#222;color:#fff;padding:10px 16px;border-radius:10px;font:14px/1.4 sans-serif;';
    (document.body || document.documentElement).appendChild(d);
    setTimeout(function () { d.remove(); }, 4000);
  }
  try {
    var q = new URLSearchParams(location.search).get('nocount');
    if (q === '1') { localStorage.setItem(KEY, '1'); }
    if (q === '0') { localStorage.removeItem(KEY); }
    if (q === '1' || q === '0') {
      var msg = q === '1' ? 'この端末は かぞえません（アクセス解析オフ）' : 'この端末も かぞえます（アクセス解析オン）';
      if (document.body) toast(msg); else document.addEventListener('DOMContentLoaded', function () { toast(msg); });
    }
    if (localStorage.getItem(KEY) === '1') return;
  } catch (e) {}
  // 本番の住所以外（手元の検査・試作）では送らない。
  if (location.hostname !== 'kanjimon.jr-genius.jp' || location.protocol !== 'https:') return;
  if (window.__kmAnalytics) return;
  window.__kmAnalytics = true;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
  var tag = document.createElement('script');
  tag.async = true;
  tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(tag);

  function send(name, params) {
    try { window.gtag('event', name, params || {}); } catch (e) {}
  }
  // ゲーム本体の関数を包む。元の関数は必ず先に・同じ引数で呼び、記録の失敗はゲームに影響させない。
  function wrap(name, before, after) {
    var orig = window[name];
    if (typeof orig !== 'function' || orig.__kmWrapped) return;
    var w = function () {
      var ctx;
      try { ctx = before ? before.apply(this, arguments) : undefined; } catch (e) {}
      var r = orig.apply(this, arguments);
      try { if (after) after.call(this, ctx, arguments); } catch (e) {}
      return r;
    };
    w.__kmWrapped = true;
    window[name] = w;
  }
  function g(fn, fb) { try { return fn(); } catch (e) { return fb; } }

  function hookGame() {
    if (typeof window.afterBattleWin !== 'function') return; // ゲーム画面以外（トップ・プリント）
    // 3：バトル勝利
    wrap('afterBattleWin', function () {
      var field = g(function () { return battleSource === 'field'; }, false);
      return {
        zone: field ? g(function () { return fieldZone; }, 0) : g(function () { return curStage; }, 0),
        battle_src: g(function () { return battleSource; }, ''),  // GA4では source が「来た経路」の予約語なので別名にする
        mode: g(function () { return difficulty; }, ''),
        boss: g(function () { return field && fieldIsBoss; }, false) ? 1 : 0
      };
    }, function (ctx) { nWin++; if (ctx) send('battle_win', ctx); });

    // 4：漢字ゲット（セーブのたびに、なかまが増えたかを比べる）
    var known = new Set(g(function () { return Array.from(caught); }, []));
    var sentKanji = 0;
    wrap('save', null, function () {
      var now = g(function () { return Array.from(caught); }, null);
      if (!now) return;
      now.forEach(function (i) {
        if (known.has(i)) return;
        known.add(i);
        if (sentKanji >= 60) return; // 1回の訪問で送りすぎない
        sentKanji++;
        send('kanji_get', {
          kanji: g(function () { return K[i].c; }, ''),
          total: now.length,
          mode: g(function () { return difficulty; }, '')
        });
      });
    });

    // 5：ボス撃破（同じ訪問で同じ地域は1回だけ）
    var bossSent = {};
    wrap('fieldBossDown', function (zone) {
      return { zone: zone, first: g(function () { return !cleared.has(zone); }, true) ? 1 : 0 };
    }, function (ctx) {
      if (!ctx || bossSent[ctx.zone]) return;
      bossSent[ctx.zone] = 1;
      send('boss_down', {
        zone: ctx.zone,
        zone_name: g(function () { return zoneNameOf(ctx.zone); }, ''),
        first: ctx.first
      });
    });

    // 6：学年クリア
    wrap('startGradeCeremony', function (grade) { return grade; }, function (grade) {
      if (grade != null) send('grade_clear', { grade: grade });
    });

    // 7〜10（2026-11-25追加）：どこでやめたかを見るための記録
    var t0 = Date.now(), nBattle = 0, nWin = 0, nWrong = 0;
    function zinfo(zone) {
      return { zone: zone, zone_name: g(function () { return zoneNameOf(zone); }, '') };
    }
    function bossNow() {
      return g(function () { return (fieldIsBoss || isJukugoBoss || isTwinBoss) ? 1 : 0; }, 0);
    }
    // 12/29：名前を決めずにすぐ戦いから始まる形になったので、はじめての子は最初の戦いが始まった時を game_start(new) とする
    function firstStart() {
      if (startAt || g(function () { return hadSaveAtBoot; }, true)) return;
      send('game_start', { type: 'new' });
      kmStarted('new');
    }
    function battleStarted(zone) {
      firstStart();
      nBattle++;
      var p = zinfo(zone);
      p.battle_src = g(function () { return battleSource; }, '');
      p.boss = bossNow();
      p.nth = nBattle > 20 ? '21+' : String(nBattle);
      if (nBattle <= 60) send('battle_start', p);
    }
    // 7：戦いが始まった（フィールドの戦い・ボス戦）
    wrap('launchFieldBattle', null, function () {
      if (g(function () { return battleSource === 'field' && document.getElementById('screen-battle').classList.contains('active'); }, false)) {
        battleStarted(g(function () { return curStage; }, 0));
      }
    });
    ['launchJukugoBossBattle', 'launchTwinBossBattle'].forEach(function (fn) {
      wrap(fn, null, function () {
        if (g(function () { return document.getElementById('screen-battle').classList.contains('active'); }, false)) {
          battleStarted(g(function () { return curStage; }, 0));
        }
      });
    });
    // 12/29：クイックバトル（日本語版）は敵が1体出るごとに1戦
    wrap('spawnEnemy', null, function () {
      if (g(function () { return quickJa && battleSource === 'quick' && document.getElementById('screen-battle').classList.contains('active'); }, false)) {
        battleStarted(g(function () { return curStage; }, 0));
      }
    });
    ['onWrongSimple', 'onWrongParty'].forEach(function (fn) { wrap(fn, null, function () { nWrong++; }); });
    // 8：戦いに負けた（ちからつきた／てもちが全員つかれて家へ帰された）
    function inBattleScreen() {
      return g(function () { return document.getElementById('screen-battle').classList.contains('active'); }, false);
    }
    function loseInfo(how) {
      var zone = g(function () { return curStage; }, 0);
      var p = zinfo(zone);
      p.boss = bossNow();
      p.battle_src = g(function () { return battleSource; }, '');
      p.how = how;
      return p;
    }
    wrap('faint', function () { return loseInfo('faint'); }, function (p) { if (p) send('battle_lose', p); });
    wrap('sendHomeAllTired', function () { return inBattleScreen() ? loseInfo('tired') : null; },
      function (p) { if (p && !inBattleScreen()) send('battle_lose', p); });
    // 9：戦いの途中で「おわる」を押した
    wrap('exitBattle', function () {
      var on = g(function () { return document.getElementById('screen-battle').classList.contains('active'); }, false);
      if (!on) return null;
      var zone = g(function () { return curStage; }, 0);
      var p = zinfo(zone);
      p.boss = bossNow();
      p.battle_src = g(function () { return battleSource; }, '');
      return p;
    }, function (p) {
      var still = g(function () { return document.getElementById('screen-battle').classList.contains('active'); }, true);
      if (p && !still) send('battle_quit', p);
    });
    // 10：ページを離れた・閉じたときの場面（同じ場面なら2度送らない）
    function visible(id) {
      var el = document.getElementById(id);
      return !!(el && el.offsetWidth > 0 && el.offsetHeight > 0);
    }
    function where() {
      var om = document.getElementById('openingMovie');
      if (om && !om.dataset.finishReason && visible('openingMovie')) return 'opening';
      var nm = document.getElementById('nmOverlay'), hs = document.getElementById('heroSelectOverlay');
      if (nm && nm.classList.contains('show')) return 'name';
      if (hs && hs.classList.contains('show')) return 'hero';
      var a = document.querySelector('.screen.active');
      return a ? a.id.replace('screen-', '') : 'unknown';
    }
    var lastLeave = '';
    function leave() {
      var w = where();
      var zone = w === 'battle' ? g(function () { return curStage; }, 0) : w === 'field' ? g(function () { return fieldZone; }, 0) : 0;
      var key = w + '|' + zone + '|' + nWin + '|' + nBattle;
      if (key === lastLeave) return;
      lastLeave = key;
      var p = zone ? zinfo(zone) : { zone: 0, zone_name: '' };
      p.where = w;
      p.boss = w === 'battle' ? bossNow() : 0;
      if (w === 'battle') p.phase = g(function () { return phase; }, '');
      p.wins = nWin > 10 ? '11+' : String(nWin);
      p.battles = nBattle > 10 ? '11+' : String(nBattle);
      p.wrong = nWrong;
      p.sec = Math.round((Date.now() - t0) / 1000);
      p.kanji_n = g(function () { return caught.size; }, 0);
      p.transport_type = 'beacon';
      send('leave', p);
    }
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') leave(); });
    window.addEventListener('pagehide', leave);

    // 13（2026-12-10追加）：leave の where は変えずに、別のイベント名で細かく見る。
    //  leave_scene    … leave と同じ時（隠れた・閉じた）に、細かい場面を where に入れる（1ページ20件まで）
    //  start_nobattle … game_start のあと、最初の battle_start より前に離れた。how の意味（2026-12-10 直し）：
    //                   hide＝見えなくなった（閉じた時も含む全部。閉じる時もブラウザは先に hidden を出すため）
    //                   close＝そのうち本当に閉じた（入口が送る）／back＝隠れた後に戻ってきた（＝確かに隠しただけ）
    //                   hide−back−close＝戻らず、閉じた合図も来なかった（スマホで pagehide が来ない閉じ方を含む）
    //  leave_close    … 本当に閉じた・よそへ移った時だけ。ゲームは入口（親の画面）の pagehide で入口側が送る
    var startAt = 0, startType = '', sceneKey = '', nScene = 0, nbSent = {}, nNb = 0, nbBack = {}, nBack = 0, backWhere = '';
    function kmStarted(type) { if (!startAt) { startAt = Date.now(); startType = type; } }
    function hasShow(id) {
      var el = document.getElementById(id);
      return !!(el && el.classList.contains('show'));
    }
    // 判定に使う要素は報告（直し_20261210/M/報告.md）の表のとおり。title 以外の where() の値はそのまま使う。
    function scene() {
      if (document.getElementById('imageLoading')) { // 絵の読み込み待ち（全画面の紺色の覆い。どの画面の上にも出る）
        var rb = document.getElementById('imageLoadingRetry');
        return rb && !rb.hidden ? 'loading_error' : 'loading';
      }
      var w = where();
      if (w !== 'title') return w;
      if (hasShow('op1Overlay')) return hasShow('op1GateBtn') ? 'op1_gate' : 'op1'; // はじまりの一（gate＝「タップして はじめる」）
      if (hasShow('worldmapOverlay') || hasShow('nipponMapOverlay')) return 'map';
      var ov = document.querySelectorAll('[id$="Overlay"].show');
      return ov.length ? 'title_overlay' : 'title_menu';
    }
    function countStr(n) { return n > 10 ? '11+' : String(n); }
    function leaveScene() {
      try {
        if (nScene >= 20) return;
        var s = scene();
        var key = s + '|' + nWin + '|' + nBattle;
        if (key === sceneKey) return;
        sceneKey = key;
        nScene++;
        send('leave_scene', { where: s, sec: Math.round((Date.now() - t0) / 1000),
          wins: countStr(nWin), battles: countStr(nBattle), transport_type: 'beacon' });
      } catch (e) {}
    }
    function noBattleParams(how) {
      if (!startAt || nBattle > 0) return null;
      return { type: startType, where: scene(), how: how, sec: Math.round((Date.now() - startAt) / 1000), transport_type: 'beacon' };
    }
    function noBattleHide() {
      try {
        if (nNb >= 6) return;
        var p = noBattleParams('hide');
        if (!p || nbSent[p.where]) return;
        nbSent[p.where] = 1;
        nNb++;
        send('start_nobattle', p);
        backWhere = p.where; // 戻ってきたら how=back をこの場面で1回だけ送る
      } catch (e) {}
    }
    function noBattleBack() {
      try {
        var w = backWhere;
        backWhere = '';
        if (!w || nbBack[w] || nBack >= 6) return;
        nbBack[w] = 1;
        nBack++;
        send('start_nobattle', { type: startType, where: w, how: 'back',
          sec: Math.round((Date.now() - startAt) / 1000), transport_type: 'beacon' });
      } catch (e) {}
    }
    // 入口が閉じる時に読む（入口の pagehide の時点で、この画面が先に片付いていても読めるよう写しも残す）
    function closeInfo() {
      return {
        close: { where: where(), sec: Math.round((Date.now() - t0) / 1000), wins: countStr(nWin), battles: countStr(nBattle), transport_type: 'beacon' },
        nobattle: noBattleParams('close')
      };
    }
    var kmGame = { closeInfo: closeInfo, last: null };
    function keepLast() { try { kmGame.last = closeInfo(); } catch (e) {} }
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') { noBattleBack(); return; }
      if (document.visibilityState !== 'hidden') return;
      leaveScene(); noBattleHide(); keepLast();
    });
    window.addEventListener('pagehide', function () { leaveScene(); keepLast(); });

    // 2：ゲーム開始（新しく名前を入れた／セーブがある状態で開いた）
    // 12/15：タイトルからの名前の変え直し（nmRename）は始めた数に入れない（それまでは new として数えていた）
    wrap('nmOk', function () { return g(function () { return nmStep === 'ask' && nmVal.length > 0 && !nmRename; }, false); },
      function (ok) { if (ok && startType !== 'new') { send('game_start', { type: 'new' }); kmStarted('new'); } });
    if (g(function () { return hadSaveAtBoot; }, false)) {
      send('game_start', { type: 'continue', kanji: g(function () { return caught.size; }, 0) });
      kmStarted('continue');
    }
    // 13：「あとで きめる」で名前を入れずに始めた子は game_start が出ない（既存の定義のまま）。
    // start_nobattle だけは type=later として数える（type=new／continue に絞れば game_start の定義と同じ）。
    wrap('nmLater', function () { return g(function () { return nmStep === 'ask' && !nmRename; }, false); },
      function (ok) { if (ok) kmStarted('later'); });

    // 1：オープニング（見終わった／飛ばした・何秒見たか）
    function watchOpening(host) {
      if (!host || host.__kmWatched) return;
      host.__kmWatched = true;
      var video = host.querySelector('video');
      var last = 0;
      if (video) video.addEventListener('timeupdate', function () { if (video.currentTime > 0) last = video.currentTime; });
      new MutationObserver(function (list, obs) {
        var reason = host.dataset.finishReason;
        if (!reason) return;
        obs.disconnect();
        send('opening_end', { how: reason, sec: Math.round(last) });
      }).observe(host, { attributes: true, attributeFilter: ['data-finish-reason'] });
    }
    var host = document.getElementById('openingMovie');
    if (host) watchOpening(host);
    else {
      var bodyObs = new MutationObserver(function () {
        var h = document.getElementById('openingMovie');
        if (h) { bodyObs.disconnect(); watchOpening(h); }
      });
      bodyObs.observe(document.body, { childList: true });
      setTimeout(function () { bodyObs.disconnect(); }, 15000);
    }
    // 13：ゲーム側の計測が動き始めた印。入口はこれが無い間を「本体の読み込み中」として数える（shell_gap）。
    window.__kmGame = kmGame;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookGame);
  else hookGame();
  // 11（2026-11-25追加）：ゲームの入口（play/pwa.html）。はじめの確認・はじめるボタン・入口で離れた
  function hookShell() {
    var start = document.getElementById('start'), playBox = document.getElementById('play');
    if (!start || !playBox || !document.getElementById('game')) return;
    var t0 = Date.now(), clicked = false, started = false;
    var mig = document.getElementById('migration'), box = document.getElementById('closed');
    var needCheck = false;
    // 初めての端末（記録なし）は入口の確認を出さない。そのときは fresh=1 を添える（確認の有無の項目 need_check はそのまま）
    var fresh = (mig && mig.dataset && mig.dataset.skip === 'fresh') ? 1 : 0;
    setTimeout(function () { // 入口の準備（記録の確認）が済んでから、確認が必要かを見る
      needCheck = !!(mig && !mig.hidden && box && !box.checked);
      send('shell_open', { need_check: needCheck ? 1 : 0, fresh: fresh });
    }, 1500);
    if (box) box.addEventListener('change', function () { if (box.checked) send('shell_check', { sec: Math.round((Date.now() - t0) / 1000) }); });
    // 押したかどうかは、ボタン自身の処理（ゲームの画面を出す）より先に見る（後だと、画面が出た記録が先に送られ auto=1 になっていた）
    document.addEventListener('click', function (e) { if (e.isTrusted && e.target && e.target.closest && e.target.closest('#start')) clicked = true; }, true);
    new MutationObserver(function () {
      if (started || playBox.hidden) return;
      started = true;
      send('shell_start', { auto: clicked ? 0 : 1, need_check: needCheck ? 1 : 0, fresh: fresh, sec: Math.round((Date.now() - t0) / 1000) });
    }).observe(playBox, { attributes: true, attributeFilter: ['hidden'] });
    var sentLeave = '';
    function leaveShell() {
      if (!playBox.hidden) return; // ゲーム中はゲーム側が記録する
      var w = (box && !box.checked && mig && !mig.hidden) ? 'check' : (start.disabled ? 'wait' : 'ready');
      if (w === sentLeave) return;
      sentLeave = w;
      send('leave', { where: 'shell_' + w, sec: Math.round((Date.now() - t0) / 1000), transport_type: 'beacon' });
    }
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') leaveShell(); });
    window.addEventListener('pagehide', leaveShell);

    // 13（2026-12-10追加）：本当に閉じた（leave_close）と、ゲーム本体の計測が動く前に離れた（shell_gap）。
    // 使うのは約束の id（#play #game #start #migration #closed）だけ。入口の表示の作りには頼らない。
    var gapEp = 0, gapSentEp = -1, nGap = 0, closedSent = false, gapBackEp = -1, nGapBack = 0;
    new MutationObserver(function () { if (!playBox.hidden) gapEp++; })
      .observe(playBox, { attributes: true, attributeFilter: ['hidden'] });
    if (!playBox.hidden) gapEp++;
    function gameApi() {
      try {
        var cw = document.getElementById('game').contentWindow;
        return cw && cw.__kmGame ? cw.__kmGame : null;
      } catch (e) { return null; }
    }
    function shellSec() { return Math.round((Date.now() - t0) / 1000); }
    function shellGap() {
      try {
        if (playBox.hidden || gameApi() || gapSentEp === gapEp || nGap >= 3) return;
        gapSentEp = gapEp;
        nGap++;
        // how=hide＝見えなくなった（閉じた時も含む全部）。閉じた分は leave_close の where=shell_loading
        send('shell_gap', { where: 'loading', how: 'hide', sec: shellSec(), transport_type: 'beacon' });
      } catch (e) {}
    }
    function shellGapBack() { // 本体待ちで隠れた後に戻ってきた（＝確かに隠しただけ）。枠が出るたびに1回
      try {
        if (gapSentEp !== gapEp || gapBackEp === gapEp || nGapBack >= 3) return;
        gapBackEp = gapEp;
        nGapBack++;
        send('shell_gap', { where: 'loading', how: 'back', sec: shellSec(), transport_type: 'beacon' });
      } catch (e) {}
    }
    function closeShell() {
      try {
        if (closedSent) return;
        closedSent = true;
        if (playBox.hidden) { // 入口の画面で閉じた（where は leave の shell_* と同じ決め方）
          var w = (box && !box.checked && mig && !mig.hidden) ? 'check' : (start.disabled ? 'wait' : 'ready');
          send('leave_close', { where: 'shell_' + w, sec: shellSec(), transport_type: 'beacon' });
          return;
        }
        var api = gameApi();
        if (!api) { // ゲームの枠は出たが、本体の計測がまだ動いていない
          shellGap();
          send('leave_close', { where: 'shell_loading', sec: shellSec(), transport_type: 'beacon' });
          return;
        }
        var info = null;
        try { info = api.closeInfo(); } catch (e) {}
        if (!info || !info.close) info = api.last;
        if (!info || !info.close) {
          send('leave_close', { where: 'unknown', sec: shellSec(), transport_type: 'beacon' });
          return;
        }
        // ゲームの画面で作った値を、こちらの画面の値に写してから送る
        send('leave_close', JSON.parse(JSON.stringify(info.close)));
        if (info.nobattle) send('start_nobattle', JSON.parse(JSON.stringify(info.nobattle)));
      } catch (e) {}
    }
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') shellGap();
      else if (document.visibilityState === 'visible') shellGapBack();
    });
    window.addEventListener('pagehide', closeShell);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookShell);
  else hookShell();

  // 12（2026-12-07追加）：案内・字・部首・ドリルページ。ゲーム本体と入口には付けない。
  function hookPage() {
    try {
      if (document.getElementById('game') || window.afterBattleWin) return;
      var t0 = Date.now(), maxPct = 0, left = false, moviePlayed = false;
      var clicks = 0, movieSteps = {}, answered = false;
      function sec() {
        // navigation開始から数える（DOMContentLoadedまでの待ち時間も含む）。
        return Math.max(0, Math.floor((window.performance ? performance.now() : Date.now() - t0) / 1000));
      }
      function depth() {
        try {
          var height = (document.scrollingElement || document.documentElement).scrollHeight;
          if (height > 0) maxPct = Math.max(maxPct, Math.min(100, Math.max(0, (window.scrollY + window.innerHeight) / height * 100)));
        } catch (e) {}
      }
      function clickWhere(a) {
        if (a.tagName.toLowerCase() === 'summary') return 'faq';
        // 字ページの1問バトル（12/15〜）：開いた回数と、終わったあとゲームへ進んだ回数を分けて見る。
        if (a.matches('#trial .try-toggle')) return 'trial_open';
        if (a.matches('#trial .try-answers button')) return 'trial_answer'; // 12/31〜：問題は最初から見えている。最初の1回の答えだけ
        if (a.closest('.save-settings')) return 'save';
        if (a.closest('.language-switch') || a.hasAttribute('hreflang')) return 'lang';
        var u = new URL(a.getAttribute('href'), location.href);
        if (u.origin !== location.origin && /^https?:$/.test(u.protocol)) return 'external';
        if (u.origin !== location.origin) return 'other';
        if (u.pathname === location.pathname && u.hash) return u.hash === '#movie' ? 'to_movie' : 'nav';
        if (a.getAttribute('href') === '#') return 'nav';
        if (u.pathname.indexOf('/play/') !== -1) {
          var host = a.closest('header, .hero, .free, .end, .playstrip, .cta');
          var place = 'body';
          if (a.closest('#trial')) place = 'trial';
          else if (host) {
            if (host.tagName.toLowerCase() === 'header') place = 'header';
            else if (host.classList.contains('playstrip')) place = 'band';
            else ['hero', 'free', 'end', 'cta'].some(function (c) {
              if (!host.classList.contains(c)) return false;
              place = c;
              return true;
            });
          } else if (location.pathname.indexOf('/kanji/') === 0 && a.matches('.button') && a.closest('p')) place = 'band';
          return 'play_' + place;
        }
        if (u.pathname.indexOf('/drill/') !== -1) return 'drill';
        if (u.pathname.indexOf('/kanji/') !== -1) return 'kanji';
        if (u.pathname.indexOf('/home-assets/') !== -1) return 'shot';
        return 'other';
      }
      document.addEventListener('click', function (e) {
        try {
          if (!e.isTrusted || clicks >= 12 || !e.target || !e.target.closest) return;
          var a = e.target.closest('a[href], summary, #trial .try-toggle, #trial .try-answers button');
          if (!a) return;
          if (a.matches('#trial .try-answers button')) { if (answered) return; answered = true; }
          if (a.matches('#trial .try-toggle') && a.getAttribute('aria-expanded') === 'true') return;
          var where = clickWhere(a);
          clicks++;
          send('page_click', { where: where, sec: sec(), transport_type: 'beacon' });
        } catch (err) {}
      }, true);
      // 全videoを監視し、ページ全体で再生1件・各到達点1件まで（クリック12件＋動画5件＋離脱1件＝最大18件）。
      document.querySelectorAll('video').forEach(function (video) {
        video.addEventListener('playing', function () {
          try {
            if (moviePlayed) return;
            moviePlayed = true;
            send('movie_play', { where: 'movie', sec: sec() });
          } catch (e) {}
        });
        video.addEventListener('timeupdate', function () {
          try {
            if (!moviePlayed || !isFinite(video.duration) || video.duration <= 0) return;
            var pct = video.currentTime / video.duration * 100;
            [25, 50, 75, 95].forEach(function (step) {
              if (pct < step || movieSteps[step]) return;
              movieSteps[step] = true;
              send('movie_progress', { where: String(step) });
            });
          } catch (e) {}
        });
      });
      function leavePage() {
        try {
          if (left) return;
          left = true;
          depth();
          var s = sec();
          var time = s < 3 ? '0-3s' : s < 10 ? '3-10s' : s < 30 ? '10-30s' : s < 60 ? '30-60s' : '60s+';
          var scroll = maxPct < 25 ? 'top' : maxPct < 75 ? 'mid' : 'end';
          send('page_leave', { where: time + '/' + scroll + '/' + (moviePlayed ? 'movie' : 'nomovie'),
            sec: s, pct: Math.round(maxPct), transport_type: 'beacon' });
        } catch (e) {}
      }
      // 13（2026-12-10追加）：本当に閉じた・よそへ移った時だけ（pagehide）。where は page_leave と同じ形で、閉じた時点の値
      var closedSent = false;
      function closePage() {
        try {
          if (closedSent) return;
          closedSent = true;
          depth();
          var s = sec();
          var time = s < 3 ? '0-3s' : s < 10 ? '3-10s' : s < 30 ? '10-30s' : s < 60 ? '30-60s' : '60s+';
          var scroll = maxPct < 25 ? 'top' : maxPct < 75 ? 'mid' : 'end';
          send('leave_close', { where: time + '/' + scroll + '/' + (moviePlayed ? 'movie' : 'nomovie'),
            sec: s, pct: Math.round(maxPct), transport_type: 'beacon' });
        } catch (e) {}
      }
      depth();
      window.addEventListener('scroll', depth, { passive: true });
      window.addEventListener('resize', depth, { passive: true });
      document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') leavePage(); });
      window.addEventListener('pagehide', leavePage);
      window.addEventListener('pagehide', closePage);
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hookPage);
  else hookPage();

})();
