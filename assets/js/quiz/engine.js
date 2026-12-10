/* 练习引擎：五种题型，当场判分，记星级与错题 */
(function (global) {
  'use strict';
  var el = global.HLJY.dom.el;

  var TYPE_LABEL = {
    single: '单选',
    multi: '多选',
    fill: '填空',
    order: '排序',
    pair: '配对'
  };

  function norm(s) {
    return String(s).trim()
      .replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 65248); })
      .replace(/[，,。．\s]/g, '');
  }

  /* 判断某个答案是否正确 */
  function check(q, answer) {
    switch (q.type) {
      case 'single':
        return answer === q.a;
      case 'multi':
        return Array.isArray(answer)
          && answer.length === q.a.length
          && q.a.every(function (x) { return answer.indexOf(x) >= 0; });
      case 'fill':
        return q.a.some(function (x) { return norm(x) === norm(answer); });
      case 'order':
        return Array.isArray(answer)
          && answer.length === q.a.length
          && answer.every(function (v, i) { return v === q.a[i]; });
      case 'pair':
        if (!answer) return false;
        return Object.keys(q.a).every(function (k) { return answer[k] === q.a[k]; });
      default:
        return false;
    }
  }

  /**
   * 跑一组题。
   * @param {Element} host
   * @param {Array} questions
   * @param {object} ctx {lessonId, onDone(correct,total)}
   */
  function run(host, questions, ctx) {
    ctx = ctx || {};
    var idx = 0;
    var correct = 0;
    var results = [];
    var root = el('div.quiz');
    host.appendChild(root);

    function renderHead() {
      var head = el('div.quiz-head', {}, [
        el('h3', { text: '闯关' }),
        el('span', { class: 'prog', text: (idx + 1) + ' / ' + questions.length })
      ]);
      return head;
    }

    function renderQuestion() {
      while (root.firstChild) root.removeChild(root.firstChild);
      root.appendChild(renderHead());

      var q = questions[idx];
      var answered = false;
      var state = initState(q);

      /* 题号与原课：单课练习用 lessonId 推，跨课（每日一练）由 items 给出 */
      var item = ctx.items ? ctx.items[idx] : (ctx.lessonId ? { qid: ctx.lessonId + '#' + idx, lessonId: ctx.lessonId } : null);

      var card = el('div.q-card');
      card.appendChild(el('div.q-type', { text: TYPE_LABEL[q.type] || '问题' }));
      card.appendChild(el('div.q-text', { html: q.q }));

      var bodyEl = buildBody(q, state, card);
      card.appendChild(bodyEl);

      var actions = el('div.q-actions');
      var submitBtn = el('button.btn.small.primary', { text: '提交' });
      var nextBtn = el('button.btn.small', { text: idx === questions.length - 1 ? '看结果' : '下一题', class: 'hide' });
      actions.appendChild(submitBtn);
      actions.appendChild(nextBtn);
      card.appendChild(actions);

      var feedback = el('div.q-feedback.hide');
      card.appendChild(feedback);
      root.appendChild(card);

      submitBtn.addEventListener('click', function () {
        if (answered) return;
        answered = true;
        var ok = check(q, state.value);
        if (ok) correct++;
        results.push({ qid: item ? item.qid : null, ok: ok });

        /* 标记选项 */
        markAnswer(q, state, bodyEl, ok);
        submitBtn.classList.add('hide');
        nextBtn.classList.remove('hide');

        feedback.className = 'q-feedback ' + (ok ? 'ok' : 'no');
        feedback.innerHTML = '<b>' + (ok ? '对了' : '不对') + '。</b>' + (q.why || '');
        if (item && global.HLJY.store) {
          if (ok) global.HLJY.store.removeWrong(item.qid);
          else global.HLJY.store.addWrong(item.qid, item.lessonId);
        }
      });

      nextBtn.addEventListener('click', function () {
        idx++;
        if (idx >= questions.length) finish();
        else renderQuestion();
      });
    }

    function finish() {
      while (root.firstChild) root.removeChild(root.firstChild);
      var total = questions.length;
      var rate = correct / total;
      var stars = rate >= 0.999 ? 3 : rate >= 0.8 ? 2 : rate >= 0.6 ? 1 : 0;
      var res = null;
      if (ctx.lessonId && global.HLJY.store) {
        res = global.HLJY.store.recordLesson(ctx.lessonId, correct, total);
      }

      var card = el('div.result-card');
      var starRow = el('div.big-stars', {
        html: [0, 1, 2].map(function (i) {
          return '<span style="color:' + (i < stars ? 'var(--gold-bright)' : 'rgba(232,230,221,.14)') + '">★</span>';
        }).join('')
      });
      card.appendChild(starRow);
      card.appendChild(el('h3', {
        text: stars === 3 ? '全对，通达' : stars === 2 ? '不错，还差一点' : stars === 1 ? '过关，但根基未稳' : '再来一遍吧'
      }));
      card.appendChild(el('div', { class: 'score', html: correct + '<small> / ' + total + '</small>' }));
      if (res && res.gained) {
        card.appendChild(el('div', {
          style: { marginTop: '8px', fontSize: '.84rem', color: 'var(--jade)' },
          text: '修为 +' + res.gained
        }));
      }

      var btns = el('div', { style: { display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '18px', flexWrap: 'wrap' } });
      var retry = el('button.btn.small.ghost', { text: '再做一遍' });
      retry.addEventListener('click', function () {
        idx = 0; correct = 0; results = [];
        renderQuestion();
      });
      btns.appendChild(retry);

      var nb = global.HLJY.course && ctx.lessonId ? global.HLJY.course.neighbors(ctx.lessonId) : null;
      if (nb && nb.next) {
        var nx = el('button.btn.small.primary', { text: '下一课：' + nb.next.title });
        nx.addEventListener('click', function () { global.HLJY.router.go('/lesson/' + nb.next.id); });
        btns.appendChild(nx);
      } else if (!nb || !nb.next) {
        var home = el('button.btn.small.primary', { text: '回到首页' });
        home.addEventListener('click', function () { global.HLJY.router.go('/'); });
        btns.appendChild(home);
      }
      card.appendChild(btns);
      root.appendChild(card);

      if (global.HLJY.store && global.HLJY.course) {
        var gained = global.HLJY.store.checkBadges(global.HLJY.course);
        gained.forEach(function (b) {
          global.HLJY.app.toast('获得徽章：' + b.name);
        });
      }
      if (ctx.onDone) ctx.onDone(correct, total);
    }

    function initState(q) {
      if (q.type === 'multi') return { value: [] };
      if (q.type === 'order') return { value: q.items.map(function (_, i) { return i; }) };
      if (q.type === 'pair') return { value: {}, picked: null };
      if (q.type === 'fill') return { value: '' };
      return { value: null };
    }

    function buildBody(q, state, card) {
      var box = el('div');

      if (q.type === 'single' || q.type === 'multi') {
        var opts = el('div.opts');
        q.opts.forEach(function (text, i) {
          var b = el('button.opt', { type: 'button' }, [
            el('span.key', { text: String.fromCharCode(65 + i) }),
            el('span', { text: text })
          ]);
          b.dataset.i = i;
          b.addEventListener('click', function () {
            if (q.type === 'single') {
              state.value = i;
              Array.prototype.forEach.call(opts.children, function (c) { c.classList.remove('picked'); });
              b.classList.add('picked');
            } else {
              var p = state.value.indexOf(i);
              if (p >= 0) state.value.splice(p, 1);
              else state.value.push(i);
              b.classList.toggle('picked');
            }
          });
          opts.appendChild(b);
        });
        box.appendChild(opts);
        if (q.type === 'multi') {
          box.appendChild(el('div', { style: { fontSize: '.74rem', color: 'var(--faint)', marginTop: '8px' }, text: '可选多项' }));
        }
      }

      if (q.type === 'fill') {
        var row = el('div.fill-row');
        var input = el('input.fill-input', { type: 'text', placeholder: '填数字', inputmode: 'numeric' });
        input.addEventListener('input', function () { state.value = input.value; });
        input.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') card.querySelector('.btn.primary').click();
        });
        row.appendChild(input);
        box.appendChild(row);
      }

      if (q.type === 'order') {
        var list = el('div.order-list');
        function paint() {
          while (list.firstChild) list.removeChild(list.firstChild);
          state.value.forEach(function (origIdx, pos) {
            var item = el('div.order-item', {}, [
              el('span.pos', { text: (pos + 1) + '' }),
              el('span', { text: q.items[origIdx] }),
              el('span.mv', {}, [
                el('button', { text: '↑', type: 'button', onclick: function () { swap(pos, -1); } }),
                el('button', { text: '↓', type: 'button', onclick: function () { swap(pos, 1); } })
              ])
            ]);
            list.appendChild(item);
          });
        }
        function swap(pos, dir) {
          var t = pos + dir;
          if (t < 0 || t >= state.value.length) return;
          var tmp = state.value[pos];
          state.value[pos] = state.value[t];
          state.value[t] = tmp;
          paint();
        }
        paint();
        box.appendChild(list);
      }

      if (q.type === 'pair') {
        var grid = el('div.pair-grid');
        var leftCol = el('div.pair-col');
        var rightCol = el('div.pair-col');
        var rights = q.right.slice().sort(function () { return Math.random() - 0.5; });

        q.left.forEach(function (l) {
          var b = el('button.pair-item', { type: 'button', text: l });
          b.dataset.k = l;
          b.addEventListener('click', function () {
            Array.prototype.forEach.call(leftCol.children, function (c) { c.classList.remove('sel'); });
            b.classList.add('sel');
            state.picked = l;
          });
          leftCol.appendChild(b);
        });

        rights.forEach(function (r) {
          var b = el('button.pair-item', { type: 'button', text: r });
          b.addEventListener('click', function () {
            if (!state.picked) return;
            state.value[state.picked] = r;
            var lb = leftCol.querySelector('[data-k="' + state.picked + '"]');
            if (lb) { lb.classList.add('done'); lb.textContent = state.picked + ' → ' + r; }
            state.picked = null;
            Array.prototype.forEach.call(leftCol.children, function (c) { c.classList.remove('sel'); });
          });
          rightCol.appendChild(b);
        });

        grid.appendChild(leftCol);
        grid.appendChild(rightCol);
        box.appendChild(grid);
        box.appendChild(el('div', { style: { fontSize: '.74rem', color: 'var(--faint)', marginTop: '10px' }, text: '先点左边一项，再点右边与它对应的项。' }));
      }

      return box;
    }

    function markAnswer(q, state, bodyEl, ok) {
      if (q.type === 'single' || q.type === 'multi') {
        Array.prototype.forEach.call(bodyEl.querySelectorAll('.opt'), function (b) {
          var i = Number(b.dataset.i);
          b.disabled = true;
          var isRight = q.type === 'single' ? i === q.a : q.a.indexOf(i) >= 0;
          var picked = q.type === 'single' ? i === state.value : state.value.indexOf(i) >= 0;
          if (isRight) b.classList.add('right');
          else if (picked) b.classList.add('wrong');
        });
      }
      if (q.type === 'order') {
        Array.prototype.forEach.call(bodyEl.querySelectorAll('.order-item'), function (b, pos) {
          b.classList.add(state.value[pos] === q.a[pos] ? 'right' : 'wrong');
        });
      }
      if (q.type === 'pair') {
        Array.prototype.forEach.call(bodyEl.querySelectorAll('.pair-item'), function (b) {
          b.disabled = true;
        });
      }
      if (q.type === 'fill') {
        var input = bodyEl.querySelector('.fill-input');
        if (input) {
          input.disabled = true;
          input.style.borderColor = ok ? 'var(--jade)' : 'var(--cinnabar)';
          if (!ok) input.value = state.value + '　→　' + q.a[0];
        }
      }
    }

    renderQuestion();
  }

  global.HLJY.quizEngine = { run: run, check: check, TYPE_LABEL: TYPE_LABEL };
})(typeof window !== 'undefined' ? window : globalThis);
