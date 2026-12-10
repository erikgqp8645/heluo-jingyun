/* 揲蓍算法
 *
 * 依《河洛精蕴》卷三《揲蓍法》所载朱子《启蒙》之法：
 *   大衍之数五十，虚一不用，实用四十九策。
 *   一变：信手中分（象两仪）→ 挂右手一策于左手小指间（象三才）
 *         → 四四揲左手（象四时）→ 归奇于第四指（象闰）
 *         → 四四揲右手 → 再归奇于第三指（象再闰）
 *         挂扐之数不五即九。
 *   二变、三变同法（皆挂一），挂扐之数不四即八。
 *   三变成一爻，十八变成一卦。
 *
 * 三变挂扐合计只能是 13 / 17 / 21 / 25，
 * 对应过揲 36 / 32 / 28 / 24，除以四得 9 / 8 / 7 / 6。
 */
(function (global) {
  'use strict';

  var TOTAL = 50;   /* 大衍之数 */
  var USED = 49;    /* 虚一，实用四十九 */

  /* 揲之以四：余数不足四的归奇，整除时归四 */
  function remainder(count) {
    if (count <= 0) return 0;
    var r = count % 4;
    return r === 0 ? 4 : r;
  }

  function defaultRng() { return Math.random(); }

  /**
   * 信手中分的切点。
   *
   * 两堆各留三策以上——真实揲蓍本就如此，手分四十九策不会分出一两策的碎堆。
   * 并且把可选切点的个数裁到四的倍数：切点落在四的同一余数上的机会必须均等，
   * 否则端点效应会把「不五即九」的比例从 3:1 扭曲掉，
   * 连摇六十四卦时对不上「老阳十二、少阴二十八、少阳二十、老阴四」。
   */
  function cutPoint(available, rng) {
    rng = rng || defaultRng;
    var lo = 3;
    var hi = available - 3;
    var span = hi - lo + 1;
    var usable = span - (span % 4);
    return lo + Math.floor(rng() * usable);
  }

  /**
   * 行一变。
   * @param {number} available 本变开始时的策数
   * @param {function} rng
   * @returns 一变的过程与结果
   */
  function oneChange(available, rng) {
    rng = rng || defaultRng;

    /* 信手中分 */
    var left = cutPoint(available, rng);
    var right = available - left;

    /* 挂一：从右手取一策挂起 */
    var gua = 1;
    var rightAfter = right - gua;

    /* 四四揲之，各取余数 */
    var remLeft = remainder(left);
    var remRight = remainder(rightAfter);

    /* 归奇：挂一加上两手的余数 */
    var guaqi = gua + remLeft + remRight;
    var remaining = available - guaqi;

    return {
      available: available,
      left: left,
      right: right,
      gua: gua,
      rightAfter: rightAfter,
      remLeft: remLeft,
      remRight: remRight,
      guaqi: guaqi,
      remaining: remaining
    };
  }

  /**
   * 三变成一爻。
   * @returns {object} 含三变明细与老少阴阳
   */
  function oneYao(rng) {
    rng = rng || defaultRng;
    var c1 = oneChange(USED, rng);
    var c2 = oneChange(c1.remaining, rng);
    var c3 = oneChange(c2.remaining, rng);

    var guaqiSum = c1.guaqi + c2.guaqi + c3.guaqi;  /* 13 / 17 / 21 / 25 */
    var guoYe = USED - guaqiSum;                     /* 36 / 32 / 28 / 24 */
    var value = guoYe / 4;                           /* 9 / 8 / 7 / 6 */

    return {
      changes: [c1, c2, c3],
      guaqiSum: guaqiSum,
      guoYe: guoYe,
      value: value,
      name: yaoLabel(value),
      yang: value === 9 || value === 7,
      moving: value === 9 || value === 6
    };
  }

  /* 四象名 */
  function yaoLabel(value) {
    switch (value) {
      case 9: return '老阳';
      case 8: return '少阴';
      case 7: return '少阳';
      case 6: return '老阴';
      default: return '?';
    }
  }

  /**
   * 十八变成一卦。
   * @returns {object} 六爻明细、本卦 bits、之卦 bits
   */
  function oneHexagram(rng) {
    rng = rng || defaultRng;
    var yaos = [];
    for (var i = 0; i < 6; i++) yaos.push(oneYao(rng));

    var benBits = yaos.map(function (y) { return y.yang ? '1' : '0'; }).join('');
    var zhiBits = yaos.map(function (y) {
      var b = y.yang ? '1' : '0';
      return y.moving ? (b === '1' ? '0' : '1') : b;
    }).join('');

    return {
      yaos: yaos,
      benBits: benBits,
      zhiBits: zhiBits,
      movingIndexes: yaos.map(function (y, i) { return y.moving ? i : -1; })
        .filter(function (i) { return i >= 0; })
    };
  }

  /**
   * 统计模式：反复起卦，看四象比例是否逼近 12:28:20:4。
   * 这是验证算法是否忠实于原文的关键指标。
   */
  function distribution(trials, rng) {
    rng = rng || defaultRng;
    var counts = { 9: 0, 8: 0, 7: 0, 6: 0 };
    trials = trials || 1000;
    for (var i = 0; i < trials; i++) {
      counts[oneYao(rng).value]++;
    }
    var total = trials;
    return {
      trials: total,
      counts: counts,
      ratios: {
        9: counts[9] / total,
        8: counts[8] / total,
        7: counts[7] / total,
        6: counts[6] / total
      }
    };
  }

  /**
   * 给定一变的挂扐数，反推它属于哪一种（供练习判题用）。
   */
  function classifyGuaqi(guaqi, isFirst) {
    if (isFirst) {
      if (guaqi === 5) return { ok: true, kind: '奇', note: '五为奇，除挂一为四，四约之为一' };
      if (guaqi === 9) return { ok: true, kind: '偶', note: '九为偶，除挂一为八，四约之为二' };
      return { ok: false, kind: '?', note: '初变挂扐不五即九，这个数不对' };
    }
    if (guaqi === 4) return { ok: true, kind: '奇', note: '四为奇，不去挂一，四约之为一' };
    if (guaqi === 8) return { ok: true, kind: '偶', note: '八为偶，不去挂一，四约之为二' };
    return { ok: false, kind: '?', note: '二变三变挂扐不四即八，这个数不对' };
  }

  var api = {
    TOTAL: TOTAL,
    USED: USED,
    remainder: remainder,
    cutPoint: cutPoint,
    oneChange: oneChange,
    oneYao: oneYao,
    oneHexagram: oneHexagram,
    yaoLabel: yaoLabel,
    distribution: distribution,
    classifyGuaqi: classifyGuaqi
  };

  global.HLJY = global.HLJY || {};
  global.HLJY.yarrow = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
