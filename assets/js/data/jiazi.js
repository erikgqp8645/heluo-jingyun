/* 六十甲子、纳音、八宫纳甲、十二律、五音、二十四山、二十八宿、九星
 * 数据全部依《河洛精蕴》卷四、卷七、卷八原文，并由 tools/selftest.js 逐条校验。
 */
(function (global) {
  'use strict';

  var TIANGAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var DIZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var WUXING = ['木', '火', '土', '金', '水'];

  /* 六十甲子 */
  var JIAZI = [];
  (function () {
    for (var i = 0; i < 60; i++) {
      JIAZI.push(TIANGAN[i % 10] + DIZHI[i % 12]);
    }
  })();

  /* 传世六十甲子纳音，每两个干支共一名，共三十名 */
  var NAYIN_NAMES = [
    '海中金', '炉中火', '大林木', '路旁土', '剑锋金',
    '山头火', '涧下水', '城头土', '白蜡金', '杨柳木',
    '泉中水', '屋上土', '霹雳火', '松柏木', '长流水',
    '沙中金', '山下火', '平地木', '壁上土', '金箔金',
    '覆灯火', '天河水', '大驿土', '钗钏金', '桑柘木',
    '大溪水', '沙中土', '天上火', '石榴木', '大海水'
  ];

  /* 太玄数：推算纳音用 */
  var TAIXUAN_ZHI = { 子: 9, 午: 9, 丑: 8, 未: 8, 寅: 7, 申: 7, 卯: 6, 酉: 6, 辰: 5, 戌: 5, 巳: 4, 亥: 4 };
  var TAIXUAN_GAN = { 甲: 9, 己: 9, 乙: 8, 庚: 8, 丙: 7, 辛: 7, 丁: 6, 壬: 6, 戊: 5, 癸: 5 };
  /* 合数取零后的五行：1 火 2 土 3 木 4 金 5 水 */
  var NAYIN_BY_REMAINDER = { 1: '火', 2: '土', 3: '木', 4: '金', 5: '水' };

  /* 八宫：六画卦纳甲。内卦三爻、外卦三爻，自初爻至上爻 */
  var BA_GONG = [
    { gong: '乾', wuxing: '金', yin: false, inner: ['甲子', '甲寅', '甲辰'], outer: ['壬午', '壬申', '壬戌'] },
    { gong: '坎', wuxing: '水', yin: false, inner: ['戊寅', '戊辰', '戊午'], outer: ['戊申', '戊戌', '戊子'] },
    { gong: '艮', wuxing: '土', yin: false, inner: ['丙辰', '丙午', '丙申'], outer: ['丙戌', '丙子', '丙寅'] },
    { gong: '震', wuxing: '木', yin: false, inner: ['庚子', '庚寅', '庚辰'], outer: ['庚午', '庚申', '庚戌'] },
    { gong: '巽', wuxing: '木', yin: true,  inner: ['辛丑', '辛亥', '辛酉'], outer: ['辛未', '辛巳', '辛卯'] },
    { gong: '离', wuxing: '火', yin: true,  inner: ['己卯', '己丑', '己亥'], outer: ['己酉', '己未', '己巳'] },
    { gong: '坤', wuxing: '土', yin: true,  inner: ['乙未', '乙巳', '乙卯'], outer: ['癸丑', '癸亥', '癸酉'] },
    { gong: '兑', wuxing: '金', yin: true,  inner: ['丁巳', '丁卯', '丁丑'], outer: ['丁亥', '丁酉', '丁未'] }
  ];

  /* 六亲：以本宫五行为我，看生克 */
  var LIUQIN_BY_GONG = {
    乾: { 土: '父母', 金: '兄弟', 水: '子孙', 木: '妻财', 火: '官鬼' },
    兑: { 土: '父母', 金: '兄弟', 水: '子孙', 木: '妻财', 火: '官鬼' },
    坤: { 火: '父母', 土: '兄弟', 金: '子孙', 水: '妻财', 木: '官鬼' },
    艮: { 火: '父母', 土: '兄弟', 金: '子孙', 水: '妻财', 木: '官鬼' },
    震: { 水: '父母', 木: '兄弟', 火: '子孙', 土: '妻财', 金: '官鬼' },
    巽: { 水: '父母', 木: '兄弟', 火: '子孙', 土: '妻财', 金: '官鬼' },
    坎: { 金: '父母', 水: '兄弟', 木: '子孙', 火: '妻财', 土: '官鬼' },
    离: { 木: '父母', 火: '兄弟', 土: '子孙', 金: '妻财', 水: '官鬼' }
  };

  /* 十二律，按地支顺序 */
  var SHIER_LV = [
    { name: '黄钟', zhi: '子', yin: false },
    { name: '大吕', zhi: '丑', yin: true },
    { name: '太蔟', zhi: '寅', yin: false },
    { name: '夹钟', zhi: '卯', yin: true },
    { name: '姑洗', zhi: '辰', yin: false },
    { name: '仲吕', zhi: '巳', yin: true },
    { name: '蕤宾', zhi: '午', yin: false },
    { name: '林钟', zhi: '未', yin: true },
    { name: '夷则', zhi: '申', yin: false },
    { name: '南吕', zhi: '酉', yin: true },
    { name: '无射', zhi: '戌', yin: false },
    { name: '应钟', zhi: '亥', yin: true }
  ];

  /* 隔八相生次序 */
  var LV_SEQUENCE = ['黄钟', '林钟', '太蔟', '南吕', '姑洗', '应钟', '蕤宾', '大吕', '夷则', '夹钟', '无射', '仲吕', '黄钟'];

  /* 河图五音本数：宫五、商九、角八、徵七、羽六 */
  var WUYIN = [
    { name: '宫', num: 5, wuxing: '土', dir: '中' },
    { name: '商', num: 9, wuxing: '金', dir: '西' },
    { name: '角', num: 8, wuxing: '木', dir: '东' },
    { name: '徵', num: 7, wuxing: '火', dir: '南' },
    { name: '羽', num: 6, wuxing: '水', dir: '北' }
  ];

  /* 二十四山，自子（正北 0°）顺时针，每山 15° */
  var SHAN24 = [
    { name: '子', deg: 0,   gua: '坎', yinYang: '阳' },
    { name: '癸', deg: 15,  gua: '坎', yinYang: '阳' },
    { name: '丑', deg: 30,  gua: '艮', yinYang: '阴' },
    { name: '艮', deg: 45,  gua: '艮', yinYang: '阴' },
    { name: '寅', deg: 60,  gua: '艮', yinYang: '阴' },
    { name: '甲', deg: 75,  gua: '震', yinYang: '阴' },
    { name: '卯', deg: 90,  gua: '震', yinYang: '阴' },
    { name: '乙', deg: 105, gua: '震', yinYang: '阴' },
    { name: '辰', deg: 120, gua: '巽', yinYang: '阴' },
    { name: '巽', deg: 135, gua: '巽', yinYang: '阴' },
    { name: '巳', deg: 150, gua: '巽', yinYang: '阴' },
    { name: '丙', deg: 165, gua: '离', yinYang: '阳' },
    { name: '午', deg: 180, gua: '离', yinYang: '阳' },
    { name: '丁', deg: 195, gua: '离', yinYang: '阳' },
    { name: '未', deg: 210, gua: '坤', yinYang: '阳' },
    { name: '坤', deg: 225, gua: '坤', yinYang: '阳' },
    { name: '申', deg: 240, gua: '坤', yinYang: '阳' },
    { name: '庚', deg: 255, gua: '兑', yinYang: '阴' },
    { name: '酉', deg: 270, gua: '兑', yinYang: '阴' },
    { name: '辛', deg: 285, gua: '兑', yinYang: '阴' },
    { name: '戌', deg: 300, gua: '乾', yinYang: '阳' },
    { name: '乾', deg: 315, gua: '乾', yinYang: '阳' },
    { name: '亥', deg: 330, gua: '乾', yinYang: '阳' },
    { name: '壬', deg: 345, gua: '坎', yinYang: '阳' }
  ];

  /* 罗经三盘相对正针的偏角，依卷八《罗针三盘说》 */
  var LUOJING_PLATES = [
    { name: '正针（地盘）', offset: 0,    desc: '指地盘子午，正南正北' },
    { name: '缝针（天盘）', offset: -7.5, desc: '差半位，指丙午之间' },
    { name: '中针（人盘）', offset: 7.5,  desc: '与缝针差一位，指午丁之间' }
  ];

  /* 二十八宿，四方各七，配七曜 */
  var XIU28 = [
    { fang: '东', shen: '苍龙', xiu: [['角', '木'], ['亢', '金'], ['氐', '土'], ['房', '日'], ['心', '月'], ['尾', '火'], ['箕', '水']] },
    { fang: '北', shen: '玄武', xiu: [['斗', '木'], ['牛', '金'], ['女', '土'], ['虚', '日'], ['危', '月'], ['室', '火'], ['壁', '水']] },
    { fang: '西', shen: '白虎', xiu: [['奎', '木'], ['娄', '金'], ['胃', '土'], ['昴', '日'], ['毕', '月'], ['觜', '火'], ['参', '水']] },
    { fang: '南', shen: '朱雀', xiu: [['井', '木'], ['鬼', '金'], ['柳', '土'], ['星', '日'], ['张', '月'], ['翼', '火'], ['轸', '水']] }
  ];

  /* 九星，洛书数与吉凶 */
  var NINE_STARS = [
    { n: 1, name: '一白', star: '贪狼', wuxing: '水', ji: '吉', men: '休' },
    { n: 2, name: '二黑', star: '巨门', wuxing: '土', ji: '凶', men: '死' },
    { n: 3, name: '三碧', star: '禄存', wuxing: '木', ji: '凶', men: '伤' },
    { n: 4, name: '四绿', star: '文曲', wuxing: '木', ji: '半吉', men: '杜' },
    { n: 5, name: '五黄', star: '廉贞', wuxing: '土', ji: '凶', men: '' },
    { n: 6, name: '六白', star: '武曲', wuxing: '金', ji: '吉', men: '开' },
    { n: 7, name: '七赤', star: '破军', wuxing: '金', ji: '凶', men: '惊' },
    { n: 8, name: '八白', star: '左辅', wuxing: '土', ji: '吉', men: '生' },
    { n: 9, name: '九紫', star: '右弼', wuxing: '火', ji: '吉', men: '景' }
  ];

  /* 九宫飞布次序：中→乾→兑→艮→离→坎→坤→震→巽 */
  var FLY_ORDER = [5, 6, 7, 8, 9, 1, 2, 3, 4];

  /* 洛书九宫格中，宫数所在的 [行, 列]，上南下北 */
  var PALACE_POS = {
    4: [0, 0], 9: [0, 1], 2: [0, 2],
    3: [1, 0], 5: [1, 1], 7: [1, 2],
    8: [2, 0], 1: [2, 1], 6: [2, 2]
  };

  /* 取某宫的内外卦地支 */
  function gongZhi(gong, yang) {
    for (var i = 0; i < BA_GONG.length; i++) {
      if (BA_GONG[i].gong === gong) {
        var g = BA_GONG[i];
        return (yang ? g.outer : g.inner).slice();
      }
    }
    return null;
  }

  /* 十干十二支查纳音名 */
  function nayinOf(ganzhi) {
    var idx = JIAZI.indexOf(ganzhi);
    if (idx < 0) return null;
    return NAYIN_NAMES[Math.floor(idx / 2)];
  }

  var api = {
    TIANGAN: TIANGAN,
    DIZHI: DIZHI,
    WUXING: WUXING,
    JIAZI: JIAZI,
    NAYIN_NAMES: NAYIN_NAMES,
    TAIXUAN_ZHI: TAIXUAN_ZHI,
    TAIXUAN_GAN: TAIXUAN_GAN,
    NAYIN_BY_REMAINDER: NAYIN_BY_REMAINDER,
    BA_GONG: BA_GONG,
    LIUQIN_BY_GONG: LIUQIN_BY_GONG,
    SHIER_LV: SHIER_LV,
    LV_SEQUENCE: LV_SEQUENCE,
    WUYIN: WUYIN,
    SHAN24: SHAN24,
    LUOJING_PLATES: LUOJING_PLATES,
    XIU28: XIU28,
    NINE_STARS: NINE_STARS,
    FLY_ORDER: FLY_ORDER,
    PALACE_POS: PALACE_POS,
    gongZhi: gongZhi,
    nayinOf: nayinOf
  };

  global.HLJY = global.HLJY || {};
  global.HLJY.jiazi = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
