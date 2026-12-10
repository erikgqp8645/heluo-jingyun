#!/usr/bin/env node
/* 数据与算法自检。先跑这个，再谈界面。
 *
 *   node tools/selftest.js
 *
 * 断言全部依《河洛精蕴》原文数字，不依记忆。
 */
'use strict';

const path = require('path');
const ROOT = path.join(__dirname, '..', 'assets', 'js');

require(path.join(ROOT, 'data', 'gua.js'));
require(path.join(ROOT, 'data', 'hetu-luoshu.js'));
require(path.join(ROOT, 'data', 'jiazi.js'));

const H = globalThis.HLJY;
const yarrow = require(path.join(ROOT, 'logic', 'yarrow.js'));
const bianzhan = require(path.join(ROOT, 'logic', 'bianzhan.js'));
const guachi = require(path.join(ROOT, 'logic', 'guachi.js'));
const nayin = require(path.join(ROOT, 'logic', 'nayin.js'));
const lv = require(path.join(ROOT, 'logic', 'lv.js'));

let passed = 0;
const failures = [];

function ok(cond, label, extra) {
  if (cond) { passed++; return; }
  failures.push(label + (extra ? '  → ' + extra : ''));
}

function eq(actual, expected, label) {
  ok(actual === expected, label, `期望 ${expected}，实得 ${actual}`);
}

function near(actual, expected, tol, label) {
  ok(Math.abs(actual - expected) <= tol, label, `期望 ≈${expected}，实得 ${actual}`);
}

/* ── 1. 六十四卦 ───────────────────────────────────────── */
(function () {
  const g = H.gua;
  eq(g.HEXAGRAMS.length, 64, '六十四卦数量');
  ok(new Set(g.HEXAGRAMS.map(h => h.bits)).size === 64, '六十四卦 bits 互不重复');
  ok(g.HEXAGRAMS.every(h => h.bits.length === 6), '六卦 bits 长度为六');

  /* 乾坤开篇，既济未济收尾 */
  eq(g.byId(1).name, '乾', '第一卦为乾');
  eq(g.byId(2).name, '坤', '第二卦为坤');
  eq(g.byId(63).name, '既济', '第六十三卦为既济');
  eq(g.byId(64).name, '未济', '第六十四卦为未济');

  eq(g.byId(1).bits, '111111', '乾六爻皆阳');
  eq(g.byId(2).bits, '000000', '坤六爻皆阴');
  /* 水雷屯：下震 100，上坎 010 */
  eq(g.byId(3).bits, '100010', '水雷屯的爻序');

  /* 上下卦还原 */
  ok(g.HEXAGRAMS.every(h => g.byTrigrams(h.lower, h.upper).bits === h.bits),
    '上下卦可还原为同一卦');

  /* 爻名 */
  eq(g.yaoName('111111', 0), '初九', '乾初爻称初九');
  eq(g.yaoName('000000', 0), '初六', '坤初爻称初六');
  eq(g.yaoName('111111', 5), '上九', '乾上爻称上九');
  eq(g.yaoName('111111', 1), '二九', '二爻阳称九');

  /* 先天数、后天数与八卦 */
  eq(g.TRIGRAMS.乾.xian, 1, '乾先天数一');
  eq(g.TRIGRAMS.坤.xian, 8, '坤先天数八');
  eq(g.TRIGRAMS.坎.hou, 1, '坎后天数一');
  eq(g.TRIGRAMS.离.hou, 9, '离后天数九');
})();

