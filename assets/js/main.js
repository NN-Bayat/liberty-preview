/* Liberty Appliance Repair — site interactions (vanilla JS, no dependencies) */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.remove('no-js');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: scrolled state, mobile CTA, back-to-top ---------- */
  var header = $('.site-header');
  var mobileCta = $('.mobile-cta');
  var toTop = $('.to-top');
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (mobileCta) mobileCta.classList.toggle('is-visible', y > 480);
    if (toTop) toTop.classList.toggle('is-visible', y > 900);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });

  /* ---------- Desktop dropdown ---------- */
  $$('.has-dropdown').forEach(function (item) {
    var trigger = $('.nav-link', item);
    var timer;
    function open() { clearTimeout(timer); item.classList.add('is-open'); trigger.setAttribute('aria-expanded', 'true'); }
    function close() { timer = setTimeout(function () { item.classList.remove('is-open'); trigger.setAttribute('aria-expanded', 'false'); }, 140); }
    item.addEventListener('mouseenter', open);
    item.addEventListener('mouseleave', close);
    item.addEventListener('focusin', open);
    item.addEventListener('focusout', function (e) { if (!item.contains(e.relatedTarget)) close(); });
    trigger.addEventListener('click', function (e) {
      // First tap on touch devices opens the menu instead of navigating
      if (!item.classList.contains('is-open') && window.matchMedia('(hover: none)').matches) { e.preventDefault(); open(); }
    });
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { item.classList.remove('is-open'); trigger.setAttribute('aria-expanded', 'false'); trigger.focus(); }
      if (e.key === 'ArrowDown' && document.activeElement === trigger) { e.preventDefault(); open(); var first = $('.dropdown a', item); if (first) first.focus(); }
    });
  });

  /* ---------- Mobile nav ---------- */
  var toggle = $('.nav-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var open = !document.body.classList.contains('nav-open');
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { toggle.click(); toggle.focus(); }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1240 && document.body.classList.contains('nav-open')) toggle.click();
    });
  }
  $$('.m-group > .m-link').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var g = btn.parentElement; var open = !g.classList.contains('is-open');
      g.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open));
    });
  });

  /* ---------- Accordions ---------- */
  $$('[data-accordion]').forEach(function (acc) {
    var single = acc.getAttribute('data-accordion') === 'single';
    $$('.acc-trigger, .sym-trigger', acc).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = btn.closest('.acc-item, .sym-item');
        var willOpen = !item.classList.contains('is-open');
        if (single) {
          $$('.acc-item.is-open, .sym-item.is-open', acc).forEach(function (o) {
            if (o !== item) { o.classList.remove('is-open'); var b = $('.acc-trigger, .sym-trigger', o); if (b) b.setAttribute('aria-expanded', 'false'); }
          });
        }
        item.classList.toggle('is-open', willOpen);
        btn.setAttribute('aria-expanded', String(willOpen));
        acc.dispatchEvent(new CustomEvent('acc:change', { detail: { item: item, open: willOpen } }));
      });
    });
  });

  /* ---------- Tabs (common problems) ---------- */
  $$('[data-tabs]').forEach(function (wrap) {
    var tabs = $$('[role="tab"]', wrap);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var sel = t === tab;
        t.setAttribute('aria-selected', String(sel)); t.tabIndex = sel ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) {
          panel.hidden = !sel;
          if (sel) { panel.classList.remove('is-entering'); void panel.offsetWidth; panel.classList.add('is-entering'); }
        }
      });
      if (focus) tab.focus();
      if (tab.scrollIntoView && window.innerWidth < 760) tab.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* ---------- "What are you noticing?" chips ---------- */
  $$('[data-symptoms]').forEach(function (card) {
    var box = $('.help-suggest', card);
    var inner = $('.help-suggest .inner', card);
    $$('.chip', card).forEach(function (chip) {
      chip.addEventListener('click', function () {
        var on = chip.getAttribute('aria-pressed') !== 'true';
        $$('.chip', card).forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        chip.setAttribute('aria-pressed', String(on));
        if (on) { inner.innerHTML = chip.getAttribute('data-suggest'); box.classList.add('is-open'); }
        else box.classList.remove('is-open');
      });
    });
  });

  /* ---------- ZIP checker ---------- */
  var AREAS = window.LIBERTY_AREAS || [];
  function findZip(zip) {
    for (var i = 0; i < AREAS.length; i++) { if (AREAS[i].zips.indexOf(zip) > -1) return AREAS[i]; }
    if (/^782\d\d$/.test(zip)) return { name: 'San Antonio', zone: 'San Antonio' };
    return null;
  }
  $$('[data-zip-form]').forEach(function (form) {
    var input = $('input', form);
    var out = form.parentElement.querySelector('.zip-result');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var zip = (input.value || '').replace(/\D/g, '').slice(0, 5);
      out.className = 'zip-result';
      if (zip.length !== 5) { out.classList.add('is-err'); out.textContent = 'Please enter a 5-digit ZIP code.'; input.focus(); return; }
      var hit = findZip(zip);
      if (hit) {
        out.classList.add('is-ok');
        out.innerHTML = '<strong>Good news — ' + zip + ' (' + hit.name + ') is in our service area.</strong> Service is subject to availability, so call or book online to confirm a time.';
      } else {
        out.classList.add('is-no');
        out.innerHTML = zip + ' isn’t on our list yet. Give us a call at <a href="tel:+12108905150">210-890-5150</a> — we may still be able to reach you.';
      }
      $$('.zone li').forEach(function (li) { li.classList.toggle('is-match', !!hit && li.getAttribute('data-zips').split(' ').indexOf(zip) > -1); });
      if (hit) {
        $$('.communities .pill').forEach(function (p) { if (p.textContent.trim() === hit.name) p.click(); });
      }
    });
    input.addEventListener('input', function () { input.value = input.value.replace(/\D/g, '').slice(0, 5); });
  });

  /* ---------- Community pills (map) ---------- */
  $$('.communities').forEach(function (box) {
    var line = $('.zip-line', box);
    var wrap = box.closest('.area-wrap');
    $$('.pill', box).forEach(function (p) {
      p.addEventListener('click', function () {
        var name = p.textContent.trim();
        $$('.pill', box).forEach(function (o) { o.setAttribute('aria-pressed', String(o === p)); });
        line.innerHTML = name + ': ZIP ' + p.getAttribute('data-zips') + ' · <a href="' + box.getAttribute('data-areas-href') + '">All service areas</a>';
        if (wrap) $$('.map-pin', wrap).forEach(function (pin) { pin.classList.toggle('is-active', pin.getAttribute('data-pin') === name); });
      });
    });
  });

  /* ---------- Guides filter ---------- */
  $$('[data-guide-filter]').forEach(function (bar) {
    var cards = $$('.guide-card');
    var empty = $('.empty-note');
    function apply(cat) {
      var shown = 0;
      $$('.filter-btn', bar).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cat') === cat)); });
      cards.forEach(function (c) {
        var ok = cat === 'all' || c.getAttribute('data-cat') === cat;
        c.classList.toggle('is-hidden', !ok);
        c.classList.remove('is-showing');
        if (ok) { void c.offsetWidth; c.classList.add('is-showing'); shown++; }
      });
      if (empty) empty.style.display = shown ? 'none' : 'block';
    }
    $$('.filter-btn', bar).forEach(function (b) {
      b.addEventListener('click', function () {
        var cat = b.getAttribute('data-cat'); apply(cat);
        if (history.replaceState) history.replaceState(null, '', cat === 'all' ? location.pathname : '#' + cat);
      });
    });
    var initial = (location.hash || '').slice(1);
    if (initial && $('.filter-btn[data-cat="' + initial + '"]', bar)) apply(initial);
  });

  /* ---------- Fridge diagram <-> symptoms ---------- */
  var diagram = $('[data-diagram]');
  if (diagram) {
    var symAcc = $('[data-symptom-list]');
    var caption = $('.diag-caption');
    var hots = $$('.hot', diagram);
    var parts = window.LIBERTY_PARTS || {};
    function light(nums) { hots.forEach(function (h) { h.classList.toggle('is-lit', nums.indexOf(h.getAttribute('data-part')) > -1); }); }
    function showSymptom(item) {
      var nums = (item.getAttribute('data-parts') || '').split(',');
      light(nums);
      caption.innerHTML = '<strong>' + $('.st', item).textContent + '</strong><span>Usually involves parts ' + nums.join(', ') + ' on the diagram.</span>';
    }
    symAcc.addEventListener('acc:change', function (e) {
      if (e.detail.open) showSymptom(e.detail.item);
      else { var o = $('.sym-item.is-open', symAcc); if (o) showSymptom(o); else light([]); }
    });
    function pickPart(h) {
      var n = h.getAttribute('data-part');
      light([n]);
      var matches = $$('.sym-item', symAcc).filter(function (s) { return (s.getAttribute('data-parts') || '').split(',').indexOf(n) > -1; });
      var names = matches.map(function (m) { return $('.st', m).textContent; });
      caption.innerHTML = '<strong>' + n + '. ' + (parts[n] || 'Part') + '</strong><span>' + (names.length ? 'Linked to: ' + names.join(' · ') : 'Ask the technician about this part.') + '</span>';
      matches.forEach(function (m) { m.classList.remove('is-flash'); void m.offsetWidth; m.classList.add('is-flash'); });
    }
    hots.forEach(function (h) {
      h.addEventListener('click', function () { pickPart(h); });
      h.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickPart(h); } });
    });
    $$('.part-pill').forEach(function (p) {
      p.addEventListener('click', function () { var h = $('.hot[data-part="' + p.getAttribute('data-part') + '"]', diagram); if (h) pickPart(h); });
    });
    var firstOpen = $('.sym-item.is-open', symAcc); if (firstOpen) showSymptom(firstOpen);
  }

  /* ---------- Layout / brand picker ---------- */
  $$('[data-picker]').forEach(function (picker) {
    var data = window.LIBERTY_PICKER || { layouts: {}, brands: {} };
    var state = { layout: picker.getAttribute('data-layout'), brand: picker.getAttribute('data-brand') };
    var title = $('[data-pick-title]', picker), aboutEl = $('[data-pick-about]', picker), brandEl = $('[data-pick-brand]', picker), brandLbl = $('[data-pick-brand-label]', picker), body = $('.ic-body', picker), icon = $('[data-pick-icon]', picker);
    function render() {
      var L = data.layouts[state.layout] || {}, B = data.brands[state.brand] || {};
      title.textContent = (B.label || state.brand) + ' ' + (L.label || '');
      aboutEl.textContent = L.text || '';
      brandLbl.textContent = 'What we see on ' + (B.label || state.brand);
      brandEl.textContent = B.text || '';
      if (icon && L.icon) icon.innerHTML = L.icon;
      body.classList.remove('is-swapping'); void body.offsetWidth; body.classList.add('is-swapping');
    }
    $$('[data-layout-opt]', picker).forEach(function (b) {
      b.addEventListener('click', function () {
        state.layout = b.getAttribute('data-layout-opt');
        $$('[data-layout-opt]', picker).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        render();
      });
    });
    $$('[data-brand-opt]', picker).forEach(function (b) {
      b.addEventListener('click', function () {
        state.brand = b.getAttribute('data-brand-opt');
        $$('[data-brand-opt]', picker).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        render();
      });
    });
  });

  /* ---------- Scrollspy (stepper / table of contents) ---------- */
  $$('[data-spy]').forEach(function (nav) {
    var links = $$('a[href^="#"]', nav);
    var targets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
    function update() {
      var pos = (window.scrollY || window.pageYOffset) + window.innerHeight * 0.3;
      var idx = 0;
      targets.forEach(function (t, i) { if (t && t.getBoundingClientRect().top + window.pageYOffset <= pos) idx = i; });
      links.forEach(function (a, i) {
        a.classList.toggle('is-active', i === idx);
        a.classList.toggle('is-done', i < idx);
        a.classList.toggle('is-next', i === idx + 1);
        if (i === idx) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      var bar = nav.querySelector('.progress');
      if (bar && links[idx]) { var to = links[Math.min(idx + 1, links.length - 1)]; bar.style.height = (to.offsetTop - links[0].offsetTop) + 'px'; }
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* ---------- Lightbox (about gallery) ---------- */
  var gallery = $('[data-gallery]');
  if (gallery) {
    var items = $$('button', gallery);
    var lb = document.createElement('div');
    lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo viewer');
    lb.innerHTML = '<button class="lb-btn lb-close" aria-label="Close">' + svgX() + '</button><button class="lb-btn lb-prev" aria-label="Previous photo">' + svgChev(180) + '</button><figure><img alt=""><figcaption></figcaption></figure><button class="lb-btn lb-next" aria-label="Next photo">' + svgChev(0) + '</button>';
    document.body.appendChild(lb);
    var img = $('img', lb), cap = $('figcaption', lb), cur = 0, lastFocus = null;
    function show(i) { cur = (i + items.length) % items.length; var b = items[cur]; var im = $('img', b); img.src = im.getAttribute('src'); img.alt = im.alt; cap.textContent = b.getAttribute('data-caption'); }
    function openLb(i) { lastFocus = document.activeElement; show(i); lb.classList.add('is-open'); document.body.style.overflow = 'hidden'; $('.lb-close', lb).focus(); }
    function closeLb() { lb.classList.remove('is-open'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
    items.forEach(function (b, i) { b.addEventListener('click', function () { openLb(i); }); });
    $('.lb-close', lb).addEventListener('click', closeLb);
    $('.lb-prev', lb).addEventListener('click', function () { show(cur - 1); });
    $('.lb-next', lb).addEventListener('click', function () { show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') show(cur + 1);
      if (e.key === 'ArrowLeft') show(cur - 1);
    });
  }
  function svgX() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'; }
  function svgChev(r) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(' + r + 'deg)"><path d="M9 6l6 6-6 6"/></svg>'; }

  /* ---------- Scroll reveal ---------- */
  var revealEls = $$('.reveal, .reveal-stagger');
  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Current year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
