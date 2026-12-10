/* 揲蓍模拟器、变占台、掷钱法 */
(function (global) {
  'use strict';
  var K = global.HLJY.labkit;
  var el = K.el;
  var Y = global.HLJY.yarrow;
  var BZ = global.HLJY.bianzhan;
  var gua = global.HLJY.gua;

  var CN = ['初', '二', '三', '四', '五', '上'];

  /* ── 揲蓍模拟器 ─────────────────────────────────── */

  var YarrowSim = K.shell({ title: '揲蓍模拟器', hint: '分二、挂一、揲四、归奇' }, function (body, opts) {
    var stats = opts && opts.mode === 'stats';

    var stage = el('div.yarrow-stage');

    /* 统计模式单独一块 */
    if (stats) {
      buildStats();
      return;
    }

    var state = {
      available: 49,
      change: 0,       /* 0..2 本爻第几变 */
      yao: 0,          /* 0..5 */
      yaos: [],
      left: null,
      right: null,
      remL: null,
      remR: null,
      guaqi: null,
      step: 'split'    /* split | shu | gui */
    };

    var field = el('div.stalk-field');
    var log = el('div.yarrow-log');
    var slots = el('div.yao-row');
    var note = el('div.lab-note');
    var controls = el('div.lab-controls');
    var resultBox = el('div', { style: { width: '100%' } });

    var slotEls = [];
    for (var i = 0; i < 6; i++) {
      var s = el('div.yao-slot.pending', { dataset: { i: i } }, [
        el('div.pos', { text: CN[i] }),
        el('div.val', { text: '—' })
      ]);
      s.appendChild(placeholderArt());
      slots.appendChild(s);
      slotEls.push(s);
    }

    function placeholderArt() {
      var ph = el('div.slot-ph');
      for (var k = 0; k < 6; k++) ph.appendChild(el('i'));
      return ph;
    }

    var btnSplit = el('button.btn.small.primary', { text: '分二、挂一' });
    var btnShu = el('button.btn.small', { text: '揲之以四' });
    var btnGui = el('button.btn.small', { text: '归奇' });
    var btnYao = el('button.btn.ghost.small', { text: '本爻快进' });
    var btnAll = el('button.btn.ghost.small', { text: '整卦快进' });
    var btnReset = el('button.btn.ghost.small', { text: '重来' });

    function logLine(html) {
      var p = el('div', { html: html });
      log.appendChild(p);
      log.scrollTop = log.scrollHeight;
    }

    function renderField() {
      while (field.firstChild) field.removeChild(field.firstChild);
      var n = state.available;
      var total = n;
      for (var k = 0; k < total; k++) {
        var st = el('div.stalk');
        if (state.left !== null) {
          if (k === state.left) { /* 分隔 */ }
          st.classList.add(k < state.left ? 'left' : 'right');
        }
        if (state.guaTaken && k === state.left) st.classList.add('taken');
        field.appendChild(st);
      }
    }

    function renderSlots() {
      slotEls.forEach(function (slot, i) {
        var y = state.yaos[i];
        slot.classList.toggle('pending', !y);
        slot.querySelector('.val').textContent = y ? String(y.value) : '—';
        slot.classList.toggle('moving', !!y && y.moving);
        var old = slot.querySelector('svg');
        if (old) old.remove();
        var ph = slot.querySelector('.slot-ph');
        if (y) {
          if (ph) ph.remove();
          slot.appendChild(K.singleYaoSvg(y.yang, y.moving));
        } else if (!ph) {
          slot.appendChild(placeholderArt());
        }
      });
    }

    function updateButtons() {
      btnSplit.disabled = state.step !== 'split';
      btnShu.disabled = state.step !== 'shu';
      btnGui.disabled = state.step !== 'gui';
      btnYao.disabled = state.step === 'stats';
      btnAll.disabled = state.step === 'stats';
    }

    function doSplit() {
      var left = Y.cutPoint(state.available);
      state.left = left;
      state.right = state.available - left;
      state.guaTaken = true;
      state.step = 'shu';
      state.change++;
      renderField();
      logLine('<b>' + ['初', '再', '三'][state.change - 1] + '变</b>　'
        + state.available + ' 策随手分作两堆：左 ' + left + '，右 ' + state.right
        + '。从右手取一策挂于小指间。');
      note.innerHTML = '现在两手合计 <b>' + (state.right - 1) + '</b> 策可揲（右边已取走一策）。下一步四根一数。';
      updateButtons();
    }

    function doShu() {
      state.remL = Y.remainder(state.left);
      state.remR = Y.remainder(state.right - 1);
      state.step = 'gui';
      logLine('揲左得余 <b>' + state.remL + '</b>，揲右得余 <b>' + state.remR + '</b>。');
      note.innerHTML = '左右余数 ' + state.remL + ' 与 ' + state.remR + '，加上挂起的一策，即将合成归奇之数。';
      updateButtons();
    }

    function doGui() {
      var guaqi = 1 + state.remL + state.remR;
      state.guaqi = guaqi;
      var remain = state.available - guaqi;

      logLine('归奇：挂一 + 左余 ' + state.remL + ' + 右余 ' + state.remR
        + ' = <b>' + guaqi + '</b>。本变剩 <b>' + remain + '</b> 策。');

      var isFirst = state.change === 1;
      var valid = isFirst ? (guaqi === 5 || guaqi === 9) : (guaqi === 4 || guaqi === 8);
      if (!valid) {
        logLine('<span class="warn">奇怪，这一变的挂扐是 ' + guaqi + '，不在应有的范围内。</span>');
      }

      state.available = remain;
      state.left = null;
      state.right = null;
      state.remL = null;
      state.remR = null;
      state.guaTaken = false;
      state.step = 'split';

      if (state.change === 3) {
        finishYao(guaqi);
      } else {
        note.innerHTML = '本变挂扐 <b>' + guaqi + '</b>，属'
          + (isFirst ? '初变，"不五即九"' : '再变，"不四即八"')
          + '。剩 ' + remain + ' 策，接着走下一变。';
      }
      renderField();
      updateButtons();
    }

    function finishYao(totalGuaqi) {
      /* 攒够三变的挂扐 */
      state_acc = (state_acc || 0) + totalGuaqi;
      var sum = state_acc;
      var guo = 49 - sum;
      var value = guo / 4;
      var y = {
        value: value,
        yang: value === 9 || value === 7,
        moving: value === 9 || value === 6,
        name: Y.yaoLabel(value),
        guoYe: guo,
        guaqiSum: sum
      };
      state.yaos.push(y);
      state_acc = 0;
      state.change = 0;
      state.available = 49;

      logLine('三变毕：挂扐共 <b>' + sum + '</b>，过揲 <b>' + guo + '</b>，除以四得 <b>' + value
        + '</b>，是为<b>' + y.name + '</b>' + (y.moving ? '（变爻）' : '（不变）') + '。');

      renderSlots();
      state.yao = state.yaos.length;

      if (state.yaos.length === 6) {
        showResult();
      } else {
        note.innerHTML = '第 ' + (6 - state.yaos.length) + ' 爻待摇。继续。';
      }
    }
    var state_acc = 0;

    function autoYao() {
      /* 一次走完三变 */
      var total = 0;
      for (var c = 0; c < 3; c++) {
        var left = Y.cutPoint(state.available);
        var remL = Y.remainder(left);
        var remR = Y.remainder(state.available - left - 1);
        var gq = 1 + remL + remR;
        total += gq;
        logLine('（快进）' + ['初', '再', '三'][c] + '变：分二 ' + left + '/' + (state.available - left)
          + '，左余 ' + remL + '，右余 ' + remR + '，挂扐 <b>' + gq + '</b>，余 ' + (state.available - gq) + ' 策。');
        state.available = state.available - gq;
      }
      state.left = null; state.guaTaken = false;
      finishYao(total);
      renderField();
      updateButtons();
    }

    function autoAll() {
      while (state.yaos.length < 6) autoYao();
    }

    function showResult() {
      var ben = state.yaos.map(function (y) { return y.yang ? '1' : '0'; }).join('');
      var zhi = state.yaos.map(function (y) {
        var b = y.yang ? '1' : '0';
        return y.moving ? (b === '1' ? '0' : '1') : b;
      }).join('');
      var moving = state.yaos.map(function (y, i) { return y.moving ? i : -1; })
        .filter(function (i) { return i >= 0; });
      var r = BZ.judge(ben, moving, gua);

      while (resultBox.firstChild) resultBox.removeChild(resultBox.firstChild);
      var box = el('div.result-card');
      box.appendChild(el('div', { style: { fontSize: '.72rem', letterSpacing: '.2em', color: 'var(--gold)' }, text: '所得之卦' }));

      var row = el('div', { style: { display: 'flex', gap: '28px', justifyContent: 'center', margin: '18px 0' } });
      row.appendChild(K.guaBlock(ben, { moving: moving, width: 78, showFull: true }));
      if (moving.length) {
        row.appendChild(el('div', { style: { alignSelf: 'center', color: 'var(--faint)' }, text: '→' }));
        row.appendChild(K.guaBlock(zhi, { width: 78, color: 'var(--jade)', showFull: true }));
      }
      box.appendChild(row);

      box.appendChild(el('div', {
        style: { fontSize: '.86rem', color: 'var(--ink-dim)', lineHeight: '1.9', maxWidth: '34em', margin: '0 auto' },
        text: r.rule
      }));
      if (r.focus.length) {
        box.appendChild(el('div', {
          style: { marginTop: '10px', fontSize: '.8rem', color: 'var(--jade)' },
          text: '重点看：' + BZ.describe(r)
        }));
      }
      resultBox.appendChild(box);

      note.innerHTML = moving.length
        ? '有 <b style="color:var(--cinnabar)">' + moving.length + '</b> 个变爻，按变占法上面就是该读的地方。'
        : '六爻皆静，占本卦彖辞。';
    }

    btnSplit.addEventListener('click', doSplit);
    btnShu.addEventListener('click', doShu);
    btnGui.addEventListener('click', doGui);
    btnYao.addEventListener('click', autoYao);
    btnAll.addEventListener('click', autoAll);
    btnReset.addEventListener('click', function () {
      state = { available: 49, change: 0, yao: 0, yaos: [], left: null, right: null, remL: null, remR: null, guaqi: null, step: 'split' };
      state_acc = 0;
      while (log.firstChild) log.removeChild(log.firstChild);
      while (resultBox.firstChild) resultBox.removeChild(resultBox.firstChild);
      renderField(); renderSlots(); updateButtons();
      note.textContent = '四十九策在案。点"分二、挂一"开始第一变。';
    });

    controls.appendChild(btnSplit);
    controls.appendChild(btnShu);
    controls.appendChild(btnGui);
    controls.appendChild(btnYao);
    controls.appendChild(btnAll);
    controls.appendChild(btnReset);

    stage.appendChild(field);
    stage.appendChild(slots);
    stage.appendChild(resultBox);
    stage.appendChild(controls);
    stage.appendChild(log);
    stage.appendChild(note);
    body.appendChild(stage);

    renderField();
    renderSlots();
    updateButtons();
    note.textContent = '四十九策在案。点"分二、挂一"开始第一变；三变之后得一爻，六爻成一卦。';

    /* ── 统计模式 ─────────────────────────────────── */

    function buildStats() {
      var stage2 = el('div.lab-stage');
      var barWrap = el('div', { style: { width: 'min(460px, 100%)' } });
      var note2 = el('div.lab-note');
      var ctl = el('div.lab-controls');
      var running = false;

      function draw(dist) {
        while (barWrap.firstChild) barWrap.removeChild(barWrap.firstChild);
        var names = { 9: '老阳', 8: '少阴', 7: '少阳', 6: '老阴' };
        var theory = { 9: 3 / 16, 8: 7 / 16, 7: 5 / 16, 6: 1 / 16 };
        Object.keys(names).forEach(function (k) {
          var actual = dist ? dist.ratios[k] : 0;
          var row = el('div', { style: { marginBottom: '12px' } });
          row.appendChild(el('div', {
            style: { display: 'flex', justifyContent: 'space-between', fontSize: '.8rem', color: 'var(--ink-dim)', marginBottom: '4px' }
          }, [
            el('span', { text: names[k] + '（' + k + '）' }),
            el('span', { text: (actual * 100).toFixed(2) + '%　理论 ' + (theory[k] * 100).toFixed(2) + '%', class: 'num', style: { color: 'var(--faint)' } })
          ]));
          var track = el('div', { style: { height: '8px', borderRadius: '4px', background: 'rgba(232,230,221,.07)', position: 'relative', overflow: 'hidden' } });
          track.appendChild(el('i', {
            style: {
              display: 'block', height: '100%', borderRadius: '4px',
              width: (actual * 100 * 3.5) + '%',
              background: 'linear-gradient(90deg, rgba(201,162,39,.7), var(--gold-bright))',
              transition: 'width .6s var(--ease)'
            }
          }));
          var mark = el('i', {
            style: {
              position: 'absolute', top: 0, bottom: 0, width: '1px',
              left: (theory[k] * 100 * 3.5) + '%', background: 'rgba(111,211,199,.7)'
            }
          });
          track.appendChild(mark);
          row.appendChild(track);
          barWrap.appendChild(row);
        });
        note2.innerHTML = dist
          ? '摇了 <b>' + dist.trials + '</b> 爻。次数越多越贴近理论值（青色竖线）。'
          : '点下面的按钮开始统计。青线是理论比例。';
      }

      function run(trials, label) {
        if (running) return;
        running = true;
        note2.textContent = '正在摇 ' + trials + ' 爻……';
        setTimeout(function () {
          var d = Y.distribution(trials);
          draw(d);
          running = false;
        }, 30);
      }

      [[64, '摇 64 爻'], [640, '摇 640 爻'], [6400, '摇 6400 爻']].forEach(function (p) {
        var b = el('button.btn.small' + (p[0] === 640 ? '.primary' : ''), { text: p[1] });
        b.addEventListener('click', function () { run(p[0]); });
        ctl.appendChild(b);
      });

      stage2.appendChild(barWrap);
      stage2.appendChild(ctl);
      stage2.appendChild(note2);
      body.appendChild(stage2);
      draw(null);
    }
  });

  /* ── 变占台 ─────────────────────────────────────── */

  var BianZhanLab = K.shell({ title: '变占台', hint: '点爻线让它变，看该占哪一句' }, function (body) {
    var stage = el('div.lab-stage');
    var bits = '111111';
    var moving = [];
    var note = el('div.lab-note');
    var readout = el('div', { style: { width: '100%', maxWidth: '40em' } });
    var controls = el('div.lab-controls');
    var picker = el('select', {
      style: {
        padding: '7px 12px', borderRadius: '8px', border: '1px solid var(--line)',
        background: 'rgba(11,15,26,.8)', color: 'var(--ink)', fontSize: '.85rem'
      }
    });
    gua.HEXAGRAMS.forEach(function (h) {
      picker.appendChild(el('option', { value: h.bits, text: h.id + '　' + h.name + '（' + h.full + '）' }));
    });
    picker.addEventListener('change', function () {
      bits = picker.value;
      moving = [];
      render();
    });

    var svgBox = el('div', { style: { cursor: 'pointer' } });

    function render() {
      while (svgBox.firstChild) svgBox.removeChild(svgBox.firstChild);
      var g = gua.byBits(bits);
      var wrap = el('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' } });
      wrap.appendChild(K.hexagramSvg(bits, { moving: moving, width: 130, barH: 10, gap: 9 }));
      wrap.appendChild(el('div', {
        style: { fontFamily: 'var(--font-serif)', fontSize: '1rem', color: 'var(--gold-bright)' },
        text: g.id + '　' + g.name + '　' + g.full
      }));
      wrap.appendChild(el('div', { style: { fontSize: '.72rem', color: 'var(--faint)' }, text: '点卦象上的某一爻，让它变' }));
      svgBox.appendChild(wrap);

      /* 点击区域：六条横带 */
      var hit = el('div', {
        style: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column' }
      });
      for (var i = 5; i >= 0; i--) {
        (function (idx) {
          var band = el('div', { style: { flex: 1, cursor: 'pointer' } });
          band.addEventListener('click', function () {
            var p = moving.indexOf(idx);
            if (p >= 0) moving.splice(p, 1); else moving.push(idx);
            render();
          });
          hit.appendChild(band);
        })(i);
      }
      svgBox.style.position = 'relative';
      while (svgBox.querySelectorAll('div.hitlayer').length) {
        svgBox.removeChild(svgBox.querySelector('div.hitlayer'));
      }
      hit.className = 'hitlayer';
      svgBox.appendChild(hit);

      var r = BZ.judge(bits, moving, gua);
      while (readout.firstChild) readout.removeChild(readout.firstChild);

      var card = el('div.result-card', { style: { textAlign: 'left' } });
      card.appendChild(el('div', { style: { fontSize: '.72rem', letterSpacing: '.2em', color: 'var(--gold)', marginBottom: '8px' }, text: '变爻 ' + moving.length + ' 个' }));
      card.appendChild(el('div', { style: { fontSize: '1rem', color: 'var(--ink)', lineHeight: '1.9', marginBottom: '10px' }, text: r.rule }));
      if (moving.length) {
        card.appendChild(el('div', {
          style: { fontSize: '.84rem', color: 'var(--jade)' },
          text: '之卦：' + (r.zhi ? r.zhi.name + '（' + r.zhi.full + '）' : '—')
        }));
        card.appendChild(el('div', {
          style: { fontSize: '.84rem', color: 'var(--jade)', marginTop: '4px' },
          text: '重点看：' + BZ.describe(r)
        }));
      }
      readout.appendChild(card);

      Array.prototype.forEach.call(picker.options, function (o) {
        o.selected = o.value === bits;
      });
    }

    var randBtn = el('button.btn.small', { text: '随机一卦' });
    randBtn.addEventListener('click', function () {
      bits = gua.HEXAGRAMS[Math.floor(Math.random() * 64)].bits;
      moving = [];
      render();
    });
    var clearBtn = el('button.btn.ghost.small', { text: '清空变爻' });
    clearBtn.addEventListener('click', function () { moving = []; render(); });

    controls.appendChild(picker);
    controls.appendChild(randBtn);
    controls.appendChild(clearBtn);

    stage.appendChild(svgBox);
    stage.appendChild(controls);
    stage.appendChild(readout);
    stage.appendChild(note);
    body.appendChild(stage);
    note.textContent = '零到六个变爻，七种情形七种读法。点卦象上的爻试试。';
    render();
  });

  /* ── 掷钱法 ─────────────────────────────────────── */

  var CoinToss = K.shell({ title: '掷钱法', hint: '背为阳，面为阴' }, function (body) {
    var stage = el('div.lab-stage');
    var coinsBox = el('div.coin-stage');
    var slots = el('div.yao-row');
    var note = el('div.lab-note');
    var controls = el('div.lab-controls');
    var resultBox = el('div', { style: { width: '100%' } });

    var yaos = [];
    var coins = [];
    for (var i = 0; i < 3; i++) {
      var c = el('div.coin', { text: '?' });
      coinsBox.appendChild(c);
      coins.push(c);
    }

    function makePh() {
      var ph = el('div.slot-ph');
      for (var k = 0; k < 6; k++) ph.appendChild(el('i'));
      return ph;
    }

    var slotEls = [];
    for (var j = 0; j < 6; j++) {
      var s = el('div.yao-slot.pending', {}, [
        el('div.pos', { text: CN[j] }),
        el('div.val', { text: '—' })
      ]);
      s.appendChild(makePh());
      slots.appendChild(s);
      slotEls.push(s);
    }

    function toss() {
      if (yaos.length >= 6) return;
      var backs = 0;
      coins.forEach(function (c, i) {
        var isBack = Math.random() < 0.5;
        if (isBack) backs++;
        c.classList.remove('flip');
        void c.offsetWidth;
        c.classList.add('flip');
        setTimeout(function () {
          c.textContent = isBack ? '背' : '面';
          c.classList.toggle('face', !isBack);
        }, 200);
      });

      setTimeout(function () {
        var y;
        if (backs === 3) y = { v: 9, name: '老阳（重）', yang: true, moving: true };
        else if (backs === 0) y = { v: 6, name: '老阴（交）', yang: false, moving: true };
        else if (backs === 1) y = { v: 7, name: '少阳（单）', yang: true, moving: false };
        else y = { v: 8, name: '少阴（拆）', yang: false, moving: false };

        yaos.push(y);
        var slot = slotEls[yaos.length - 1];
        slot.classList.remove('pending');
        slot.querySelector('.val').textContent = String(y.v);
        slot.classList.toggle('moving', y.moving);
        var old = slot.querySelector('svg');
        if (old) old.remove();
        var ph2 = slot.querySelector('.slot-ph');
        if (ph2) ph2.remove();
        slot.appendChild(K.singleYaoSvg(y.yang, y.moving));

        note.innerHTML = '三枚钱有 <b>' + backs + '</b> 个背，是为<b>' + y.name + '</b>'
          + (y.moving ? '，变爻。' : '，不变。');

        if (yaos.length === 6) showResult();
      }, 260);
    }

    function showResult() {
      var ben = yaos.map(function (y) { return y.yang ? '1' : '0'; }).join('');
      var moving = yaos.map(function (y, i) { return y.moving ? i : -1; }).filter(function (i) { return i >= 0; });
      var zhi = yaos.map(function (y, i) {
        var b = y.yang ? '1' : '0';
        return y.moving ? (b === '1' ? '0' : '1') : b;
      }).join('');

      while (resultBox.firstChild) resultBox.removeChild(resultBox.firstChild);
      var box = el('div.result-card');
      var row = el('div', { style: { display: 'flex', gap: '24px', justifyContent: 'center', margin: '16px 0' } });
      row.appendChild(K.guaBlock(ben, { moving: moving, width: 72, showFull: true }));
      if (moving.length) {
        row.appendChild(el('div', { style: { alignSelf: 'center', color: 'var(--faint)' }, text: '→' }));
        row.appendChild(K.guaBlock(zhi, { width: 72, color: 'var(--jade)', showFull: true }));
      }
      box.appendChild(row);
      box.appendChild(el('div', {
        style: { fontSize: '.82rem', color: 'var(--muted)' },
        text: '变爻 ' + moving.length + ' 个。掷钱法与揲蓍概率不同，摇出的卦分布也不一样。'
      }));
      resultBox.appendChild(box);
    }

    var btn = el('button.btn.small.primary', { text: '掷三枚钱' });
    btn.addEventListener('click', toss);
    var resetBtn = el('button.btn.ghost.small', { text: '重来' });
    resetBtn.addEventListener('click', function () {
      yaos = [];
      coins.forEach(function (c) { c.textContent = '?'; c.classList.remove('face'); });
      slotEls.forEach(function (s) {
        s.classList.add('pending');
        s.classList.remove('moving');
        s.querySelector('.val').textContent = '—';
        var old = s.querySelector('svg');
        if (old) old.remove();
        var ph = s.querySelector('.slot-ph');
        if (ph) ph.remove();
        s.appendChild(makePh());
      });
      while (resultBox.firstChild) resultBox.removeChild(resultBox.firstChild);
      note.textContent = '背为阳，面为阴。三背为重（老阳），三面为交（老阴）。';
    });

    controls.appendChild(btn);
    controls.appendChild(resetBtn);
    stage.appendChild(coinsBox);
    stage.appendChild(slots);
    stage.appendChild(resultBox);
    stage.appendChild(controls);
    stage.appendChild(note);
    body.appendChild(stage);
    note.textContent = '背为阳，面为阴。三背为重（老阳），三面为交（老阴）。点按钮掷一次。';
  });

  global.HLJY.labs.YarrowSim = YarrowSim;
  global.HLJY.labs.BianZhanLab = BianZhanLab;
  global.HLJY.labs.CoinToss = CoinToss;
})(typeof window !== 'undefined' ? window : globalThis);
