/* ==========================================================================
   Editor tipo canvas — Transportes Elio
   Se carga solo en /cms-preview/{slug} (URL firmada) dentro del admin.
   Habla con el panel del admin por postMessage:
     → cms:ready     { sections:[{scope,sec,label,hidden}] }
     → cms:section   descripción completa de una sección (campos y listas)
     → cms:scroll    { y }
     → cms:add       { section, list }        clic en una tarjeta "+ Agregar"
     → cms:partes    { sec, partes:[{id,label}] }  partes del bloque en modo solo
     ← cms:get       { scope, sec, focus }   pide la descripción de una sección
     ← cms:apply     { scope, sec, list, item, role, key, value }
     ← cms:goto      { scope, sec }          desplaza hasta la sección
     ← cms:scrollTo  { y }
     ← cms:hover     { scope, sec, list, item } resalta un ítem desde el panel
     ← cms:solo      { scope, sec }          muestra solo ese bloque, con un lápiz por parte
     ← cms:parte     { id }                  abre una parte del bloque
   ========================================================================== */
(function () {
  'use strict';
  if (window.parent === window) return;

  var ROLES = ['t', 'href', 'img', 'icon', 'cap', 'vid'];
  var SEL_ROLES = ROLES.map(function (r) { return '[data-cms-' + r + ']'; }).join(',');
  var parentOrigin = '*';
  var selected = null;

  function post(msg) { window.parent.postMessage(Object.assign({ __elioCms: true }, msg), parentOrigin); }
  function norm(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }

  /* ---------------- lectura de valores ---------------- */
  function textValue(el) {
    var parts = [], cur = '';
    el.childNodes.forEach(function (n) {
      if (n.nodeType === 3) cur += n.textContent;
      else if (n.nodeName === 'BR') { parts.push(norm(cur)); cur = ''; }
    });
    parts.push(norm(cur));
    return parts.filter(function (p, i) { return p !== '' || i === 0; }).join('\n');
  }
  function accentText(node) {
    var out = '';
    node.childNodes.forEach(function (n) {
      if (n.nodeType === 3) out += n.textContent;
      else if (n.nodeType === 1) {
        if (n.classList.contains('text-accent')) out += '*' + norm(n.textContent) + '*';
        else if (n.nodeName === 'BR') out += '\n';
        else out += accentText(n);
      }
    });
    return out;
  }
  function titleValue(el) {
    var lines = el.querySelectorAll(':scope > .line');
    if (lines.length) return Array.prototype.map.call(lines, function (l) { return norm(accentText(l)); }).join('\n');
    return accentText(el).split('\n').map(norm).join('\n');
  }
  function iconOf(el) { return el.getAttribute('data-lucide') || ''; }

  function ownerItem(el) { return el.closest('[data-cms-i]'); }
  function ownerSection(el) { return el.closest('[data-cms-sec]'); }

  function labelFor(el) {
    if (el.hasAttribute('data-cms-label') && !el.hasAttribute('data-cms-sec')) return el.getAttribute('data-cms-label');
    if (el.hasAttribute('data-cms-img')) return 'Imagen';
    if (el.hasAttribute('data-cms-icon')) return 'Ícono';
    if (el.hasAttribute('data-cms-vid')) return 'Video de YouTube';
    if (el.hasAttribute('data-cms-cap')) return 'Leyenda de la foto';
    if (el.hasAttribute('data-cms-href')) return 'Enlace';
    return 'Elemento';
  }

  var gidSeq = 0;
  function gid(el) {
    if (!el.__cmsGid) el.__cmsGid = 'g' + (++gidSeq);
    return el.__cmsGid;
  }

  function group(el) {
    var g = { gid: gid(el), label: labelFor(el), roles: {} };
    if (el.hasAttribute('data-cms-t')) {
      var kind = el.getAttribute('data-cms-k') || 'text';
      g.roles.t = { key: el.getAttribute('data-cms-t'), kind: kind, value: kind === 'title' ? titleValue(el) : textValue(el) };
    }
    if (el.hasAttribute('data-cms-href')) g.roles.href = { key: el.getAttribute('data-cms-href'), value: el.getAttribute('href') || '' };
    if (el.hasAttribute('data-cms-img')) g.roles.img = { key: el.getAttribute('data-cms-img'), value: { src: el.getAttribute('src') || '', alt: el.getAttribute('alt') || '' }, preview: el.currentSrc || el.src };
    if (el.hasAttribute('data-cms-icon')) g.roles.icon = { key: el.getAttribute('data-cms-icon'), value: iconOf(el) };
    if (el.hasAttribute('data-cms-cap')) g.roles.cap = { key: el.getAttribute('data-cms-cap'), value: el.getAttribute('data-caption') || '' };
    if (el.hasAttribute('data-cms-vid')) g.roles.vid = { key: el.getAttribute('data-cms-vid'), value: el.getAttribute('data-video-id') || '' };
    if (g.roles.t && g.roles.href) g.label = g.roles.t.kind === 'title' ? 'Título' : (el.className && /btn/.test(el.className) ? 'Botón' : 'Enlace');
    return g;
  }

  /* Elementos editables que pertenecen a un ámbito (sección sin ítems, o un ítem) */
  function scopeElements(root, item) {
    var all = [];
    if (root.matches && root.matches(SEL_ROLES)) all.push(root);
    root.querySelectorAll(SEL_ROLES).forEach(function (el) { all.push(el); });
    return all.filter(function (el) {
      if (el.closest('[data-cms-sec]') !== (root.hasAttribute('data-cms-sec') ? root : ownerSection(root))) return false;
      var it = ownerItem(el);
      return item ? it === item : !it;
    });
  }

  function describeSection(secEl) {
    var d = {
      scope: secEl.getAttribute('data-cms-scope'), sec: secEl.getAttribute('data-cms-sec'),
      label: secEl.getAttribute('data-cms-label'), hidden: secEl.hasAttribute('data-cms-hidden'),
      groups: scopeElements(secEl, null).map(group), lists: []
    };
    secEl.querySelectorAll('[data-cms-list]').forEach(function (L) {
      if (ownerSection(L) !== secEl || ownerItem(L)) return;
      var items = Array.prototype.filter.call(L.children, function (c) { return c.hasAttribute('data-cms-i'); }).map(function (it) {
        var groups = scopeElements(it, it).map(group);
        var title = '', thumb = '';
        var textos = groups.filter(function (g) { return g.roles.t && g.roles.t.value; });
        var best = textos.filter(function (g) { return g.roles.t.kind === 'title'; })[0]
          || textos.filter(function (g) { return g.roles.t.value.replace(/[\s\d.+%-]/g, '').length > 2; })[0]
          || textos[0];
        if (best) title = best.roles.t.value.replace(/\*/g, '').split('\n').join(' ');
        groups.some(function (g) { if (g.roles.img) { thumb = g.roles.img.preview; if (!title) title = g.roles.img.value.alt; return true; } return false; });
        if (!title) groups.some(function (g) { if (g.roles.href) { title = g.roles.href.value; return true; } return false; });
        return { i: +it.getAttribute('data-cms-i'), tpl: +it.getAttribute('data-cms-tpl'), hidden: it.hasAttribute('data-cms-hidden'), title: title.slice(0, 80), thumb: thumb, groups: groups };
      });
      d.lists.push({ list: L.getAttribute('data-cms-list'), items: items });
    });
    return d;
  }

  function sectionEl(scope, sec) {
    return document.querySelector('[data-cms-scope="' + scope + '"][data-cms-sec="' + sec + '"]');
  }
  function itemEl(secEl, list, i) {
    var L = secEl.getAttribute('data-cms-list') === list ? secEl : secEl.querySelector('[data-cms-list="' + list + '"]');
    return L ? L.querySelector(':scope > [data-cms-i="' + i + '"]') : null;
  }

  /* ---------------- aplicar valores ---------------- */
  function setText(el, value) {
    // Igual que en el servidor (ElioCms::ponerTexto): enlaces en una línea y data-text sincronizado
    if (el.closest && el.closest('a, button')) value = String(value).replace(/\s*\n+\s*/g, ' ');
    if (el.hasAttribute('data-text')) el.setAttribute('data-text', String(value).trim());
    var nodes = [];
    el.childNodes.forEach(function (n) { if ((n.nodeType === 3 && n.textContent.trim()) || n.nodeName === 'BR') nodes.push(n); });
    var first = nodes.filter(function (n) { return n.nodeType === 3; })[0];
    if (!first) {
      // El campo se vació: reusar el hueco del texto (o crearlo) para que lo que se escriba después se vea
      first = el.__cmsTxt && el.__cmsTxt.parentNode === el ? el.__cmsTxt : el.insertBefore(document.createTextNode(''), el.firstChild);
      nodes.push(first);
    }
    var lastTxt = nodes.filter(function (n) { return n.nodeType === 3; }).pop();
    var lead = (first.textContent.match(/^\s*/) || [''])[0], tail = (lastTxt.textContent.match(/\s*$/) || [''])[0];
    var frag = document.createDocumentFragment(), lines = String(value).replace(/\r/g, '').split('\n');
    lines.forEach(function (l, i) {
      if (i) frag.appendChild(document.createElement('br'));
      frag.appendChild(document.createTextNode((i === 0 ? lead : '') + l + (i === lines.length - 1 ? tail : '')));
    });
    el.__cmsTxt = frag.firstChild;
    el.insertBefore(frag, first);
    nodes.forEach(function (n) { n.parentNode && n.parentNode.removeChild(n); });
    if (el.hasAttribute('data-count')) {
      var num = String(value).replace(/,/g, '').replace(/[^0-9.]/g, '');
      if (num) el.setAttribute('data-count', num);
    }
  }
  function withAccent(target, line) {
    line.split(/(\*[^*]+\*)/).forEach(function (p) {
      if (!p) return;
      var m = p.match(/^\*([^*]+)\*$/);
      if (m) { var s = document.createElement('span'); s.className = 'text-accent'; s.textContent = m[1]; target.appendChild(s); }
      else target.appendChild(document.createTextNode(p));
    });
  }
  function setTitle(el, value) {
    var withLines = !!el.querySelector(':scope > .line');
    el.innerHTML = '';
    String(value).replace(/\r/g, '').split('\n').map(function (l) { return l.trim(); }).filter(Boolean).forEach(function (l, i) {
      if (withLines) {
        var line = document.createElement('span'); line.className = 'line';
        var inner = document.createElement('span'); withAccent(inner, l);
        line.appendChild(inner); el.appendChild(line);
      } else {
        if (i) el.appendChild(document.createElement('br'));
        withAccent(el, l);
      }
    });
  }
  function setIcon(el, name) {
    if (!/^[a-z0-9-]+$/.test(name || '')) return;
    var i = document.createElement('i');
    i.setAttribute('data-lucide', name);
    i.setAttribute('data-cms-icon', el.getAttribute('data-cms-icon'));
    i.setAttribute('aria-hidden', 'true');
    el.parentNode.replaceChild(i, el);
    if (window.lucide && window.lucide.createIcons) window.lucide.createIcons({ attrs: { 'stroke-width': 1.75, 'aria-hidden': 'true' } });
  }

  function apply(m) {
    var secEl = sectionEl(m.scope, m.sec);
    if (!secEl) return;
    var root = secEl, item = null;
    if (m.list != null && m.item != null) { item = itemEl(secEl, m.list, m.item); if (!item) return; root = item; }
    scopeElements(root, item).forEach(function (el) {
      if (el.getAttribute('data-cms-' + m.role) !== m.key) return;
      if (m.role === 't') {
        (el.getAttribute('data-cms-k') === 'title' ? setTitle : setText)(el, m.value);
        if (!el.textContent.trim() && !el.querySelector('img, svg')) el.setAttribute('data-cms-vacio', '');
        else el.removeAttribute('data-cms-vacio');
      }
      else if (m.role === 'href') el.setAttribute('href', m.value);
      else if (m.role === 'img') {
        var v = m.value || {};
        if (v.src && v.src !== el.getAttribute('src')) { el.removeAttribute('srcset'); el.removeAttribute('sizes'); el.setAttribute('src', v.src); }
        el.setAttribute('alt', v.alt || '');
      }
      else if (m.role === 'icon') setIcon(el, m.value);
      else if (m.role === 'cap') el.setAttribute('data-caption', m.value);
      else if (m.role === 'vid') el.setAttribute('data-video-id', m.value);
    });
    if (selected && document.contains(selected)) place(selBox, selected);
  }

  /* ---------------- resaltado ---------------- */
  function box(cls) { var b = document.createElement('div'); b.className = 'cms-box ' + cls; document.body.appendChild(b); return b; }
  var hoverBox, selBox, chip;
  function place(b, el) {
    if (!el) { b.style.display = 'none'; return; }
    var r = el.getBoundingClientRect();
    if (!r.width && !r.height) { b.style.display = 'none'; return; }
    b.style.display = 'block';
    b.style.top = (r.top + window.scrollY - 3) + 'px';
    b.style.left = (r.left + window.scrollX - 3) + 'px';
    b.style.width = (r.width + 6) + 'px';
    b.style.height = (r.height + 6) + 'px';
  }

  function editableFrom(target) {
    var el = target.closest ? target.closest(SEL_ROLES) : null;
    if (!el) return null;
    // Un <svg> de lucide reemplaza al <i>: conserva los data-*
    return ownerSection(el) ? el : null;
  }

  function onMove(e) {
    var el = editableFrom(e.target);
    place(hoverBox, el && el !== selected ? el : null);
    var sec = solo ? null : ownerSection(e.target);
    if (sec) {
      var r = sec.getBoundingClientRect();
      chip.textContent = sec.getAttribute('data-cms-label') + (sec.hasAttribute('data-cms-hidden') ? ' · oculta' : '');
      chip.style.display = 'block';
      chip.style.top = (Math.max(r.top, 8) + window.scrollY + 8) + 'px';
      chip.style.left = (r.left + window.scrollX + 12) + 'px';
      chip.__sec = sec;
    } else chip.style.display = 'none';
  }

  function select(el) {
    selected = el;
    place(selBox, el);
    place(hoverBox, null);
    if (!el && solo) {
      solo.activa = null;
      selBox.classList.remove('cms-box--parte');
      solo.partes.forEach(function (q) { q.lapiz.classList.remove('is-activo'); });
    }
  }

  /* ---------------- modo bloque: Encabezado / Pie de página ----------------
     El panel abre el bloque solo (cms:solo): se oculta el resto de la página y cada
     parte del bloque lleva un lápiz. Al pulsar el lápiz (o algo dentro de la parte)
     se describe solo esa parte: mismos campos, mismas claves, mismo guardado. */
  var PARTES = {
    encabezado: [
      { id: 'logo', label: 'Logo', sel: '.brand' },
      { id: 'menu', label: 'Menú de navegación', sel: '.nav' },
      { id: 'cotizar', label: 'Botón Cotizar', sel: '.header-cta' }
    ],
    pie: [
      { id: 'llamado', label: 'Llamado y botones', sel: '.footer-top' },
      { id: 'marca', label: 'Logo y descripción', sel: '.footer-brand', excl: '.social' },
      { id: 'redes', label: 'Redes sociales', sel: '.footer-brand .social' },
      { id: 'navegacion', label: 'Navegación', sel: '.footer-grid > :nth-child(2)' },
      { id: 'servicios', label: 'Servicios', sel: '.footer-grid > :nth-child(3)' },
      { id: 'contacto', label: 'Contacto', sel: '.footer-grid > :nth-child(4)' },
      { id: 'copyright', label: 'Copyright', sel: '.footer-bottom' }
    ]
  };
  var solo = null;   // { secEl, partes: [{ id, label, el, excl, lapiz }], activa }

  function enParte(p, el) {
    if (!p.el.contains(el)) return false;
    var x = p.excl && el.closest ? el.closest(p.excl) : null;
    return !(x && p.el.contains(x));
  }
  function parteDe(el) {
    return solo ? solo.partes.filter(function (p) { return enParte(p, el); })[0] || null : null;
  }
  function describeParte(p) {
    var d = describeSection(solo.secEl), keep = {};
    scopeElements(solo.secEl, null).forEach(function (el) { if (enParte(p, el)) keep[gid(el)] = 1; });
    d.groups = d.groups.filter(function (g) { return keep[g.gid]; });
    d.lists = d.lists.filter(function (l) {
      var L = solo.secEl.querySelector('[data-cms-list="' + l.list + '"]');
      return L && enParte(p, L);
    });
    d.part = { id: p.id, label: p.label, bloque: d.label };
    d.label = p.label;
    return d;
  }
  function ubicarLapices() {
    if (!solo) return;
    solo.partes.forEach(function (p) {
      var r = p.el.getBoundingClientRect();
      p.lapiz.style.top = (r.top + window.scrollY - 12) + 'px';
      p.lapiz.style.left = (r.right + window.scrollX - 16) + 'px';
    });
  }
  function abrirParte(p, focus, reveal) {
    solo.activa = p;
    selected = p.el;
    selBox.classList.add('cms-box--parte');
    place(selBox, p.el);
    place(hoverBox, null);
    solo.partes.forEach(function (q) { q.lapiz.classList.toggle('is-activo', q === p); });
    if (reveal) p.el.scrollIntoView({ block: 'center' });
    post({ type: 'cms:section', section: describeParte(p), focus: focus || null });
  }
  function activarSolo(scope, sec) {
    var secEl = sectionEl(scope, sec);
    if (!secEl || solo) return;
    document.documentElement.classList.add('cms-solo');
    secEl.classList.add('cms-solo__bloque');
    // Ocultar todo lo que no sea el bloque (hermanos en cada nivel hasta <body>)
    for (var n = secEl; n.parentElement && n !== document.body; n = n.parentElement) {
      Array.prototype.forEach.call(n.parentElement.children, function (c) {
        if (c !== n && !/\bcms-(box|chip|lapiz)\b/.test(c.className || '')) c.classList.add('cms-solo__oculto');
      });
    }
    solo = { secEl: secEl, partes: [], activa: null };
    (PARTES[sec] || []).forEach(function (d) {
      var el = secEl.querySelector(d.sel);
      if (!el) return;
      var p = { id: d.id, label: d.label, el: el, excl: d.excl };
      var desc = describeParte(p);
      if (!desc.groups.length && !desc.lists.length) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cms-lapiz';
      b.title = 'Editar ' + d.label.toLowerCase();
      b.setAttribute('aria-label', b.title);
      b.__parte = p;
      document.body.appendChild(b);
      p.lapiz = b;
      solo.partes.push(p);
    });
    window.scrollTo(0, 0);
    try { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); } catch (err) { /* sin animaciones */ }
    ubicarLapices();
    setTimeout(ubicarLapices, 400);
    post({ type: 'cms:partes', sec: sec, partes: solo.partes.map(function (p) { return { id: p.id, label: p.label }; }) });
  }

  /* ---------------- tarjetas "+ Agregar" (solo en el editor) ----------------
     Listas donde tiene sentido agregar elementos desde la vista previa.
     La tarjeta no lleva data-cms-i: no se describe, no se guarda y nunca llega a la web. */
  var LISTAS_AGREGABLES = [
    { sel: '.policies__list', texto: 'Agregar política' }
  ];

  function agregarTarjetas() {
    LISTAS_AGREGABLES.forEach(function (cfg) {
      document.querySelectorAll(cfg.sel + '[data-cms-list]').forEach(function (L) {
        if (L.querySelector(':scope > .cms-add')) return;
        var items = Array.prototype.filter.call(L.children, function (c) { return c.hasAttribute('data-cms-i'); });
        if (!items.length) return;
        var add = document.createElement(L.tagName === 'UL' || L.tagName === 'OL' ? 'li' : 'div');
        add.className = 'cms-add';
        add.setAttribute('aria-hidden', 'true');
        add.innerHTML = '<button type="button" class="cms-add__btn"><span class="cms-add__plus">+</span>' + cfg.texto + '</button>';
        var alto = items[items.length - 1].getBoundingClientRect().height;
        if (alto) add.firstChild.style.minHeight = alto + 'px';
        L.appendChild(add);
      });
    });
  }

  function onAddClick(e) {
    var add = e.target.closest ? e.target.closest('.cms-add') : null;
    if (!add) return false;
    e.preventDefault();
    e.stopPropagation();
    var L = add.parentElement, secEl = ownerSection(L);
    if (!secEl) return true;
    post({ type: 'cms:add', section: describeSection(secEl), list: L.getAttribute('data-cms-list') });
    return true;
  }

  function onClick(e) {
    if (onAddClick(e)) return;
    var lz = e.target.closest ? e.target.closest('.cms-lapiz') : null;
    if (lz) { e.preventDefault(); e.stopPropagation(); abrirParte(lz.__parte); return; }
    var inPanelChip = e.target === chip;
    var secEl = inPanelChip ? chip.__sec : ownerSection(e.target);
    if (!secEl && !e.target.closest('main, header, footer, [data-wa]')) return;
    e.preventDefault();
    e.stopPropagation();
    if (!secEl) return;
    var el = inPanelChip ? null : editableFrom(e.target);
    var focus = null;
    if (el) {
      var it = ownerItem(el);
      var L = it && it.parentElement;
      focus = { gid: gid(el), list: L ? L.getAttribute('data-cms-list') : null, item: it ? +it.getAttribute('data-cms-i') : null };
    }
    if (solo && secEl === solo.secEl) {
      var parte = parteDe(el || e.target);
      if (parte) abrirParte(parte, focus);
      return;
    }
    select(el || null);
    post({ type: 'cms:section', section: describeSection(secEl), focus: focus });
  }

  function sections() {
    return Array.prototype.map.call(document.querySelectorAll('[data-cms-sec]'), function (s) {
      return { scope: s.getAttribute('data-cms-scope'), sec: s.getAttribute('data-cms-sec'), label: s.getAttribute('data-cms-label'), hidden: s.hasAttribute('data-cms-hidden'),
        lists: Array.prototype.map.call(s.querySelectorAll('[data-cms-list]'), function (L) {
          return { list: L.getAttribute('data-cms-list'), items: Array.prototype.filter.call(L.children, function (c) { return c.hasAttribute('data-cms-i'); })
            .map(function (c) { return { tpl: +c.getAttribute('data-cms-tpl'), hidden: c.hasAttribute('data-cms-hidden') }; }) };
        }) };
    });
  }

  window.addEventListener('message', function (e) {
    var m = e.data;
    if (!m || !m.__elioCms) return;
    parentOrigin = e.origin || '*';
    if (m.type === 'cms:apply') { apply(m); ubicarLapices(); }
    else if (m.type === 'cms:solo') activarSolo(m.scope, m.sec);
    else if (m.type === 'cms:parte') {
      var pp = solo && solo.partes.filter(function (p) { return p.id === m.id; })[0];
      if (pp) abrirParte(pp, null, true);
    } else if (m.type === 'cms:get') {
      var s = sectionEl(m.scope, m.sec);
      if (s && solo && s === solo.secEl) {
        var L2 = m.focus && m.focus.list != null ? s.querySelector('[data-cms-list="' + m.focus.list + '"]') : null;
        var pg = (L2 && parteDe(L2)) || solo.activa;
        if (pg) { abrirParte(pg, m.focus || null); return; }
      }
      if (s) post({ type: 'cms:section', section: describeSection(s), focus: m.focus || null });
    } else if (m.type === 'cms:goto') {
      var g = sectionEl(m.scope, m.sec);
      if (g) window.scrollTo({ top: g.getBoundingClientRect().top + window.scrollY - 80, behavior: 'auto' });
    } else if (m.type === 'cms:scrollTo') window.scrollTo(0, m.y || 0);
    else if (m.type === 'cms:hover') {
      var hs = sectionEl(m.scope, m.sec);
      var target = hs && m.list != null ? itemEl(hs, m.list, m.item) : hs;
      if (target && m.reveal) target.scrollIntoView({ block: 'center' });
      place(hoverBox, target || null);
    } else if (m.type === 'cms:deselect') select(null);
  });

  function init() {
    document.documentElement.classList.add('cms-editing');
    hoverBox = box('cms-box--hover');
    selBox = box('cms-box--sel');
    chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'cms-chip';
    document.body.appendChild(chip);
    document.addEventListener('mousemove', onMove, true);
    document.addEventListener('click', onClick, true);
    document.addEventListener('submit', function (e) { e.preventDefault(); }, true);
    var t;
    window.addEventListener('scroll', function () {
      clearTimeout(t);
      t = setTimeout(function () { post({ type: 'cms:scroll', y: window.scrollY }); }, 150);
      if (selected) place(selBox, selected);
    }, { passive: true });
    window.addEventListener('resize', function () { if (selected) place(selBox, selected); ubicarLapices(); });
    agregarTarjetas();
    post({ type: 'cms:ready', sections: sections() });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(init, 0); });
  else setTimeout(init, 0);
})();
