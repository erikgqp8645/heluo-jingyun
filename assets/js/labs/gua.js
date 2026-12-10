/* 卦变台、月令转盘 */
(function (global) {
  'use strict';
  var K = global.HLJY.labkit;
  var el = K.el;
  var gua = global.HLJY.gua;
  var GC = global.HLJY.guachi;

  /* ── 卦变台 ─────────────────────────────────────── */

  var GuaChangeLab = K.shell({ title: '卦变台', hint: '本卦、互卦、错卦、综卦一屏看全' }, function (body, opts) {
    var mode = (opts && opts.mode) || 'four';
    var bits = '100010';   /* 屯 */
    var moving = [];
    var stage = el('div.lab-stage');
    var panel = el('div', { style: { display: 'flex', gap: '18px', flexWrap: 'wrap', justifyContent: 'center', width: '100%' } });
    var note = el('div.lab-note');
    var controls = el('div.lab-controls');

    var picker = el('select', {
      style: {
        padding: '7px 12px', borderRadius: '8px', border: '1px solid var(--line)',
        background: 'rgba(11,15,26,.8)', color: 'var(--ink)', fontSize: '.85rem', maxWidth: '15em'
      }
    });
    gua.HEXAGRAMS.forEach(function (h) {
      picker.appendChild(el('option', { value: h.bits, text: h.id + '　' + h.name }));
    });
    picker.addEventListener('change', function () { bits = picker.value; moving = []; render(); });

    function card(title, b, sub, color) {
      var c = el('div', {
        style: {
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
          padding: '14px 16px', border: '1px solid var(--line-soft)', borderRadius: '10px',
          background: 'rgba(11,15,26,.45)', minWidth: '104px'
        }
      });
      c.appendChild(el('div', { style: { fontSize: '.68rem', letterSpacing: '.16em', color: 'var(--faint)' }, text: title }));
      c.appendChild(K.hexagramSvg(b, { width: 62, barH: 5, gap: 4 }));
      var h = gua.byBits(b);
      c.appendChild(el('div', {
        style: { fontFamily: 'var(--font-serif)', fontSize: '.9rem', color: color || 'var(--gold-bright)' },
        text: h ? h.name : '?'
      }));
      if (sub) c.appendChild(el('div', { style: { fontSize: '.64rem', color: 'var(--faint)' }, text: sub }));
      return c;
    }

    function render() {
      while (panel.firstChild) panel.removeChild(panel.firstChild);
      var h = gua.byBits(bits);

      if (mode === 'four') {
        panel.appendChild(card('本卦', bits, h.full));
        panel.appendChild(card('互卦', GC.hu(bits), '中四爻', 'var(--jade)'));
        panel.appendChild(card('错卦', GC.cuo(bits), '六爻全反', 'var(--jade)'));
        panel.appendChild(card('综卦', GC.zong(bits), '上下倒转', 'var(--jade)'));
        if (moving.length) {
          panel.appendChild(card('之卦', GC.zhi(bits, moving), '变 ' + moving.length + ' 爻', 'var(--cinnabar)'));
        }
        note.innerHTML = GC.isSelfZong(bits)
          ? '<b style="color:var(--gold-bright)">' + h.name + '</b> 是自相综的八卦之一——倒过来还是自己，所以据一宫而不成对。'
          : '<b>' + h.name + '</b> 的综卦是 <b style="color:var(--jade)">' + (gua.byBits(GC.zong(bits)) || {}).name + '</b>，两卦合占一宫。';
      } else if (mode === 'bian') {
        /* 卦变：反卦逐爻对应 */
        var fan = GC.zong(bits);
        var fh = gua.byBits(fan);
        var leftCol = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' } });
        var rightCol = el('div', { style: { display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' } });

        if (GC.isSelfZong(bits)) {
          panel.appendChild(el('div', {
            style: { color: 'var(--muted)', fontSize: '.9rem', padding: '24px', textAlign: 'center', width: '100%' },
            text: '此卦无变——' + h.name + ' 倒过来还是自己，没有反卦可"来"。'
          }));
          note.textContent = '这正是那八个自相综的卦不出现"刚来柔进"之语的原因。';
          return;
        }

        leftCol.appendChild(el('div', { style: { fontSize: '.68rem', letterSpacing: '.16em', color: 'var(--faint)' }, text: '本卦' }));
        leftCol.appendChild(K.hexagramSvg(bits, { width: 74, barH: 6, gap: 5 }));
        leftCol.appendChild(el('div', { style: { fontFamily: 'var(--font-serif)', color: 'var(--gold-bright)' }, text: h.name }));

        rightCol.appendChild(el('div', { style: { fontSize: '.68rem', letterSpacing: '.16em', color: 'var(--faint)' }, text: '反卦' }));
        rightCol.appendChild(K.hexagramSvg(fan, { width: 74, barH: 6, gap: 5 }));
        rightCol.appendChild(el('div', { style: { fontFamily: 'var(--font-serif)', color: 'var(--jade)' }, text: fh ? fh.name : '' }));

        var mid = el('div', {
          style: {
            display: 'flex', flexDirection: 'column-reverse', justifyContent: 'center',
            gap: '2px', padding: '0 14px', fontSize: '.7rem', color: 'var(--muted)',
            fontFamily: 'var(--font-num)'
          }
        });
        for (var i = 0; i < 6; i++) {
          mid.appendChild(el('div', { text: gua.yaoName(bits, i) + ' ← ' + gua.yaoName(fan, 5 - i) }));
        }

        panel.appendChild(leftCol);
        panel.appendChild(mid);
        panel.appendChild(rightCol);
        note.innerHTML = '倒转对应：初↔上、二↔五、三↔四。' + h.name + '的<b>' + gua.yaoName(bits, 1)
          + '</b>，就是' + (fh ? fh.name : '') + '的<b>' + gua.yaoName(fan, 4) + '</b>倒过来。'
          + '江永说"一卦自一卦来"，指的就是这个。';
      } else if (mode === 'hu') {
        var level = 0;
        var cur = bits;
        for (var k = 0; k < 4; k++) {
          panel.appendChild(card(level === 0 ? '本卦' : '第' + level + '次互', cur,
            level === 0 ? h.full : '', level === 0 ? null : 'var(--jade)'));
          var nx = GC.hu(cur);
          if (nx === cur) break;
          cur = nx;
          level++;
        }
        note.textContent = '反复取互卦，最终一定停在乾、坤、既济、未济之一。';
      }

      note.innerHTML += '<br><span style="color:var(--faint);font-size:.78rem">提示：同一个卦，点上方可换；错卦是全反，综卦是倒转，互卦取中四爻。</span>';

      Array.prototype.forEach.call(picker.options, function (o) {
        o.selected = o.value === bits;
      });
    }

    var seg = el('div.seg');
    [['four', '四象并观'], ['bian', '卦变'], ['hu', '互卦层']].forEach(function (m) {
      var b = el('button', { text: m[1], class: m[0] === mode ? 'on' : '' });
      b.addEventListener('click', function () {
        mode = m[0];
        Array.prototype.forEach.call(seg.children, function (c) { c.classList.remove('on'); });
        b.classList.add('on');
        render();
      });
      seg.appendChild(b);
    });

    var randBtn = el('button.btn.ghost.small', { text: '换一卦' });
    randBtn.addEventListener('click', function () {
      bits = gua.HEXAGRAMS[Math.floor(Math.random() * 64)].bits;
      moving = [];
      render();
    });

    controls.appendChild(picker);
    controls.appendChild(seg);
    controls.appendChild(randBtn);
    stage.appendChild(panel);
    stage.appendChild(controls);
    stage.appendChild(note);
    body.appendChild(stage);
    render();
  });

  /* ── 十二辟卦转盘 ───────────────────────────────── */

  var MonthWheel = K.shell({ title: '十二辟卦', hint: '一月一卦，看阳爻怎么长、怎么退' }, function (body) {
    var MONTHS = [
      { m: '十一月', name: '复' }, { m: '十二月', name: '临' }, { m: '正月', name: '泰' },
      { m: '二月', name: '大壮' }, { m: '三月', name: '夬' }, { m: '四月', name: '乾' },
      { m: '五月', name: '姤' }, { m: '六月', name: '遁' }, { m: '七月', name: '否' },
      { m: '八月', name: '观' }, { m: '九月', name: '剥' }, { m: '十月', name: '坤' }
    ];
    var stage = el('div.lab-stage');
    var wheel = el('div.month-wheel');
    var center = el('div.month-center');
    var note = el('div.lab-note');
    var controls = el('div.lab-controls');
    var current = 0;

    wheel.appendChild(center);

    MONTHS.forEach(function (item, i) {
      var ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
      var x = 0.5 + Math.cos(ang) * 0.40;
      var y = 0.5 + Math.sin(ang) * 0.40;
      var cell = el('div.month-cell', {
        style: { left: (x * 100) + '%', top: (y * 100) + '%' },
        text: item.m
      });
      cell.addEventListener('click', function () { current = i; render(); });
      wheel.appendChild(cell);
      item.x = x; item.y = y; item.node = cell;
    });

    function render() {
      MONTHS.forEach(function (item, i) { item.node.classList.toggle('on', i === current); });
      var item = MONTHS[current];
      var h = gua.HEXAGRAMS.filter(function (g) { return g.name === item.name; })[0];
      while (center.firstChild) center.removeChild(center.firstChild);
      center.appendChild(K.hexagramSvg(h.bits, { width: 76, barH: 6, gap: 5 }));
      center.appendChild(el('div', {
        style: { fontFamily: 'var(--font-serif)', fontSize: '1.1rem', color: 'var(--gold-bright)' },
        text: h.name
      }));
      center.appendChild(el('div', { style: { fontSize: '.68rem', color: 'var(--faint)' }, text: item.m }));

      var yang = h.bits.split('').filter(function (b) { return b === '1'; }).length;
      note.innerHTML = '<b style="color:var(--gold-bright)">' + item.m + '</b>　' + h.name + '　'
        + '阳爻 <b>' + yang + '</b>，阴爻 <b>' + (6 - yang) + '</b>。'
        + (yang === 6 ? '六阳纯阳，是为乾。' : yang === 0 ? '六阴纯阴，是为坤。'
          : (yang > 3 ? '阳长之时。' : '阴长之时。'));
    }

    var playBtn = el('button.btn.small.primary', { text: '自动转一圈' });
    var timer = null;
    playBtn.addEventListener('click', function () {
      if (timer) { clearInterval(timer); timer = null; playBtn.textContent = '自动转一圈'; return; }
      playBtn.textContent = '停下';
      current = 0; render();
      timer = setInterval(function () {
        current = (current + 1) % 12;
        render();
        if (current === 0) { clearInterval(timer); timer = null; playBtn.textContent = '自动转一圈'; }
      }, 620);
    });

    controls.appendChild(playBtn);
    stage.appendChild(wheel);
    stage.appendChild(controls);
    stage.appendChild(note);
    body.appendChild(stage);
    render();
  });

  global.HLJY.labs.GuaChangeLab = GuaChangeLab;
  global.HLJY.labs.MonthWheel = MonthWheel;
})(typeof window !== 'undefined' ? window : globalThis);
