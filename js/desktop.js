// Surbhi OS: boot screen, desktop icons, draggable windows, taskbar and a tiny terminal.
import { profile, experience, education, projects, skills } from './data.js';

const $ = (sel, el = document) => el.querySelector(sel);
const desktop = $('#desktop');
const boot = $('#boot');
const iconsEl = $('#icons');
const windowsEl = $('#windows');
const tasksEl = $('#tasks');
const startMenu = $('#start-menu');

// ---------- apps ----------
const APPS = {
  about: {
    title: 'About Me', icon: '👩‍💻', w: 460,
    render: () => `
      <div class="about">
        <div class="avatar" aria-hidden="true">🌸</div>
        <div>
          <h2>${profile.name}</h2>
          <p class="muted">${profile.role} · ${profile.location}</p>
        </div>
      </div>
      ${profile.about.map((p) => `<p>${p}</p>`).join('')}
      <div class="btn-row">
        <button class="pixel-btn small" data-open="experience">Experience</button>
        <button class="pixel-btn small" data-open="projects">Projects</button>
        <button class="pixel-btn small" data-open="contact">Say hi</button>
      </div>`,
  },
  experience: {
    title: 'Experience', icon: '💼', w: 560,
    render: () => experience.map((job) => `
      <article class="job">
        <h3>${job.company}</h3>
        ${job.titles.map(([t, d]) => `<p class="job-title"><span>${t}</span><span class="muted">${d}</span></p>`).join('')}
        <ul>${job.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
      </article>`).join('') + `
      <h3>Education</h3>
      ${education.map(([s, d, y]) => `<p class="job-title"><span><b>${s}</b> — ${d}</span><span class="muted">${y}</span></p>`).join('')}`,
  },
  projects: {
    title: 'Projects', icon: '📁', w: 600,
    render: () => `<div class="proj-grid">${projects.map((p) => `
      <article class="proj">
        <div class="proj-icon" aria-hidden="true">${p.icon}</div>
        <h3>${p.name}</h3>
        <p class="tag">${p.stack}</p>
        <p>${p.text}</p>
        ${p.link ? `<a class="pixel-link" href="${p.link}" target="_blank" rel="noopener">View code ↗</a>` : '<span class="muted small-text">🔒 private</span>'}
      </article>`).join('')}</div>`,
  },
  skills: {
    title: 'Skills', icon: '✨', w: 520,
    render: () => skills.map(([group, list]) => `
      <h3>${group}</h3>
      <div class="chips">${list.map((s) => `<span class="chip">${s}</span>`).join('')}</div>`).join(''),
  },
  contact: {
    title: 'Contact', icon: '💌', w: 400,
    render: () => `
      <p>Want to talk about LLM apps, RAG or Python backends? My inbox is open.</p>
      <ul class="contact">
        <li><span>📧</span><a href="mailto:${profile.email}">${profile.email}</a></li>
        <li><span>🔗</span><a href="${profile.linkedin}" target="_blank" rel="noopener">LinkedIn</a></li>
        <li><span>🐙</span><a href="${profile.github}" target="_blank" rel="noopener">GitHub</a></li>
      </ul>`,
  },
  terminal: {
    title: 'Terminal', icon: '⌨️', w: 520, cls: 'term-win',
    render: () => `<div class="term" tabindex="0"><div class="term-out"></div>
      <label class="term-line"><span class="prompt">surbhi@os:~$</span><input class="term-in" autocomplete="off" spellcheck="false" aria-label="Terminal input"></label></div>`,
    mount: mountTerminal,
  },
  readme: {
    title: 'readme.txt', icon: '📝', w: 380,
    render: () => `<pre class="notepad">Welcome to Surbhi OS ♥

- Double-click icons to open them
  (single tap on phones).
- Drag windows by their title bar.
- Try the Terminal: type "help".
- Start → "Back to room" to see
  the desk again.

Built with Three.js and plain
HTML/CSS/JS. No frameworks.</pre>`,
  },
};

const ICON_ORDER = ['about', 'experience', 'projects', 'skills', 'contact', 'terminal', 'readme'];

// ---------- icons ----------
const isTouch = matchMedia('(pointer: coarse)').matches;
ICON_ORDER.forEach((id) => {
  const a = APPS[id];
  const b = document.createElement('button');
  b.className = 'icon';
  b.innerHTML = `<span class="icon-img" aria-hidden="true">${a.icon}</span><span class="icon-label">${a.title}</span>`;
  b.addEventListener(isTouch ? 'click' : 'dblclick', () => openApp(id));
  b.addEventListener('keydown', (e) => { if (e.key === 'Enter') openApp(id); });
  iconsEl.appendChild(b);
});

// ---------- window manager ----------
let zTop = 10;
let cascade = 0;
const open = new Map(); // id -> { win, task }

