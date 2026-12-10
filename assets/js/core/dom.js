/* DOM 小工具。不引框架，够用就好。 */
(function (global) {
  'use strict';

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /**
   * 建元素。
   * el('div.card', {id: 'x'}, [子元素或文本])
   */
  function el(spec, attrs, children) {
    var parts = spec.split('.');
    var tag = parts.shift() || 'div';
    var node = document.createElement(tag);
    if (parts.length) node.className = parts.join(' ');

    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') node.className += (node.className ? ' ' : '') + v;
        else if (k === 'text') node.textContent = v;
        else if (k === 'html') node.innerHTML = v;
        else if (k === 'style' && typeof v === 'object') Object.assign(node.style, v);
        else if (k.slice(0, 2) === 'on' && typeof v === 'function') {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (k === 'dataset') {
          Object.keys(v).forEach(function (d) { node.dataset[d] = v[d]; });
        } else {
          node.setAttribute(k, v);
        }
      });
    }

    if (children !== undefined && children !== null) {
      (Array.isArray(children) ? children : [children]).forEach(function (c) {
        if (c === null || c === undefined || c === false) return;
        node.appendChild(typeof c === 'string' || typeof c === 'number'
          ? document.createTextNode(String(c)) : c);
      });
    }
    return node;
  }

  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  function on(node, type, sel, fn) {
    node.addEventListener(type, function (e) {
      var t = e.target.closest(sel);
      if (t && node.contains(t)) fn(e, t);
    });
  }

  /* 转义，正文里偶尔要插用户/数据文本 */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* 中文数字，用于「第几变」「第几爻」这类叙述 */
  var CN = ['〇', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  function cn(n) {
    if (n <= 10) return CN[n];
    if (n < 20) return '十' + CN[n - 10];
    return String(n);
  }

  /* 简易节流 */
  function raf(fn) {
    var queued = false;
    return function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; fn(); });
    };
  }

  global.HLJY = global.HLJY || {};
  global.HLJY.dom = {
    qs: qs, qsa: qsa, el: el, clear: clear, on: on, esc: esc, cn: cn, raf: raf
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.HLJY.dom;
})(typeof window !== 'undefined' ? window : globalThis);
