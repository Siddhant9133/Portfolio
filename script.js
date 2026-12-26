/* Siddhant Sharma, portfolio. Plain JavaScript, no libraries.
   Without this file the page still reads in full. The 3D keyboard is separate:
   src/keyboard.js, bundled into assets/keyboard.js. */
(function () {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js');

  /* ---------- Website browser ---------- */
  const SITES = {
    sunrise:     { name: 'Sunrise Cricket Academy', host: 'sunrisecricketacademy.com' },
    apnaadmin:   { name: 'Apna Admin', host: 'apnaadmin.com' },
    cloudview75: { name: 'CloudView 75', host: 'cloudview75.com' },
    wilnyx:      { name: 'WILNYX', host: 'wilnyx.com' }
  };
  const VIEW = { desk: 1280, phone: 390 };

  function initDemo() {
    const screen = $('#screen');
    const handset = $('.handset');
    const live = $('#live');
    const desk = $('#shotDesk');
    const phone = $('#shotPhone');
    let site = 'sunrise';
    let mode = 'desk';
    let frame = null;

    // Lay the site out at its real width, then scale it to fit the preview.
    const fit = () => {
      if (!frame) return;
      const box = frame.parentElement;
      const scale = box.clientWidth / VIEW[mode];
      frame.style.width = VIEW[mode] + 'px';
      frame.style.height = box.clientHeight / scale + 'px';
      frame.style.transform = 'scale(' + scale + ')';
    };

    const stop = () => {
      if (frame) frame.remove();
      frame = null;
      live.hidden = false;
      live.textContent = 'Use the live site';
    };

    const start = () => {
      stop();
      frame = document.createElement('iframe');
      frame.className = 'frame frame--' + mode;
      frame.title = SITES[site].name + ', live website';
      frame.src = 'https://' + SITES[site].host + '/';
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
      (mode === 'phone' ? handset : screen).append(frame);
      live.textContent = 'Close live site';
      tilt(0, 0);
      fit();
      $('#say').textContent = SITES[site].name + ' is loading live. You can scroll and click it.';
    };

    const tilt = (x, y) => {
      $('#browser').style.setProperty('--ry', x * 5 + 'deg');
      $('#browser').style.setProperty('--rx', y * -4 + 'deg');
    };

    const show = (id) => {
      site = id;
      stop();
      const { name, host } = SITES[id];
      desk.src = 'assets/projects/' + id + '.webp';
      desk.alt = name + ' website on a desktop screen';
      phone.src = 'assets/projects/' + id + '-phone.webp';
      phone.alt = name + ' website on a phone';
      $('#address').textContent = host;
      $('#address').href = 'https://' + host + '/';
      $$('.info').forEach((box) => { box.hidden = box.dataset.info !== id; });
      $$('#tabs button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
      $('#say').textContent = 'Showing ' + name;
      [desk, phone].forEach((img) => {
        img.classList.remove('swap');
        void img.offsetWidth;               // restart the entrance
        img.classList.add('swap');
      });
    };

    const setMode = (next) => {
      const wasLive = Boolean(frame);
      stop();
      mode = next;
      screen.classList.toggle('is-phone', mode === 'phone');
      $$('.sizes button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
      if (wasLive) start();
    };

    $$('.info').forEach((box) => { box.hidden = box.dataset.info !== site; });
    live.hidden = false;
    live.addEventListener('click', () => (frame ? stop() : start()));
    $$('#tabs button').forEach((b) => b.addEventListener('click', () => show(b.dataset.id)));
    $$('.sizes button').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
    new ResizeObserver(fit).observe(screen);

    // The window leans towards the pointer until a live site is open.
    if (!calm && window.matchMedia('(hover: hover)').matches) {
      const hero = $('#show');
      hero.addEventListener('pointermove', (e) => {
        if (frame) return;
        const r = hero.getBoundingClientRect();
        tilt((e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5);
      });
      hero.addEventListener('pointerleave', () => tilt(0, 0));
    }

    // Fetch the other screenshots once the page is idle, so tabs switch at once.
    window.addEventListener('load', () => {
      Object.keys(SITES).forEach((id) => { new Image().src = 'assets/projects/' + id + '.webp'; });
    });
  }

  /* ---------- Skills with proof ---------- */
  const SUNRISE = 'https://sunrisecricketacademy.com/';
  const APNA = 'https://apnaadmin.com/';
  const CLOUD = 'https://cloudview75.com/';
  const WILNYX = 'https://wilnyx.com/';
  const SKILLS = {
    'React': [
      ['Sunrise Cricket Academy', 'Client website built with React', SUNRISE],
      ['WILNYX', 'Studio website with interactive product demos', WILNYX]
    ],
    'TypeScript': [
      ['WILNYX', 'The whole site, type-checked on every build', WILNYX],
      ['DropZone', 'Apex Legends companion site, in progress']
    ],
    'JavaScript': [
      ['Apna Admin', 'ES6+ with Swiper.js sliders and enquiry forms', APNA],
      ['CloudView 75', 'Galleries and interactive sections', CLOUD],
      ['This portfolio', 'Everything but the 3D keyboard is plain JavaScript']
    ],
    'HTML and CSS': [
      ['Apna Admin', 'One design system across eight page types', APNA],
      ['CloudView 75', 'Mobile-first layout, tested across browsers', CLOUD]
    ],
    'Shopify and Liquid': [
      ['EcomForge internship', 'Customised Shopify stores with Liquid, April to June 2026']
    ],
    'Next.js': [
      ['DropZone', 'Apex Legends companion site, in progress']
    ],
    'Responsive design': [
      ['All four live sites', 'Switch the preview to Phone and see', '#work']
    ],
    'Performance': [
      ['WILNYX', 'Tuned to stay smooth on low-end phones', WILNYX]
    ],
    'SEO': [
      ['WILNYX', 'Service pages, structured data, sitemap and Search Console', WILNYX]
    ],
    'REST APIs': [
      ['Prernagati training', 'Connected front ends to REST APIs, January to July 2026']
    ],
    'Git and GitHub': [
      ['GitHub profile', 'Branches, pull requests and my public code', 'https://github.com/Siddhant9133']
    ]
  };

  function initSkills() {
    const picks = $('#picks');
    const panel = $('#panel');

    const el = (tag, text) => {
      const node = document.createElement(tag);
      if (text) node.textContent = text;
      return node;
    };

    const show = (skill) => {
      const list = el('ul');
      SKILLS[skill].forEach(([title, note, href]) => {
        const item = el('li');
        const head = el(href ? 'a' : 'b', title);
        if (href) {
          head.href = href;
          if (!href.startsWith('#')) { head.target = '_blank'; head.rel = 'noopener'; }
        }
        item.append(head, el('span', note));
        list.append(item);
      });
      panel.replaceChildren(el('h3', skill), list);
      panel.classList.remove('is-new');
      void panel.offsetWidth;
      panel.classList.add('is-new');
      Array.from(picks.children).forEach((b) => b.setAttribute('aria-pressed', String(b.textContent === skill)));
    };

    Object.keys(SKILLS).forEach((skill) => {
      const button = el('button', skill);
      button.type = 'button';
      button.addEventListener('click', () => show(skill));
      picks.append(button);
    });
    show('React');
  }

  /* ---------- Copy email ---------- */
  function initCopy() {
    const button = $('#copy');
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText('sharma.siddhant2504@gmail.com');
        button.textContent = 'Email copied';
      } catch (error) {
        button.textContent = 'Couldn’t copy, select it above';
      }
      window.setTimeout(() => { button.textContent = 'Copy email'; }, 2500);
    });
  }

  /* ---------- Mark the section on screen in the menu ---------- */
  function initMenu() {
    const links = new Map($$('.nav nav a').map((a) => [a.hash.slice(1), a]));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const link = links.get(entry.target.id);
        if (entry.isIntersecting) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -54% 0px' });
    links.forEach((_, id) => spy.observe(document.getElementById(id)));
  }

  /* ---------- 3D keyboard ---------- */
  const NOTES = {
    HTML: 'HTML: in every site I’ve shipped',
    CSS: 'CSS: one design system across Apna Admin',
    JS: 'JavaScript: sliders, forms and this page',
    TS: 'TypeScript: used across WILNYX',
    React: 'React: Sunrise Cricket Academy and WILNYX',
    Next: 'Next.js: building DropZone with it',
    Liquid: 'Liquid: Shopify stores at EcomForge',
    API: 'REST APIs: from my full stack training',
    Git: 'Git: branches and pull requests on GitHub'
  };

  function initKeyboard() {
    const stage = $('#stage');
    const hint = $('#hint');
    const sound = $('#sound');
    let audio = null;

    // A short filtered noise burst sounds like a key switch.
    const click = () => {
      if (!audio) return;
      const length = audio.sampleRate * 0.045;
      const buffer = audio.createBuffer(1, length, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 5);
      const source = audio.createBufferSource();
      const filter = audio.createBiquadFilter();
      const gain = audio.createGain();
      filter.type = 'bandpass';
      filter.frequency.value = 1500 + Math.random() * 700;
      gain.gain.value = 0.7;
      source.buffer = buffer;
      source.connect(filter).connect(gain).connect(audio.destination);
      source.start();
    };

    sound.addEventListener('click', () => {
      if (audio) { audio.close(); audio = null; } else { audio = new AudioContext(); click(); }
      sound.textContent = audio ? 'Sound on' : 'Sound off';
      sound.setAttribute('aria-pressed', String(Boolean(audio)));
    });

    const start = () => {
      try {
        window.startKeyboard($('#keys'), {
          calm,
          onPress(name) {
            click();
            if (NOTES[name]) hint.textContent = NOTES[name];
            else window.setTimeout(() => $('#contact').scrollIntoView(), 260);
          }
        });
        stage.classList.add('is-on');
        sound.hidden = false;
        hint.textContent = window.matchMedia('(hover: hover)').matches ? 'Press a key, or type on yours' : 'Tap a key';
      } catch (error) {
        // No WebGL: the still picture stays in place.
      }
    };
    // The key legends are drawn with the page font, so wait for it (but not for long).
    window.addEventListener('load', () => {
      const font = document.fonts.load('700 96px Inter').catch(() => {});
      Promise.race([font, new Promise((done) => window.setTimeout(done, 1500))]).then(start);
    });
  }

  /* ---------- Name: letters swell near the pointer ---------- */
  function initName() {
    if (calm || !window.matchMedia('(hover: hover)').matches) return;
    const letters = $$('#name i');
    let queued = false;
    let x = 0;
    let y = 0;
    $('.hero').addEventListener('pointermove', (e) => {
      x = e.clientX;
      y = e.clientY;
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const near = letters.map((i) => {
          const r = i.getBoundingClientRect();
          return Math.max(0, 1 - Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) / 190);
        });
        letters.forEach((i, n) => i.style.setProperty('--n', near[n].toFixed(3)));
      });
    });
    $('.hero').addEventListener('pointerleave', () => letters.forEach((i) => i.style.setProperty('--n', 0)));
  }

  /* ---------- Entrances, progress bar and journey line ---------- */
  function initScroll() {
    const big = $('#big');
    const words = big.textContent.split(' ');
    big.replaceChildren(...words.flatMap((word, i) => {
      const outer = document.createElement('span');
      const inner = document.createElement('b');
      inner.textContent = word;
      inner.style.setProperty('--i', i);
      outer.append(inner);
      return [outer, ' '];
    }));

    const seen = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-in');
      seen.unobserve(entry.target);
    }), { threshold: 0.12 });
    [big, ...$$('[data-in]')].forEach((item) => seen.observe(item));

    const path = $('#path');
    let queued = false;
    const update = () => {
      queued = false;
      const room = document.documentElement.scrollHeight - innerHeight;
      $('#progress').style.transform = 'scaleX(' + (room > 0 ? Math.min(scrollY / room, 1) : 0) + ')';
      const r = path.getBoundingClientRect();
      path.style.setProperty('--fill', calm ? 1 : Math.min(Math.max((innerHeight * 0.7 - r.top) / r.height, 0), 1).toFixed(3));
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue, { passive: true });
    update();
  }

  $('#year').textContent = String(new Date().getFullYear());
  [initScroll, initName, initKeyboard, initDemo, initSkills, initCopy, initMenu].forEach((start) => start());
})();