function focusWin(id) {
  const o = open.get(id);
  if (!o) return;
  o.win.hidden = false;
  o.win.style.zIndex = ++zTop;
  open.forEach((v, k) => { v.win.classList.toggle('active', k === id); v.task.classList.toggle('active', k === id); });
}

function openApp(id) {
  closeStart();
  if (open.has(id)) return focusWin(id);
  const app = APPS[id];
  const win = document.createElement('section');
  win.className = `win ${app.cls || ''}`;
  win.setAttribute('role', 'dialog');
  win.setAttribute('aria-label', app.title);
  win.innerHTML = `
    <header class="win-bar">
      <span class="win-title"><span aria-hidden="true">${app.icon}</span> ${app.title}</span>
      <span class="win-btns">
        <button data-act="min" aria-label="Minimize">_</button>
        <button data-act="max" aria-label="Maximize">▢</button>
        <button data-act="close" aria-label="Close">✕</button>
      </span>
    </header>
    <div class="win-body">${app.render()}</div>`;

  const W = Math.min(app.w, window.innerWidth - 24);
  win.style.width = W + 'px';
  const left = Math.max(12, Math.min(window.innerWidth - W - 12, 140 + cascade * 34));
  win.style.left = left + 'px';
  win.style.top = 40 + cascade * 30 + 'px';
  cascade = (cascade + 1) % 6;
  windowsEl.appendChild(win);

  const task = document.createElement('button');
  task.className = 'task';
  task.innerHTML = `<span aria-hidden="true">${app.icon}</span> <span class="task-label">${app.title}</span>`;
  task.addEventListener('click', () => {
    const active = win.classList.contains('active') && !win.hidden;
    if (active) { win.hidden = true; win.classList.remove('active'); task.classList.remove('active'); }
    else focusWin(id);
  });
  tasksEl.appendChild(task);
  open.set(id, { win, task });

  win.addEventListener('pointerdown', () => focusWin(id));
  win.querySelector('.win-btns').addEventListener('click', (e) => {
    const act = e.target.closest('button')?.dataset.act;
    if (act === 'close') { win.remove(); task.remove(); open.delete(id); }
    if (act === 'min') { win.hidden = true; win.classList.remove('active'); task.classList.remove('active'); }
    if (act === 'max') win.classList.toggle('max');
  });
  win.addEventListener('click', (e) => {
    const o = e.target.closest('[data-open]');
    if (o) openApp(o.dataset.open);
  });
  makeDraggable(win);
  app.mount?.(win);
  focusWin(id);
}

function makeDraggable(win) {
  const bar = win.querySelector('.win-bar');
  let sx, sy, ox, oy, dragging = false;
  bar.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') || win.classList.contains('max') || window.innerWidth < 640) return;
    dragging = true;
    sx = e.clientX; sy = e.clientY;
    ox = win.offsetLeft; oy = win.offsetTop;
    bar.setPointerCapture(e.pointerId);
  });
  bar.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const maxX = window.innerWidth - 80, maxY = window.innerHeight - 80;
    win.style.left = Math.max(-win.offsetWidth + 80, Math.min(maxX, ox + e.clientX - sx)) + 'px';
    win.style.top = Math.max(0, Math.min(maxY, oy + e.clientY - sy)) + 'px';
  });
  bar.addEventListener('pointerup', () => { dragging = false; });
  bar.addEventListener('dblclick', (e) => { if (!e.target.closest('button')) win.classList.toggle('max'); });
}

// ---------- start menu ----------
const startList = $('#start-list');
ICON_ORDER.forEach((id) => {
  const li = document.createElement('li');
  li.innerHTML = `<button><span aria-hidden="true">${APPS[id].icon}</span> ${APPS[id].title}</button>`;
  li.firstChild.addEventListener('click', () => openApp(id));
  startList.appendChild(li);
});
const sep = document.createElement('li');
sep.className = 'sep';
startList.appendChild(sep);
[['🏠', 'Back to room', backToRoom], ['🔁', 'Restart', () => { closeStart(); runBoot(); }]].forEach(([ic, label, fn]) => {
  const li = document.createElement('li');
  li.innerHTML = `<button><span aria-hidden="true">${ic}</span> ${label}</button>`;
  li.firstChild.addEventListener('click', fn);
  startList.appendChild(li);
});

function closeStart() { startMenu.hidden = true; $('#start-btn').classList.remove('active'); }
$('#start-btn').addEventListener('click', (e) => {
  e.stopPropagation();
  startMenu.hidden = !startMenu.hidden;
  $('#start-btn').classList.toggle('active', !startMenu.hidden);
});
document.addEventListener('click', (e) => { if (!startMenu.hidden && !e.target.closest('#start-menu')) closeStart(); });

let hasRoom = true;
function backToRoom() {
  closeStart();
  if (!hasRoom) return;
  desktop.hidden = true;
  document.dispatchEvent(new CustomEvent('back-to-room'));
}

