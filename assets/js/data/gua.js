/* 八卦与六十四卦基础数据
 * 爻序统一为「自下而上」，bits[0] 是初爻。
 * 阳爻记 1，阴爻记 0。
 */
(function (global) {
  'use strict';

  /* 八卦：名、象、先天数、后天数、bits（下→上）、五行、方位（后天） */
  var TRIGRAMS = {
    乾: { name: '乾', symbol: '☰', nature: '天', xian: 1, hou: 6, bits: '111', wuxing: '金', dir: '西北', family: '父' },
    兑: { name: '兑', symbol: '☱', nature: '泽', xian: 2, hou: 7, bits: '110', wuxing: '金', dir: '西',   family: '少女' },
    离: { name: '离', symbol: '☲', nature: '火', xian: 3, hou: 9, bits: '101', wuxing: '火', dir: '南',   family: '中女' },
    震: { name: '震', symbol: '☳', nature: '雷', xian: 4, hou: 3, bits: '100', wuxing: '木', dir: '东',   family: '长男' },
    巽: { name: '巽', symbol: '☴', nature: '风', xian: 5, hou: 4, bits: '011', wuxing: '木', dir: '东南', family: '长女' },
    坎: { name: '坎', symbol: '☵', nature: '水', xian: 6, hou: 1, bits: '010', wuxing: '水', dir: '北',   family: '中男' },
    艮: { name: '艮', symbol: '☶', nature: '山', xian: 7, hou: 8, bits: '001', wuxing: '土', dir: '东北', family: '少男' },
    坤: { name: '坤', symbol: '☷', nature: '地', xian: 8, hou: 2, bits: '000', wuxing: '土', dir: '西南', family: '母' }
  };

  var TRIGRAM_ORDER = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];

  /* 六十四卦，通行本序：[序号, 卦名, 通称, 上卦, 下卦] */
  var TABLE = [
    [1, '乾', '乾为天', '乾', '乾'], [2, '坤', '坤为地', '坤', '坤'],
    [3, '屯', '水雷屯', '坎', '震'], [4, '蒙', '山水蒙', '艮', '坎'],
    [5, '需', '水天需', '坎', '乾'], [6, '讼', '天水讼', '乾', '坎'],
    [7, '师', '地水师', '坤', '坎'], [8, '比', '水地比', '坎', '坤'],
    [9, '小畜', '风天小畜', '巽', '乾'], [10, '履', '天泽履', '乾', '兑'],
    [11, '泰', '地天泰', '坤', '乾'], [12, '否', '天地否', '乾', '坤'],
    [13, '同人', '天火同人', '乾', '离'], [14, '大有', '火天大有', '离', '乾'],
    [15, '谦', '地山谦', '坤', '艮'], [16, '豫', '雷地豫', '震', '坤'],
    [17, '随', '泽雷随', '兑', '震'], [18, '蛊', '山风蛊', '艮', '巽'],
    [19, '临', '地泽临', '坤', '兑'], [20, '观', '风地观', '巽', '坤'],
    [21, '噬嗑', '火雷噬嗑', '离', '震'], [22, '贲', '山火贲', '艮', '离'],
    [23, '剥', '山地剥', '艮', '坤'], [24, '复', '地雷复', '坤', '震'],
    [25, '无妄', '天雷无妄', '乾', '震'], [26, '大畜', '山天大畜', '艮', '乾'],
    [27, '颐', '山雷颐', '艮', '震'], [28, '大过', '泽风大过', '兑', '巽'],
    [29, '坎', '坎为水', '坎', '坎'], [30, '离', '离为火', '离', '离'],
    [31, '咸', '泽山咸', '兑', '艮'], [32, '恒', '雷风恒', '震', '巽'],
    [33, '遁', '天山遁', '乾', '艮'], [34, '大壮', '雷天大壮', '震', '乾'],
    [35, '晋', '火地晋', '离', '坤'], [36, '明夷', '地火明夷', '坤', '离'],
    [37, '家人', '风火家人', '巽', '离'], [38, '睽', '火泽睽', '离', '兑'],
    [39, '蹇', '水山蹇', '坎', '艮'], [40, '解', '雷水解', '震', '坎'],
    [41, '损', '山泽损', '艮', '兑'], [42, '益', '风雷益', '巽', '震'],
    [43, '夬', '泽天夬', '兑', '乾'], [44, '姤', '天风姤', '乾', '巽'],
    [45, '萃', '泽地萃', '兑', '坤'], [46, '升', '地风升', '坤', '巽'],
    [47, '困', '泽水困', '兑', '坎'], [48, '井', '水风井', '坎', '巽'],
    [49, '革', '泽火革', '兑', '离'], [50, '鼎', '火风鼎', '离', '巽'],
    [51, '震', '震为雷', '震', '震'], [52, '艮', '艮为山', '艮', '艮'],
    [53, '渐', '风山渐', '巽', '艮'], [54, '归妹', '雷泽归妹', '震', '兑'],
    [55, '丰', '雷火丰', '震', '离'], [56, '旅', '火山旅', '离', '艮'],
    [57, '巽', '巽为风', '巽', '巽'], [58, '兑', '兑为泽', '兑', '兑'],
    [59, '涣', '风水涣', '巽', '坎'], [60, '节', '水泽节', '坎', '兑'],
    [61, '中孚', '风泽中孚', '巽', '兑'], [62, '小过', '雷山小过', '震', '艮'],
    [63, '既济', '水火既济', '坎', '离'], [64, '未济', '火水未济', '离', '坎']
  ];

  function buildHexagram(row) {
    var id = row[0], name = row[1], full = row[2], upper = row[3], lower = row[4];
    return {
      id: id,
      name: name,
      full: full,
      upper: upper,
      lower: lower,
      bits: TRIGRAMS[lower].bits + TRIGRAMS[upper].bits,
      /* 二进制值，以初爻为最低位，便于按卦序索引 */
      code: parseInt(TRIGRAMS[lower].bits + TRIGRAMS[upper].bits, 2)
    };
  }

  var HEXAGRAMS = TABLE.map(buildHexagram);
  var BY_BITS = {};
  var BY_ID = {};
  HEXAGRAMS.forEach(function (h) { BY_BITS[h.bits] = h; BY_ID[h.id] = h; });

  /* 自下而上的爻名 */
  var YAO_NAMES = ['初', '二', '三', '四', '五', '上'];

  function byBits(bits) { return BY_BITS[bits] || null; }
  function byId(id) { return BY_ID[id] || null; }

  /* 由下卦上卦名取卦 */
  function byTrigrams(lower, upper) {
    return BY_BITS[TRIGRAMS[lower].bits + TRIGRAMS[upper].bits] || null;
  }

  /* 爻名：阳称九、阴称六；初爻称初九/初六，上爻称上九/上六 */
  function yaoName(bits, index) {
    var yang = bits[index] === '1';
    var num = yang ? '九' : '六';
    if (index === 0) return '初' + num;
    if (index === 5) return '上' + num;
    return YAO_NAMES[index] + num;
  }

  /* 八卦取象，用于讲解与卦象题 */
  var XIANG = {
    乾: ['天', '君', '父', '首', '马', '金玉'],
    坤: ['地', '母', '腹', '牛', '布釜'],
    震: ['雷', '长男', '足', '龙', '大涂'],
    巽: ['风', '长女', '股', '鸡', '木'],
    坎: ['水', '中男', '耳', '豕', '沟渎'],
    离: ['火', '中女', '目', '雉', '电'],
    艮: ['山', '少男', '手', '狗', '径路'],
    兑: ['泽', '少女', '口', '羊', '巫']
  };

  var api = {
    TRIGRAMS: TRIGRAMS,
    TRIGRAM_ORDER: TRIGRAM_ORDER,
    HEXAGRAMS: HEXAGRAMS,
    YAO_NAMES: YAO_NAMES,
    XIANG: XIANG,
    byBits: byBits,
    byId: byId,
    byTrigrams: byTrigrams,
    yaoName: yaoName
  };

  global.HLJY = global.HLJY || {};
  global.HLJY.gua = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
