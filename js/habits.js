const HabitsPage = (() => {
  const DEFAULT_HABITS = [
    { id: 'ecole-matin',  name: 'Cours du matin',       cat: 'ecole', sub: '08:00 – 12:00', icon: 'ti-school',  color: 'blue' },
    { id: 'ecole-am',    name: "Cours de l'après-midi", cat: 'ecole', sub: '13:00 – 17:00', icon: 'ti-school',  color: 'blue' },
    { id: 'sport',       name: 'Salle de sport',        cat: 'sport', sub: 'Séance · 18:15', icon: 'ti-barbell', color: 'teal' },
    { id: 'eau',         name: "Boire 2L d'eau",        cat: 'perso', sub: 'Objectif quotidien', icon: 'ti-droplet', color: 'purple' },
    { id: 'lecture',     name: 'Lecture 20 min',        cat: 'perso', sub: 'Avant de dormir', icon: 'ti-book',   color: 'purple' },
    { id: 'revision',    name: 'Révision du cours',     cat: 'perso', sub: 'Résumé journée',  icon: 'ti-brain',  color: 'amber' },
  ];

  const CATS = [
    { id: 'ecole', label: 'École',  color: 'blue'   },
    { id: 'sport', label: 'Sport',  color: 'teal'   },
    { id: 'perso', label: 'Perso',  color: 'purple' },
  ];

  const COLOR_MAP = {
    blue:   { bg: 'var(--blue-light)',   icon: 'var(--blue-text)',   chk: 'var(--blue)'   },
    teal:   { bg: 'var(--teal-light)',   icon: 'var(--teal-text)',   chk: 'var(--green)'  },
    purple: { bg: 'var(--purple-light)', icon: 'var(--purple-text)', chk: 'var(--purple)' },
    amber:  { bg: 'var(--amber-light)',  icon: 'var(--amber-text)',  chk: 'var(--amber)'  },
  };

  const HIST_COLORS = {
    blue: '#85B7EB', teal: '#5DCAA5', purple: '#AFA9EC', amber: '#EF9F27'
  };

  let habits = [];
  let checks = {};

  const init = () => {
    habits = Storage.getHabits();
    if (!habits.length) {
      habits = DEFAULT_HABITS;
      Storage.saveHabits(habits);
    }
    checks = Storage.getChecks();
    render();
    renderForm();
    bindForm();
  };

  const getStreak = (habitId) => {
    let streak = 0;
    const now = new Date();
    for (let i = 1; i <= 30; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const date = d.toISOString().slice(0, 10);
      const c = Storage.getChecks(date);
      if (!c[habitId]) break;
      streak++;
    }
    return streak;
  };

  const getHistDots = (habitId) => {
    const dots = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const date = d.toISOString().slice(0, 10);
      const c = Storage.getChecks(date);
      dots.push(!!c[habitId]);
    }
    return dots;
  };

  const renderProgress = () => {
    const total = habits.length;
    const done = habits.filter(h => checks[h.id]).length;
    const pct = total ? Math.round(done / total * 100) : 0;
    const el = document.getElementById('hab-prog-fill');
    const txt = document.getElementById('hab-prog-txt');
    if (el) el.style.width = pct + '%';
    if (txt) txt.textContent = `${done} / ${total}`;
  };

  const renderHabitRow = (h) => {
    const c = COLOR_MAP[h.color] || COLOR_MAP.purple;
    const done = !!checks[h.id];
    const streak = getStreak(h.id);
    const dots = getHistDots(h.id);
    const dotsHtml = dots.map(v =>
      `<div class="hist-dot" style="background:${v ? HIST_COLORS[h.color] || '#AFA9EC' : 'var(--bg-card2)'};${!v ? 'border:0.5px solid var(--border-md)' : ''}"></div>`
    ).join('');

    return `
    <div class="habit-row${done ? ' done-row' : ''}" data-id="${h.id}" style="display:flex;align-items:center;gap:12px;padding:10px 14px;border-bottom:0.5px solid var(--border);cursor:pointer;transition:background .15s" onclick="HabitsPage.toggle('${h.id}')">
      <div style="width:36px;height:36px;border-radius:10px;background:${c.bg};display:flex;align-items:center;justify-content:center;flex-shrink:0">
        <i class="ti ${h.icon}" style="font-size:18px;color:${c.icon}"></i>
      </div>
      <div style="flex:1;min-width:0">
        <p style="font-size:13px;font-weight:500;color:var(--text-primary);margin:0;${done ? 'text-decoration:line-through;opacity:.45' : ''}">${h.name}</p>
        <p style="font-size:11px;color:var(--text-secondary);margin:2px 0 0">${h.sub}</p>
        <div class="hist-dots">${dotsHtml}</div>
      </div>
      <div style="display:flex;flex-direction:column;align-items:flex-end;gap:5px">
        ${streak > 0 ? `<span class="streak-badge"><i class="ti ti-flame"></i>${streak}j</span>` : '<span style="font-size:11px;color:var(--text-hint)">—</span>'}
        <div class="chk${done ? ' done' : ''}" id="chk-${h.id}" style="${done ? `background:${c.chk};border-color:${c.chk}` : ''}">
          <i class="ti ti-check"></i>
        </div>
      </div>
    </div>`;
  };

  const render = () => {
    const container = document.getElementById('habits-list');
    if (!container) return;
    let html = '';
    CATS.forEach(cat => {
      const catHabits = habits.filter(h => h.cat === cat.id);
      if (!catHabits.length) return;
      html += `<div class="section-sep"><p class="section-label" style="color:var(--${cat.color}-text)">${cat.label}</p></div>`;
      catHabits.forEach(h => { html += renderHabitRow(h); });
    });
    container.innerHTML = html;
    renderProgress();
  };

  const toggle = (id) => {
    const done = Storage.toggleHabit(id);
    checks = Storage.getChecks();
    const chk = document.getElementById(`chk-${id}`);
    const row = document.querySelector(`[data-id="${id}"]`);
    const nameEl = row?.querySelector('p');
    const h = habits.find(x => x.id === id);
    const c = COLOR_MAP[h?.color] || COLOR_MAP.purple;
    if (chk) {
      chk.className = `chk${done ? ' done' : ''}`;
      chk.style.background = done ? c.chk : '';
      chk.style.borderColor = done ? c.chk : '';
    }
    if (nameEl) {
      nameEl.style.textDecoration = done ? 'line-through' : '';
      nameEl.style.opacity = done ? '.45' : '1';
    }
    renderProgress();
    checkDayComplete();
  };

  const checkDayComplete = () => {
    const total = habits.length;
    const done = habits.filter(h => checks[h.id]).length;
    if (done === total && total > 0) {
      showCompleteBanner(true);
    }
  };

  const showCompleteBanner = (success) => {
    const existing = document.getElementById('complete-banner');
    if (existing) existing.remove();
    const banner = document.createElement('div');
    banner.id = 'complete-banner';
    banner.style.cssText = 'position:fixed;bottom:80px;left:50%;transform:translateX(-50%);background:var(--green-light);border:0.5px solid var(--green);border-radius:12px;padding:12px 18px;font-size:13px;color:var(--green-text);display:flex;align-items:center;gap:8px;z-index:100;max-width:300px;box-shadow:0 4px 20px rgba(0,0,0,.4)';
    banner.innerHTML = `<i class="ti ti-check" style="font-size:18px;color:var(--green)"></i> Journée complète ! Masha'Allah !`;
    document.body.appendChild(banner);
    setTimeout(() => banner.remove(), 3500);
  };

  /* ── Formulaire ajout ── */
  const renderForm = () => {
    const days = ['L','M','M','J','V','S','D'];
    const wrap = document.getElementById('days-selector');
    if (!wrap) return;
    wrap.innerHTML = '';
    days.forEach((d, i) => {
      const btn = document.createElement('div');
      btn.textContent = d;
      const active = i < 5;
      btn.dataset.active = active ? '1' : '0';
      btn.style.cssText = `width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:500;cursor:pointer;border:0.5px solid var(--border-md);transition:all .15s;background:${active ? 'var(--purple)' : 'transparent'};color:${active ? '#fff' : 'var(--text-secondary)'}`;
      btn.onclick = () => {
        const on = btn.dataset.active === '1';
        btn.dataset.active = on ? '0' : '1';
        btn.style.background = on ? 'transparent' : 'var(--purple)';
        btn.style.color = on ? 'var(--text-secondary)' : '#fff';
      };
      wrap.appendChild(btn);
    });
  };

  const bindForm = () => {
    const btn = document.getElementById('add-habit-submit');
    if (!btn) return;
    btn.onclick = () => {
      const name = document.getElementById('habit-name-input').value.trim();
      const cat  = document.getElementById('habit-cat-select').value;
      if (!name) return;
      const iconMap = { ecole: 'ti-school', sport: 'ti-barbell', perso: 'ti-star' };
      const colorMap = { ecole: 'blue', sport: 'teal', perso: 'purple' };
      const newH = {
        id:    'habit_' + Date.now(),
        name,
        cat,
        sub:   document.getElementById('habit-time-input').value || '',
        icon:  iconMap[cat],
        color: colorMap[cat],
      };
      habits.push(newH);
      Storage.saveHabits(habits);
      document.getElementById('habit-name-input').value = '';
      App.showPage('habits');
      render();
    };
  };

  return { init, render, toggle };
})();
