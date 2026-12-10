/* 算律：勾股开方求十二律
 *
 * 依卷七《算律之法》。江永不用三分损益，改用勾股乘除开方：
 *   一尺为黄钟之率。勾十寸、股十寸，各自乘得一百寸，
 *   合二百寸为弦幂，开平方得弦一尺四寸一分四厘二毫……即蕤宾倍律之率。
 *   以勾十寸乘之，开平方，得南吕倍律。
 *   再以勾十寸乘之，开立方，得应钟倍律。
 *   既得应钟，则诸律皆可迭求：置本律进一位为实，以应钟倍律为法除之。
 *
 * 结果：所得半音因子 0.943874，其倒数 1.059463 正是 2^(1/12)。
 * 十二次相乘恰归于一，故十二律可以循环无差——这恰是三分损益做不到的。
 */
(function (global) {
  'use strict';

  var CHI = 10; /* 一尺十寸 */

  /* 原文三处开方所得的律数，单位是尺。
   *
   * 勾十寸、股十寸，各自乘得一百平方寸，合二百平方寸为弦幂，
   * 开平方得弦一尺四寸一分四厘……即蕤宾倍律。
   * 再以勾幂一平方尺乘之，开平方，得南吕倍律。
   * 再以勾十寸、股十寸连乘，开立方，得应钟倍律。
   *
   * 三步开方合起来正是 2^(1/12)，也就是今天十二平均律的半音比。
   */
  var RUI_BIN = Math.sqrt(2);        /* 1.41421356  蕤宾倍律 */
  var NAN_LV = Math.sqrt(RUI_BIN);   /* 1.18920712  南吕倍律 */
  var YING_ZHONG = Math.cbrt(NAN_LV); /* 1.05946309 应钟倍律 */

  /* 以应钟为法所得的半音因子，即 2^(-1/12) */
  var SEMITONE_DOWN = 1 / YING_ZHONG;

  /* 十二律，以黄钟倍律二十寸为基，逐次乘半音因子 */
  function lengths() {
    var j = global.HLJY && global.HLJY.jiazi;
    var names = j ? j.SHIER_LV.map(function (l) { return l.name; })
      : ['黄钟', '大吕', '太蔟', '夹钟', '姑洗', '仲吕', '蕤宾', '林钟', '夷则', '南吕', '无射', '应钟'];
    var base = 2 * CHI; /* 黄钟倍律二十寸 */
    return names.map(function (name, i) {
      var len = base * Math.pow(SEMITONE_DOWN, i);
      return {
        name: name,
        index: i,
        length: len,
        lengthChi: len / CHI,
        ratio: len / base
      };
    });
  }

  /* 三分损益法，用来和开方法对照 */
  function sanfenSunyi() {
    var order = ['黄钟', '林钟', '太蔟', '南吕', '姑洗', '应钟', '蕤宾', '大吕', '夷则', '夹钟', '无射', '仲吕'];
    var len = 9; /* 黄钟九寸 */
    var out = [{ name: '黄钟', length: 9, ratio: 1 }];
    for (var i = 1; i < order.length; i++) {
      /* 一上一下：下生者三分损一，上生者三分益一 */
      var up = (i % 2 === 1) ? false : true;
      /* 蕤宾之后转为上生大吕 */
      if (i === 7) up = true;
      len = up ? len * 4 / 3 : len * 2 / 3;
      out.push({ name: order[i], length: len, ratio: len / 9 });
    }
    /* 仲吕上生黄钟，看能否回到九寸 */
    var back = len * 4 / 3;
    return { steps: out, backToHuangzhong: back, gap: 9 - back };
  }

  /* 逐步推演，供 LvCalculus 组件逐步展示 */
  function steps() {
    return [
      {
        no: 1,
        title: '勾十寸、股十寸，求弦',
        detail: '各自乘得一百寸，合二百寸为弦幂。开平方，得弦一尺四寸一分四厘二毫……',
        value: Math.sqrt(200) / CHI,
        exact: '√2',
        named: '蕤宾倍律'
      },
      {
        no: 2,
        title: '以勾十寸乘之，再开平方',
        detail: '平方积一百四十一寸四分二厘一毫……开平方，得一尺一寸八分九厘二毫……',
        value: NAN_LV,
        exact: '2^(1/4)',
        named: '南吕倍律'
      },
      {
        no: 3,
        title: '再以勾十寸乘之，开立方',
        detail: '立方积一千一百八十九寸二分……开立方，得一尺零五分九厘四毫六丝……',
        value: YING_ZHONG,
        exact: '2^(1/12)',
        named: '应钟倍律'
      },
      {
        no: 4,
        title: '置黄钟倍律，进一位为实，以应钟为法除之',
        detail: '得半音因子，逐次相乘即得各律。诸律之数至此皆可求。',
        value: SEMITONE_DOWN,
        exact: '2^(-1/12)',
        named: '生律之率'
      }
    ];
  }

  /* 与现代十二平均律的偏差，单位为音分（cent） */
  function centDeviation() {
    var out = [];
    for (var i = 0; i < 12; i++) {
      var mine = Math.pow(SEMITONE_DOWN, i);
      var equal = Math.pow(2, -i / 12);
      out.push({ index: i, cents: 1200 * Math.log2(mine / equal) });
    }
    return out;
  }

  var api = {
    CHI: CHI,
    RUI_BIN: RUI_BIN,
    NAN_LV: NAN_LV,
    YING_ZHONG: YING_ZHONG,
    SEMITONE_DOWN: SEMITONE_DOWN,
    lengths: lengths,
    sanfenSunyi: sanfenSunyi,
    steps: steps,
    centDeviation: centDeviation
  };

  global.HLJY = global.HLJY || {};
  global.HLJY.lv = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
