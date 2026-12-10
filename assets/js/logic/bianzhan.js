/* 变占判定
 *
 * 依卷三《变占说》所载朱子之法，按变爻数目分七种情形：
 *   0 变：占本卦彖辞，本卦内卦为贞、外卦为悔
 *   1 变：占本卦那一变爻的爻辞
 *   2 变：占本卦两变爻的爻辞，以上爻为主
 *   3 变：占本卦与之卦的彖辞，本卦为贞、之卦为悔；前十卦主贞，后十卦主悔
 *   4 变：占之卦两不变爻的爻辞，以下爻为主
 *   5 变：占之卦那一不变爻的爻辞
 *   6 变：乾占用九、坤占用六，其余占之卦的彖辞
 *
 * 附录：一卦可变六十四，六十四卦共四千九十六。
 */
(function (global) {
  'use strict';

  /* 变爻位置的中文名，index 0 为初爻 */
  var POS_NAME = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

  /**
   * 由本卦 bits 与变爻下标得出占断指引。
   * @param {string} benBits 本卦六爻，自下而上
   * @param {number[]} movingIndexes 变爻下标（0 为初爻）
   * @param {object} gua 卦数据模块（可选，用于取卦名）
   */
  function judge(benBits, movingIndexes, gua) {
    var moving = (movingIndexes || []).slice().sort(function (a, b) { return a - b; });
    var n = moving.length;

    /* 之卦：变爻取反 */
    var zhiArr = benBits.split('');
    moving.forEach(function (i) { zhiArr[i] = zhiArr[i] === '1' ? '0' : '1'; });
    var zhiBits = zhiArr.join('');

    var ben = gua ? gua.byBits(benBits) : null;
    var zhi = gua ? gua.byBits(zhiBits) : null;

    var result = {
      count: n,
      moving: moving,
      benBits: benBits,
      zhiBits: zhiBits,
      ben: ben,
      zhi: zhi,
      rule: '',
      focus: [],
      zhen: '',
      hui: ''
    };

    switch (n) {
      case 0:
        result.rule = '六爻不变，占本卦的彖辞。本卦内卦为贞、外卦为悔。';
        result.zhen = ben ? ben.lower : '';
        result.hui = ben ? ben.upper : '';
        result.focus = [{ kind: '彖辞', of: '本卦' }];
        break;

      case 1:
        result.rule = '一爻变，占本卦这一变爻的爻辞。';
        result.focus = [{ kind: '爻辞', of: '本卦', pos: moving[0] }];
        break;

      case 2:
        result.rule = '二爻变，占本卦这两条变爻的爻辞，以上爻为主。';
        result.focus = [
          { kind: '爻辞', of: '本卦', pos: moving[1], main: true },
          { kind: '爻辞', of: '本卦', pos: moving[0] }
        ];
        break;

      case 3:
        /* 二十卦中，含初爻的为前十卦（主贞），其余为后十卦（主悔） */
        var hasFirst = moving.indexOf(0) >= 0;
        result.rule = '三爻变，占本卦与之卦的彖辞，本卦为贞、之卦为悔。'
          + (hasFirst ? '此属前十卦，以本卦（贞）为主。' : '此属后十卦，以之卦（悔）为主。');
        result.zhen = ben ? ben.name : '';
        result.hui = zhi ? zhi.name : '';
        result.focus = [
          { kind: '彖辞', of: hasFirst ? '本卦' : '之卦', main: true },
          { kind: '彖辞', of: hasFirst ? '之卦' : '本卦' }
        ];
        break;

      case 4:
        var still4 = [0, 1, 2, 3, 4, 5].filter(function (i) { return moving.indexOf(i) < 0; });
        result.rule = '四爻变，占之卦两条不变爻的爻辞，以下爻为主。';
        result.focus = [
          { kind: '爻辞', of: '之卦', pos: still4[0], main: true },
          { kind: '爻辞', of: '之卦', pos: still4[1] }
        ];
        break;

      case 5:
        var still5 = [0, 1, 2, 3, 4, 5].filter(function (i) { return moving.indexOf(i) < 0; });
        result.rule = '五爻变，占之卦那一条不变爻的爻辞。';
        result.focus = [{ kind: '爻辞', of: '之卦', pos: still5[0] }];
        break;

      case 6:
        if (ben && ben.name === '乾') {
          result.rule = '六爻皆变，乾卦占用九：见群龙无首，吉。';
          result.focus = [{ kind: '用九', of: '乾' }];
        } else if (ben && ben.name === '坤') {
          result.rule = '六爻皆变，坤卦占用六：利永贞。';
          result.focus = [{ kind: '用六', of: '坤' }];
        } else {
          result.rule = '六爻皆变，占之卦的彖辞。';
          result.focus = [{ kind: '彖辞', of: '之卦' }];
        }
        break;
    }

    return result;
  }

  /* 把占断指引渲染成一句人话，便于练习与讲解 */
  function describe(result) {
    var parts = [];
    result.focus.forEach(function (f) {
      var label = f.of + (f.pos !== undefined ? '的' + POS_NAME[f.pos] : '的' + f.kind);
      if (f.main) label += '（主）';
      parts.push(label);
    });
    return parts.join('，其次看 ');
  }

  /* 一卦所有可能的变卦数：2^6 = 64；六十四卦共 4096 */
  function totalCombinations() { return 64 * 64; }

  var api = {
    POS_NAME: POS_NAME,
    judge: judge,
    describe: describe,
    totalCombinations: totalCombinations
  };

  global.HLJY = global.HLJY || {};
  global.HLJY.bianzhan = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
