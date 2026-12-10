/* 极简 hash 路由。</br>
 * 用 hash 而非 History API，是为了在 file:// 下也能正常跳转。
 */
(function (global) {
  'use strict';

  var routes = [];
  var current = { path: '/', params: {} };
  var onError = null;

  /**
   * 注册路由。
   * add('/lesson/:id', fn)
   */
  function add(pattern, handler) {
    var keys = [];
    var regex = new RegExp('^' + pattern.replace(/:[^/]+/g, function (m) {
      keys.push(m.slice(1));
      return '([^/]+)';
    }).replace(/\//g, '\\/') + '$');
    routes.push({ regex: regex, keys: keys, handler: handler, pattern: pattern });
  }

  function parse() {
    var hash = global.location.hash || '#/';
    var path = hash.replace(/^#/, '');
    if (!path) path = '/';
    var qi = path.indexOf('?');
    if (qi >= 0) path = path.slice(0, qi);
    return path;
  }

  function resolve(path) {
    for (var i = 0; i < routes.length; i++) {
      var r = routes[i];
      var m = path.match(r.regex);
      if (m) {
        var params = {};
        r.keys.forEach(function (k, idx) { params[k] = decodeURIComponent(m[idx + 1]); });
        return { route: r, params: params };
      }
    }
    return null;
  }

  function render() {
    var path = parse();
    var found = resolve(path);
    current = { path: path, params: found ? found.params : {} };

    var root = document.getElementById('app');
    if (!root) return;
    if (!found) {
      if (onError) onError(path, root);
      return;
    }
    root.innerHTML = '';
    try {
      found.route.handler(root, found.params);
    } catch (e) {
      console.error(e);
      root.innerHTML = '<div class="wrap"><div class="empty"><span class="icon">⚠</span>'
        + '这一页出错了。按 F12 看看控制台，或回到<a href="#/">首页</a>。</div></div>';
    }
    highlightNav(path);
    global.scrollTo({ top: 0, behavior: 'instant' in global ? 'instant' : 'auto' });
  }

  function highlightNav(path) {
    var nav = path === '/' ? '/' : '/' + path.split('/')[1];
    Array.prototype.forEach.call(document.querySelectorAll('.nav a'), function (a) {
      var href = (a.getAttribute('href') || '').replace(/^#/, '');
      a.classList.toggle('on', href === nav || (nav === '/' && href === '/'));
    });
  }

  function go(path) {
    if (('#' + path) === global.location.hash) render();
    else global.location.hash = path;
  }

  function start(errorHandler) {
    onError = errorHandler || function (path, root) {
      root.innerHTML = '<div class="wrap"><div class="empty"><span class="icon">迷</span>'
        + '没有这一页：' + path + '</div></div>';
    };
    global.addEventListener('hashchange', render);
    render();
  }

  global.HLJY = global.HLJY || {};
  global.HLJY.router = {
    add: add,
    go: go,
    start: start,
    current: function () { return current; }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = global.HLJY.router;
})(typeof window !== 'undefined' ? window : globalThis);
