/* 装配：路由、首页、课程页、卷页、工具、进度 */
(function (global) {
  'use strict';
  var el = global.HLJY.dom.el;
  var router = global.HLJY.router;
  var store = global.HLJY.store;
  var course = global.HLJY.course;
  var lessons = global.HLJY.lessons || {};
  var quizBank = global.HLJY.quiz || {};

  /* ── 通用 ───────────────────────────────────────── */

  function toast(msg) {
    var t = document.querySelector('.toast');
    if (!t) { t = el('div.toast'); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('show'); }, 2400);
  }

  function starMark(n) {
    return el('span.stars', {
      html: [0, 1, 2].map(function (i) {
        return '<i class="' + (i < n ? 'on' : '') + '">★</i>';
      }).join('')
    });
  }

  function pageHead(kicker, title, lede) {
    return el('div.page-head', {}, [
      kicker ? el('div.kicker', { text: kicker }) : null,
      el('h1', { text: title }),
      lede ? el('div.lede', { text: lede }) : null
    ]);
  }

  /* ── 页头修为条 ─────────────────────────────────── */

  function paintRank() {
    var box = document.getElementById('rankBox');
    if (!box) return;
    var lv = store.level();
    box.innerHTML = '';
    box.appendChild(el('span.lv', { text: lv.name }));
    box.appendChild(el('span.meter', {}, [el('i', { style: { width: (lv.progress * 100) + '%' } })]));
    box.appendChild(el('span.xp', { text: lv.xp + ' 文' }));
    box.title = lv.next ? ('距 ' + lv.next + ' 还差 ' + lv.toNext) : '已至顶阶';
  }

  /* ── 首页 ───────────────────────────────────────── */

  function renderHome(root) {
    var sum = store.summary(course);
    var wrap = el('div.wrap');

    var hero = el('div.hero');
    var left = el('div');
    left.appendChild(el('div', {
      style: { fontSize: '.74rem', letterSpacing: '.3em', color: 'var(--gold)', marginBottom: '14px' },
      text: '清 · 江永 原著'
    }));
    left.appendChild(el('h1', { html: '河洛<em>精蕴</em>' }));
    left.appendChild(el('div', { class: 'sub', text: '从一张点阵图，推出八卦、蓍策、律吕与万物' }));
    left.appendChild(el('p', {
      class: 'lede',
      text: '九卷书，三十八课。每一课都能动手：摇一卦真的揲蓍，九宫真的拖，律管真的开方算。进度存在本机，随时接着学。'
    }));

    var actions = el('div.hero-actions');
    var nextLesson = course.allLessons.filter(function (l) { return !store.isDone(l.id); })[0];
    var startBtn = el('button.btn.primary', { text: sum.done ? '继续学习' : '开始第一课' });
    startBtn.addEventListener('click', function () {
      router.go('/lesson/' + (nextLesson ? nextLesson.id : 'L00'));
    });
    var dailyBtn = el('button.btn.ghost', {
      text: sum.dailyDone ? '今日已练' : '今日一练'
    });
    dailyBtn.addEventListener('click', function () { router.go('/daily'); });
    actions.appendChild(startBtn);
    actions.appendChild(dailyBtn);
    left.appendChild(actions);
    hero.appendChild(left);
    hero.appendChild(buildRing(sum.rate));

    wrap.appendChild(hero);

    /* 六层框架 */
    var strip = el('div.layers-strip');
    course.LAYERS.forEach(function (l) {
      var count = course.byLayer(l.key).length;
      var chip = el('button.layer-chip', { title: l.desc }, [
        el('b', { text: l.key }),
        el('span', { text: l.desc }),
        el('span.cnt', { text: count + ' 课' })
      ]);
      chip.addEventListener('click', function () { router.go('/layer/' + l.key); });
      strip.appendChild(chip);
    });
    wrap.appendChild(strip);

    /* 卷卡片 */
    var titleRow = el('div', {
      style: { display: 'flex', alignItems: 'baseline', gap: '14px', marginBottom: '18px' }
    }, [
      el('h2', { text: '九卷' }),
      el('span', { style: { fontSize: '.8rem', color: 'var(--faint)' }, text: '内篇三卷为精，外篇六卷为蕴' })
    ]);
    wrap.appendChild(titleRow);

    var grid = el('div.vol-grid');
    Object.keys(course.VOLUMES).forEach(function (k) {
      var v = course.VOLUMES[k];
      if (!v.lessons.length) return;
      var done = v.lessons.filter(function (l) { return store.isDone(l.id); }).length;
      var card = el('a.vol-card', { href: '#/vol/' + k });
      card.appendChild(el('div.no', { text: v.id === 0 || v.id === 10 ? '卷外' : '卷之' + ['一', '二', '三', '四', '五', '六', '七', '八', '九'][v.id - 1] }));
      card.appendChild(el('h3', { text: v.name.replace(/^卷[一二三四五六七八九] · /, '') }));
      card.appendChild(el('div.desc', { text: v.desc }));
      card.appendChild(el('div.meta', {}, [
        el('span', { text: v.count + ' 课' }),
        el('span', {
          class: done === v.count ? 'done-badge' : '',
          text: done === v.count ? '已通' : done + ' / ' + v.count
        })
      ]));
      grid.appendChild(card);
    });
    wrap.appendChild(grid);

    root.appendChild(wrap);
  }

  function buildRing(rate) {
    var box = el('div.ring-wrap');
    var size = 168, r = 70, c = 2 * Math.PI * r;
    var svgWrap = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgWrap.setAttribute('width', size);
    svgWrap.setAttribute('height', size);
    svgWrap.setAttribute('viewBox', '0 0 ' + size + ' ' + size);
    svgWrap.innerHTML =
      '<defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">'
      + '<stop offset="0%" stop-color="#c9a227"/><stop offset="100%" stop-color="#6fd3c7"/></linearGradient></defs>'
      + '<circle class="track" cx="84" cy="84" r="' + r + '" fill="none" stroke-width="6"/>'
      + '<circle class="fill" cx="84" cy="84" r="' + r + '" fill="none" stroke-width="6" '
      + 'stroke-dasharray="' + c + '" stroke-dashoffset="' + (c * (1 - rate)) + '"/>';
    box.appendChild(svgWrap);
    box.appendChild(el('div.ring-label', {}, [
      el('b', { text: Math.round(rate * 100) + '%' }),
      el('small', { text: '全站进度' })
    ]));
    return box;
  }

  /* ── 卷页 ───────────────────────────────────────── */

  function renderVolume(root, params) {
    var v = course.VOLUMES[params.n];
    if (!v) { router.go('/'); return; }
    var wrap = el('div.wrap');
    wrap.appendChild(el('div.crumbs', {}, [
      el('a', { href: '#/', text: '首页' }),
      el('span.sep', { text: '/' }),
      el('span', { text: v.name })
    ]));
    wrap.appendChild(pageHead(v.sub, v.name.replace(/^卷[一二三四五六七八九] · /, ''), v.desc));

    var list = el('div.lesson-list');
    v.lessons.forEach(function (l, i) {
      var done = store.isDone(l.id);
      var row = el('a.lesson-row' + (done ? '.done' : ''), { href: '#/lesson/' + l.id }, [
        el('span.idx', { text: String(i + 1).padStart(2, '0') }),
        el('span.title', { text: l.title }),
        starMark(store.starsOf(l.id))
      ]);
      list.appendChild(row);
    });
    wrap.appendChild(list);

    var nb = v.lessons.length ? v.lessons[0] : null;
    if (nb) {
      var btn = el('button.btn.primary', { text: '从第一课开始', style: { marginTop: '26px' } });
      btn.addEventListener('click', function () { router.go('/lesson/' + nb.id); });
      wrap.appendChild(btn);
    }
    root.appendChild(wrap);
  }

  /* ── 按层次 ─────────────────────────────────────── */

  function renderLayer(root, params) {
    var key = decodeURIComponent(params.key);
    var def = course.LAYERS.filter(function (l) { return l.key === key; })[0];
    var list = course.byLayer(key);
    var wrap = el('div.wrap');
    wrap.appendChild(el('div.crumbs', {}, [
      el('a', { href: '#/', text: '首页' }),
      el('span.sep', { text: '/' }),
      el('span', { text: '按层次' })
    ]));
    wrap.appendChild(pageHead('数 · 位 · 配 · 变 · 象 · 验', key + '：' + (def ? def.desc : ''),
      '横着读：把九卷里所有讲「' + key + '」的课拉到一起。'));
    var grid = el('div.lesson-list');
    list.forEach(function (l) {
      var done = store.isDone(l.id);
      var row = el('a.lesson-row' + (done ? '.done' : ''), { href: '#/lesson/' + l.id }, [
        el('span.idx', { text: l.id }),
        el('span.title', { text: l.title }),
        el('span', { style: { fontSize: '.7rem', color: 'var(--faint)' }, text: course.VOLUMES[l.vol].name }),
        starMark(store.starsOf(l.id))
      ]);
      grid.appendChild(row);
    });
    wrap.appendChild(grid);
    root.appendChild(wrap);
  }

  /* ── 课程页 ─────────────────────────────────────── */

  function renderLesson(root, params) {
    var meta = course.byId[params.id];
    var data = lessons[params.id];
    if (!meta) { router.go('/'); return; }

    var wrap = el('div.narrow');
    var vol = course.VOLUMES[meta.vol];

    wrap.appendChild(el('div.crumbs', {}, [
      el('a', { href: '#/', text: '首页' }),
      el('span.sep', { text: '/' }),
      el('a', { href: '#/vol/' + meta.vol, text: vol.name }),
      el('span.sep', { text: '/' }),
      el('span', { text: meta.id })
    ]));

    var head = el('div.lesson-head');
    var tags = el('div.tagrow');
    tags.appendChild(el('span.tag.gold', { text: meta.layers.join(' · ') }));
    if (meta.lab) tags.appendChild(el('span.tag.jade', { text: '含实验室' }));
    var st = store.starsOf(meta.id);
    if (st) tags.appendChild(el('span.tag', {}, [starMark(st)]));
    head.appendChild(tags);
    head.appendChild(el('h1', { text: meta.title }));
    if (data && data.hook) head.appendChild(el('div.hook', { text: data.hook }));
    wrap.appendChild(head);

    if (!data) {
      wrap.appendChild(el('div.empty', { html: '<span class="icon">·</span>这一课的内容还在写。' }));
      root.appendChild(wrap);
      return;
    }

    (data.body || []).forEach(function (sec) {
      var s = el('section.layer-sec');
      s.appendChild(el('header', {}, [
        el('span.lname', { text: sec.layer }),
        sec.title ? el('span.lsub', { text: sec.title }) : null
      ]));
      s.appendChild(el('div.body', { html: sec.html }));
      wrap.appendChild(s);
    });

    /* 实验室 */
    var labId = (data.lab || meta.lab);
    if (labId && global.HLJY.labs[labId]) {
      var labDef = global.HLJY.labs[labId];
      var lab = el('div.lab');
      var lh = el('header', {}, [
        el('span.lab-tag', { text: '实验' }),
        el('h3', { text: labDef.meta.title }),
        el('span.hint', { text: labDef.meta.hint })
      ]);
      lab.appendChild(lh);
      var labBody = el('div.lab-body');
      lab.appendChild(labBody);
      wrap.appendChild(lab);
      try {
        labDef.mount(labBody, lessonLabOpts(meta.id));
      } catch (e) {
        console.error(e);
        labBody.appendChild(el('div.empty', { text: '这个实验室没能加载。' }));
      }
    }

    /* 闯关 */
    var qs = quizBank[meta.id];
    if (qs && qs.length) {
      var quizHost = el('div');
      wrap.appendChild(quizHost);
      global.HLJY.quizEngine.run(quizHost, qs, {
        lessonId: meta.id,
        onDone: function () {
          paintRank();
          toast('进度已保存');
        }
      });
    }

    /* 原文 */
    if (data.yuanwen) {
      var det = el('details.yuanwen');
      det.appendChild(el('summary', { text: '原文对照' }));
      var txt = el('div.text');
      data.yuanwen.split('\n').forEach(function (p) {
        if (p.trim()) txt.appendChild(el('p', { text: p }));
      });
      det.appendChild(txt);
      wrap.appendChild(det);
    }

    /* 上下课 */
    var nb = course.neighbors(meta.id);
    var nav = el('div.lesson-nav');
    if (nb.prev) {
      nav.appendChild(el('a.prev', { href: '#/lesson/' + nb.prev.id }, [
        el('small', { text: '上一课' }),
        el('span', { text: nb.prev.title })
      ]));
    } else {
      nav.appendChild(el('div'));
    }
    if (nb.next) {
      nav.appendChild(el('a.next', { href: '#/lesson/' + nb.next.id }, [
        el('small', { text: '下一课' }),
        el('span', { text: nb.next.title })
      ]));
    }
    wrap.appendChild(nav);

    root.appendChild(wrap);
  }

  /* 某些课要预先切到实验室的某个模式 */
  function lessonLabOpts(id) {
    switch (id) {
      case 'L13': return { mode: 'stats' };
      case 'L33': return { mode: 'yinyang' };
      case 'L19': return { mode: 'najia' };
      case 'L26': return { mode: 'golden' };
      default: return {};
    }
  }

  /* ── 工具箱 ─────────────────────────────────────── */

  function renderLabs(root) {
    var wrap = el('div.wrap');
    wrap.appendChild(pageHead('实验室', '工具箱', '所有交互组件都在这里。课程里用到的，这里都能单独玩。'));

    var ids = Object.keys(global.HLJY.labs);
    var grid = el('div', { style: { display: 'grid', gap: '16px' } });
    ids.forEach(function (id) {
      var def = global.HLJY.labs[id];
      var box = el('div.lab');
      box.appendChild(el('header', {}, [
        el('span.lab-tag', { text: '实验' }),
        el('h3', { text: def.meta.title }),
        el('span.hint', { text: def.meta.hint })
      ]));
      var bodyEl = el('div.lab-body');
      box.appendChild(bodyEl);
      grid.appendChild(box);
      setTimeout(function () {
        try { def.mount(bodyEl, {}); }
        catch (e) { console.error(id, e); bodyEl.appendChild(el('div.empty', { text: '加载失败：' + id })); }
      }, 0);
    });
    wrap.appendChild(grid);
    root.appendChild(wrap);
  }

  /* ── 进度页 ─────────────────────────────────────── */

  function renderProgress(root) {
    var sum = store.summary(course);
    var wrap = el('div.wrap');
    wrap.appendChild(pageHead('进度', '修为与进度', '一切存在本机，不上传。可导出成文件备份。'));

    var stats = el('div.stat-grid');
    [['已学', sum.done + ' / ' + sum.total, '课'],
     ['星数', sum.stars, '/ ' + sum.maxStars],
     ['修为', sum.level.name, sum.level.xp + ' 文'],
     ['连胜', sum.streak.days, '天（最佳 ' + sum.streak.best + '）'],
     ['错题', sum.wrong, '题'],
     ['徽章', sum.badges, '/ ' + store.badgeDefs().length]
    ].forEach(function (p) {
      stats.appendChild(el('div.stat', {}, [
        el('div.k', { text: p[0] }),
        el('div.v', { html: p[1] + (p[2] ? '<small>' + p[2] + '</small>' : '') })
      ]));
    });
    wrap.appendChild(stats);

    /* 分卷 */
    wrap.appendChild(el('h2', { text: '分卷完成度', style: { fontSize: '1.1rem', marginBottom: '14px' } }));
    var bars = el('div.vol-bars');
    Object.keys(course.VOLUMES).forEach(function (k) {
      var v = course.VOLUMES[k];
      if (!v.lessons.length) return;
      var done = v.lessons.filter(function (l) { return store.isDone(l.id); }).length;
      var pct = Math.round(done / v.count * 100);
      bars.appendChild(el('div.vol-bar', {}, [
        el('span.nm', { text: v.name.replace(/^卷[一二三四五六七八九] · /, '') }),
        el('span.track', {}, [el('i', { style: { width: pct + '%' } })]),
        el('span.pct', { text: pct + '%' })
      ]));
    });
    wrap.appendChild(bars);

    /* 徽章 */
    wrap.appendChild(el('h2', { text: '徽章', style: { fontSize: '1.1rem', margin: '34px 0 14px' } }));
    var badges = el('div.badge-grid');
    store.badgeDefs().forEach(function (b) {
      var got = store.hasBadge(b.id);
      badges.appendChild(el('div.badge' + (got ? '.earned' : ''), { title: b.desc }, [
        el('div.seal', { text: b.name.slice(0, 2) }),
        el('div.nm', { text: b.name })
      ]));
    });
    wrap.appendChild(badges);

    /* 导入导出 */
    wrap.appendChild(el('h2', { text: '备份', style: { fontSize: '1.1rem', margin: '34px 0 14px' } }));
    var io = el('div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap' } });

    var expBtn = el('button.btn.small', { text: '导出进度' });
    expBtn.addEventListener('click', function () {
      var blob = new Blob([store.exportJson()], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = '河洛精蕴-进度-' + store.todayKey() + '.json';
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
      toast('已导出');
    });

    var impLabel = el('label.btn.small.ghost', { text: '导入进度', style: { cursor: 'pointer' } });
    var file = el('input', { type: 'file', accept: '.json', style: { display: 'none' } });
    file.addEventListener('change', function () {
      var f = file.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          store.importJson(reader.result);
          toast('进度已导入');
          renderProgress(document.getElementById('app'));
          paintRank();
        } catch (e) {
          toast('导入失败：' + e.message);
        }
      };
      reader.readAsText(f);
    });
    impLabel.appendChild(file);

    var resetBtn = el('button.btn.small.ghost', { text: '清空进度', style: { color: 'var(--cinnabar)' } });
    resetBtn.addEventListener('click', function () {
      if (confirm('清空全部进度？此操作不可撤销，建议先导出备份。')) {
        store.reset();
        renderProgress(document.getElementById('app'));
        paintRank();
        toast('已清空');
      }
    });

    io.appendChild(expBtn);
    io.appendChild(impLabel);
    io.appendChild(resetBtn);
    wrap.appendChild(io);

    if (!store.canPersist()) {
      wrap.appendChild(el('div', {
        style: { marginTop: '16px', fontSize: '.84rem', color: 'var(--cinnabar)' },
        text: '当前以文件方式打开，浏览器不允许写入本地存储，进度只保存在内存里。请改用「启动.command」。'
      }));
    }

    root.appendChild(wrap);
  }

  /* ── 每日一练 ───────────────────────────────────── */

  function renderDaily(root) {
    var wrap = el('div.narrow');
    wrap.appendChild(pageHead('每日一练', '今日五题', '优先从错题里抽，其次从已学内容里抽。做完全站记一次连续学习。'));

    var pool = [];
    store.wrongPool().forEach(function (w) {
      var lid = w.lessonId;
      var idx = Number(String(w.qid).split('#')[1]);
      if (quizBank[lid] && quizBank[lid][idx]) {
        pool.push({ q: quizBank[lid][idx], lid: lid, idx: idx });
      }
    });
    pool.sort(function () { return Math.random() - 0.5; });

    var picked = pool.slice(0, 5);

    if (picked.length < 5) {
      var learned = course.allLessons.filter(function (l) { return store.isDone(l.id) && quizBank[l.id]; });
      var extra = [];
      learned.forEach(function (l) {
        quizBank[l.id].forEach(function (q, i) {
          if (picked.some(function (p) { return p.lid === l.id && p.idx === i; })) return;
          extra.push({ q: q, lid: l.id, idx: i });
        });
      });
      extra.sort(function () { return Math.random() - 0.5; });
      picked = picked.concat(extra.slice(0, 5 - picked.length));
    }

    if (!picked.length) {
      wrap.appendChild(el('div.empty', {
        html: '<span class="icon">·</span>还没有可抽的题。先去<a href="#/">学几课</a>吧。'
      }));
      root.appendChild(wrap);
      return;
    }

    var answeredAll = false;
    var host = el('div');
    wrap.appendChild(host);
    global.HLJY.quizEngine.run(host, picked.map(function (p) { return p.q; }), {
      /* 跨课的题要带上各自的原课，答错才回得到正确的错题本条目 */
      items: picked.map(function (p) { return { qid: p.lid + '#' + p.idx, lessonId: p.lid }; }),
      onDone: function () {
        if (answeredAll) return;
        answeredAll = true;
        store.markDaily();
        paintRank();
        toast('今日一练完成，修为 +12');
      }
    });

    root.appendChild(wrap);
  }

  /* ── 错题本 ─────────────────────────────────────── */

  function renderWrong(root) {
    var wrap = el('div.wrap');
    wrap.appendChild(pageHead('错题', '错题本', '做错过的题会留在这里，答对一次就从本子上去掉。'));
    var pool = store.wrongPool();
    if (!pool.length) {
      wrap.appendChild(el('div.empty', { html: '<span class="icon">·</span>本子是空的，说明你还没错过题。' }));
      root.appendChild(wrap);
      return;
    }
    var list = el('div.lesson-list');
    pool.forEach(function (w) {
      var meta = course.byId[w.lessonId];
      var qs = quizBank[w.lessonId] || [];
      var idx = Number(String(w.qid).split('#')[1]);
      var q = qs[idx];
      if (!meta || !q) return;
      var plain = String(q.q).replace(/<[^>]+>/g, '').slice(0, 42);
      list.appendChild(el('a.lesson-row', { href: '#/lesson/' + w.lessonId }, [
        el('span.idx', { text: '×' + w.wrong }),
        el('span.title', { text: plain + (plain.length >= 42 ? '…' : '') }),
        el('span', { style: { fontSize: '.7rem', color: 'var(--faint)' }, text: meta.title })
      ]));
    });
    wrap.appendChild(list);
    root.appendChild(wrap);
  }

  /* ── 原书图版 ───────────────────────────────────── */

  function renderAppendix(root) {
    var wrap = el('div.wrap');
    wrap.appendChild(pageHead('附录', '原书图版', '从 EPUB 中提取的原书木刻图，供核对原貌。'));
    var grid = el('div', {
      style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '12px' }
    });
    var manifest = global.HLJY.manifest || [];
    if (!manifest.length) {
      wrap.appendChild(el('div.empty', { text: '图版清单未加载。' }));
    }
    manifest.forEach(function (m) {
      var fig = el('figure', {
        style: {
          margin: 0, background: '#f4f1e8', borderRadius: '8px', padding: '8px',
          border: '1px solid rgba(201,162,39,.16)'
        }
      });
      var img = el('img', {
        src: 'assets/img/original/' + m.file,
        alt: m.alt || m.heading || '原书图版',
        loading: 'lazy',
        style: { width: '100%', display: 'block', borderRadius: '4px' }
      });
      fig.appendChild(img);
      fig.appendChild(el('figcaption', {
        style: { fontSize: '.66rem', color: '#6b6357', marginTop: '6px', textAlign: 'center' },
        text: m.heading || m.alt || m.file
      }));
      grid.appendChild(fig);
    });
    wrap.appendChild(grid);
    root.appendChild(wrap);
  }

  /* ── 启动 ───────────────────────────────────────── */

  function boot() {
    if (!store.canPersist()) {
      var warn = el('div.file-warn', {
        html: '当前以文件方式打开，浏览器拒绝本地存储，<b>进度不会自动保存</b>。'
          + '双击文件夹里的 <code>启动.command</code> 用本地服务打开即可正常保存。'
      });
      document.body.insertBefore(warn, document.body.firstChild);
    }

    router.add('/', renderHome);
    router.add('/lesson/:id', renderLesson);
    router.add('/vol/:n', renderVolume);
    router.add('/layer/:key', renderLayer);
    router.add('/labs', renderLabs);
    router.add('/progress', renderProgress);
    router.add('/daily', renderDaily);
    router.add('/wrong', renderWrong);
    router.add('/appendix', renderAppendix);

    router.start();
    paintRank();

    /* 页面切换后刷新修为条 */
    global.addEventListener('hashchange', function () { setTimeout(paintRank, 0); });
  }

  global.HLJY.app = { boot: boot, toast: toast, paintRank: paintRank };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);