/* ── 2. 河图洛书 ───────────────────────────────────────── */
(function () {
  const t = H.tu;
  const tot = t.totals();
  eq(tot.hetu, 55, '河图总数十、五十五');
  eq(tot.luoshu, 45, '洛书总数四十五');

  const chk = t.checkLuoshu(t.LUOSHU_GRID);
  ok(chk.ok, '洛书纵横斜皆十五', JSON.stringify(chk.sums));
  eq(chk.sums.diagonals[0], 15, '洛书主对角线为十五');
  eq(chk.sums.diagonals[1], 15, '洛书副对角线为十五');

  /* 洛书只有标准解：全排列穷举 */
  let solutions = 0;
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  (function perm(arr, cur) {
    if (arr.length === 0) {
      const g = [cur.slice(0, 3), cur.slice(3, 6), cur.slice(6, 9)];
      if (t.checkLuoshu(g).ok) solutions++;
      return;
    }
    for (let i = 0; i < arr.length; i++) {
      const rest = arr.slice(0, i).concat(arr.slice(i + 1));
      perm(rest, cur.concat(arr[i]));
    }
  })(digits, []);
  eq(solutions, 8, '1-9 排法中恰有八种构成纵横十五（标准解及其旋转镜像）');

  /* 河图五组生成数 */
  eq(t.HETU_PAIRS.length, 5, '河图五组生成数');
  ok(t.HETU_PAIRS.every(p => p.cheng - p.sheng === 5), '河图成数减生数恒为五');
  eq(t.HETU_PAIRS.map(p => p.wuxing).join(''), '水火木金土', '河图五行次序（北南东西中）');

  /* 后天八卦在洛书上的数与卦对应 */
  const pair = { 1: '坎', 2: '坤', 3: '震', 4: '巽', 6: '乾', 7: '兑', 8: '艮', 9: '离' };
  ok(t.LUOSHU_CELLS.every(c => c.n === 5 || pair[c.n] === c.trigram),
    '洛书数配后天卦（一坎二坤三震四巽六乾七兑八艮九离）');

  /* 先天八卦对宫 */
  const xian = {};
  t.XIANTIAN.forEach(x => { xian[x.trigram] = x.dir; });
  eq(xian.乾, '南', '先天乾在南');
  eq(xian.坤, '北', '先天坤在北');
  eq(xian.离, '东', '先天离在东');
  eq(xian.坎, '西', '先天坎在西');
})();

/* ── 3. 揲蓍 ───────────────────────────────────────────── */
(function () {
  eq(yarrow.TOTAL, 50, '大衍之数五十');
  eq(yarrow.USED, 49, '其用四十有九');

  /* 一变挂扐只可能是五或九 */
  let bad1 = 0, seen1 = new Set();
  for (let i = 0; i < 20000; i++) {
    const c = yarrow.oneChange(49);
    seen1.add(c.guaqi);
    if (c.guaqi !== 5 && c.guaqi !== 9) bad1++;
    if (c.left + c.right !== 49) bad1++;
    if (c.remaining !== 49 - c.guaqi) bad1++;
  }
  eq(bad1, 0, '初变挂扐不五即九，且策数守恒');
  ok(seen1.size === 2 && seen1.has(5) && seen1.has(9), '初变两种挂扐都能出现');

  /* 二变三变挂扐只可能是四或八 */
  let bad2 = 0, seen2 = new Set();
  for (let i = 0; i < 20000; i++) {
    const c = yarrow.oneChange(44);
    seen2.add(c.guaqi);
    if (c.guaqi !== 4 && c.guaqi !== 8) bad2++;
  }
  for (let i = 0; i < 5000; i++) {
    const c = yarrow.oneChange(40);
    if (c.guaqi !== 4 && c.guaqi !== 8) bad2++;
  }
  eq(bad2, 0, '二变三变挂扐不四即八');
  ok(seen2.size === 2, '二变两种挂扐都能出现');

  /* 三变合计只有 13/17/21/25，过揲只有 36/32/28/24 */
  const guaqiSums = new Set(), guoYeSet = new Set(), values = new Set();
  for (let i = 0; i < 50000; i++) {
    const y = yarrow.oneYao();
    guaqiSums.add(y.guaqiSum);
    guoYeSet.add(y.guoYe);
    values.add(y.value);
  }
  eq([...guaqiSums].sort((a, b) => a - b).join(','), '13,17,21,25', '三变挂扐合计只落在十三、十七、二十一、二十五');
  eq([...guoYeSet].sort((a, b) => a - b).join(','), '24,28,32,36', '过揲只落在二十四、二十八、三十二、三十六');
  eq([...values].sort((a, b) => a - b).join(','), '6,7,8,9', '老少阴阳只为六七八九');

  /* 四象比例 3:7:5:3（即六十四中十二、二十八、二十、四） */
  const d = yarrow.distribution(200000);
  near(d.ratios[9], 3 / 16, 0.012, '老阳比例 ≈ 3/16');
  near(d.ratios[8], 7 / 16, 0.012, '少阴比例 ≈ 7/16');
  near(d.ratios[7], 5 / 16, 0.012, '少阳比例 ≈ 5/16');
  near(d.ratios[6], 1 / 16, 0.006, '老阴比例 ≈ 1/16');

  /* 六爻成卦：变爻只出现在老阳老阴 */
  let badH = 0;
  for (let i = 0; i < 3000; i++) {
    const h = yarrow.oneHexagram();
    if (h.benBits.length !== 6 || h.zhiBits.length !== 6) badH++;
    h.yaos.forEach((y, idx) => {
      const shouldMove = y.value === 9 || y.value === 6;
      if (y.moving !== shouldMove) badH++;
      if (y.moving && h.benBits[idx] === h.zhiBits[idx]) badH++;
      if (!y.moving && h.benBits[idx] !== h.zhiBits[idx]) badH++;
    });
    if (!H.gua.byBits(h.benBits) || !H.gua.byBits(h.zhiBits)) badH++;
  }
  eq(badH, 0, '十八变所得本卦与之卦皆为合法卦，变爻与老少阴阳一致');

  /* 挂扐判定 */
  eq(yarrow.classifyGuaqi(5, true).kind, '奇', '初变五为奇');
  eq(yarrow.classifyGuaqi(9, true).kind, '偶', '初变九为偶');
  eq(yarrow.classifyGuaqi(5, false).ok, false, '二变不可能是五');
})();