// ---------- clock ----------
function tick() {
  $('#clock').textContent = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
tick();
setInterval(tick, 15000);

// ---------- desktop petals ----------
function spawnPetals(n = 18, burst = false) {
  const box = $('#petals');
  for (let i = 0; i < n; i++) {
    const p = document.createElement('span');
    p.className = 'petal';
    p.style.left = Math.random() * 100 + 'vw';
    p.style.animationDuration = (burst ? 3 : 9) + Math.random() * 8 + 's';
    p.style.animationDelay = (burst ? Math.random() : Math.random() * -15) + 's';
    p.style.transform = `scale(${0.6 + Math.random() * 0.8})`;
    box.appendChild(p);
    if (burst) setTimeout(() => p.remove(), 12000);
  }
}
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) spawnPetals();

// ---------- boot ----------
const BOOT_LINES = [
  'SURBHI-BIOS v1.0  (c) 2026',
  'Checking memory ......... 1,300+ tests OK',
  'Loading python3 ......... OK',
  'Mounting /projects ...... OK',
  'Starting RAG engine ..... grounded ✓',
  'Brewing coffee .......... ☕',
  'Welcome, visitor ♥',
];
let booting = null;
function runBoot(instant = false) {
  desktop.hidden = true;
  if (instant) return showDesktop();
  boot.hidden = false;
  const log = $('#boot-log');
  const fill = $('#boot-fill');
  log.textContent = '';
  fill.style.width = '0%';
  let i = 0;
  clearInterval(booting);
  booting = setInterval(() => {
    log.textContent += BOOT_LINES[i] + '\n';
    i++;
    fill.style.width = (i / BOOT_LINES.length) * 100 + '%';
    if (i === BOOT_LINES.length) {
      clearInterval(booting);
      setTimeout(showDesktop, 450);
    }
  }, 260);
}
function showDesktop() {
  boot.hidden = true;
  desktop.hidden = false;
  document.dispatchEvent(new CustomEvent('desktop-shown'));
  if (!open.size) openApp(window.innerWidth < 640 ? 'readme' : 'about');
}
document.addEventListener('boot-desktop', (e) => {
  if (e.detail?.instant) hasRoom = false;
  runBoot(e.detail?.instant);
});

// ---------- terminal ----------
function mountTerminal(win) {
  const out = win.querySelector('.term-out');
  const input = win.querySelector('.term-in');
  const history = [];
  let hi = 0;
  const print = (html) => { out.insertAdjacentHTML('beforeend', `<div>${html}</div>`); out.parentElement.scrollTop = 1e9; };

  const CMDS = {
    help: () => print(`commands: <b>whoami</b> · <b>about</b> · <b>experience</b> · <b>projects</b> · <b>skills</b> · <b>contact</b> · <b>sakura</b> · <b>coffee</b> · <b>date</b> · <b>clear</b> · <b>exit</b>`),
    whoami: () => print(`${profile.name} — ${profile.role}`),
    about: () => openApp('about'),
    experience: () => openApp('experience'),
    projects: () => print(projects.map((p) => `${p.icon} ${p.name} — <span class="muted">${p.stack}</span>`).join('<br>')),
    skills: () => print(skills.map(([g, l]) => `<b>${g}:</b> ${l.join(', ')}`).join('<br>')),
    contact: () => print(`📧 <a href="mailto:${profile.email}">${profile.email}</a>`),
    sakura: () => { spawnPetals(40, true); print('🌸 petals deployed'); },
    coffee: () => print('☕ brewing... try <a href="https://github.com/Surbhirikhari/CherryBloomCafe" target="_blank" rel="noopener">CherryBloomCafe</a>'),
    date: () => print(new Date().toString()),
    clear: () => { out.innerHTML = ''; },
    exit: () => win.querySelector('[data-act="close"]').click(),
    sudo: () => print('nice try 😌'),
    ls: () => print('about.txt  experience/  projects/  skills.json  contact.md'),
  };

  print('Surbhi OS terminal. Type <b>help</b> to start.');
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && history.length) { hi = Math.max(0, hi - 1); input.value = history[hi]; e.preventDefault(); return; }
    if (e.key === 'ArrowDown' && history.length) { hi = Math.min(history.length, hi + 1); input.value = history[hi] || ''; e.preventDefault(); return; }
    if (e.key !== 'Enter') return;
    const raw = input.value.trim();
    input.value = '';
    print(`<span class="prompt">surbhi@os:~$</span> ${raw.replace(/[<>&]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))}`);
    if (!raw) return;
    history.push(raw);
    hi = history.length;
    const cmd = raw.split(/\s+/)[0].toLowerCase();
    (CMDS[cmd] || (() => print(`command not found: ${cmd.replace(/[<>&]/g, '')} — try <b>help</b>`)))();
  });
  win.querySelector('.term').addEventListener('click', () => input.focus());
  setTimeout(() => input.focus(), 50);
}
