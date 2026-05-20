const SportPage = (() => {
  const ACTIVITY_ICONS = {
    Musculation: 'ti-barbell',
    Course:      'ti-run',
    Natation:    'ti-swim',
    Vélo:        'ti-bike',
    Football:    'ti-ball-football',
    Autre:       'ti-activity',
  };

  const init = () => { render(); };

  const render = () => {
    updateDate();
    renderMetrics();
    renderSessions();
  };

  const updateDate = () => {
    const el = document.getElementById('sport-date');
    if (el) el.textContent = formatDate(new Date());
  };

  const formatDate = (d) => d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });

  const renderMetrics = () => {
    const today = Storage.today();
    const todaySessions = Storage.getSessions().filter(s => s.date === today);
    const totalCal = todaySessions.reduce((s, x) => s + (x.calories || 0), 0);
    const totalDur = todaySessions.reduce((s, x) => s + (x.duration || 0), 0);

    const weekDates = Storage.getWeekDates();
    const weekSessions = Storage.getSessions().filter(s => weekDates.includes(s.date));
    const weekCount = new Set(weekSessions.map(s => s.date)).size;

    const calEl = document.getElementById('sport-cal');
    const durEl = document.getElementById('sport-dur');
    const wkEl  = document.getElementById('sport-sessions-week');
    if (calEl) calEl.innerHTML = `${totalCal}<span style="font-size:13px;font-weight:400"> kcal</span>`;
    if (durEl) durEl.innerHTML = `${totalDur}<span style="font-size:13px;font-weight:400"> min</span>`;
    if (wkEl)  wkEl.textContent = weekCount;

    /* Poids */
    const weightEl = document.getElementById('sport-weight');
    const trendEl  = document.getElementById('sport-weight-trend');
    const lastWeight = Storage.get('last_weight');
    if (lastWeight && weightEl) {
      weightEl.innerHTML = `${lastWeight}<span style="font-size:14px;font-weight:400"> kg</span>`;
      if (trendEl) trendEl.textContent = 'Dernière mesure';
    }
  };

  const renderSessions = () => {
    const container = document.getElementById('sport-sessions-list');
    if (!container) return;
    const today = Storage.today();
    const sessions = Storage.getSessions().filter(s => s.date === today);

    if (!sessions.length) {
      container.innerHTML = `
        <div style="text-align:center;padding:24px 0;color:var(--text-hint)">
          <i class="ti ti-barbell" style="font-size:36px;display:block;margin-bottom:8px"></i>
          <p style="font-size:13px">Aucune séance aujourd'hui</p>
        </div>`;
      return;
    }

    container.innerHTML = sessions.map(s => {
      const icon = ACTIVITY_ICONS[s.type] || 'ti-activity';
      return `
      <div style="display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:0.5px solid var(--border)">
        <div style="width:40px;height:40px;border-radius:11px;background:var(--teal-light);display:flex;align-items:center;justify-content:center;flex-shrink:0">
          <i class="ti ${icon}" style="font-size:20px;color:var(--teal-text)"></i>
        </div>
        <div style="flex:1">
          <p style="font-size:14px;font-weight:500;color:var(--text-primary);margin:0">${s.type}</p>
          <p style="font-size:12px;color:var(--text-secondary);margin:3px 0 0">
            ${s.duration} min${s.calories ? ` · ${s.calories} kcal` : ''}${s.notes ? ` · ${s.notes}` : ''}
          </p>
        </div>
        <button onclick="SportPage.deleteSession(${s.id})" style="background:none;border:none;color:var(--text-hint);cursor:pointer;font-size:18px;padding:4px">
          <i class="ti ti-trash"></i>
        </button>
      </div>`;
    }).join('');
  };

  const showAddForm = () => {
    document.getElementById('sport-add-form').style.display = 'block';
    document.querySelector('#page-sport .add-btn').style.display = 'none';
    document.getElementById('sport-sessions-list').style.display = 'none';
    document.querySelectorAll('#page-sport .metric-grid, #page-sport .section-sep').forEach(el => {
      el.style.display = 'none';
    });
  };

  const hideAddForm = () => {
    document.getElementById('sport-add-form').style.display = 'none';
    document.querySelector('#page-sport .add-btn').style.display = 'flex';
    document.getElementById('sport-sessions-list').style.display = 'block';
    document.querySelectorAll('#page-sport .metric-grid, #page-sport .section-sep').forEach(el => {
      el.style.display = '';
    });
  };

  const addSession = () => {
    const type     = document.getElementById('sport-type-select').value;
    const duration = parseInt(document.getElementById('sport-dur-input').value) || 0;
    const calories = parseInt(document.getElementById('sport-cal-input').value) || 0;
    const weight   = parseFloat(document.getElementById('sport-weight-input').value);
    const notes    = document.getElementById('sport-notes-input').value.trim();

    if (!duration) {
      alert('Merci de renseigner la durée.');
      return;
    }

    Storage.addSession({ type, duration, calories, notes });
    if (!isNaN(weight) && weight > 0) Storage.set('last_weight', weight);

    /* Reset form */
    ['sport-dur-input','sport-cal-input','sport-weight-input','sport-notes-input'].forEach(id => {
      document.getElementById(id).value = '';
    });

    hideAddForm();
    render();
  };

  const deleteSession = (id) => {
    const sessions = Storage.getSessions().filter(s => s.id !== id);
    Storage.set('sport_sessions', sessions);
    render();
  };

  return { init, render, showAddForm, hideAddForm, addSession, deleteSession };
})();
