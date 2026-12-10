/* 卦的四种变形：互卦、错卦、综卦、之卦
 * 兼收卷四《三十六宫说》的统计。
 */
(function (global) {
  'use strict';

  /* 互卦：取二三四爻为下卦，三四五爻为上卦 */
  function hu(bits) {
    return bits[1] + bits[2] + bits[3] + bits[2] + bits[3] + bits[4];
  }

  /* 错卦：六爻全变（阴阳相反） */
  function cuo(bits) {
    return bits.split('').map(function (b) { return b === '1' ? '0' : '1'; }).join('');
  }

  /* 综卦：整卦倒转（上下颠倒） */
  function zong(bits) {
    return bits.split('').reverse().join('');
  }

  /* 之卦：指定若干爻变 */
  function zhi(bits, indexes) {
    var arr = bits.split('');
    indexes.forEach(function (i) { arr[i] = arr[i] === '1' ? '0' : '1'; });
    return arr.join('');
  }

  /* 是否为综卦自同（倒转后不变）的八卦之一 */
  function isSelfZong(bits) {
    return zong(bits) === bits;
  }

  /* 三十六宫：六十四卦以综卦两两相偶，自同的八卦独成一宫 */
  function thirtySix() {
    var gua = global.HLJY && global.HLJY.gua;
    if (!gua) return null;
    var seen = {};
    var self = [];
    var pairs = [];
    gua.HEXAGRAMS.forEach(function (h) {
      if (seen[h.bits]) return;
      if (isSelfZong(h.bits)) {
        self.push(h);
        seen[h.bits] = true;
        return;
      }
      var partner = gua.byBits(zong(h.bits));
      seen[h.bits] = true;
      if (partner) seen[partner.bits] = true;
      pairs.push([h, partner]);
    });
    return {
      self: self,
      pairs: pairs,
      gong: self.length + pairs.length
    };
  }

  var api = {
    hu: hu,
    cuo: cuo,
    zong: zong,
    zhi: zhi,
    isSelfZong: isSelfZong,
    thirtySix: thirtySix
  };

  global.HLJY = global.HLJY || {};
  global.HLJY.guachi = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