/* ── 4. 变占 ───────────────────────────────────────────── */
(function () {
  eq(bianzhan.totalCombinations(), 4096, '一卦可变六十四，六十四卦共四千九十六');

  /* 全部 4096 种情形都要给出占法 */
  let bad = 0;
  const byCount = new Array(7).fill(0);
  H.gua.HEXAGRAMS.forEach(h => {
    for (let mask = 0; mask < 64; mask++) {
      const moving = [];
      for (let i = 0; i < 6; i++) if (mask & (1 << i)) moving.push(i);
      const r = bianzhan.judge(h.bits, moving, H.gua);
      byCount[r.count]++;
      if (!r.rule || r.focus.length === 0) bad++;
      if (!H.gua.byBits(r.zhiBits)) bad++;
      if (r.count !== moving.length) bad++;
    }
  });
  eq(bad, 0, '四千零九十六种变占情形皆有占法');
  eq(byCount[0], 64, '零爻变六十四种');
  eq(byCount[1], 384, '一爻变三百八十四种');
  eq(byCount[2], 960, '二爻变九百六十种');
  eq(byCount[3], 1280, '三爻变一千二百八十种');
  eq(byCount[4], 960, '四爻变九百六十种');
  eq(byCount[5], 384, '五爻变三百八十四种');
  eq(byCount[6], 64, '六爻变六十四种');

  /* 三变中，含初爻的恰为十个组合（前十卦主贞） */
  let first10 = 0, last10 = 0;
  for (let mask = 0; mask < 64; mask++) {
    const moving = [];
    for (let i = 0; i < 6; i++) if (mask & (1 << i)) moving.push(i);
    if (moving.length !== 3) continue;
    if (moving.indexOf(0) >= 0) first10++; else last10++;
  }
  eq(first10, 10, '三爻变中含初爻者十种（前十卦）');
  eq(last10, 10, '三爻变中不含初爻者十种（后十卦）');

  /* 具体条文 */
  const h1 = bianzhan.judge('111111', [0], H.gua);
  ok(/一爻变/.test(h1.rule), '一爻变占变爻');

  const h0 = bianzhan.judge('111111', [], H.gua);
  eq(h0.zhen, '乾', '零变时内卦为贞');
  eq(h0.hui, '乾', '零变时外卦为悔');

  const h6 = bianzhan.judge('111111', [0, 1, 2, 3, 4, 5], H.gua);
  ok(/用九/.test(h6.rule), '乾六爻皆变占用九');
  const h6k = bianzhan.judge('000000', [0, 1, 2, 3, 4, 5], H.gua);
  ok(/用六/.test(h6k.rule), '坤六爻皆变占用六');

  const h4 = bianzhan.judge('101010', [0, 2, 3, 5], H.gua);
  eq(h4.focus[0].pos, 1, '四爻变以下不变爻为主');
})();

