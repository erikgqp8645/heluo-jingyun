/* 罗盘、九星飞布、纳甲环、二十八宿 */
(function (global) {
  'use strict';
  var K = global.HLJY.labkit;
  var el = K.el;
  var J = global.HLJY.jiazi;

  /* ── 罗盘 ───────────────────────────────────────── */

  var Compass = K.shell({ title: '罗盘二十四山', hint: '三盘切换，看同一方位差多少' }, function (body, opts) {
    var plate = 0;        /* 0 正针 1 缝针 2 中针 */
    var showYinYang = (opts && opts.mode === 'yinyang') || false;
    var stage = el('div.lab-stage');
    var wrap = el('div.compass-wrap');
    var note = el('div.lab-note');
    var controls = el('div.lab-controls');
    var needle = el('div.compass-needle');
    var center = el('div.compass-center');
    wrap.appendChild(needle);
    wrap.appendChild(center);

    var shanEls = [];

    J.SHAN24.forEach(function (s) {
      var ang = (s.deg - 90) * Math.PI / 180;
      var x = 0.5 + Math.cos(ang) * 0.40;
      var y = 0.5 + Math.sin(ang) * 0.40;
      var node = el('div.compass-shan', {
        style: { left: (x * 100) + '%', top: (y * 100) + '%' },
        text: s.name,
        dataset: { deg: s.deg }
      });
      node.classList.add(s.yinYang === '阳' ? 'yang' : 'yin');
      node.addEventListener('click', function () { showOne(s); });
      wrap.appendChild(node);
      shanEls.push({ node: node, s: s, x: x, y: y });
    });

    /* 刻度：每山一格，用 SVG 精确画在圆周上 */
    var tickSvg = K.svg('svg', {
      viewBox: '0 0 100 100',
      style: 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1'
    });
    for (var d = 0; d < 360; d += 15) {
      var rad = (d - 90) * Math.PI / 180;
      tickSvg.appendChild(K.svg('line', {
        x1: 50 + Math.cos(rad) * 43.5, y1: 50 + Math.sin(rad) * 43.5,
        x2: 50 + Math.cos(rad) * 47.5, y2: 50 + Math.sin(rad) * 47.5,
        stroke: 'rgba(201,162,39,.22)', 'stroke-width': .45
      }));
    }
    /* 内圈参考线 */
    tickSvg.appendChild(K.svg('circle', {
      cx: 50, cy: 50, r: 43.5, fill: 'none',
      stroke: 'rgba(232,230,221,.07)', 'stroke-width': .3
    }));
    wrap.appendChild(tickSvg);

    function showOne(s) {
      var idx = J.SHAN24.indexOf(s);
      var next = J.SHAN24[(idx + 1) % 24];
      note.innerHTML = '<b style="color:var(--gold-bright)">' + s.name + '</b>　' + s.deg + '°　属'
        + s.gua + '卦（' + s.yinYang + '）。下一山是 ' + next.name + '，相隔十五度。';
      shanEls.forEach(function (it) { it.node.classList.remove('hot'); });
      shanEls[idx].node.classList.add('hot');
    }

    function render() {
      var off = J.LUOJING_PLATES[plate].offset;
      /* 整盘反向旋转，模拟三针错位 */
      wrap.style.transform = 'rotate(' + (-off) + 'deg)';
      needle.style.transform = 'translate(-50%, -100%) rotate(' + off + 'deg)';

      shanEls.forEach(function (it) {
        it.node.classList.remove('yang', 'yin');
        if (showYinYang) {
          it.node.classList.add(it.s.yinYang === '阳' ? 'yang' : 'yin');
        } else {
          it.node.classList.add('yang');
        }
      });

      note.innerHTML = '<b style="color:var(--gold-bright)">' + J.LUOJING_PLATES[plate].name + '</b>　'
        + J.LUOJING_PLATES[plate].desc
        + (showYinYang ? '　｜　金色为阳山，青色为阴山，各十二。' : '');
    }

    var seg = el('div.seg');
    J.LUOJING_PLATES.forEach(function (p, i) {
      var b = el('button', { text: p.name.slice(0, 2), class: i === plate ? 'on' : '' });
      b.addEventListener('click', function () {
        plate = i;
        Array.prototype.forEach.call(seg.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
        render();
      });
      seg.appendChild(b);
    });

    var yyBtn = el('button.btn.ghost.small', { text: '净阴净阳' });
    yyBtn.addEventListener('click', function () {
      showYinYang = !showYinYang;
      yyBtn.classList.toggle('primary', showYinYang);
      render();
    });

    controls.appendChild(seg);
    controls.appendChild(yyBtn);
    stage.appendChild(wrap);
    stage.appendChild(controls);
    stage.appendChild(note);
    body.appendChild(stage);
    render();
  });

  /* ── 九星飞布 ───────────────────────────────────── */

  var NineStar = K.shell({ title: '紫白飞布', hint: '五入中，顺飞九宫' }, function (body) {
    var stage = el('div.lab-stage');
    var grid = el('div.nine-grid');
    var note = el('div.lab-note');
    var controls = el('div.lab-controls');
    var centerStar = 5;
    var forward = true;
    var revealed = 0;

    var cells = {};
    /* 上南下北：宫位按 PALACE_POS 排进 3x3 */
    var order = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
    order.forEach(function (row) {
      row.forEach(function (n) {
        var cell = el('div.nine-cell', { dataset: { n: n } }, [
          el('div.base', { text: '宫 ' + n }),
          el('div.star', { text: '·' }),
          el('div.ji', { text: '' })
        ]);
        grid.appendChild(cell);
        cells[n] = cell;
      });
    });

    function starFor(palace) {
      /* 由入中之星与飞行方向，算出某宫落哪一星 */
      var i0 = J.FLY_ORDER.indexOf(centerStar);
      var i1 = J.FLY_ORDER.indexOf(palace);
      var delta = i1 - i0;
      if (!forward) delta = -delta;
      var v = ((centerStar - 1 + delta) % 9 + 9) % 9 + 1;
      return v;
    }

    function render() {
      J.FLY_ORDER.forEach(function (palace, idx) {
        var cell = cells[palace];
        var starNum = starFor(palace);
        var star = J.NINE_STARS.filter(function (s) { return s.n === starNum; })[0];
        var shown = idx < revealed;
        cell.querySelector('.star').textContent = shown ? star.name : '·';
        cell.querySelector('.ji').textContent = shown ? (star.ji + (star.men ? ' ' + star.men : '')) : '';
        cell.querySelector('.ji').className = 'ji ' + (star.ji === '吉' ? 'ji-good' : star.ji === '凶' ? 'ji-bad' : '');
        cell.querySelector('.star').style.opacity = shown ? '1' : '.25';
        cell.classList.toggle('hot', shown && idx === revealed - 1);
      });

      note.innerHTML = '<b style="color:var(--gold-bright)">' + centerStar + '</b> 入中，'
        + (forward ? '顺飞' : '逆飞') + '。路径：中→乾→兑→艮→离→坎→坤→震→巽。'
        + (revealed >= 9 ? '　九星已布满九宫。' : '　已布 ' + revealed + ' / 9。');
    }

    function step() {
      if (revealed < 9) revealed++;
      render();
    }

    var btn = el('button.btn.small.primary', { text: '飞一步' });
    btn.addEventListener('click', step);
    var allBtn = el('button.btn.small', { text: '一次布满' });
    allBtn.addEventListener('click', function () { revealed = 9; render(); });
    var dirBtn = el('button.btn.ghost.small', { text: '逆飞' });
    dirBtn.addEventListener('click', function () {
      forward = !forward;
      dirBtn.textContent = forward ? '逆飞' : '顺飞';
      revealed = 1;
      render();
    });
    var resetBtn = el('button.btn.ghost.small', { text: '重来' });
    resetBtn.addEventListener('click', function () { revealed = 0; render(); });

    controls.appendChild(btn);
    controls.appendChild(allBtn);
    controls.appendChild(dirBtn);
    controls.appendChild(resetBtn);
    stage.appendChild(grid);
    stage.appendChild(controls);
    stage.appendChild(note);
    body.appendChild(stage);
    revealed = 1;
    render();
  });

  /* ── 纳甲环 ─────────────────────────────────────── */

  var NayinRing = K.shell({ title: '纳甲环', hint: '四阳递减、四阴递增' }, function (body) {
    var stage = el('div.lab-stage');
    var wheel = el('div.bagua-stage');
    var note = el('div.lab-note');
    var controls = el('div.lab-controls');

    var NUMS = { 乾: 9, 震: 8, 艮: 6, 离: 3, 坤: 1, 巽: 2, 兑: 4, 坎: 7 };
    var JIA = { 乾: '甲', 坤: '乙', 艮: '丙', 兑: '丁', 震: '庚', 巽: '辛', 离: '壬', 坎: '癸' };
    var order = ['乾', '巽', '坎', '艮', '坤', '震', '离', '兑'];

    order.forEach(function (name, i) {
      var ang = (i / 8) * Math.PI * 2 - Math.PI / 2;
      var x = 0.5 + Math.cos(ang) * 0.38;
      var y = 0.5 + Math.sin(ang) * 0.38;
      var cell = el('div.bagua-cell', {
        style: { left: (x * 100) + '%', top: (y * 100) + '%' }
      }, [
        el('div.nm', { text: name }),
        el('div.dr', { text: NUMS[name] + '　纳' + JIA[name] })
      ]);
      cell.addEventListener('click', function () {
        note.innerHTML = '<b style="color:var(--gold-bright)">' + name + '</b>　洛书数 '
          + NUMS[name] + '，纳干 <b style="color:var(--jade)">' + JIA[name] + '</b>。'
          + '　' + (NUMS[name] % 2 ? '属阳卦' : '属阴卦') + '。';
      });
      wheel.appendChild(cell);
    });

    var seg = el('div.seg');
    var showMode = 'num';
    [['num', '洛书数'], ['gan', '所纳天干']].forEach(function (m) {
      var b = el('button', { text: m[1], class: m[0] === showMode ? 'on' : '' });
      b.addEventListener('click', function () {
        showMode = m[0];
        Array.prototype.forEach.call(seg.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
        Array.prototype.forEach.call(wheel.children, function (c, i) {
          var nm = order[i];
          var dr = c.querySelector('.dr');
          if (!dr) return;
          dr.textContent = showMode === 'num' ? NUMS[nm] + '　纳' + JIA[nm] : '纳' + JIA[nm];
        });
      });
      seg.appendChild(b);
    });

    controls.appendChild(seg);
    stage.appendChild(wheel);
    stage.appendChild(controls);
    stage.appendChild(note);
    body.appendChild(stage);
    note.innerHTML = '四阳卦：乾九、震八、艮六、离三（递减 1、2、3）。'
      + '四阴卦：坤一、巽二、兑四、坎七（递增 1、2、3）。点任一卦看它纳什么干。';
  });

  /* ── 二十八宿 ───────────────────────────────────── */

  var StarMap = K.shell({ title: '二十八宿', hint: '四方各七，曜序相同' }, function (body) {
    var stage = el('div.lab-stage');
    var map = el('div.starmap');
    var note = el('div.lab-note');

    J.XIU28.forEach(function (fang) {
      var card = el('div.xiu-card');
      card.appendChild(el('h4', { text: '　' + fang.fang + '方 · ' + fang.shen }));
      var list = el('div.xiu-list');
      fang.xiu.forEach(function (x, i) {
        var isFront = i < 3, isMid = i === 3 || i === 4;
        list.appendChild(el('button.xiu-tag', {
          title: x[0] + '宿属' + x[1]
        }, [
          el('span', { text: x[0] }),
          el('b', { text: x[1], style: { color: isFront ? 'var(--gold)' : isMid ? 'var(--ink-dim)' : 'var(--cinnabar)' } })
        ]));
      });
      card.appendChild(list);
      map.appendChild(card);
    });

    var checkBtn = el('button.btn.small', { text: '验证曜序' });
    checkBtn.addEventListener('click', function () {
      var ok = J.XIU28.every(function (f) {
        return f.xiu.slice(0, 3).map(function (x) { return x[1]; }).join('') === '木金土'
          && f.xiu.slice(3, 5).map(function (x) { return x[1]; }).join('') === '日月'
          && f.xiu.slice(5).map(function (x) { return x[1]; }).join('') === '火水';
      });
      note.innerHTML = ok
        ? '<b style="color:var(--jade)">四方曜序完全一致：</b>前木金土、中日月、后火水。这不是巧合，是七曜排四轮。'
        : '曜序有出入。';
    });

    stage.appendChild(map);
    stage.appendChild(el('div.lab-controls', {}, [checkBtn]));
    stage.appendChild(note);
    body.appendChild(stage);
    note.textContent = '四方各七宿，曜序相同：前三宿木金土，中二宿日月，末二宿火水。点"验证曜序"核对。';
  });

  global.HLJY.labs.Compass = Compass;
  global.HLJY.labs.NineStar = NineStar;
  global.HLJY.labs.NayinRing = NayinRing;
  global.HLJY.labs.StarMap = StarMap;
})(typeof window !== 'undefined' ? window : globalThis);
