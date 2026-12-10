/* 河图盘、洛书九宫、八卦圆盘、生长树 */
(function (global) {
  'use strict';
  var K = global.HLJY.labkit;
  var el = K.el;
  var tu = global.HLJY.tu;
  var gua = global.HLJY.gua;

  /* ── 河图盘 ─────────────────────────────────────── */

  var HetuBoard = K.shell({ title: '河图盘', hint: '点任一数字，看它的生成数对与五行' }, function (body, opts) {
    var mode = 'pair';        /* pair | count */
    var active = null;
    var stage = el('div.lab-stage');
    var board = el('div.hetu-board');
    var note = el('div.lab-note');
    var controls = el('div.lab-controls');
    var counter = el('div.luoshu-sums');

    /* 中宫另做：五在上、十在下 */
    var centerBox = el('div.hetu-num', {
      dataset: { n: '5·10', yang: '1' },
      style: {
        left: '50%', top: '50%', flexDirection: 'column', gap: '8px',
        border: '1px dashed rgba(201,162,39,.22)', padding: '10px 10px', borderRadius: '10px'
      }
    });
    var c5 = makeNumber(5, true);
    var c10 = makeNumber(10, false);
    /* 中宫这两个要跟着父盒流式排，不能沿用 .hetu-num 的绝对定位 */
    [c5, c10].forEach(function (c) {
      c.node.style.position = 'static';
      c.node.style.transform = 'none';
      c.node.style.padding = '0';
    });
    centerBox.appendChild(c5.node);
    centerBox.appendChild(c10.node);
    board.appendChild(centerBox);

    var nodes = [];
    tu.HETU_PAIRS.forEach(function (p) {
      if (p.dir === '中') return;
      var dx = (p.x - 0.5), dy = (p.y - 0.5);
      var len = Math.sqrt(dx * dx + dy * dy) || 1;
      var ox = p.x + dx / len * tu.HETU_OUTER_OFFSET;
      var oy = p.y + dy / len * tu.HETU_OUTER_OFFSET;

      var inner = makeNumber(p.sheng, true, p.wuxing, p.dir);
      inner.node.style.left = (p.x * 100) + '%';
      inner.node.style.top = (p.y * 100) + '%';
      board.appendChild(inner.node);
      nodes.push(inner);

      var outer = makeNumber(p.cheng, false, p.wuxing, p.dir);
      outer.node.style.left = (ox * 100) + '%';
      outer.node.style.top = (oy * 100) + '%';
      board.appendChild(outer.node);
      nodes.push(outer);
    });
    nodes.push(c5, c10);

    /* 阴阳由奇偶定，不是由生数成数定：
       一三五七九为天（阳，实心金），二四六八十为地（阴，空心青）。
       所以同一组里 1 金 6 青、2 青 7 金，正好交错。 */
    function makeNumber(n, _unused, wuxing, dir) {
      var yang = n % 2 === 1;
      var dots = K.dotRow(n, yang, 5);
      var node = el('div.hetu-num', {
        dataset: { n: n, yang: yang ? '1' : '0', wuxing: wuxing || '土', dir: dir || '中' }
      }, [
        dots,
        el('div.label', { text: String(n) })
      ]);
      return { node: node, n: n, yang: yang, wuxing: wuxing || '土', dir: dir || '中' };
    }

    function pairOf(n) {
      var p = tu.HETU_PAIRS.filter(function (x) { return x.sheng === n || x.cheng === n; })[0];
      return p;
    }

    function select(n) {
      active = active === n ? null : n;
      var pair = active === null ? null : pairOf(active);
      var partner = pair ? (active === pair.sheng ? pair.cheng : pair.sheng) : -1;
      nodes.forEach(function (item) {
        var hit = active !== null && (item.n === active || item.n === partner);
        item.node.classList.toggle('active', item.n === active);
        item.node.classList.toggle('dimmed', mode === 'pair' && active !== null && !hit);
      });
      renderNote();
    }

    function renderNote() {
      if (mode === 'count') {
        note.innerHTML = '天数（奇）一、三、五、七、九，合 <b style="color:var(--gold-bright)">二十五</b>；'
          + '地数（偶）二、四、六、八、十，合 <b style="color:var(--jade)">三十</b>；'
          + '天地之数共 <b style="color:var(--gold-bright)">五十五</b>。';
        return;
      }
      if (active === null) {
        note.textContent = '河图十个数分五组：一六、二七、三八、四九、五十。每组成数比生数多五，五居中央为土。';
        return;
      }
      var p = pairOf(active);
      var other = active === p.sheng ? p.cheng : p.sheng;
      note.innerHTML = '<b style="color:var(--gold-bright)">' + active + '</b> 与 <b style="color:var(--jade)">' + other + '</b> 同属'
        + p.wuxing + '，居' + p.dir + '方。'
        + (active === p.cheng ? p.cheng + ' 是 ' + p.sheng + ' 加五而成，故为成数。' : p.sheng + ' 是生数，' + p.cheng + ' 是其成数。');
    }

    nodes.forEach(function (item) {
      item.node.addEventListener('click', function () { select(item.n); });
    });

    /* 操作条 */
    var seg = el('div.seg');
    [['pair', '生成数对'], ['count', '计数']].forEach(function (m) {
      var b = el('button', { text: m[1], class: m[0] === mode ? 'on' : '' });
      b.addEventListener('click', function () {
        mode = m[0];
        Array.prototype.forEach.call(seg.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
        active = null;
        nodes.forEach(function (it) { it.node.classList.remove('dimmed', 'active'); });
        renderNote();
        if (mode === 'count') animateCount();
      });
      seg.appendChild(b);
    });

    function animateCount() {
      counter.innerHTML = '';
      var odd = 0, even = 0;
      nodes.forEach(function (it) {
        if (it.yang) odd += it.n; else even += it.n;
      });
      counter.appendChild(el('span', { text: '天数 ' + odd, class: 'ok' }));
      counter.appendChild(el('span', { text: '地数 ' + even, class: 'ok' }));
      counter.appendChild(el('span', { text: '共 ' + (odd + even) }));
    }

    controls.appendChild(seg);
    stage.appendChild(board);
    stage.appendChild(counter);
    stage.appendChild(controls);
    stage.appendChild(note);
    body.appendChild(stage);
    renderNote();
  });

  /* ── 洛书九宫 ───────────────────────────────────── */

  var LuoshuGrid = K.shell({ title: '洛书九宫', hint: '从空盘开始，自己把它推出来' }, function (body, opts) {
    var target = tu.LUOSHU_GRID;
    var grid = [[null, null, null], [null, null, null], [null, null, null]];
    var selected = null;
    var hintLevel = 0;
    var discovery = !opts || opts.mode !== 'show';

    var stage = el('div.lab-stage');
    var wrap = el('div.luoshu-wrap');
    var board = el('div.luoshu');
    var tray = el('div.luoshu-tray');
    var sumsBar = el('div.luoshu-sums');
    var note = el('div.lab-note');
    var controls = el('div.lab-controls');

    var cellEls = [];
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 3; c++) {
        var cell = el('div.cell.empty', { dataset: { r: r, c: c } });
        cell.appendChild(el('span', { text: '·', class: 'val' }));
        var dirName = ['东南', '南', '西南'][c] === undefined ? '' : '';
        cell.addEventListener('click', onCellClick.bind(null, r, c));
        board.appendChild(cell);
        cellEls.push(cell);
      }
    }
    /* 方位标注 */
    var dirMap = { '0,0': '东南', '0,1': '南', '0,2': '西南', '1,0': '东', '1,1': '', '1,2': '西', '2,0': '东北', '2,1': '北', '2,2': '西北' };
    cellEls.forEach(function (cell) {
      var k = cell.dataset.r + ',' + cell.dataset.c;
      if (dirMap[k]) cell.appendChild(el('span.dir', { text: dirMap[k] }));
    });

    var trayNums = [];
    for (var n = 1; n <= 9; n++) {
      (function (num) {
        var t = el('button.tray-num', { text: String(num) });
        t.addEventListener('click', function () { pickNumber(num); });
        tray.appendChild(t);
        trayNums.push({ n: num, node: t });
      })(n);
    }

    function pickNumber(num) {
      selected = selected === num ? null : num;
      trayNums.forEach(function (t) { t.node.classList.toggle('sel', t.n === selected); });
      note.textContent = selected ? ('已选中 ' + selected + '，点一个格子放进去。') : '';
    }

    function onCellClick(r, c) {
      if (selected !== null) {
        /* 从托盘放入，若已存在则先清掉 */
        for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) {
          if (grid[i][j] === selected) grid[i][j] = null;
        }
        grid[r][c] = selected;
        selected = null;
        trayNums.forEach(function (t) { t.node.classList.remove('sel'); });
        paint();
      } else if (grid[r][c] !== null) {
        /* 点已填的格子：取回 */
        selected = grid[r][c];
        grid[r][c] = null;
        trayNums.forEach(function (t) { t.node.classList.toggle('sel', t.n === selected); });
        paint();
      }
    }

    function paint() {
      var chk = tu.checkLuoshu(grid.map(function (row) {
        return row.map(function (v) { return v === null ? 0 : v; });
      }));
      cellEls.forEach(function (cell) {
        var r = +cell.dataset.r, c = +cell.dataset.c;
        var v = grid[r][c];
        cell.querySelector('.val').textContent = v === null ? '·' : String(v);
        cell.classList.toggle('empty', v === null);
      });
      trayNums.forEach(function (t) {
        var used = grid.some(function (row) { return row.indexOf(t.n) >= 0; });
        t.node.classList.toggle('used', used);
      });

      sumsBar.innerHTML = '';
      var rowFull = grid.map(function (row) {
        return row.every(function (v) { return v !== null; });
      });
      var colFull = [0, 1, 2].map(function (c) {
        return [0, 1, 2].every(function (r) { return grid[r][c] !== null; });
      });
      var diagFull = [0, 1, 2].every(function (i) { return grid[i][i] !== null; })
        && [0, 1, 2].every(function (i) { return grid[i][2 - i] !== null; });

      ['行一', '行二', '行三'].forEach(function (label, i) {
        sumsBar.appendChild(el('span', {
          class: rowFull[i] ? (chk.sums.rows[i] === 15 ? 'ok' : 'no') : '',
          text: label + ' ' + (rowFull[i] ? chk.sums.rows[i] : '—')
        }));
      });
      ['列一', '列二', '列三'].forEach(function (label, i) {
        sumsBar.appendChild(el('span', {
          class: colFull[i] ? (chk.sums.cols[i] === 15 ? 'ok' : 'no') : '',
          text: label + ' ' + (colFull[i] ? chk.sums.cols[i] : '—')
        }));
      });
      sumsBar.appendChild(el('span', {
        class: diagFull ? (chk.sums.diagonals[0] === 15 && chk.sums.diagonals[1] === 15 ? 'ok' : 'no') : '',
        text: '斜 ' + (diagFull ? chk.sums.diagonals[0] + '/' + chk.sums.diagonals[1] : '—')
      }));

      var filled = [].concat.apply([], grid).filter(function (v) { return v !== null; }).length;
      if (filled === 9 && chk.ok) {
        note.innerHTML = '<b style="color:var(--jade)">正是洛书。</b> 戴九履一，左三右七，二四为肩，六八为足——你已经把它推出来了，不用背。';
        if (global.HLJY.labkit.toast) global.HLJY.labkit.toast('洛书推演完成');
      } else if (filled === 9) {
        var bad = [];
        chk.sums.rows.forEach(function (s, i) { if (s !== 15) bad.push('第' + (i + 1) + '行'); });
        chk.sums.cols.forEach(function (s, i) { if (s !== 15) bad.push('第' + (i + 1) + '列'); });
        if (chk.sums.diagonals[0] !== 15) bad.push('主对角线');
        if (chk.sums.diagonals[1] !== 15) bad.push('副对角线');
        note.innerHTML = '差一点：<b style="color:var(--cinnabar)">' + bad.join('、') + '</b> 还不是十五。';
      } else {
        note.textContent = '已放 ' + filled + ' / 9。三条线索：每行之和相等、每列之和相等、中心是五。';
      }
    }

    /* 提示分三级 */
    var hintBtn = el('button.btn.ghost.small', { text: '给个提示' });
    hintBtn.addEventListener('click', function () {
      hintLevel = Math.min(3, hintLevel + 1);
      var tips = [
        '线索一：中心是五。穿过中心的每一条线，其余两数必须加起来等于十。',
        '线索二：剩下八个可以分成四对——1与9、2与8、3与7、4与6，正好填四条线。',
        '线索三：一在正北（最下），九在正南（最上）。四对填进四条线之后，用"每行每列也要十五"筛，只有一种排法站得住。'
      ];
      note.innerHTML = '<b style="color:var(--gold-bright)">提示 ' + hintLevel + '</b>　' + tips[hintLevel - 1];
    });

    var resetBtn = el('button.btn.ghost.small', { text: '重来' });
    resetBtn.addEventListener('click', function () {
      grid = [[null, null, null], [null, null, null], [null, null, null]];
      selected = null;
      hintLevel = 0;
      trayNums.forEach(function (t) { t.node.classList.remove('sel'); });
      paint();
    });

    var showBtn = el('button.btn.ghost.small', { text: '看答案' });
    showBtn.addEventListener('click', function () {
      grid = target.map(function (r) { return r.slice(); });
      paint();
    });

    controls.appendChild(hintBtn);
    controls.appendChild(resetBtn);
    controls.appendChild(showBtn);

    wrap.appendChild(board);
    wrap.appendChild(tray);
    wrap.appendChild(sumsBar);
    wrap.appendChild(controls);
    wrap.appendChild(note);
    stage.appendChild(wrap);
    body.appendChild(stage);
    paint();
  });

  /* ── 八卦圆盘 ───────────────────────────────────── */

  var BaguaWheel = K.shell({ title: '八卦方位盘', hint: '先天与后天，八个方位一直在同一处' }, function (body, opts) {
    var layout = 'xian';   /* xian | hou | overlay | morph */
    var stage = el('div.lab-stage');
    var wheel = el('div.bagua-stage');
    var note = el('div.lab-note');
    var controls = el('div.lab-controls');
    var ring = el('div.bagua-ring');
    ring.style.width = '62%';
    ring.style.height = '62%';
    wheel.appendChild(ring);

    var cells = [];

    function positions(which) {
      return which === 'xian' ? tu.XIANTIAN : tu.HOUTIAN;
    }

    function build() {
      while (wheel.firstChild) {
        if (wheel.firstChild === ring) break;
        wheel.removeChild(wheel.firstChild);
      }
      cells = [];
      var list = positions(layout === 'hou' || layout === 'morph' ? 'hou' : 'xian');
      var other = positions(layout === 'hou' ? 'xian' : 'hou');

      list.forEach(function (item) {
        var cell = el('div.bagua-cell', {
          style: { left: (item.x * 100) + '%', top: (item.y * 100) + '%' }
        }, [
          el('div.nm', { text: item.trigram }),
          el('div.dr', { text: item.dir })
        ]);
        var svg = K.hexagramSvg(
          gua.TRIGRAMS[item.trigram].bits + '111',
          { width: 34, barH: 4, gap: 3 }
        );
        svg.style.marginTop = '2px';
        cell.appendChild(svg);
        cell.addEventListener('click', function () { showInfo(item, other); });
        wheel.appendChild(cell);
        cells.push({ node: cell, item: item });
      });
    }

    function showInfo(item, other) {
      var o = other.filter(function (x) { return x.dir === item.dir; })[0];
      var t = gua.TRIGRAMS[item.trigram];
      var t2 = o ? gua.TRIGRAMS[o.trigram] : null;
      note.innerHTML = '<b style="color:var(--gold-bright)">' + item.trigram + '</b>（' + t.nature + '）居'
        + item.dir + '。'
        + (t2 ? '同一方位上，' + (layout === 'hou' ? '先天' : '后天') + '是 <b style="color:var(--jade)">'
          + o.trigram + '</b>（' + t2.nature + '）。' : '');
    }

    function rebuild() {
      build();
      if (layout === 'overlay') {
        var list = tu.HOUTIAN;
        list.forEach(function (item) {
          var cell = el('div.bagua-cell', {
            style: {
              left: (item.x * 100) + '%', top: (item.y * 100) + '%',
              transform: 'translate(-50%, -50%) translate(0, 20px) scale(.78)',
              opacity: '.72'
            }
          }, [
            el('div.nm', { text: item.trigram, style: { color: 'var(--jade)', fontSize: '.82rem' } })
          ]);
          wheel.appendChild(cell);
        });
        note.textContent = '外圈先天，内圈后天，同一方位上下对齐。留意：位置没动，卦换了。';
      }
      if (layout === 'morph') {
        note.textContent = '后天八卦已就位。点任一卦，看它与先天的对应。';
      }
    }

    var seg = el('div.seg');
    [['xian', '先天'], ['hou', '后天'], ['overlay', '叠图'], ['morph', '变形']].forEach(function (m) {
      var b = el('button', { text: m[1], class: m[0] === layout ? 'on' : '' });
      b.addEventListener('click', function () {
        layout = m[0];
        Array.prototype.forEach.call(seg.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
        rebuild();
      });
      seg.appendChild(b);
    });

    controls.appendChild(seg);
    stage.appendChild(wheel);
    stage.appendChild(controls);
    stage.appendChild(note);
    body.appendChild(stage);
    rebuild();
    note.textContent = '先天八卦：乾南坤北，离东坎西。点任一卦看它的方位。';
  });

  /* ── 生长树 ─────────────────────────────────────── */

  var GrowTree = K.shell({ title: '加一倍法', hint: '一分二，二分四……六次到六十四' }, function (body, opts) {
    var stage = el('div.lab-stage');
    var tree = el('div.grow-stage');
    var note = el('div.lab-note');
    var controls = el('div.lab-controls');
    var level = 0;
    var rows = [];

    var LABELS = ['太极', '两仪', '四象', '八卦', '十六卦', '三十二卦', '六十四卦'];

    for (var lv = 0; lv <= 6; lv++) {
      var count = Math.pow(2, lv);
      var row = el('div.grow-row.lvl-' + lv);
      row.dataset.lv = lv;
      for (var i = 0; i < count; i++) {
        var node = el('div.grow-node', { dataset: { idx: i } });
        row.appendChild(node);
      }
      tree.appendChild(row);
      rows.push(row);
      tree.appendChild(el('div.grow-label', { text: LABELS[lv] + '　' + (count === 1 ? '一' : count) }));
    }

    function render() {
      rows.forEach(function (row, lv) {
        row.style.opacity = lv <= level ? '1' : '.1';
        Array.prototype.forEach.call(row.children, function (node, i) {
          var yang = lv === 0 ? true : (i % 2 === (lv % 2));
          node.classList.toggle('yang', lv === 0 || i % 2 === 0);
          node.classList.toggle('yin', lv > 0 && i % 2 === 1);
        });
      });
      note.innerHTML = '当前：<b style="color:var(--gold-bright)">' + LABELS[level] + '</b>（'
        + (level === 0 ? '一' : Math.pow(2, level)) + '）。加一倍法每层翻一倍，翻六次到六十四。';
    }

    var growBtn = el('button.btn.small.primary', { text: '再长一层' });
    growBtn.addEventListener('click', function () {
      if (level < 6) { level++; render(); }
      else global.HLJY.labkit.toast('已经长到六十四卦了');
    });
    var resetBtn = el('button.btn.ghost.small', { text: '从头' });
    resetBtn.addEventListener('click', function () { level = 0; render(); });
    var allBtn = el('button.btn.ghost.small', { text: '一次长满' });
    allBtn.addEventListener('click', function () { level = 6; render(); });

    controls.appendChild(growBtn);
    controls.appendChild(allBtn);
    controls.appendChild(resetBtn);
    stage.appendChild(tree);
    stage.appendChild(controls);
    stage.appendChild(note);
    body.appendChild(stage);
    render();
  });

  global.HLJY.labs.HetuBoard = HetuBoard;
  global.HLJY.labs.LuoshuGrid = LuoshuGrid;
  global.HLJY.labs.BaguaWheel = BaguaWheel;
  global.HLJY.labs.GrowTree = GrowTree;
})(typeof window !== 'undefined' ? window : globalThis);