/* ── 5. 互卦错卦综卦 ───────────────────────────────────── */
(function () {
  /* 互卦必为合法卦 */
  ok(H.gua.HEXAGRAMS.every(h => !!H.gua.byBits(guachi.hu(h.bits))), '六十四卦的互卦皆为合法卦');

  /* 错卦、综卦互为对合 */
  ok(H.gua.HEXAGRAMS.every(h => guachi.cuo(guachi.cuo(h.bits)) === h.bits), '错卦两次复原');
  ok(H.gua.HEXAGRAMS.every(h => guachi.zong(guachi.zong(h.bits)) === h.bits), '综卦两次复原');

  /* 乾坤的错卦是坤乾；屯的综卦是蒙 */
  eq(H.gua.byBits(guachi.cuo('111111')).name, '坤', '乾的错卦为坤');
  eq(H.gua.byBits(guachi.zong('100010')).name, '蒙', '屯的综卦为蒙');

  /* 三十六宫 */
  const t = guachi.thirtySix();
  eq(t.gong, 36, '六十四卦合为三十六宫');
  eq(t.self.length, 8, '自相综者八卦（乾坤颐大过坎离中孚小过）');
  eq(t.self.map(h => h.name).sort().join(''), ['乾', '坤', '颐', '大过', '坎', '离', '中孚', '小过'].sort().join(''),
    '自相综的八卦名实相符');
  eq(t.pairs.length, 28, '其余五十六卦两两相偶，得二十八宫');
})();

/* ── 6. 纳音 ───────────────────────────────────────────── */
(function () {
  const j = H.jiazi;
  eq(j.JIAZI.length, 60, '六十甲子');
  eq(j.JIAZI[0], '甲子', '首为甲子');
  eq(j.JIAZI[59], '癸亥', '末为癸亥');
  eq(j.NAYIN_NAMES.length, 30, '纳音三十名');

  /* 太玄数逐条核对 */
  eq(j.TAIXUAN_ZHI['子'], 9, '子午九');
  eq(j.TAIXUAN_ZHI['亥'], 4, '巳亥四');
  eq(j.TAIXUAN_GAN['甲'], 9, '甲己九');
  eq(j.TAIXUAN_GAN['癸'], 5, '戊癸五');

  /* 甲子乙丑 = 9+9+8+8 = 34，取零得四，为金 */
  const e = nayin.explain('甲子');
  eq(e.sum, 34, '甲子乙丑太玄合数三十四');
  eq(e.remainder, 4, '三十四取零得四');
  eq(e.wuxing, '金', '四为金');

  /* 六十条纳音五行与名号逐条比对 */
  let mismatch = 0;
  j.JIAZI.forEach((gz, i) => {
    const w = nayin.wuxingOf(gz);
    const nameWuxing = j.NAYIN_NAMES[Math.floor(i / 2)].slice(-1);
    if (w.wuxing !== nameWuxing) mismatch++;
    if (w.name !== j.NAYIN_NAMES[Math.floor(i / 2)]) mismatch++;
  });
  eq(mismatch, 0, '六十甲子纳音五行与传世名号逐条相合');

  /* 名号抽查，防表格串行 */
  eq(j.NAYIN_NAMES[0], '海中金', '甲子乙丑海中金');
  eq(j.NAYIN_NAMES[1], '炉中火', '丙寅丁卯炉中火');
  eq(j.NAYIN_NAMES[29], '大海水', '壬戌癸亥大海水');
  eq(nayin.wuxingOf('丙寅').wuxing, '火', '丙寅丁卯为火');
  eq(nayin.wuxingOf('壬戌').wuxing, '水', '壬戌癸亥为水');
})();

