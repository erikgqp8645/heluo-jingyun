/* 课程索引：卷次、课次、所属层次、配套实验室
 * 正文不在这里，存在于 lessons-vol*.js，按 id 挂到 HLJY.lessons。
 */
(function (global) {
  'use strict';

  var LAYERS = [
    { key: '数', desc: '数字本身：奇偶、生数成数、幻方常数' },
    { key: '位', desc: '落在何处：四方九宫、上下内外' },
    { key: '配', desc: '彼此关系：生成、对宫、相加为十五' },
    { key: '变', desc: '如何运动：升降、往来、飞布、相生' },
    { key: '象', desc: '映射何物：五行、八卦、节气、脏腑' },
    { key: '验', desc: '动手验算：拖一次、摇一卦、算一遍' }
  ];

  var VOLUMES = {
    0: { id: 0, name: '导言', sub: '读这本书之前', desc: '河图洛书是什么，江永想用它解释什么，以及这个站怎么用。' },
    1: { id: 1, name: '卷一 · 图书之本', sub: '河洛精蕴卷之一', desc: '河图洛书的来历、生成数与幻方结构，以及伏羲如何"则之"画出先天八卦。' },
    2: { id: 2, name: '卷二 · 先后天之际', sub: '河洛精蕴卷之二', desc: '后天八卦未必始于文王；用卦画与五行两条路，把先天推成后天。' },
    3: { id: 3, name: '卷三 · 蓍策变占', sub: '河洛精蕴卷之三', desc: '大衍之数、揲蓍十八变、变占七法。全书最该动手的一卷。' },
    4: { id: 4, name: '卷四 · 卦画之蕴', sub: '河洛精蕴卷之四', desc: '三十六宫、十二辟卦、互卦、八宫世应与纳甲干支。' },
    5: { id: 5, name: '卷五 · 卦变卦象', sub: '河洛精蕴卷之五', desc: '卦变考、卦象十七类，以及江永对来知德"错综"二字的辨正。' },
    6: { id: 6, name: '卷六 · 勾股', sub: '河洛精蕴卷之六', desc: '勾三股四弦五、勾股幂图、四率比例与理分中末线。' },
    7: { id: 7, name: '卷七 · 律吕纳音', sub: '河洛精蕴卷之七', desc: '江永弃三分损益，改用勾股开方求十二律——结果逼近了平均律。' },
    8: { id: 8, name: '卷八 · 天地之用', sub: '河洛精蕴卷之八', desc: '二十八宿、罗经三盘、净阴净阳、遁甲奇门与紫白飞布。' },
    9: { id: 9, name: '卷九 · 纳甲人身', sub: '河洛精蕴卷之九', desc: '月体纳甲，以及六气配六子、人身与图书相肖的医理推演。' },
    10: { id: 10, name: '结语', sub: '从数到万物', desc: '回头看：江永到底搭了一个什么样的世界图景。' }
  };

  /* id, 卷, 标题, 层次, 实验室 */
  var LIST = [
    ['L00', 0, '河图洛书是什么', ['象'], null],
    ['L01', 1, '龙马负图，神龟负书', ['象'], null],
    ['L02', 1, '河图的生成数', ['数', '位', '配'], 'HetuBoard'],
    ['L03', 1, '洛书：纵横斜皆十五', ['数', '位', '配', '验'], 'LuoshuGrid'],
    ['L04', 1, '天数五，地数五', ['数', '配'], 'HetuBoard'],
    ['L05', 1, '先天八卦：天地定位', ['位', '配', '象'], 'BaguaWheel'],
    ['L06', 2, '后天八卦未必始于文王', ['变', '象'], null],
    ['L07', 2, '河图里早就藏着后天之位', ['位', '配'], 'BaguaWheel'],
    ['L08', 2, '以卦画推先天变后天', ['变'], 'BaguaWheel'],
    ['L09', 2, '重卦：八卦怎么长成六十四', ['变', '数'], 'GrowTree'],
    ['L10', 3, '大衍之数五十', ['数'], null],
    ['L11', 3, '参天两地而倚数', ['数', '配'], null],
    ['L12', 3, '揲蓍法：分二、挂一、揲四、归奇', ['变', '验'], 'YarrowSim'],
    ['L13', 3, '挂扐为原，过揲为委', ['数', '配'], 'YarrowSim'],
    ['L14', 3, '变占：几爻变，就怎么断', ['变'], 'BianZhanLab'],
    ['L15', 3, '占法考：《春秋》里的筮例', ['象', '验'], null],
    ['L16', 4, '三十六宫', ['数', '配'], 'GuaChangeLab'],
    ['L17', 4, '十二辟卦', ['变', '象'], 'MonthWheel'],
    ['L18', 4, '互卦：中四爻互出十六卦', ['变'], 'GuaChangeLab'],
    ['L19', 4, '八宫世应与纳甲干支', ['位', '配'], 'NayinTable'],
    ['L20', 4, '掷钱法：三枚铜钱起一卦', ['变', '验'], 'CoinToss'],
    ['L21', 5, '卦变：江永比朱子多推三卦', ['变'], 'GuaChangeLab'],
    ['L22', 5, '卦象：天文地理鸟兽草木', ['象'], null],
    ['L23', 5, '辨来知德"错综"二字之谬', ['象', '配'], null],
    ['L24', 6, '勾三股四弦五，与那张幂图', ['数', '位', '验'], 'GouguLab'],
    ['L25', 6, '河图五勾股与四率比例', ['数', '配'], 'RatioLab'],
    ['L26', 6, '理分中末线出河图中宫', ['数', '配', '验'], 'RatioLab'],
    ['L27', 7, '为什么江永不用三分损益', ['数'], null],
    ['L28', 7, '算律之法：用勾股开方算出十二律', ['数', '验'], 'LvCalculus'],
    ['L29', 7, '隔八相生与五音本数', ['变', '象'], 'TemperamentWheel'],
    ['L30', 7, '纳音：太玄数怎么推六十甲子', ['数', '配'], 'NayinTable'],
    ['L31', 8, '二十八宿为什么这样配七曜', ['位', '象'], 'StarMap'],
    ['L32', 8, '罗经三盘：正针、缝针、中针', ['位', '变'], 'Compass'],
    ['L33', 8, '净阴净阳与六十甲子排布', ['位', '配'], 'Compass'],
    ['L34', 8, '遁甲奇门与紫白洛书', ['变'], 'NineStar'],
    ['L35', 9, '纳甲：月体纳甲与先天变后天', ['配', '变'], 'NayinRing'],
    ['L36', 9, '六气配六子，与人身脉候', ['象', '配'], null],
    ['L37', 10, '江永的世界图景', ['象', '变'], null]
  ];

  var allLessons = LIST.map(function (r, i) {
    return {
      id: r[0],
      vol: r[1],
      title: r[2],
      layers: r[3],
      lab: r[4],
      order: i
    };
  });

  var byId = {};
  allLessons.forEach(function (l) { byId[l.id] = l; });

  /* 卷 → 课 */
  Object.keys(VOLUMES).forEach(function (v) {
    VOLUMES[v].lessons = allLessons.filter(function (l) { return l.vol === Number(v); });
    VOLUMES[v].count = VOLUMES[v].lessons.length;
  });

  /* 按层次索引，供第二条导航轴使用 */
  function byLayer(key) {
    return allLessons.filter(function (l) { return l.layers.indexOf(key) >= 0; });
  }

  function neighbors(id) {
    var i = byId[id] ? byId[id].order : -1;
    return {
      prev: i > 0 ? allLessons[i - 1] : null,
      next: i >= 0 && i < allLessons.length - 1 ? allLessons[i + 1] : null
    };
  }

  var api = {
    LAYERS: LAYERS,
    VOLUMES: VOLUMES,
    allLessons: allLessons,
    byId: byId,
    byLayer: byLayer,
    neighbors: neighbors,
    total: allLessons.length
  };

  global.HLJY = global.HLJY || {};
  global.HLJY.course = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
