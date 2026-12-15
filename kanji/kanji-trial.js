// 1字ページだけで完結。冒険のセーブやゲーム開始イベントには触れない。
(() => {
  'use strict';
  const box = document.getElementById('trial');
  if (!box) return;
  const toggle = box.querySelector('.try-toggle');
  const panel = box.querySelector('.try-panel');
  const prompt = box.querySelector('.try-prompt');
  const status = box.querySelector('.try-status');
  const actions = box.querySelector('.try-answers');
  const finish = box.querySelector('.try-finish');
  const answers = [...actions.querySelectorAll('button')];
  const { word, reading, meaning } = box.dataset;
  let solved = false;
  function reset() {
    solved = false;
    box.classList.remove('won');
    status.textContent = '';
    finish.hidden = true;
    actions.hidden = false;
    const order = answers.slice();
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    for (const button of order) {
      button.disabled = false;
      actions.appendChild(button);
    }
  }
  function show(open) {
    panel.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
    if (open) {
      prompt.focus({preventScroll:true});
      box.scrollIntoView({block:'nearest'});
    }
  }
  toggle.addEventListener('click', () => show(panel.hidden));
  for (const button of answers) {
    button.addEventListener('click', () => {
      if (solved) return;
      if (button.textContent !== reading) {
        button.disabled = true;
        const left = answers.filter(b => !b.disabled);
        status.textContent = left.length > 1
          ? 'ヒント　「' + reading[0] + '」から はじまるよ。'
          : '「' + word + '」は「' + reading + '」。おして みよう！';
        left[0].focus({preventScroll:true});
        return;
      }
      solved = true;
      box.classList.add('won');
      status.textContent = '「' + word + '」（' + reading + '）　' + meaning;
      actions.hidden = true;
      finish.hidden = false;
      finish.querySelector('strong').focus({preventScroll:true});
      finish.scrollIntoView({block:'nearest'});
    });
  }
  box.querySelector('.try-again').addEventListener('click', () => { reset(); show(true); });
  reset();
  box.hidden = false;
  if (location.hash === '#trial') show(true);
})();
