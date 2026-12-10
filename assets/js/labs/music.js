/* 律吕转盘、纳音推演 */
(function (global) {
  'use strict';
  var K = global.HLJY.labkit;
  var el = K.el;
  var J = global.HLJY.jiazi;

  /* ── 律吕转盘 ───────────────────────────────────── */

  var TemperamentWheel = K.shell({ title: '十二律相生', hint: '隔八相生，十二步复归黄钟' }, function (body) {
    var stage = el('div.lab-stage');
    var wheel = el('div.lv-wheel');
    var note = el('div.lab-note');
    var controls = el('div.lab-controls');
    var step = -1;
    var timer = null;

    var nodes = [];
    J.SHIER_LV.forEach(function (lv, i) {
      var ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
      var x = 0.5 + Math.cos(ang) * 0.38;
      var y = 0.5 + Math.sin(ang) * 0.38;
      var n = el('div.lv-node' + (lv.yin ? '.yin' : ''), {
        style: { left: (x * 100) + '%', top: (y * 100) + '%' },
        text: lv.name
      });
      n.addEventListener('click', function () { showOne(i); });
      wheel.appendChild(n);
      nodes.push(n);
    });

    /* 相生连线用 SVG 覆盖层 */
    var S = K.svg;
    var overlay = S('svg', {
      viewBox: '0 0 100 100',
      style: 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1'
    });
    wheel.appendChild(overlay);

    function posOf(name) {
      var i = J.SHIER_LV.map(function (l) { return l.name; }).indexOf(name);
      if (i < 0) return null;
      var ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
      return { x: 50 + Math.cos(ang) * 38, y: 50 + Math.sin(ang) * 38, i: i };
    }

    function drawLines(upto) {
      while (overlay.firstChild) overlay.removeChild(overlay.firstChild);
      for (var i = 0; i < Math.min(upto, J.LV_SEQUENCE.length - 1); i++) {
        var a = posOf(J.LV_SEQUENCE[i]);
        var b = posOf(J.LV_SEQUENCE[i + 1]);
        if (!a || !b) continue;
        overlay.appendChild(S('line', {
          x1: a.x, y1: a.y, x2: b.x, y2: b.y,
          stroke: 'rgba(201,162,39,.35)', 'stroke-width': .5
        }));
      }
    }

    function showOne(i) {
      var lv = J.SHIER_LV[i];
      var idx = J.LV_SEQUENCE.indexOf(lv.name);
      note.innerHTML = '<b style="color:var(--gold-bright)">' + lv.name + '</b>（' + lv.zhi + '，'
        + (lv.yin ? '阴律' : '阳律') + '）　生律次序第 <b>' + (idx >= 0 ? idx + 1 : '—')
        + '</b> 位。' + (idx >= 0 && idx < 12 ? '下一律是 <b style="color:var(--jade)">' + J.LV_SEQUENCE[idx + 1] + '</b>。' : '');
    }

    function reset() {
      step = -1;
      nodes.forEach(function (n) { n.classList.remove('lit', 'cur'); });
      drawLines(0);
      note.innerHTML = '十二律围成一圈。点"生律"从黄钟开始，看它隔八跳到哪一律。';
    }

    function advance() {
      if (step >= 11) { reset(); return; }
      step++;
      var name = J.LV_SEQUENCE[step];
      var p = posOf(name);
      nodes.forEach(function (n) { n.classList.remove('cur'); });
      if (p) {
        nodes[p.i].classList.add('lit');
        nodes[p.i].classList.add('cur');
      }
      drawLines(step + 1);
      note.innerHTML = '第 <b>' + (step + 1) + '</b> 步：<b style="color:var(--gold-bright)">' + name + '</b>'
        + (step < 11 ? '　→ 下一律 ' + J.LV_SEQUENCE[step + 1] : '　—— 十二步复归黄钟，一圈走完。');
      if (step >= 11) note.innerHTML += '<br><b style="color:var(--jade)">十二律循环无端。</b>';
    }

    var btn = el('button.btn.small.primary', { text: '生律' });
    btn.addEventListener('click', advance);
    var autoBtn = el('button.btn.small', { text: '自动' });
    autoBtn.addEventListener('click', function () {
      if (timer) { clearInterval(timer); timer = null; autoBtn.textContent = '自动'; return; }
      autoBtn.textContent = '停下';
      reset();
      timer = setInterval(function () {
        advance();
        if (step >= 11) { clearInterval(timer); timer = null; autoBtn.textContent = '自动'; }
      }, 560);
    });
    var resetBtn = el('button.btn.ghost.small', { text: '重来' });
    resetBtn.addEventListener('click', reset);

    controls.appendChild(btn);
    controls.appendChild(autoBtn);
    controls.appendChild(resetBtn);
    stage.appendChild(wheel);
    stage.appendChild(controls);
    stage.appendChild(note);
    body.appendChild(stage);
    reset();
  });

  /* ── 纳音 / 纳甲 ────────────────────────────────── */

  var ZHI_WX = {
    子: '水', 亥: '水', 寅: '木', 卯: '木', 巳: '火', 午: '火',
    申: '金', 酉: '金', 辰: '土', 戌: '土', 丑: '土', 未: '土'
  };
  var GAN_WX = {
    甲: '木', 乙: '木', 丙: '火', 丁: '火', 戊: '土',
    己: '土', 庚: '金', 辛: '金', 壬: '水', 癸: '水'
  };

  var NayinTable = K.shell({ title: '纳音 / 纳甲', hint: '看太玄数怎么推出一个干支的五行' }, function (body, opts) {
    var mode = (opts && opts.mode) || 'nayin';
    var stage = el('div.lab-stage');
    var gridBox = el('div', { style: { width: '100%' } });
    var detail = el('div.nayin-detail');
    var controls = el('div.lab-controls');
    var note = el('div.lab-note');
    var selected = '甲子';

    function renderNayin() {
      while (gridBox.firstChild) gridBox.removeChild(gridBox.firstChild);
      var grid = el('div.nayin-grid');
      J.JIAZI.forEach(function (gz, i) {
        var name = J.NAYIN_NAMES[Math.floor(i / 2)];
        var cell = el('button.nayin-cell' + (gz === selected ? '.on' : ''), {}, [
          el('div.gz', { text: gz }),
          el('div.wx', { text: name })
        ]);
        cell.addEventListener('click', function () { selected = gz; renderNayin(); });
        grid.appendChild(cell);
      });
      gridBox.appendChild(grid);
      renderDetail();
    }

    function renderDetail() {
      while (detail.firstChild) detail.removeChild(detail.firstChild);
      var e = global.HLJY.nayin.explain(selected);
      if (!e) return;

      detail.appendChild(el('div', {
        style: { fontSize: '.72rem', letterSpacing: '.16em', color: 'var(--gold)', marginBottom: '6px' },
        text: e.pair[0] + '　' + e.pair[1]
      }));
      var steps = el('div.nayin-steps');
      e.parts.forEach(function (p) {
        steps.appendChild(el('span.nayin-step', { text: p.label + ' ' + p.value }));
      });
      steps.appendChild(el('span.nayin-step', { text: '合 ' + e.sum }));
      steps.appendChild(el('span.nayin-step', { text: '÷5 余 ' + e.remainder }));
      steps.appendChild(el('span.nayin-step.result', { text: e.wuxing + '　' + e.name }));
      detail.appendChild(steps);

      detail.appendChild(el('div', {
        style: { fontSize: '.82rem', color: 'var(--muted)', lineHeight: '1.9', marginTop: '6px' },
        html: '取零得 <b style="color:var(--gold-bright)">' + e.remainder + '</b>，'
          + '按「一火、二土、三木、四金、五水」为 <b style="color:var(--jade)">' + e.wuxing
          + '</b>，故纳音为「' + e.name + '」。'
      }));
    }

    function renderNajia() {
      while (gridBox.firstChild) gridBox.removeChild(gridBox.firstChild);
      var wrap = el('div', { style: { width: '100%', overflowX: 'auto' } });
      var table = el('table.data-table');
      var head = el('tr');
      ['宫', '五行', '初', '二', '三', '四', '五', '上'].forEach(function (h) {
        head.appendChild(el('th', { text: h }));
      });
      table.appendChild(head);

      J.BA_GONG.forEach(function (g) {
        var tr = el('tr');
        tr.appendChild(el('td', { text: g.gong, style: { color: 'var(--gold-bright)' } }));
        tr.appendChild(el('td', { text: g.wuxing, style: { color: 'var(--jade)' } }));
        var all = g.inner.concat(g.outer);
        all.forEach(function (gz) {
          var wx = ZHI_WX[gz[1]] || '';
          var liuqin = J.LIUQIN_BY_GONG[g.gong][wx] || '';
          tr.appendChild(el('td', {}, [
            el('div', { text: gz, style: { fontFamily: 'var(--font-serif)', fontSize: '.84rem' } }),
            el('div', { text: wx + '·' + liuqin, style: { fontSize: '.62rem', color: 'var(--faint)' } })
          ]));
        });
        table.appendChild(tr);
      });
      wrap.appendChild(table);
      gridBox.appendChild(wrap);

      while (detail.firstChild) detail.removeChild(detail.firstChild);
      detail.appendChild(el('div', {
        style: { fontSize: '.82rem', color: 'var(--muted)', lineHeight: '1.9' },
        html: '看乾宫：子、寅、辰、午、申、戌，一路顺行隔一位；坤宫则未、巳、卯、丑、亥、酉，逆行。'
          + '六亲以本宫五行为"我"：生我父母、同我兄弟、我生子孙、我克妻财、克我官鬼。'
      }));
    }

    function render() {
      if (mode === 'nayin') { renderNayin(); } else { renderNajia(); }
    }

    var seg = el('div.seg');
    [['nayin', '纳音'], ['najia', '八宫纳甲']].forEach(function (m) {
      var b = el('button', { text: m[1], class: m[0] === mode ? 'on' : '' });
      b.addEventListener('click', function () {
        mode = m[0];
        Array.prototype.forEach.call(seg.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
        render();
      });
      seg.appendChild(b);
    });

    var randBtn = el('button.btn.ghost.small', { text: '随机一条' });
    randBtn.addEventListener('click', function () {
      selected = J.JIAZI[Math.floor(Math.random() * 60)];
      mode = 'nayin';
      Array.prototype.forEach.call(seg.children, function (c) { c.classList.remove('on'); });
      seg.children[0].classList.add('on');
      render();
    });

    controls.appendChild(seg);
    controls.appendChild(randBtn);
    stage.appendChild(gridBox);
    stage.appendChild(detail);
    stage.appendChild(controls);
    stage.appendChild(note);
    body.appendChild(stage);
    note.textContent = '先自己算，再看结果：两干两支的太玄数相加，除五取余，一火二土三木四金五水。';
    render();
  });

  global.HLJY.labs.TemperamentWheel = TemperamentWheel;
  global.HLJY.labs.NayinTable = NayinTable;
})(typeof window !== 'undefined' ? window : globalThis);
