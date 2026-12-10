/* 纳音推算
 *
 * 依卷七《纳音说》的太玄数之法：
 *   地支：子午九、丑未八、寅申七、卯酉六、辰戌五、巳亥四
 *   天干：甲己九、乙庚八、丙辛七、丁壬六、戊癸五
 *   两干两支合数取零（除五取余），得一至五：
 *   一火、二土、三木、四金、五水
 *
 * 例：甲子乙丑 = 9+9+8+8 = 34，取零得四，故为金（海中金）。
 */
(function (global) {
  'use strict';

  function data() {
    var j = global.HLJY && global.HLJY.jiazi;
    if (!j) throw new Error('nayin 需要先加载 data/jiazi.js');
    return j;
  }

  /* 单个干支的太玄数之和 */
  function taixuanSum(ganzhi) {
    var j = data();
    var gan = ganzhi[0], zhi = ganzhi[1];
    return (j.TAIXUAN_GAN[gan] || 0) + (j.TAIXUAN_ZHI[zhi] || 0);
  }

  /* 取零：合数除五的余数，余零作五 */
  function remainderOf(sum) {
    var r = sum % 5;
    return r === 0 ? 5 : r;
  }

  /**
   * 一个干支的纳音五行。
   * 纳音以「两干两支」为一组，所以要把同组的另一个干支也算进来。
   */
  function wuxingOf(ganzhi) {
    var j = data();
    var idx = j.JIAZI.indexOf(ganzhi);
    if (idx < 0) return null;
    var pairStart = idx - (idx % 2);
    var sum = taixuanSum(j.JIAZI[pairStart]) + taixuanSum(j.JIAZI[pairStart + 1]);
    var r = remainderOf(sum);
    return {
      ganzhi: ganzhi,
      partner: j.JIAZI[pairStart + (idx % 2 === 0 ? 1 : 0)],
      sum: sum,
      remainder: r,
      wuxing: j.NAYIN_BY_REMAINDER[r],
      name: j.NAYIN_NAMES[Math.floor(idx / 2)]
    };
  }

  /* 推算全过程，供教学逐步展示 */
  function explain(ganzhi) {
    var j = data();
    var idx = j.JIAZI.indexOf(ganzhi);
    if (idx < 0) return null;
    var pairStart = idx - (idx % 2);
    var a = j.JIAZI[pairStart], b = j.JIAZI[pairStart + 1];
    var parts = [
      { label: a[0], value: j.TAIXUAN_GAN[a[0]], kind: '干' },
      { label: a[1], value: j.TAIXUAN_ZHI[a[1]], kind: '支' },
      { label: b[0], value: j.TAIXUAN_GAN[b[0]], kind: '干' },
      { label: b[1], value: j.TAIXUAN_ZHI[b[1]], kind: '支' }
    ];
    var sum = parts.reduce(function (s, p) { return s + p.value; }, 0);
    var r = remainderOf(sum);
    return {
      pair: [a, b],
      parts: parts,
      sum: sum,
      remainder: r,
      wuxing: j.NAYIN_BY_REMAINDER[r],
      name: j.NAYIN_NAMES[Math.floor(idx / 2)]
    };
  }

  var api = {
    taixuanSum: taixuanSum,
    remainderOf: remainderOf,
    wuxingOf: wuxingOf,
    explain: explain
  };

  global.HLJY = global.HLJY || {};
  global.HLJY.nayin = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
