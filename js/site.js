// Shared by every page. No build step and no libraries.
(function () {
  var EMAIL = 'info@kijijini.africa';
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  // Email links ask how the visitor wants to write, because many browsers have no email app set up
  // and do nothing on a plain email link. The contact form does not use this: it sends from the site.
  var mailBox;
  function openEmail(subject, lines) {
    var body = lines.join('\r\n'), enc = encodeURIComponent;
    if (!mailBox) {
      mailBox = document.createElement('dialog');
      mailBox.className = 'mail-box';
      mailBox.setAttribute('aria-labelledby', 'mail-title');
      mailBox.innerHTML = '<h2 id="mail-title">How would you like to send it?</h2>' +
        '<p>This goes to <b>' + EMAIL + '</b>. Pick one, then press Send there.</p>' +
        '<a class="btn btn-green" data-by="gmail" target="_blank" rel="noopener">Gmail</a>' +
        '<a class="btn btn-outline" data-by="outlook" target="_blank" rel="noopener">Outlook</a>' +
        '<a class="btn btn-outline" data-by="app">My email app</a>' +
        '<button class="btn btn-outline" type="button" data-by="copy"></button>' +
        '<textarea class="mail-copy" rows="5" readonly hidden aria-label="Your message"></textarea>' +
        '<p class="fine" role="status"></p>' +
        '<button class="mail-close" type="button">Close</button>';
      document.body.appendChild(mailBox);
      $('.mail-close', mailBox).addEventListener('click', function () { mailBox.close(); });
      mailBox.addEventListener('click', function (e) { if (e.target === mailBox) mailBox.close(); });
    }
    var by = function (name) { return $('[data-by=' + name + ']', mailBox); };
    var status = $('[role=status]', mailBox), text = $('.mail-copy', mailBox);
    by('gmail').href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + enc(EMAIL) + '&su=' + enc(subject) + '&body=' + enc(body);
    by('outlook').href = 'https://outlook.live.com/mail/0/deeplink/compose?to=' + enc(EMAIL) + '&subject=' + enc(subject) + '&body=' + enc(body);
    by('app').href = 'mailto:' + EMAIL + '?subject=' + enc(subject) + '&body=' + enc(body);
    by('copy').textContent = body ? 'Copy the message' : 'Copy the address';
    status.textContent = '';
    text.hidden = true;
    text.value = body ? 'To: ' + EMAIL + '\nSubject: ' + subject + '\n\n' + lines.join('\n') : EMAIL;
    by('copy').onclick = function () {
      var showText = function () { text.hidden = false; text.select(); status.textContent = 'Copy the text above.'; };
      if (!navigator.clipboard) return showText();
      navigator.clipboard.writeText(text.value).then(function () {
        status.textContent = body ? 'Copied. Paste it into an email to ' + EMAIL + '.' : 'Copied.';
      }, showText);
    };
    mailBox.showModal();
  }

  // Email links on the page get the same choice.
  $$('a[href^="mailto:"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var subject = new URL(a.href).searchParams.get('subject');
      openEmail(subject || 'Website enquiry', subject ? ['Hello Kijijini Africa,', '', subject + '.', '', 'My name: '] : []);
    });
  });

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
    // Ask for a slide's photo only when it is about to be needed, so it does not slow down the rest of the page.
    var loadPhoto = function (i) { slides[i % slides.length].classList.add('has-photo'); };
    var pageLoaded = document.readyState === 'complete';
    if (!pageLoaded) window.addEventListener('load', function () { pageLoaded = true; loadPhoto(current + 1); });
    var current = 0, timer;
    var show = function (i) {
      current = i;
      loadPhoto(i);
      if (pageLoaded) loadPhoto(i + 1);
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

  // Contact form: /api/contact emails the message. The button shrinks to a spinner, then turns green with a tick.
  var contact = $('#contact-form');
  if (contact) {
    var send = $('.send', contact), sendText = $('.send-text', contact), note = $('.send-note', contact);
    var setSend = function (state, label) { send.dataset.state = state; sendText.textContent = label; };
    var say = function (cls, title, text) {
      var box = document.createElement('p'), b = document.createElement('b');
      box.className = cls;
      b.textContent = title;
      box.append(b, text);
      note.replaceChildren(box);
    };
    contact.addEventListener('submit', function (e) {
      e.preventDefault();
      if (send.dataset.state === 'sending' || send.dataset.state === 'sent') return;
      var data = Object.fromEntries(new FormData(contact));
      note.replaceChildren();
      setSend('sending', 'Sending');
      // Keep the spinner up long enough to be seen, even when sending is instant.
      var pause = new Promise(function (done) { setTimeout(done, 900); });
      var request = fetch('/api/contact', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
      }).then(function (res) { return res.ok; }, function () { return false; });
      Promise.all([request, pause]).then(function (result) {
        if (result[0]) {
          contact.reset();
          setSend('sent', 'Message sent');
          say('is-sent', 'Your message has been sent.', 'Thank you, ' + data.name.trim() + '. We will reply to ' + data.email.trim() + '.');
        } else {
          setSend('', 'Try again');
          say('is-failed', 'Your message was not sent.', 'What you wrote is still here. Try again, or email us at ' + EMAIL + '.');
        }
      });
    });
    // Starting another message brings the normal button back.
    contact.addEventListener('input', function () {
      if (send.dataset.state === 'sent') { setSend('', 'Send message'); note.replaceChildren(); }
    });
  }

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
      var folder = '/images/gallery/' + album.folder + '/';
      img.alt = ph[1];
      img.loading = 'lazy';
      // Small copies come from tools/shrink-gallery.py. Without one, show the full photo.
      img.onerror = function () { img.onerror = null; img.src = folder + ph[0]; };
      img.src = folder + 'small/' + ph[0].replace(/\.\w+$/, '.avif');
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
