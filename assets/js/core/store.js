/* 进度存储
 *
 * 键名 hljy.v1。Safari 等在 file:// 下会拒绝 localStorage，
 * 所以这里做能力探测：不可用时退回内存存储，并让界面给出提示，
 * 同时仍允许导出/导入 JSON 兜底。
 */
(function (global) {
  'use strict';

  var KEY = 'hljy.v1';
  var canPersist = true;

  try {
    var probe = '__hljy_probe__';
    global.localStorage.setItem(probe, '1');
    global.localStorage.removeItem(probe);
  } catch (e) {
    canPersist = false;
  }

  var memory = null; /* 降级时的内存副本 */

  var LEVELS = [
    { name: '童生', at: 0 },
    { name: '秀才', at: 180 },
    { name: '举人', at: 450 },
    { name: '贡士', at: 900 },
    { name: '进士', at: 1500 },
    { name: '探花', at: 2200 },
    { name: '榜眼', at: 2700 },
    { name: '状元', at: 3200 }
  ];

  /* 每卷一枚徽章 */
  var BADGES = [
    { id: 'vol1', vol: 1, name: '图书之始', desc: '读完卷一：河图洛书的来历与结构' },
    { id: 'vol2', vol: 2, name: '先后之序', desc: '读完卷二：先天如何变后天' },
    { id: 'vol3', vol: 3, name: '蓍策之灵', desc: '读完卷三：亲手摇出第一卦' },
    { id: 'vol4', vol: 4, name: '卦画之蕴', desc: '读完卷四：互卦、八宫与纳甲' },
    { id: 'vol5', vol: 5, name: '变象之辨', desc: '读完卷五：卦变与卦象' },
    { id: 'vol6', vol: 6, name: '数理之巧', desc: '读完卷六：勾股与中末线' },
    { id: 'vol7', vol: 7, name: '律吕之和', desc: '读完卷七：开方求十二律' },
    { id: 'vol8', vol: 8, name: '天地之象', desc: '读完卷八：二十八宿与罗经' },
    { id: 'vol9', vol: 9, name: '纳甲人身', desc: '读完卷九：纳甲与六气' },
    { id: 'all', vol: 0, name: '河洛全图', desc: '九卷俱通，河洛全图点亮' }
  ];

  function blank() {
    return {
      version: 1,
      lessons: {},
      xp: 0,
      badges: [],
      wrongPool: [],
      streak: { lastDay: '', days: 0, best: 0 },
      daily: { date: '', done: false },
      settings: { reduceMotion: false },
      createdAt: todayKey()
    };
  }

  var state = load();

  function load() {
    var raw = null;
    try {
      raw = canPersist ? global.localStorage.getItem(KEY) : memory;
    } catch (e) { raw = null; }
    if (!raw) return blank();
    try {
      var d = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return migrate(d);
    } catch (e) {
      return blank();
    }
  }

  /* 补齐缺字段，容忍旧版本数据 */
  function migrate(d) {
    var b = blank();
    Object.keys(b).forEach(function (k) {
      if (d[k] === undefined) d[k] = b[k];
    });
    if (!d.streak) d.streak = b.streak;
    if (!d.daily) d.daily = b.daily;
    if (!d.settings) d.settings = b.settings;
    if (!Array.isArray(d.wrongPool)) d.wrongPool = [];
    if (!Array.isArray(d.badges)) d.badges = [];
    return d;
  }

  function save() {
    var payload = JSON.stringify(state);
    if (!canPersist) { memory = payload; return; }
    try {
      global.localStorage.setItem(KEY, payload);
    } catch (e) {
      canPersist = false;
      memory = payload;
    }
  }

  function todayKey(d) {
    var t = d || new Date();
    var m = String(t.getMonth() + 1).padStart(2, '0');
    var day = String(t.getDate()).padStart(2, '0');
    return t.getFullYear() + '-' + m + '-' + day;
  }

  function daysBetween(a, b) {
    var da = new Date(a + 'T00:00:00');
    var db = new Date(b + 'T00:00:00');
    return Math.round((db - da) / 86400000);
  }

  /* ── 修为 ───────────────────────────────────────── */

  function level() {
    var xp = state.xp;
    var cur = LEVELS[0], next = null;
    for (var i = 0; i < LEVELS.length; i++) {
      if (xp >= LEVELS[i].at) cur = LEVELS[i];
      else { next = LEVELS[i]; break; }
    }
    var base = cur.at;
    var span = next ? next.at - base : 1;
    return {
      name: cur.name,
      index: LEVELS.indexOf(cur),
      xp: xp,
      next: next ? next.name : null,
      nextAt: next ? next.at : null,
      progress: next ? Math.min(1, (xp - base) / span) : 1,
      toNext: next ? next.at - xp : 0
    };
  }

  function addXp(n) {
    state.xp = Math.max(0, state.xp + n);
    save();
    return state.xp;
  }

  /* ── 上课与星级 ─────────────────────────────────── */

  /**
   * 记录一次练习结果。
   * @returns {{stars:number, gained:number, improved:boolean}}
   */
  function recordLesson(lessonId, correct, total) {
    var rate = total > 0 ? correct / total : 0;
    var stars = rate >= 0.999 ? 3 : rate >= 0.8 ? 2 : rate >= 0.6 ? 1 : 0;
    var prev = state.lessons[lessonId];
    var best = prev ? Math.max(prev.stars, stars) : stars;
    var improved = !prev || stars > prev.stars;

    state.lessons[lessonId] = {
      done: best > 0 || (prev && prev.done) || rate > 0,
      stars: best,
      best: Math.max(prev ? prev.best : 0, Math.round(rate * 100)),
      at: todayKey()
    };

    /* 只有拿到更高星级才补发差额经验，避免刷分 */
    var gained = 0;
    if (!prev) gained = 15 + stars * 20;
    else if (stars > prev.stars) gained = (stars - prev.stars) * 20;
    if (gained) state.xp += gained;

    touchStreak();
    save();
    return { stars: stars, gained: gained, improved: improved };
  }

  function lessonState(lessonId) {
    return state.lessons[lessonId] || null;
  }

  function isDone(lessonId) {
    var s = state.lessons[lessonId];
    return !!(s && s.done);
  }

  function starsOf(lessonId) {
    var s = state.lessons[lessonId];
    return s ? s.stars : 0;
  }

  /* ── 连胜 ───────────────────────────────────────── */

  function touchStreak() {
    var today = todayKey();
    var st = state.streak;
    if (st.lastDay === today) return;
    if (!st.lastDay) {
      st.days = 1;
    } else {
      var gap = daysBetween(st.lastDay, today);
      st.days = gap === 1 ? st.days + 1 : 1;
    }
    st.lastDay = today;
    st.best = Math.max(st.best, st.days);
  }

  /* ── 每日一练 ───────────────────────────────────── */

  function dailyDone() { return state.daily.date === todayKey() && state.daily.done; }

  function markDaily() {
    state.daily = { date: todayKey(), done: true };
    touchStreak();
    state.xp += 12;
    save();
  }

  /* ── 错题池 ─────────────────────────────────────── */

  function addWrong(qid, lessonId) {
    var hit = null;
    for (var i = 0; i < state.wrongPool.length; i++) {
      if (state.wrongPool[i].qid === qid) { hit = state.wrongPool[i]; break; }
    }
    if (hit) {
      hit.wrong += 1;
      hit.at = todayKey();
    } else {
      state.wrongPool.push({ qid: qid, lessonId: lessonId, wrong: 1, at: todayKey() });
    }
    save();
  }

  function removeWrong(qid) {
    state.wrongPool = state.wrongPool.filter(function (w) { return w.qid !== qid; });
    save();
  }

  function wrongPool() { return state.wrongPool.slice(); }

  /* ── 徽章 ───────────────────────────────────────── */

  function awardBadge(id) {
    if (state.badges.indexOf(id) >= 0) return false;
    state.badges.push(id);
    state.xp += 40;
    save();
    return true;
  }

  function hasBadge(id) { return state.badges.indexOf(id) >= 0; }

  function badgeDefs() { return BADGES.slice(); }

  /* 依课程进度补发徽章，返回新得的徽章数组。course 传的是 HLJY.course 这个门面对象 */
  function checkBadges(course) {
    var gained = [];
    if (!course || !course.VOLUMES || !course.allLessons) return gained;

    Object.keys(course.VOLUMES).forEach(function (v) {
      var vol = course.VOLUMES[v];
      if (!vol.lessons.length) return;
      var all = vol.lessons.every(function (l) { return isDone(l.id); });
      if (!all) return;
      var def = BADGES.filter(function (b) { return b.vol === Number(v); })[0];
      if (def && awardBadge(def.id)) gained.push(def);
    });

    var allDone = course.allLessons.every(function (l) { return isDone(l.id); });
    if (allDone) {
      var allDef = BADGES.filter(function (b) { return b.id === 'all'; })[0];
      if (allDef && awardBadge(allDef.id)) gained.push(allDef);
    }
    return gained;
  }

  /* ── 导入导出 ───────────────────────────────────── */

  function exportJson() {
    return JSON.stringify(state, null, 2);
  }

  function importJson(text) {
    var d = JSON.parse(text);
    if (typeof d !== 'object' || d === null) throw new Error('不是有效的进度文件');
    if (d.version !== 1) throw new Error('进度文件版本不符');
    state = migrate(d);
    save();
    return true;
  }

  function reset() {
    state = blank();
    save();
  }

  /* ── 统计 ───────────────────────────────────────── */

  function summary(course) {
    var total = course ? course.allLessons.length : 0;
    var done = 0, stars = 0, maxStars = total * 3;
    if (course) {
      course.allLessons.forEach(function (l) {
        if (isDone(l.id)) done++;
        stars += starsOf(l.id);
      });
    }
    return {
      total: total,
      done: done,
      stars: stars,
      maxStars: maxStars,
      rate: total ? done / total : 0,
      xp: state.xp,
      level: level(),
      streak: state.streak,
      dailyDone: dailyDone(),
      wrong: state.wrongPool.length,
      badges: state.badges.length
    };
  }

  var api = {
    KEY: KEY,
    LEVELS: LEVELS,
    BADGES: BADGES,
    canPersist: function () { return canPersist; },
    state: function () { return state; },
    save: save,
    todayKey: todayKey,
    level: level,
    addXp: addXp,
    recordLesson: recordLesson,
    lessonState: lessonState,
    isDone: isDone,
    starsOf: starsOf,
    dailyDone: dailyDone,
    markDaily: markDaily,
    addWrong: addWrong,
    removeWrong: removeWrong,
    wrongPool: wrongPool,
    awardBadge: awardBadge,
    hasBadge: hasBadge,
    badgeDefs: badgeDefs,
    checkBadges: checkBadges,
    exportJson: exportJson,
    importJson: importJson,
    reset: reset,
    summary: summary
  };

  global.HLJY = global.HLJY || {};
  global.HLJY.store = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
