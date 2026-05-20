const App = (() => {
  const PAGES = ['home', 'prayers', 'habits', 'sport', 'stats'];
  let currentPage = 'home';

  /* ── Navigation ── */
  const showPage = (name) => {
    if (!PAGES.includes(name)) return;

    /* Masquer vue add habitudes si on quitte */
    if (currentPage === 'habits') {
      document.getElementById('habits-main-view').style.display = 'block';
      document.getElementById('habits-add-view').style.display = 'none';
    }

    PAGES.forEach(p => {
      document.getElementById(`page-${p}`)?.classList.toggle('active', p === name);
    });
    document.querySelectorAll('.nav-item').forEach(el => {
      el.classList.toggle('active', el.dataset.page === name);
    });

    currentPage = name;

    /* Rafraîchir la page affichée */
    if (name === 'home')    renderHome();
    if (name === 'prayers') PrayersPage.render();
    if (name === 'habits')  HabitsPage.render();
    if (name === 'sport')   SportPage.render();
    if (name === 'stats')   StatsPage.render();
  };

  /* ── Page Accueil ── */
  const renderHome = () => {
    const now = new Date();
    const times = PrayerTimes.compute(now);
    const next  = PrayerTimes.getNext(times);
    const pChecks = Storage.getPrayerChecks();
    const habits  = Storage.getHabits();
    const hChecks = Storage.getChecks();

    /* Date */
    const dateEl = document.getElementById('home-date');
    if (dateEl) dateEl.textContent = now.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });

    /* Date hijri approximative */
    const hijriEl = document.getElementById('home-hijri');
    if (hijriEl) hijriEl.textContent = getHijriDate(now);

    /* Salutation */
    const greetEl = document.getElementById('home-greeting');
    if (greetEl) {
      const h = now.getHours();
      const sal = h < 5 ? 'Assalamu alaikum' : h < 12 ? 'Sabah el khir' : h < 18 ? 'Msah el khir' : 'Bonsoir';
      greetEl.textContent = sal;
    }

    /* Prière suivante */
    document.getElementById('home-next-prayer').textContent = next.name;
    document.getElementById('home-next-time').textContent   = next.time;
    document.getElementById('home-prayer-cd').textContent   = PrayerTimes.countdown(next.time);

    /* Ligne des 5 prières */
    const row = document.getElementById('home-prayer-row');
    if (row) {
      row.innerHTML = PrayerTimes.NAMES.map(name => {
        const done = !!pChecks[name];
        return `
        <div style="flex:1;text-align:center;padding:8px 3px;border-right:0.5px solid var(--border)">
          <p style="font-size:10px;color:var(--text-secondary);margin:0">${name.slice(0,3)}</p>
          <p style="font-size:11px;font-weight:500;color:var(--text-primary);margin:2px 0">${times[name]}</p>
          <div style="width:8px;height:8px;border-radius:50%;margin:3px auto 0;background:${done ? 'var(--purple)' : 'var(--bg-card2)'};${!done ? 'border:0.5px solid var(--border-md)' : ''}"></div>
        </div>`;
      }).join('');
      /* Enlever border-right du dernier */
      row.lastElementChild && (row.lastElementChild.style.borderRight = 'none');
    }

    /* Habitudes */
    const total = habits.length;
    const done  = habits.filter(h => hChecks[h.id]).length;
    const pct   = total ? Math.round(done / total * 100) : 0;
    const habFill = document.getElementById('home-hab-fill');
    const habTxt  = document.getElementById('home-hab-txt');
    if (habFill) habFill.style.width = pct + '%';
    if (habTxt)  habTxt.textContent = `${done} / ${total}`;

    /* Prochaine tâche non cochée */
    const nextHabit = habits.find(h => !hChecks[h.id]);
    const nhEl = document.getElementById('home-next-habit');
    if (nhEl && nextHabit) {
      const colorMap = { blue: ['var(--blue-light)', 'var(--blue-text)', 'ti-school'], teal: ['var(--teal-light)', 'var(--teal-text)', 'ti-barbell'], purple: ['var(--purple-light)', 'var(--purple-text)', 'ti-star'], amber: ['var(--amber-light)', 'var(--amber-text)', 'ti-brain'] };
      const c = colorMap[nextHabit.color] || colorMap.purple;
      nhEl.innerHTML = `
        <div style="width:32px;height:32px;border-radius:9px;background:${c[0]};display:flex;align-items:center;justify-content:center">
          <i class="ti ${nextHabit.icon}" style="color:${c[1]}"></i>
        </div>
        <div style="flex:1">
          <p style="font-size:13px;font-weight:500;color:var(--text-primary);margin:0">${nextHabit.name}</p>
          <p style="font-size:11px;color:var(--text-secondary);margin:2px 0 0">Prochaine tâche non cochée</p>
        </div>
        ${nextHabit.sub ? `<span style="font-size:12px;color:var(--text-secondary)">${nextHabit.sub.split(' ')[0]}</span>` : ''}`;
    } else if (nhEl && !nextHabit) {
      nhEl.innerHTML = `
        <div style="width:32px;height:32px;border-radius:9px;background:var(--green-light);display:flex;align-items:center;justify-content:center">
          <i class="ti ti-check" style="color:var(--green-text)"></i>
        </div>
        <div><p style="font-size:13px;font-weight:500;color:var(--green-text);margin:0">Toutes les habitudes sont cochées !</p></div>`;
    }

    /* Stats semaine */
    const dates = Storage.getWeekDates();
    let weekPrayers = 0, weekHabitTotal = 0;
    dates.forEach(d => {
      weekPrayers += Storage.getPrayerScore(d);
      weekHabitTotal += Storage.getDayScore(d) ?? 0;
    });
    const avgHabit = dates.length ? Math.round(weekHabitTotal / dates.length) : 0;
    const pStreak  = Storage.getPrayerStreak();
    const hStreak  = Storage.getHabitStreak();

    const wpEl = document.getElementById('home-week-prayers');
    const whEl = document.getElementById('home-week-habits');
    const psEl = document.getElementById('home-p-streak');
    const hsEl = document.getElementById('home-h-streak');
    if (wpEl) wpEl.innerHTML = `${weekPrayers}<span style="font-size:13px;font-weight:400;color:var(--text-secondary)"> / ${dates.length * 5}</span>`;
    if (whEl) whEl.innerHTML = `${avgHabit}<span style="font-size:13px;font-weight:400">%</span>`;
    if (psEl) psEl.innerHTML = `<i class="ti ti-flame"></i>${pStreak}j`;
    if (hsEl) hsEl.innerHTML = `<i class="ti ti-flame"></i>${hStreak}j`;

    /* Mini barres semaine */
    const barsEl = document.getElementById('home-week-bars');
    if (barsEl) {
      const dayNames = ['L','M','M','J','V','S','D'];
      barsEl.innerHTML = dates.map(d => {
        const score = Storage.getDayScore(d) ?? 0;
        const h = Math.max(4, Math.round(score * 0.28));
        const day = new Date(d).getDay();
        const lbl = dayNames[day === 0 ? 6 : day - 1];
        const col = score >= 80 ? 'var(--green)' : score >= 50 ? 'var(--amber)' : 'var(--bg-card2)';
        return `
        <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;justify-content:flex-end">
          <div style="width:100%;height:${h}px;border-radius:3px;background:${col};${score === 0 ? 'border:0.5px solid var(--border)' : ''}"></div>
          <span style="font-size:9px;color:var(--text-hint)">${lbl}</span>
        </div>`;
      }).join('');
    }
  };

  /* ── Date hijri (approximation) ── */
  const getHijriDate = (date) => {
    try {
      return new Intl.DateTimeFormat('fr-FR-u-ca-islamic', {
        day: 'numeric', month: 'long', year: 'numeric'
      }).format(date);
    } catch {
      return '';
    }
  };

  /* ── Notifications ── */
  const scheduleNotifications = () => {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) return;
    Notification.requestPermission().then(perm => {
      if (perm !== 'granted') return;
      scheduleDailyCheck();
    });
  };

  const scheduleDailyCheck = () => {
    const now = new Date();
    const target = new Date(now);
    target.setHours(23, 0, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 1);
    const delay = target - now;
    setTimeout(() => {
      checkAndNotify();
      setInterval(checkAndNotify, 24 * 60 * 60 * 1000);
    }, delay);
  };

  const checkAndNotify = () => {
    const habits  = Storage.getHabits();
    const checks  = Storage.getChecks();
    const done    = habits.filter(h => checks[h.id]).length;
    const total   = habits.length;
    const pChecks = Storage.getPrayerChecks();
    const pDone   = Object.values(pChecks).filter(Boolean).length;

    if (done < total || pDone < 5) {
      const missed = [];
      if (done < total) missed.push(`${total - done} habitude(s) non cochée(s)`);
      if (pDone < 5)    missed.push(`${5 - pDone} prière(s) manquée(s)`);
      new Notification('Journée incomplète', {
        body: `${missed.join(' · ')}. Demain insha'Allah !`,
        icon: 'icons/icon-192.png',
        badge: 'icons/icon-192.png',
      });
    }
  };

  /* ── Service Worker ── */
  const registerSW = () => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(console.error);
    }
  };

  /* ── Init ── */
  const init = () => {
    registerSW();
    HabitsPage.init();
    PrayersPage.init();
    SportPage.init();
    StatsPage.init();
    renderHome();

    /* Update date pills */
    const dateStr = new Date().toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
    ['prayers-date','habits-date','sport-date'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = dateStr;
    });
    const statsToday = document.getElementById('stats-today-date');
    if (statsToday) statsToday.textContent = dateStr;

    scheduleNotifications();

    /* Refresh toutes les minutes pour le countdown prières */
    setInterval(() => {
      if (currentPage === 'home') renderHome();
      if (currentPage === 'prayers') PrayersPage.render();
    }, 60000);
  };

  return { init, showPage };
})();

/* Exposition globale pour les formulaires */
HabitsPage.showAddForm = () => {
  document.getElementById('habits-main-view').style.display = 'none';
  document.getElementById('habits-add-view').style.display = 'block';
};

document.addEventListener('DOMContentLoaded', App.init);
