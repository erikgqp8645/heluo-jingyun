/* 各实验室共用的小工具：卦象 SVG、点阵、外框装配 */
(function (global) {
  'use strict';
  var el = global.HLJY.dom.el;
  var SVG_NS = 'http://www.w3.org/2000/svg';

  function svg(tag, attrs) {
    var n = document.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }

  /**
   * 画六爻卦象。
   * @param {string} bits 自下而上
   * @param {object} opt {moving:[下标], w, h, labels:false}
   */
  function hexagramSvg(bits, opt) {
    opt = opt || {};
    var w = opt.w || 96;
    var gap = opt.gap || 6;
    var barH = opt.barH || 7;
    var h = 6 * barH + 5 * gap;
    var root = svg('svg', {
      class: 'yao-svg',
      viewBox: '0 0 ' + w + ' ' + h,
      width: opt.width || w,
      height: opt.height || h,
      role: 'img',
      'aria-label': opt.label || '卦象'
    });

    var moving = opt.moving || [];
    for (var i = 0; i < 6; i++) {
      var y = h - (i + 1) * barH - i * gap;
      var isYang = bits[i] === '1';
      var isMoving = moving.indexOf(i) >= 0;
      var cls = 'yao-' + (isMoving ? 'moving' : (isYang ? 'yang' : 'yin'));
      var stroke = isMoving ? '#d96b5a' : (isYang ? '#e8c86a' : '#6fd3c7');
      var sw = barH * 0.72;

      if (isYang) {
        root.appendChild(svg('line', {
          x1: 4, y1: y + barH / 2, x2: w - 4, y2: y + barH / 2,
          stroke: stroke, 'stroke-width': sw, 'stroke-linecap': 'round', class: cls
        }));
      } else {
        var seg = (w - 8) / 2 - 7;
        root.appendChild(svg('line', {
          x1: 4, y1: y + barH / 2, x2: 4 + seg, y2: y + barH / 2,
          stroke: stroke, 'stroke-width': sw, 'stroke-linecap': 'round', class: cls
        }));
        root.appendChild(svg('line', {
          x1: w - 4 - seg, y1: y + barH / 2, x2: w - 4, y2: y + barH / 2,
          stroke: stroke, 'stroke-width': sw, 'stroke-linecap': 'round', class: cls
        }));
      }
      if (isMoving) {
        root.appendChild(svg('circle', {
          cx: w / 2, cy: y + barH / 2, r: 2.6, fill: '#d96b5a'
        }));
      }
    }
    return root;
  }

  /* 一卦的展示块：卦象 + 卦名 */
  function guaBlock(bits, opt) {
    opt = opt || {};
    var g = global.HLJY.gua;
    var h = g.byBits(bits);
    var box = el('div.gua-block', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' } });
    box.appendChild(hexagramSvg(bits, { moving: opt.moving, width: opt.width || 84 }));
    if (opt.showName !== false) {
      box.appendChild(el('div', {
        style: { fontFamily: 'var(--font-serif)', fontSize: '.86rem', color: opt.color || 'var(--gold-bright)' },
        text: h ? h.name : '?'
      }));
      if (opt.showFull) {
        box.appendChild(el('div', {
          style: { fontSize: '.62rem', color: 'var(--faint)' },
          text: h ? h.full : ''
        }));
      }
    }
    return box;
  }

  /* 单条爻线，用于「第几爻」的小图 */
  function singleYaoSvg(yang, moving, opt) {
    opt = opt || {};
    var w = opt.width || 34;
    var h = opt.height || 8;
    var root = svg('svg', { class: 'yao-svg', viewBox: '0 0 ' + w + ' ' + h, width: w, height: h });
    var stroke = moving ? '#d96b5a' : (yang ? '#e8c86a' : '#6fd3c7');
    var sw = 4.4;
    if (yang) {
      root.appendChild(svg('line', {
        x1: 1, y1: h / 2, x2: w - 1, y2: h / 2,
        stroke: stroke, 'stroke-width': sw, 'stroke-linecap': 'round'
      }));
    } else {
      var seg = (w - 2) / 2 - 4;
      root.appendChild(svg('line', {
        x1: 1, y1: h / 2, x2: 1 + seg, y2: h / 2,
        stroke: stroke, 'stroke-width': sw, 'stroke-linecap': 'round'
      }));
      root.appendChild(svg('line', {
        x1: w - 1 - seg, y1: h / 2, x2: w - 1, y2: h / 2,
        stroke: stroke, 'stroke-width': sw, 'stroke-linecap': 'round'
      }));
    }
    return root;
  }

  /* 一组点，阳数实心、阴数空心 */
  function dotRow(count, yang, size) {
    var wrap = el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '3px', justifyContent: 'center', width: (size || 7) * 3 + 8 + 'px' } });
    for (var i = 0; i < count; i++) {
      var d = el('i.dian' + (yang ? '.yang' : '.yin'));
      d.style.setProperty('--dot', (size || 7) + 'px');
      wrap.appendChild(d);
    }
    return wrap;
  }

  /* 实验室外壳：标题、提示、内容区、底部控制条 */
  function shell(meta, build) {
    return {
      meta: meta,
      mount: function (host, opts) {
        var stage = el('div.lab-stage');
        var body = el('div', { style: { width: '100%' } });
        stage.appendChild(body);
        host.appendChild(stage);
        build(body, opts || {}, host);
      }
    };
  }

  function readout(text) {
    var n = el('span.readout', { text: text || '' });
    n.set = function (t) { n.textContent = t; };
    return n;
  }

  function toastMsg(msg) {
    var t = document.querySelector('.toast');
    if (!t) {
      t = el('div.toast');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  global.HLJY.labs = global.HLJY.labs || {};
  global.HLJY.labkit = {
    svg: svg,
    hexagramSvg: hexagramSvg,
    singleYaoSvg: singleYaoSvg,
    guaBlock: guaBlock,
    dotRow: dotRow,
    shell: shell,
    readout: readout,
    toast: toastMsg,
    el: el
  };
})(typeof window !== 'undefined' ? window : globalThis);
