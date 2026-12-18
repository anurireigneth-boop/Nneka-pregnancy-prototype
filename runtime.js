/* Tiny runtime that plays the Nneka design screens in a normal browser.
   Supports what the screens use: {{ path }} holes, <sc-for>, <sc-if>,
   onClick / onChange handlers, links between screens, and DCLogic classes. */

var SVG_NS = 'http://www.w3.org/2000/svg';
var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
var WHOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
var EVENTS = { onclick: 'click', onchange: 'input', oninput: 'input', onsubmit: 'submit' };

function DCLogic(props) {
  this.props = props || {};
  this.state = {};
}
DCLogic.prototype.setState = function (patch) {
  var next = typeof patch === 'function' ? patch(this.state, this.props) : patch;
  this.state = Object.assign({}, this.state, next);
  schedule();
};
DCLogic.prototype.forceUpdate = function () { schedule(); };
DCLogic.prototype.renderVals = function () { return {}; };

function lookup(path, scope) {
  path = path.trim();
  if (path === 'true') return true;
  if (path === 'false') return false;
  if (path === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
  if (/^(['"]).*\1$/.test(path)) return path.slice(1, -1);
  var parts = path.split('.');
  var v = scope;
  for (var i = 0; i < parts.length; i++) {
    if (v == null) return undefined;
    v = v[parts[i]];
  }
  return v;
}

function interp(str, scope) {
  return str.replace(HOLE, function (_, p) {
    var v = lookup(p, scope);
    return v == null ? '' : String(v);
  });
}

/* Render template nodes into fresh DOM nodes. */
function renderNodes(nodes, scope, inSvg, out) {
  for (var i = 0; i < nodes.length; i++) renderNode(nodes[i], scope, inSvg, out);
  return out;
}

function renderNode(node, scope, inSvg, out) {
  if (node.nodeType === 3) {
    out.push(document.createTextNode(interp(node.nodeValue, scope)));
    return;
  }
  if (node.nodeType !== 1) return;
  var tag = node.localName;
  if (tag === 'sc-for') {
    var m = WHOLE.exec(node.getAttribute('list') || '');
    var list = m ? lookup(m[1], scope) : [];
    var as = node.getAttribute('as') || 'item';
    (list || []).forEach(function (item, idx) {
      var s = Object.create(scope);
      s[as] = item;
      s.$index = idx;
      renderNodes(node.childNodes, s, inSvg, out);
    });
    return;
  }
  if (tag === 'sc-if') {
    var c = WHOLE.exec(node.getAttribute('value') || '');
    if (c && lookup(c[1], scope)) renderNodes(node.childNodes, scope, inSvg, out);
    return;
  }
  var svg = inSvg || tag === 'svg';
  var el = svg ? document.createElementNS(SVG_NS, tag) : document.createElement(tag);
  for (var a = 0; a < node.attributes.length; a++) {
    var attr = node.attributes[a];
    var name = attr.name;
    if (name.indexOf('hint-') === 0) continue;
    var whole = WHOLE.exec(attr.value);
    if (EVENTS[name]) {
      var fn = whole ? lookup(whole[1], scope) : null;
      if (typeof fn === 'function') {
        el.__h = el.__h || {};
        el.__h[EVENTS[name]] = fn;
      }
      continue;
    }
    var val = whole ? lookup(whole[1], scope) : interp(attr.value, scope);
    if (val === false || val == null) continue;
    el.setAttribute(name, val === true ? '' : String(val));
  }
  var kids = node.localName === 'template' ? node.content.childNodes : node.childNodes;
  renderNodes(kids, scope, svg, []).forEach(function (k) { el.appendChild(k); });
  out.push(el);
}

/* Patch the live DOM to match freshly rendered nodes, keeping existing nodes
   (so entrance animations don't replay and typing keeps its focus). */
function morph(parent, fresh) {
  var old = Array.prototype.slice.call(parent.childNodes);
  for (var i = 0; i < fresh.length; i++) {
    var o = old[i], n = fresh[i];
    if (!o) { parent.appendChild(n); continue; }
    if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName) { parent.replaceChild(n, o); continue; }
    if (o.nodeType === 3) {
      if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue;
      continue;
    }
    var na = n.attributes, oa = o.attributes, k;
    for (k = oa.length - 1; k >= 0; k--) if (!n.hasAttribute(oa[k].name)) o.removeAttribute(oa[k].name);
    for (k = 0; k < na.length; k++) if (o.getAttribute(na[k].name) !== na[k].value) o.setAttribute(na[k].name, na[k].value);
    if (o.tagName === 'INPUT') {
      var v = n.getAttribute('value') || '';
      if (o.type !== 'checkbox' && o.value !== v) o.value = v;
    }
    o.__h = n.__h;
    morph(o, Array.prototype.slice.call(n.childNodes));
  }
  for (var j = old.length - 1; j >= fresh.length; j--) parent.removeChild(old[j]);
}

var phone, current, currentName, pending = false;

function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(function () { pending = false; paint(); });
}

function paint() {
  if (!current) return;
  var tpl = document.getElementById('tpl-' + currentName);
  var vals = current.renderVals() || {};
  morph(phone, renderNodes(tpl.content.childNodes, vals, false, []));
}

function go(name) {
  if (!screens[name]) name = Object.keys(screens)[0];
  if (current && current.componentWillUnmount) current.componentWillUnmount();
  currentName = name;
  current = new screens[name]({});
  phone.innerHTML = '';
  paint();
  if (current.componentDidMount) current.componentDidMount();
}

function routeFromHash() {
  var name = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  go(name || startName);
}

function fit() {
  var w = window.innerWidth, h = window.innerHeight;
  var narrow = w <= 860;
  var s = narrow ? Math.min(w / 390, h / 844) : Math.min(1, (h - 60) / 844);
  phone.style.transform = 'scale(' + s + ')';
  phone.style.margin = ((844 * s - 844) / 2) + 'px ' + ((390 * s - 390) / 2) + 'px';
}

function handle(ev) {
  var t = ev.target;
  if (ev.type === 'click') {
    var a = t.closest && t.closest('a[href]');
    if (a && phone.contains(a)) {
      var href = a.getAttribute('href');
      var m = /([A-Za-z0-9_-]+)\.dc\.html$/.exec(href);
      if (m) {
        ev.preventDefault();
        if (('#' + m[1]) === location.hash || (!location.hash && m[1] === startName)) go(m[1]);
        else location.hash = m[1];
        return;
      }
    }
  }
  for (var el = t; el && el !== phone; el = el.parentNode) {
    if (el.__h && el.__h[ev.type]) {
      el.__h[ev.type](ev);
      if (ev.type === 'submit') ev.preventDefault();
      return;
    }
  }
}

var startName;
function start(first) {
  startName = first;
  phone = document.getElementById('phone');
  ['click', 'input', 'submit'].forEach(function (type) { phone.addEventListener(type, handle); });
  window.addEventListener('hashchange', routeFromHash);
  window.addEventListener('resize', fit);
  fit();
  routeFromHash();
}
