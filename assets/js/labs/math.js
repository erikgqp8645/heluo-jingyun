/* 勾股实验室、比例尺、开方求律 */
(function (global) {
  'use strict';
  var K = global.HLJY.labkit;
  var el = K.el;
  var S = K.svg;
  var LV = global.HLJY.lv;

  /* ── 勾股实验室 ─────────────────────────────────── */

  var GouguLab = K.shell({ title: '勾股幂图', hint: '拖两个滑块，看两幂如何合成弦幂' }, function (body) {
    var a = 3, b = 4;
    var stage = el('div.lab-stage');
    var svgBox = el('div');
    var bars = el('div', { style: { width: 'min(420px, 100%)' } });
    var note = el('div.lab-note');
    var controls = el('div.lab-controls');

    function slider(label, val, min, max, onInput) {
      var row = el('div.slider-row');
      row.appendChild(el('span', { text: label }));
      var input = el('input', { type: 'range', min: min, max: max, step: 1, value: val });
      var v = el('span.v', { text: String(val) });
      input.addEventListener('input', function () {
        v.textContent = input.value;
        onInput(Number(input.value));
      });
      row.appendChild(input);
      row.appendChild(v);
      return row;
    }

    function draw() {
      var c = Math.sqrt(a * a + b * b);
      var pad = 14;
      var W = 320, H = 320;

      /* 局部坐标：直角顶点在原点，勾向 +x，股向 -y（SVG 的 y 向下） */
      var bboxW = a + 2 * b;
      var bboxH = 2 * a + b;
      var scale = Math.min((W - 2 * pad) / bboxW, (H - 2 * pad) / bboxH);

      /* 平移，使 bbox 左上角落在 pad */
      var tx = pad + b * scale;
      var ty = pad + (b + a) * scale;
      function P(x, y) { return { x: tx + x * scale, y: ty + y * scale }; }

      while (svgBox.firstChild) svgBox.removeChild(svgBox.firstChild);
      var svg = S('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'gougu-svg' });
      svgBox.appendChild(svg);

      var O = P(0, 0);        /* 直角 */
      var Pa = P(a, 0);       /* 勾端 */
      var Qb = P(0, -b);      /* 股端 */

      /* 勾方：从 O 沿 +y 方向（向下） */
      var sq1 = [P(0, 0), P(a, 0), P(a, a), P(0, a)];
      /* 股方：从 O 沿 -x 方向（向左） */
      var sq2 = [P(0, 0), P(-b, 0), P(-b, -b), P(0, -b)];
      /* 弦方：沿 PQ 外推 */
      var sq3 = [P(a, 0), P(0, -b), P(b, -b - a), P(a + b, -a)];

      function poly(pts, fill, stroke) {
        svg.appendChild(S('polygon', {
          points: pts.map(function (p) { return p.x + ',' + p.y; }).join(' '),
          fill: fill, stroke: stroke, 'stroke-width': 1
        }));
      }

      poly(sq1, 'rgba(201,162,39,.16)', 'rgba(201,162,39,.55)');
      poly(sq2, 'rgba(111,211,199,.13)', 'rgba(111,211,199,.5)');
      poly(sq3, 'rgba(217,107,90,.11)', 'rgba(217,107,90,.45)');
      poly([O, Pa, Qb], 'rgba(232,230,221,.07)', 'rgba(232,230,221,.55)');

      function label(pt, text, color, size) {
        var t = S('text', {
          x: pt.x, y: pt.y, fill: color || 'var(--ink)', 'font-size': size || 11,
          'text-anchor': 'middle', 'dominant-baseline': 'middle',
          'font-family': 'var(--font-num)'
        });
        t.textContent = text;
        svg.appendChild(t);
      }

      /* 面积数字 */
      label(P(a / 2, a / 2), String(a * a), 'rgba(232,200,106,.95)', 14);
      label(P(-b / 2, -b / 2), String(b * b), 'rgba(156,231,221,.95)', 14);
      label(P((a + b) / 2, -(a + b) / 2), String(a * a + b * b), 'rgba(217,107,90,.98)', 14);

      /* 边长标注：各自贴着自己那条边，避免互相压住 */
      label(P(a / 2, 0.42), '勾 ' + a, 'var(--ink-dim)', 10);
      label(P(-0.42, -b / 2), '股 ' + b, 'var(--ink-dim)', 10);
      label(P(a / 2 - 0.42, -b / 2 + 0.42), '弦 ' + c.toFixed(2), 'var(--cinnabar)', 10);

      /* 面积条 */
      while (bars.firstChild) bars.removeChild(bars.firstChild);
      var total = a * a + b * b;
      [['勾幂 ' + (a * a), a * a / total, 'var(--gold)'],
       ['股幂 ' + (b * b), b * b / total, 'var(--jade)']].forEach(function (p) {
        var row = el('div', { style: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', fontSize: '.78rem' } });
        row.appendChild(el('span', { text: p[0], style: { width: '5.2em', color: 'var(--muted)' } }));
        var track = el('div', { style: { flex: 1, height: '8px', borderRadius: '4px', background: 'rgba(232,230,221,.06)', overflow: 'hidden' } });
        track.appendChild(el('i', {
          style: { display: 'block', height: '100%', width: (p[1] * 100) + '%', background: p[2], borderRadius: '4px', transition: 'width .3s' }
        }));
        row.appendChild(track);
        bars.appendChild(row);
      });
      var sumRow = el('div', {
        style: { fontSize: '.82rem', color: 'var(--gold-bright)', textAlign: 'center', marginTop: '4px', fontFamily: 'var(--font-num)' },
        text: a + '² + ' + b + '² = ' + (a * a) + ' + ' + (b * b) + ' = ' + total + '　弦 = ' + c.toFixed(4)
      });
      bars.appendChild(sumRow);

      note.innerHTML = Math.abs(Math.round(c) - c) < 1e-9
        ? '这一组三边都是整数。<b style="color:var(--jade)">' + a + '、' + b + '、' + Math.round(c) + '</b>'
        : '弦是 <b style="color:var(--cinnabar)">' + c.toFixed(4) + '</b>，不是整数——无理数照样成立。';
    }

    controls.appendChild(slider('勾', a, 1, 12, function (v) { a = v; draw(); }));
    controls.appendChild(slider('股', b, 1, 12, function (v) { b = v; draw(); }));

    var presets = el('div.lab-controls');
    [[3, 4], [5, 12], [8, 15], [1, 1]].forEach(function (p) {
      var btn = el('button.btn.ghost.small', { text: p[0] + '-' + p[1] });
      btn.addEventListener('click', function () { a = p[0]; b = p[1]; resync(); draw(); });
      presets.appendChild(btn);
    });

    function resync() {
      var inputs = controls.querySelectorAll('input');
      inputs[0].value = a; inputs[0].nextElementSibling.textContent = a;
      inputs[1].value = b; inputs[1].nextElementSibling.textContent = b;
    }

    stage.appendChild(svgBox);
    stage.appendChild(bars);
    stage.appendChild(controls);
    stage.appendChild(presets);
    stage.appendChild(note);
    body.appendChild(stage);
    draw();
  });

  /* ── 比例尺 ─────────────────────────────────────── */

  var RatioLab = K.shell({ title: '比例与中末线', hint: '圆中截矢，或拖动分割点找黄金比' }, function (body, opts) {
    var mode = (opts && opts.mode) || 'circle';
    var s = 1;            /* 矢 */
    var split = 0.618;    /* 分割点 */
    var stage = el('div.lab-stage');
    var svgBox = el('div');
    var note = el('div.lab-note');
    var controls = el('div.lab-controls');

    function drawCircle() {
      var W = 320, H = 200;
      var R = 80, cx = 160, cy = 100;
      while (svgBox.firstChild) svgBox.removeChild(svgBox.firstChild);
      var svg = S('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'ratio-svg' });
      svgBox.appendChild(svg);
      svg.appendChild(S('circle', { cx: cx, cy: cy, r: R, fill: 'none', stroke: 'rgba(232,230,221,.28)', 'stroke-width': 1.3 }));

      /* 从顶部截下矢 s（单位：寸，半径五寸 → 比例 R/5） */
      var unit = R / 5;
      var yChord = cy - R + s * unit;
      var half = Math.sqrt(Math.max(0, R * R - Math.pow(R - s * unit, 2)));
      var gou = half / unit;
      var gu = 5 - s;
      var xian = 5;

      svg.appendChild(S('line', { x1: cx - half, y1: yChord, x2: cx + half, y2: yChord, stroke: 'var(--gold-bright)', 'stroke-width': 1.6 }));
      svg.appendChild(S('line', { x1: cx, y1: cy - R, x2: cx, y2: yChord, stroke: 'var(--cinnabar)', 'stroke-width': 1.6 }));
      svg.appendChild(S('line', { x1: cx, y1: yChord, x2: cx + half, y2: yChord, stroke: 'rgba(111,211,199,.8)', 'stroke-width': 1.3 }));
      svg.appendChild(S('line', { x1: cx, y1: yChord, x2: cx + half, y2: cy - R + 0, stroke: 'transparent' }));

      var isInt = Math.abs(gou - Math.round(gou)) < 1e-9 && Math.abs(gu - Math.round(gu)) < 1e-9;
      var txt = S('text', {
        x: cx, y: H - 12, fill: isInt ? 'var(--jade)' : 'var(--muted)',
        'font-size': 12, 'text-anchor': 'middle', 'font-family': 'var(--font-num)'
      });
      txt.textContent = '矢 ' + s + '　勾 ' + (isInt ? Math.round(gou) : gou.toFixed(3))
        + '　股 ' + gu + '　通弦 ' + (isInt ? (2 * Math.round(gou)) : (2 * gou).toFixed(3));
      svg.appendChild(txt);

      note.innerHTML = isInt
        ? '<b style="color:var(--jade)">整数勾股！</b> 弦（半径）五、股 ' + gu + '、勾 ' + Math.round(gou) + '。'
        : '弦（半径）始终是五；股 = 半径减矢；勾 = 半通弦。只有两个矢能让勾股都为整数。';
    }

    function drawGolden() {
      var W = 380, H = 220;
      while (svgBox.firstChild) svgBox.removeChild(svgBox.firstChild);
      var svg = S('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'ratio-svg' });
      svgBox.appendChild(svg);

      var x0 = 30, x1 = W - 30, y = 80;
      var big = (x1 - x0) * split;
      var small = (x1 - x0) - big;
      svg.appendChild(S('line', { x1: x0, y1: y, x2: x1, y2: y, stroke: 'rgba(232,230,221,.35)', 'stroke-width': 2 }));
      svg.appendChild(S('line', { x1: x0, y1: y, x2: x0 + big, y2: y, stroke: 'var(--gold-bright)', 'stroke-width': 3 }));
      svg.appendChild(S('line', { x1: x0 + big, y1: y, x2: x1, y2: y, stroke: 'var(--jade)', 'stroke-width': 3 }));
      svg.appendChild(S('circle', {
        cx: x0 + big, cy: y, r: 6, fill: 'var(--cinnabar)', style: 'cursor: ew-resize'
      }));

      function lab(x, yy, text, color) {
        var t = S('text', { x: x, y: yy, fill: color, 'font-size': 11, 'text-anchor': 'middle', 'font-family': 'var(--font-num)' });
        t.textContent = text; svg.appendChild(t);
      }
      lab((x0 + x0 + big) / 2, y - 12, '大分 ' + big.toFixed(2), 'var(--gold-bright)');
      lab((x0 + big + x1) / 2, y - 12, '小分 ' + small.toFixed(2), 'var(--jade)');
      lab(W / 2, y + 22, '全线 ' + (x1 - x0).toFixed(2), 'var(--muted)');

      var prod1 = (x1 - x0) * small;
      var prod2 = big * big;
      lab(W / 2, y + 62, '全线 × 小分 = ' + prod1.toFixed(2), 'var(--gold)');
      lab(W / 2, y + 80, '大分 × 大分 = ' + prod2.toFixed(2), 'var(--jade)');
      var okNow = Math.abs(prod1 - prod2) < 0.6;
      var t3 = S('text', {
        x: W / 2, y: y + 104, fill: okNow ? 'var(--jade)' : 'var(--faint)',
        'font-size': 13, 'text-anchor': 'middle'
      });
      t3.textContent = okNow ? '两式相等　全线 : 大分 = ' + (1 / split).toFixed(4) : '还差一点，继续拖';
      svg.appendChild(t3);

      note.innerHTML = '勾五、股十是河图中宫的两个数。勾弦和、勾弦较、余线三步就能推出这条线——'
        + '江永说"西人秘惜其法，谓此线为神分线，岂知神奇即在目前哉"。';

      /* 拖动 */
      svg.style.cursor = 'ew-resize';
      svg.addEventListener('pointermove', function (e) {
        if (!e.buttons) return;
        var rect = svg.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width * W;
        split = Math.min(0.92, Math.max(0.3, (px - x0) / (x1 - x0)));
        drawGolden();
      });
    }

    var seg = el('div.seg');
    [['circle', '圆中勾股'], ['golden', '理分中末']].forEach(function (m) {
      var btn = el('button', { text: m[1], class: m[0] === mode ? 'on' : '' });
      btn.addEventListener('click', function () {
        mode = m[0];
        Array.prototype.forEach.call(seg.children, function (c) { c.classList.remove('on'); });
        btn.classList.add('on');
        controls2.style.display = mode === 'circle' ? '' : 'none';
        render();
      });
      seg.appendChild(btn);
    });

    var controls2 = el('div', { style: { width: '100%', display: 'flex', justifyContent: 'center' } });
    var row = el('div.slider-row');
    row.appendChild(el('span', { text: '矢' }));
    var input = el('input', { type: 'range', min: 0, max: 5, step: 0.5, value: 1 });
    var v = el('span.v', { text: '1' });
    input.addEventListener('input', function () {
      s = Number(input.value);
      v.textContent = s;
      drawCircle();
    });
    row.appendChild(input);
    row.appendChild(v);
    controls2.appendChild(row);

    function render() {
      if (mode === 'circle') drawCircle(); else drawGolden();
    }

    controls.appendChild(seg);
    stage.appendChild(svgBox);
    stage.appendChild(controls2);
    stage.appendChild(controls);
    stage.appendChild(note);
    body.appendChild(stage);
    render();
  });

  /* ── 开方求律 ───────────────────────────────────── */

  var LvCalculus = K.shell({ title: '开方求律', hint: '三步开方，推出十二律' }, function (body) {
    var step = 0;
    var stage = el('div.lab-stage');
    var panel = el('div', { style: { width: 'min(520px, 100%)' } });
    var note = el('div.lab-note');
    var controls = el('div.lab-controls');

    var STEPS = LV.steps();

    function render() {
      while (panel.firstChild) panel.removeChild(panel.firstChild);
      for (var i = 0; i <= Math.min(step, STEPS.length - 1); i++) {
        var st = STEPS[i];
        var card = el('div', {
          style: {
            border: '1px solid ' + (i === step ? 'var(--gold)' : 'var(--line-soft)'),
            borderRadius: '10px', padding: '14px 16px', marginBottom: '10px',
            background: i === step ? 'rgba(201,162,39,.06)' : 'rgba(11,15,26,.4)',
            transition: 'all .3s var(--ease)'
          }
        });
        card.appendChild(el('div', {
          style: { fontSize: '.72rem', letterSpacing: '.16em', color: 'var(--gold)', marginBottom: '6px' },
          text: '第 ' + ['一', '二', '三', '四'][i] + ' 步　' + st.title
        }));
        card.appendChild(el('div', {
          style: { fontSize: '.88rem', color: 'var(--ink-dim)', lineHeight: '1.85', marginBottom: '8px' },
          text: st.detail
        }));
        var numRow = el('div', { style: { display: 'flex', gap: '16px', alignItems: 'baseline', flexWrap: 'wrap' } });
        numRow.appendChild(el('span', {
          style: { fontFamily: 'var(--font-num)', fontSize: '1.28rem', color: 'var(--gold-bright)' },
          text: st.value.toFixed(8)
        }));
        numRow.appendChild(el('span', { style: { fontFamily: 'var(--font-num)', fontSize: '.8rem', color: 'var(--jade)' }, text: '= ' + st.exact }));
        numRow.appendChild(el('span', { style: { fontSize: '.8rem', color: 'var(--muted)' }, text: '即 ' + st.named }));
        card.appendChild(numRow);
        panel.appendChild(card);
      }

      if (step >= STEPS.length - 1) {
        /* 十二律管长表 */
        var table = el('div', { style: { marginTop: '14px' } });
        table.appendChild(el('div', {
          style: { fontSize: '.72rem', letterSpacing: '.16em', color: 'var(--gold)', marginBottom: '8px' },
          text: '以应钟为法，逐次迭求 —— 十二律管长（寸）'
        }));
        var grid = el('div', {
          style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(72px, 1fr))', gap: '5px' }
        });
        LV.lengths().forEach(function (l) {
          grid.appendChild(el('div', {
            style: {
              border: '1px solid var(--line-soft)', borderRadius: '6px', padding: '6px 4px',
              textAlign: 'center', background: 'rgba(11,15,26,.4)'
            }
          }, [
            el('div', { style: { fontFamily: 'var(--font-serif)', fontSize: '.78rem', color: 'var(--gold-bright)' }, text: l.name }),
            el('div', { style: { fontFamily: 'var(--font-num)', fontSize: '.7rem', color: 'var(--jade)' }, text: l.length.toFixed(3) })
          ]));
        });
        table.appendChild(grid);

        var loop = el('button.btn.small', { text: '验算循环', style: { marginTop: '12px' } });
        loop.addEventListener('click', function () {
          var prod = Math.pow(LV.YING_ZHONG, 12);
          note.innerHTML = '应钟倍律连乘十二次 = <b style="color:var(--jade)">' + prod.toFixed(12) + '</b>，'
            + '与二相差 <b>' + Math.abs(prod - 2).toExponential(2) + '</b>。'
            + '这就是十二平均律：<em>十二步必然回到原点</em>，一分不差。';
        });
        table.appendChild(loop);
        panel.appendChild(table);
      }
    }

    var nextBtn = el('button.btn.small.primary', { text: '继续下一步' });
    nextBtn.addEventListener('click', function () {
      if (step < STEPS.length - 1) { step++; render(); }
      else global.HLJY.labkit.toast('已经推完四步，十二律皆可求');
    });
    var resetBtn = el('button.btn.ghost.small', { text: '重来' });
    resetBtn.addEventListener('click', function () { step = 0; render(); });

    controls.appendChild(nextBtn);
    controls.appendChild(resetBtn);
    stage.appendChild(panel);
    stage.appendChild(controls);
    stage.appendChild(note);
    body.appendChild(stage);
    note.textContent = '江永不用三分损益，改用勾股乘除开方。一步步走，看它最后落在哪个数上。';
    render();
  });

  global.HLJY.labs.GouguLab = GouguLab;
  global.HLJY.labs.RatioLab = RatioLab;
  global.HLJY.labs.LvCalculus = LvCalculus;
})(typeof window !== 'undefined' ? window : globalThis);
