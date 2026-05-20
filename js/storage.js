const Storage = (() => {
  const get = (key, fallback = null) => {
    try {
      const v = localStorage.getItem(key);
      return v !== null ? JSON.parse(v) : fallback;
    } catch { return fallback; }
  };

  const set = (key, val) => {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch {}
  };

  const remove = key => localStorage.removeItem(key);

  const today = () => new Date().toISOString().slice(0, 10);

  /* ── Habitudes ── */
  const getHabits = () => get('habits', []);
  const saveHabits = h => set('habits', h);

  const getChecks = (date = today()) => get(`checks_${date}`, {});
  const saveChecks = (checks, date = today()) => set(`checks_${date}`, checks);

  const toggleHabit = (id, date = today()) => {
    const checks = getChecks(date);
    checks[id] = !checks[id];
    saveChecks(checks, date);
    return checks[id];
  };

  /* ── Prières ── */
  const getPrayerChecks = (date = today()) => get(`prayers_${date}`, {});
  const togglePrayer = (name, date = today()) => {
    const p = getPrayerChecks(date);
    p[name] = !p[name];
    set(`prayers_${date}`, p);
    return p[name];
  };

  /* ── Sport ── */
  const getSessions = () => get('sport_sessions', []);
  const addSession = s => {
    const sessions = getSessions();
    sessions.unshift({ ...s, id: Date.now(), date: today() });
    set('sport_sessions', sessions);
  };

  /* ── Stats helpers ── */
  const getWeekDates = () => {
    const dates = [];
    const now = new Date();
    const day = now.getDay() === 0 ? 6 : now.getDay() - 1;
    for (let i = day; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      dates.push(d.toISOString().slice(0, 10));
    }
    return dates;
  };

  const getDayScore = (date) => {
    const habits = getHabits();
    if (!habits.length) return null;
    const checks = get(`checks_${date}`, {});
    const done = habits.filter(h => checks[h.id]).length;
    return Math.round(done / habits.length * 100);
  };

  const getPrayerScore = (date) => {
    const p = get(`prayers_${date}`, {});
    const done = Object.values(p).filter(Boolean).length;
    return done;
  };

  /* ── Streaks ── */
  const getHabitStreak = () => {
    let streak = 0;
    const now = new Date();
    for (let i = 1; i <= 30; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const date = d.toISOString().slice(0, 10);
      const score = getDayScore(date);
      if (score === null || score < 50) break;
      streak++;
    }
    return streak;
  };

  const getPrayerStreak = () => {
    let streak = 0;
    const now = new Date();
    for (let i = 1; i <= 30; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const date = d.toISOString().slice(0, 10);
      if (getPrayerScore(date) < 5) break;
      streak++;
    }
    return streak;
  };

  return {
    today,
    getHabits, saveHabits,
    getChecks, saveChecks, toggleHabit,
    getPrayerChecks, togglePrayer,
    getSessions, addSession,
    getWeekDates, getDayScore, getPrayerScore,
    getHabitStreak, getPrayerStreak,
    get, set
  };
})();