/* ── 7. 八宫纳甲与六亲 ─────────────────────────────────── */
(function () {
  const j = H.jiazi;
  eq(j.BA_GONG.length, 8, '八宫');
  eq(j.BA_GONG.map(g => g.gong).join(''), '乾坎艮震巽离坤兑', '八宫次序');

  /* 每宫十二支，皆为合法干支；阳宫顺行、阴宫逆行，每隔一位 */
  let bad = 0;
  j.BA_GONG.forEach(g => {
    const all = g.inner.concat(g.outer);
    if (all.length !== 6) bad++;
    all.forEach(gz => { if (j.JIAZI.indexOf(gz) < 0) bad++; });
    const zhi = all.map(x => j.DIZHI.indexOf(x[1]));
    const step = g.yin ? 10 : 2; /* 逆行即减二，模十二写作加十 */
    for (let i = 1; i < 3; i++) if ((zhi[i] - zhi[i - 1] + 12) % 12 !== step) bad++;
    for (let i = 4; i < 6; i++) if ((zhi[i] - zhi[i - 1] + 12) % 12 !== step) bad++;
  });
  eq(bad, 0, '八宫各六爻地支皆合法，阳宫顺行阴宫逆行且各隔一位');

  /* 乾宫内卦甲子甲寅甲辰、外卦壬午壬申壬戌 */
  eq(j.gongZhi('乾', false).join(','), '甲子,甲寅,甲辰', '乾内卦纳甲子甲寅甲辰');
  eq(j.gongZhi('乾', true).join(','), '壬午,壬申,壬戌', '乾外卦纳壬午壬申壬戌');
  eq(j.gongZhi('坤', false).join(','), '乙未,乙巳,乙卯', '坤内卦纳乙未乙巳乙卯');

  /* 六亲：每宫五行俱全各一 */
  let liuqinBad = 0;
  Object.keys(j.LIUQIN_BY_GONG).forEach(gong => {
    const table = j.LIUQIN_BY_GONG[gong];
    const kinds = Object.values(table).sort().join(',');
    if (kinds !== ['父母', '兄弟', '子孙', '妻财', '官鬼'].sort().join(',')) liuqinBad++;
    if (Object.keys(table).length !== 5) liuqinBad++;
  });
  eq(liuqinBad, 0, '八宫六亲五行俱全');
  eq(j.LIUQIN_BY_GONG['乾']['金'], '兄弟', '乾宫金为兄弟');
  eq(j.LIUQIN_BY_GONG['坎']['金'], '父母', '坎宫金为父母');
})();

/* ── 8. 十二律与隔八相生 ───────────────────────────────── */
(function () {
  const j = H.jiazi;
  eq(j.SHIER_LV.length, 12, '十二律');
  eq(j.SHIER_LV.map(l => l.name).join(''),
    '黄钟大吕太蔟夹钟姑洗仲吕蕤宾林钟夷则南吕无射应钟', '十二律名与次序');

  /* 隔八相生十二步回到黄钟 */
  eq(j.LV_SEQUENCE.length, 13, '隔八相生十三步（含回归）');
  eq(j.LV_SEQUENCE[0], '黄钟', '自黄钟始');
  eq(j.LV_SEQUENCE[12], '黄钟', '十二步复归黄钟');
  eq(new Set(j.LV_SEQUENCE.slice(0, 12)).size, 12, '十二步遍历十二律不重复');
  eq(j.LV_SEQUENCE[1], '林钟', '黄钟下生林钟');
  eq(j.LV_SEQUENCE[6], '蕤宾', '第七步至蕤宾');

  /* 五音本数 */
  eq(j.WUYIN.map(w => w.name + w.num).join(''), '宫5商9角8徵7羽6', '河图五音本数宫五商九角八徵七羽六');
})();

/* ── 9. 算律 ───────────────────────────────────────────── */
(function () {
  near(lv.RUI_BIN, 1.41421356, 1e-8, '蕤宾倍律 √2 = 一·四一四二一三五六');
  near(lv.NAN_LV, 1.18920712, 1e-8, '南吕倍律 = 一·一八九二〇七一二');
  near(lv.YING_ZHONG, 1.05946309, 1e-8, '应钟倍律 = 一·〇五九四六三〇九');

  /* 三次开方正是十二平均律的半音比 */
  near(Math.pow(lv.YING_ZHONG, 12), 2, 1e-9, '应钟倍律十二次方恰为二');
  near(1 / lv.SEMITONE_DOWN, lv.YING_ZHONG, 1e-12, '半音因子的倒数为应钟倍律');

  /* 十二律管长逐次递减；应钟为十一半音，故略长于黄钟之半 */
  const lens = lv.lengths();
  eq(lens.length, 12, '十二律管长');
  near(lens[0].length, 20, 1e-9, '黄钟倍律二十寸');
  near(lens[11].length, 10.5946, 1e-4, '应钟倍律十寸零五分九厘（十一半音，未到半数）');
  let mono = true;
  for (let i = 1; i < lens.length; i++) if (!(lens[i].length < lens[i - 1].length)) mono = false;
  ok(mono, '十二律管长依次递减');

  /* 与现代平均律零偏差（本就是同一算法） */
  ok(lv.centDeviation().every(c => Math.abs(c.cents) < 1e-6), '本算法即十二平均律，音分偏差为零');

  /* 三分损益回不到九寸 */
  const sf = lv.sanfenSunyi();
  eq(sf.steps.length, 12, '三分损益十二律');
  near(sf.steps[1].length, 6, 1e-9, '黄钟九寸下生林钟六寸');
  near(sf.steps[2].length, 8, 1e-9, '林钟六寸上生太蔟八寸');
  ok(sf.backToHuangzhong < 9, '三分损益至仲吕再生黄钟，得数不足九寸');
  near(sf.backToHuangzhong, 8.8789, 1e-3, '所生黄钟约八寸八分八厘');
})();

