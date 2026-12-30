// Shared by every page. No build step and no libraries.
(function () {
  var EMAIL = 'info@kijijini.africa';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // Opens the visitor's own email app with the message filled in. Nothing is sent from the site itself.
  function openEmail(subject, lines) {
    location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\r\n'));
  }

  // Phone menu
  var menuBtn = $('.menu-btn'), links = $('.links');
  if (menuBtn) {
    var setMenu = function (open) {
      links.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', open);
      menuBtn.textContent = open ? 'Close' : 'Menu';
    };
    menuBtn.addEventListener('click', function () { setMenu(!links.classList.contains('is-open')); });
    links.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  }

  // Hero: changes slide every 6 seconds, forever. A dot jumps to a slide and restarts the count.
  var slides = $$('.slide'), dots = $$('.dots button');
  if (slides.length) {
    var current = 0, timer;
    var show = function (i) {
      current = i;
      slides.forEach(function (s, n) { s.classList.toggle('is-on', n === i); });
      dots.forEach(function (d, n) { n === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'); });
      clearTimeout(timer);
      timer = setTimeout(function () { show((current + 1) % slides.length); }, 6000);
    };
    dots.forEach(function (d, n) { d.addEventListener('click', function () { show(n); }); });
    show(0);
  }

  // Tabs: each button's aria-controls names the panel it opens.
  $$('[role=tablist]').forEach(function (list) {
    var tabs = $$('[role=tab]', list);
    var pick = function (tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) {
        var step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        var next = tabs[(i + step + tabs.length) % tabs.length];
        pick(next); next.focus();
      });
    });
    // Footer links such as "For farmers" open the matching tab.
    $$('[data-tab]').forEach(function (a) {
      var tab = tabs.filter(function (t) { return t.id === a.dataset.tab; })[0];
      if (tab) a.addEventListener('click', function () { pick(tab); });
    });
  });

  // Contact form
  var contact = $('#contact-form');
  if (contact) contact.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = contact.elements;
    openEmail('Website enquiry: ' + f.topic.value, [
      f.message.value, '', 'Name: ' + f.name.value, 'Reach me on: ' + f.reach.value, 'Interested in: ' + f.topic.value
    ]);
  });

  // Fund page
  var pledge = $('#pledge-form');
  if (pledge) {
    var presets = { KES: [1000, 2500, 5000, 10000], USD: [10, 25, 50, 100] };
    var start = { KES: 5000, USD: 50 };
    var p = pledge.elements, box = $('.presets'), submit = $('[type=submit]', pledge);
    var gift = function () {
      return p.currency.value + '\u00a0' + Number(p.amount.value || 0).toLocaleString('en-KE') + (p.often.value === 'monthly' ? ' a month' : '');
    };
    var refresh = function () {
      $('.amount span').textContent = p.currency.value;
      submit.textContent = 'Email us about giving ' + gift();
      $$('input', box).forEach(function (r) { r.checked = Number(r.value) === Number(p.amount.value); });
    };
    var drawPresets = function () {
      box.innerHTML = presets[p.currency.value].map(function (n) {
        return '<label><input type="radio" name="preset" value="' + n + '"><span>' + p.currency.value + ' ' + n.toLocaleString('en-KE') + '</span></label>';
      }).join('');
    };
    pledge.addEventListener('input', function (e) {
      if (e.target.name === 'currency') { p.amount.value = start[p.currency.value]; drawPresets(); }
      if (e.target.name === 'preset') p.amount.value = e.target.value;
      refresh();
    });
    pledge.addEventListener('submit', function (e) {
      e.preventDefault();
      openEmail('I would like to give ' + gift(), [
        'Hello Kijijini Africa,', '',
        'I would like to give ' + gift() + ' towards ' + p.towards.value + '.',
        'Please tell me how to pay.', '', 'My name: '
      ]);
    });
    drawPresets(); refresh();
  }

  // Gallery: albums come from js/albums.js
  var albumList = $('#albums');
  if (albumList && window.ALBUMS) {
    var make = function (tag, text, cls) {
      var el = document.createElement(tag);
      if (text) el.textContent = text;
      if (cls) el.className = cls;
      return el;
    };
    var photo = function (album, ph) {
      var img = make('img');
      img.src = '/images/gallery/' + album.folder + '/' + ph[0];
      img.alt = ph[1];
      img.loading = 'lazy';
      return img;
    };
    var meta = function (a) { return [a.date, a.place, a.photos.length + ' photos'].filter(Boolean).join(' · '); };
    var openAlbum = function (album) {
      $('#album-title').textContent = album.title;
      $('#album-text').textContent = album.text;
      $('#album-meta').textContent = meta(album);
      $('#photos').replaceChildren.apply($('#photos'), album.photos.map(function (ph) { return photo(album, ph); }));
      $$('.album', albumList).forEach(function (b, i) { b.setAttribute('aria-pressed', window.ALBUMS[i] === album); });
    };
    var next = $('.album-next', albumList);
    window.ALBUMS.forEach(function (album) {
      var b = make('button', '', 'album'), s = make('span'), cover = photo(album, album.photos[0]);
      b.type = 'button';
      cover.alt = '';
      s.append(make('small', album.type), make('b', album.title), meta(album));
      b.append(cover, s);
      b.addEventListener('click', function () { openAlbum(album); });
      albumList.insertBefore(b, next);
    });
    openAlbum(window.ALBUMS[0]);
  }
})();
