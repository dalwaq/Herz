/* dc-lite.js: a small runtime that plays the HERZ app and website screens
   exported from the Claude design canvas. Each screen page holds its markup in
   <template id="dc-tpl"> and its logic in <script type="text/x-dc">.
   Supports {{holes}}, <sc-for>, <sc-if>, onX="{{handler}}" events, state and
   componentDidMount / componentWillUnmount. */
(function () {
  'use strict';

  function DCLogic(props) {
    this.props = props || {};
    this.state = {};
  }
  DCLogic.prototype.setState = function (patch) {
    var next = typeof patch === 'function' ? patch(this.state) : patch;
    this.state = Object.assign({}, this.state, next);
    schedule();
  };
  DCLogic.prototype.forceUpdate = function () { schedule(); };
  DCLogic.prototype.renderVals = function () { return {}; };
  window.DCLogic = DCLogic;

  var HOLE = /\{\{\s*([^}]*?)\s*\}\}/g;
  var WHOLE = /^\s*\{\{\s*([^}]*?)\s*\}\}\s*$/;

  function lookup(path, scope) {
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
      return v == null || v === false ? '' : String(v);
    });
  }

  function setAttr(el, name, raw, scope) {
    var m = raw.match(WHOLE);
    if (/^on[A-Z]/.test(name)) {
      var fn = m ? lookup(m[1], scope) : null;
      if (typeof fn === 'function') {
        var evt = name.slice(2).toLowerCase();
        el.addEventListener(evt, fn);
        if (evt === 'change' && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) el.addEventListener('input', fn);
      }
      return;
    }
    if (name.indexOf('hint-') === 0) return;
    var val = m ? lookup(m[1], scope) : interp(raw, scope);
    if (name === 'value' && (el.tagName === 'SELECT' || el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) {
      el.__dcValue = val == null ? '' : String(val);
      return;
    }
    if (name === 'checked' || name === 'disabled' || name === 'selected') {
      if (val === true || val === 'true' || val === '') el.setAttribute(name, '');
      return;
    }
    if (val === false || val == null) return;
    el.setAttribute(name, val === true ? '' : String(val));
  }

  function build(node, scope, out) {
    if (node.nodeType === 3) {
      out.appendChild(document.createTextNode(node.nodeValue.indexOf('{{') < 0 ? node.nodeValue : interp(node.nodeValue, scope)));
      return;
    }
    if (node.nodeType !== 1) return;
    var tag = node.localName;
    if (tag === 'sc-for') {
      var listAttr = node.getAttribute('list') || '';
      var lm = listAttr.match(WHOLE);
      var list = lm ? lookup(lm[1], scope) : null;
      var as = node.getAttribute('as') || 'item';
      if (Array.isArray(list)) {
        list.forEach(function (item, i) {
          var s = Object.create(scope);
          s[as] = item;
          s.$index = i;
          kids(node, s, out);
        });
      }
      return;
    }
    if (tag === 'sc-if') {
      var va = node.getAttribute('value') || '';
      var vm = va.match(WHOLE);
      var cond = vm ? lookup(vm[1], scope) : va;
      if (cond) kids(node, scope, out);
      return;
    }
    var el = node.namespaceURI === 'http://www.w3.org/2000/svg'
      ? document.createElementNS(node.namespaceURI, tag)
      : document.createElement(tag);
    for (var i = 0; i < node.attributes.length; i++) {
      var a = node.attributes[i];
      setAttr(el, /^on[a-z]+$/.test(a.name) ? realCase(a.name) : a.name, a.value, scope);
    }
    kids(node.content || node, scope, el);
    if (el.__dcValue !== undefined) el.value = el.__dcValue;
    out.appendChild(el);
  }

  function realCase(n) { return 'on' + n.charAt(2).toUpperCase() + n.slice(3); }

  function kids(node, scope, out) {
    for (var c = node.firstChild; c; c = c.nextSibling) build(c, scope, out);
  }

  var tpl, root, comp, pending = false;

  function render() {
    pending = false;
    var vals = comp.renderVals() || {};
    var frag = document.createDocumentFragment();
    kids(tpl.content, vals, frag);
    var active = document.activeElement && document.activeElement.id;
    root.replaceChildren(frag);
    if (active) {
      var again = document.getElementById(active);
      if (again) again.focus();
    }
  }
  function schedule() {
    if (pending || !comp) return;
    pending = true;
    requestAnimationFrame(render);
  }

  function start() {
    tpl = document.getElementById('dc-tpl');
    root = document.getElementById('dc-root');
    var src = document.querySelector('script[type="text/x-dc"]');
    var Component = DCLogic;
    if (src) {
      Component = new Function('DCLogic', src.textContent + '\n;return Component;')(DCLogic);
    }
    comp = new Component({});
    if (!comp.state) comp.state = {};
    render();
    if (typeof comp.componentDidMount === 'function') comp.componentDidMount();
    window.addEventListener('pagehide', function () {
      if (typeof comp.componentWillUnmount === 'function') comp.componentWillUnmount();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