/* ── 10. 二十四山、罗经、二十八宿、九星 ────────────────── */
(function () {
  const j = H.jiazi;
  eq(j.SHAN24.length, 24, '二十四山');
  eq(j.SHAN24.map(s => s.deg).join(','), Array.from({ length: 24 }, (_, i) => i * 15).join(','),
    '二十四山每山十五度，自子零度起');
  eq(j.SHAN24[0].name, '子', '首山为子（正北）');
  eq(j.SHAN24[12].name, '午', '第十三山为午（正南一八〇度）');

  /* 净阴净阳：乾坤坎离为阳，艮兑震巽为阴 */
  const yangGua = ['乾', '坤', '坎', '离'];
  let yinYangBad = 0;
  j.SHAN24.forEach(s => {
    const expected = yangGua.indexOf(s.gua) >= 0 ? '阳' : '阴';
    if (s.yinYang !== expected) yinYangBad++;
  });
  eq(yinYangBad, 0, '二十四山净阴净阳与乾坤坎离为阳相符');
  eq(j.SHAN24.filter(s => s.yinYang === '阳').length, 12, '阴阳各十二山');

  /* 三盘偏角 */
  eq(j.LUOJING_PLATES.length, 3, '罗经三盘');
  eq(j.LUOJING_PLATES[0].offset, 0, '正针不偏');
  eq(j.LUOJING_PLATES[1].offset, -7.5, '缝针差半位（七点五度）');
  eq(j.LUOJING_PLATES[2].offset, 7.5, '中针偏七点五度');

  /* 二十八宿：四方各七，七曜各四 */
  eq(j.XIU28.length, 4, '二十八宿分四方');
  ok(j.XIU28.every(f => f.xiu.length === 7), '每方七宿');
  const yaoCount = {};
  j.XIU28.forEach(f => f.xiu.forEach(x => { yaoCount[x[1]] = (yaoCount[x[1]] || 0) + 1; }));
  eq(Object.keys(yaoCount).sort().join(''), ['木', '金', '土', '日', '月', '火', '水'].sort().join(''), '七曜皆备');
  ok(Object.values(yaoCount).every(c => c === 4), '七曜各领四宿');
  /* 木金土居前、日月居中、火水居后 */
  ok(j.XIU28.every(f => f.xiu.slice(0, 3).map(x => x[1]).join('') === '木金土'), '四方前三宿皆木金土');
  ok(j.XIU28.every(f => f.xiu.slice(3, 5).map(x => x[1]).join('') === '日月'), '四方中二宿皆日月');
  ok(j.XIU28.every(f => f.xiu.slice(5).map(x => x[1]).join('') === '火水'), '四方末二宿皆火水');

  /* 九星飞布：九宫遍历不重复 */
  eq(j.FLY_ORDER.length, 9, '九宫飞布九步');
  eq(new Set(j.FLY_ORDER).size, 9, '九宫飞布遍历九宫不重复');
  eq(j.NINE_STARS.length, 9, '九星');
  eq(j.NINE_STARS[0].name, '一白', '首星一白');
  eq(j.NINE_STARS[8].name, '九紫', '末星九紫');
})();

/* ── 汇总 ──────────────────────────────────────────────── */
const total = passed + failures.length;
if (failures.length === 0) {
  console.log(`\n  全部通过：${passed} 项断言\n`);
  process.exit(0);
} else {
  console.log(`\n  通过 ${passed} / ${total}，失败 ${failures.length} 项：\n`);
  failures.forEach(f => console.log('   ✗ ' + f));
  console.log('');
  process.exit(1);
}
