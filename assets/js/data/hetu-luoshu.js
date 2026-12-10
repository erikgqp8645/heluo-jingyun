/* 河图、洛书与先后天八卦的方位数据
 *
 * 方位约定：全部采用「上南下北、左东右西」的古图方位，
 * 这样洛书才是传统的「戴九履一」——九在上、一在下。
 * 组件里必须在界面上标出南北，避免现代读者看反。
 */
(function (global) {
  'use strict';

  /* 河图：五组生成数，成数在外、生数在内 */
  var HETU_PAIRS = [
    { sheng: 1, cheng: 6, wuxing: '水', dir: '北', x: 0.50, y: 0.78 },
    { sheng: 2, cheng: 7, wuxing: '火', dir: '南', x: 0.50, y: 0.22 },
    { sheng: 3, cheng: 8, wuxing: '木', dir: '东', x: 0.22, y: 0.50 },
    { sheng: 4, cheng: 9, wuxing: '金', dir: '西', x: 0.78, y: 0.50 },
    { sheng: 5, cheng: 10, wuxing: '土', dir: '中', x: 0.50, y: 0.50 }
  ];

  /* 成数相对生数的外移量，画盘时用来把成数推到外圈 */
  var HETU_OUTER_OFFSET = 0.19;

  /* 洛书九宫，上南下北：行 0 为南，列 0 为东 */
  var LUOSHU_GRID = [
    [4, 9, 2],
    [3, 5, 7],
    [8, 1, 6]
  ];

  /* 洛书每个数字对应的方位与后天卦 */
  var LUOSHU_CELLS = [
    { n: 9, dir: '南',   trigram: '离', row: 0, col: 1 },
    { n: 4, dir: '东南', trigram: '巽', row: 0, col: 0 },
    { n: 2, dir: '西南', trigram: '坤', row: 0, col: 2 },
    { n: 3, dir: '东',   trigram: '震', row: 1, col: 0 },
    { n: 5, dir: '中',   trigram: '',   row: 1, col: 1 },
    { n: 7, dir: '西',   trigram: '兑', row: 1, col: 2 },
    { n: 8, dir: '东北', trigram: '艮', row: 2, col: 0 },
    { n: 1, dir: '北',   trigram: '坎', row: 2, col: 1 },
    { n: 6, dir: '西北', trigram: '乾', row: 2, col: 2 }
  ];

  /* 先天八卦方位（伏羲），上南下北 */
  var XIANTIAN = [
    { trigram: '乾', dir: '南',   x: 0.50, y: 0.12 },
    { trigram: '兑', dir: '东南', x: 0.20, y: 0.26 },
    { trigram: '离', dir: '东',   x: 0.09, y: 0.50 },
    { trigram: '震', dir: '东北', x: 0.20, y: 0.74 },
    { trigram: '巽', dir: '西南', x: 0.80, y: 0.26 },
    { trigram: '坎', dir: '西',   x: 0.91, y: 0.50 },
    { trigram: '艮', dir: '西北', x: 0.80, y: 0.74 },
    { trigram: '坤', dir: '北',   x: 0.50, y: 0.88 }
  ];

  /* 后天八卦方位（文王），上南下北 */
  var HOUTIAN = [
    { trigram: '离', dir: '南',   x: 0.50, y: 0.12 },
    { trigram: '巽', dir: '东南', x: 0.20, y: 0.26 },
    { trigram: '震', dir: '东',   x: 0.09, y: 0.50 },
    { trigram: '艮', dir: '东北', x: 0.20, y: 0.74 },
    { trigram: '坤', dir: '西南', x: 0.80, y: 0.26 },
    { trigram: '兑', dir: '西',   x: 0.91, y: 0.50 },
    { trigram: '乾', dir: '西北', x: 0.80, y: 0.74 },
    { trigram: '坎', dir: '北',   x: 0.50, y: 0.88 }
  ];

  var DIR_ORDER = ['南', '东南', '东', '东北', '北', '西北', '西', '西南'];

  /* 洛书校验：行列斜是否皆为 15 */
  function checkLuoshu(grid) {
    var sums = { rows: [], cols: [], diagonals: [] };
    var ok = true;
    var i, j, s;
    for (i = 0; i < 3; i++) {
      s = 0;
      for (j = 0; j < 3; j++) s += grid[i][j] || 0;
      sums.rows.push(s);
      if (s !== 15) ok = false;
    }
    for (j = 0; j < 3; j++) {
      s = 0;
      for (i = 0; i < 3; i++) s += grid[i][j] || 0;
      sums.cols.push(s);
      if (s !== 15) ok = false;
    }
    var d1 = (grid[0][0] || 0) + (grid[1][1] || 0) + (grid[2][2] || 0);
    var d2 = (grid[0][2] || 0) + (grid[1][1] || 0) + (grid[2][0] || 0);
    sums.diagonals.push(d1, d2);
    if (d1 !== 15 || d2 !== 15) ok = false;
    return { ok: ok, sums: sums };
  }

  /* 河图总数 55，洛书总数 45 */
  function totals() {
    var hetu = 0, luoshu = 0, i, j;
    HETU_PAIRS.forEach(function (p) { hetu += p.sheng + p.cheng; });
    for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) luoshu += LUOSHU_GRID[i][j];
    return { hetu: hetu, luoshu: luoshu };
  }

  var api = {
    HETU_PAIRS: HETU_PAIRS,
    HETU_OUTER_OFFSET: HETU_OUTER_OFFSET,
    LUOSHU_GRID: LUOSHU_GRID,
    LUOSHU_CELLS: LUOSHU_CELLS,
    XIANTIAN: XIANTIAN,
    HOUTIAN: HOUTIAN,
    DIR_ORDER: DIR_ORDER,
    checkLuoshu: checkLuoshu,
    totals: totals
  };

  global.HLJY = global.HLJY || {};
  global.HLJY.tu = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
