const PrayersPage = (() => {
  let times = {};
  let checks = {};
  let countdownInterval = null;

  const init = () => {
    times = PrayerTimes.compute();
    checks = Storage.getPrayerChecks();
    render();
    startCountdown();
  };

  const startCountdown = () => {
    if (countdownInterval) clearInterval(countdownInterval);
    updateCountdown();
    countdownInterval = setInterval(updateCountdown, 30000);
  };

  const updateCountdown = () => {
    times = PrayerTimes.compute();
    const next = PrayerTimes.getNext(times);
    const cdEl = document.getElementById('prayer-countdown');
    const nameEl = document.getElementById('prayer-next-name');
    const timeEl = document.getElementById('prayer-next-time');
    if (cdEl) cdEl.textContent = PrayerTimes.countdown(next.time);
    if (nameEl) nameEl.textContent = next.name;
    if (timeEl) timeEl.textContent = next.time;
  };

  const render = () => {
    const container = document.getElementById('prayers-list');
    if (!container) return;
    times = PrayerTimes.compute();
    checks = Storage.getPrayerChecks();
    const next = PrayerTimes.getNext(times);
    const done = Object.values(checks).filter(Boolean).length;

    let html = `
    <div style="margin:0 14px 12px;background:var(--purple-light);border:0.5px solid var(--purple);border-radius:var(--radius-lg);padding:14px 16px;display:flex;align-items:center;justify-content:space-between">
      <div>
        <p style="font-size:11px;color:var(--purple-text);font-weight:500;margin:0">Prochaine prière</p>
        <p id="prayer-next-name" style="font-size:18px;font-weight:600;color:var(--text-primary);margin:3px 0 0">${next.name}</p>
        <p id="prayer-countdown" style="font-size:12px;color:var(--purple-text);margin:3px 0 0">${PrayerTimes.countdown(next.time)}</p>
      </div>
      <div style="text-align:right">
        <p id="prayer-next-time" style="font-size:28px;font-weight:600;color:var(--purple-text);margin:0">${next.time}</p>
        <p style="font-size:12px;color:var(--text-secondary);margin:4px 0 0">${done}/5 accomplies</p>
      </div>
    </div>`;

    /* Barre progression */
    const pct = Math.round(done / 5 * 100);
    html += `
    <div class="prog-wrap" style="margin:0 14px 12px;padding:0">
      <div class="prog-header" style="margin-bottom:6px">
        <span style="font-size:13px;color:var(--text-secondary)">Prières du jour</span>
        <strong style="font-size:13px;color:var(--purple-text)">${done} / 5</strong>
      </div>
      <div class="prog-bar"><div class="prog-fill" style="width:${pct}%;background:var(--purple)"></div></div>
    </div>`;

    /* Liste des 5 prières */
    PrayerTimes.NAMES.forEach(name => {
      const time = times[name];
      const isDone = !!checks[name];
      const isNext = next.name === name && !next.tomorrow;
      html += `
      <div style="display:flex;align-items:center;gap:14px;padding:12px 14px;border-top:0.5px solid var(--border);cursor:pointer;${isNext ? 'background:var(--bg-card)' : ''}" onclick="PrayersPage.toggle('${name}')">
        <div style="width:42px;height:42px;border-radius:12px;background:${isDone ? 'var(--purple)' : 'var(--purple-light)'};display:flex;align-items:center;justify-content:center;flex-shrink:0">
          <i class="ti ti-moon" style="font-size:20px;color:${isDone ? '#fff' : 'var(--purple-text)'}"></i>
        </div>
        <div style="flex:1">
          <p style="font-size:15px;font-weight:500;margin:0;color:var(--text-primary)">${name}</p>
          <p style="font-size:12px;color:var(--text-secondary);margin:3px 0 0">${getPrayerSubtitle(name)}</p>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px">
          <span style="font-size:16px;font-weight:600;color:${isNext ? 'var(--purple-text)' : 'var(--text-secondary)'}">${time}</span>
          <div class="chk${isDone ? ' done' : ''}" id="pchk-${name}" style="${isDone ? 'background:var(--purple);border-color:var(--purple)' : ''}">
            <i class="ti ti-check"></i>
          </div>
        </div>
      </div>`;
    });

    container.innerHTML = html;
  };

  const getPrayerSubtitle = (name) => {
    const map = {
      Fajr:    'Prière de l\'aube',
      Dhouhr:  'Prière de midi',
      Asr:     'Prière de l\'après-midi',
      Maghrib: 'Prière du coucher du soleil',
      Isha:    'Prière de la nuit',
    };
    return map[name] || '';
  };

  const toggle = (name) => {
    const done = Storage.togglePrayer(name);
    checks = Storage.getPrayerChecks();
    const chk = document.getElementById(`pchk-${name}`);
    if (chk) {
      chk.className = `chk${done ? ' done' : ''}`;
      chk.style.background = done ? 'var(--purple)' : '';
      chk.style.borderColor = done ? 'var(--purple)' : '';
    }
    const doneCount = Object.values(checks).filter(Boolean).length;
    const pct = Math.round(doneCount / 5 * 100);
    const fill = document.querySelector('#prayers-list .prog-fill');
    const txt = document.querySelector('#prayers-list strong');
    if (fill) fill.style.width = pct + '%';
    if (txt) txt.textContent = `${doneCount} / 5`;
    const sub = document.querySelector('#prayers-list p:last-of-type');
    const countEl = document.getElementById('prayers-list')?.querySelector('[style*="accomplies"]');
    if (countEl) countEl.textContent = `${doneCount}/5 accomplies`;
  };

  return { init, render, toggle };
})();
