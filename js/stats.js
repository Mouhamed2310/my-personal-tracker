const StatsPage = (() => {
  let chartInst = null;
  let period = 'week';

  const init = () => { render(); };

  const render = () => {
    renderRings();
    renderMetrics();
    drawChart();
    renderHeatmap();
  };

  /* ── Anneaux du jour ── */
  const renderRings = () => {
    const pChecks = Storage.getPrayerChecks();
    const hChecks = Storage.getChecks();
    const habits  = Storage.getHabits();
    const sessions = Storage.getSessions().filter(s => s.date === Storage.today());

    const pDone = Object.values(pChecks).filter(Boolean).length;
    const hDone = habits.length ? habits.filter(h => hChecks[h.id]).length : 0;
    const hTotal = habits.length || 1;

    const rings = [
      { label: 'Prières',  pct: Math.round(pDone / 5 * 100), val: `${pDone}/5`,            color: '#7F77DD', bg: '#2A2545' },
      { label: 'Habitudes',pct: Math.round(hDone / hTotal * 100), val: `${hDone}/${hTotal}`, color: '#1D9E75', bg: '#0E2E22' },
      { label: 'Sport',    pct: sessions.length > 0 ? 100 : 0, val: sessions.length > 0 ? 'Fait' : 'Pas encore', color: '#EF9F27', bg: '#2A1E08' },
    ];

    const wrap = document.getElementById('stats-rings');
    if (!wrap) return;
    wrap.innerHTML = rings.map(r => {
      const size = 70, stroke = 6, rad = (size - stroke * 2) / 2;
      const circ = 2 * Math.PI * rad;
      const dash = Math.round(circ * r.pct / 100);
      return `
      <div style="display:flex;flex-direction:column;align-items:center;gap:6px">
        <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="transform:rotate(-90deg)">
          <circle cx="${size/2}" cy="${size/2}" r="${rad}" fill="none" stroke="${r.bg}" stroke-width="${stroke}"/>
          <circle cx="${size/2}" cy="${size/2}" r="${rad}" fill="none" stroke="${r.color}" stroke-width="${stroke}"
            stroke-dasharray="${dash} ${Math.round(circ)}" stroke-linecap="round"/>
          <text x="${size/2}" y="${size/2}" text-anchor="middle" dominant-baseline="central"
            style="transform:rotate(90deg);transform-origin:${size/2}px ${size/2}px;font-size:11px;font-weight:600;fill:${r.color}">${r.val}</text>
        </svg>
        <span style="font-size:11px;color:var(--text-secondary)">${r.label}</span>
      </div>`;
    }).join('');
  };

  /* ── Métriques semaine ── */
  const renderMetrics = () => {
    const dates = Storage.getWeekDates();
    let totalPrayers = 0, totalHabitPct = 0, sportCount = 0, bestDay = 0;

    dates.forEach(d => {
      totalPrayers += Storage.getPrayerScore(d);
      const score = Storage.getDayScore(d);
      if (score !== null) {
        totalHabitPct += score;
        if (score > bestDay) bestDay = score;
      }
      const s = Storage.getSessions().filter(x => x.date === d).length;
      if (s > 0) sportCount++;
    });

    const avgHabit = dates.length ? Math.round(totalHabitPct / dates.length) : 0;
    const hStreak = Storage.getHabitStreak();
    const pStreak = Storage.getPrayerStreak();

    const el = document.getElementById('stats-metrics');
    if (!el) return;
    el.innerHTML = `
    <div class="metric-card">
      <div class="label"><i class="ti ti-moon" style="color:var(--purple)"></i>Prières</div>
      <div class="value text-purple">${totalPrayers}<span style="font-size:13px;font-weight:400;color:var(--text-secondary)">/${dates.length * 5}</span></div>
      <div class="sub"><span class="streak-badge"><i class="ti ti-flame"></i>${pStreak}j</span></div>
    </div>
    <div class="metric-card">
      <div class="label"><i class="ti ti-check" style="color:var(--green)"></i>Habitudes</div>
      <div class="value text-green">${avgHabit}<span style="font-size:13px;font-weight:400">%</span></div>
      <div class="sub"><span class="streak-badge"><i class="ti ti-flame"></i>${hStreak}j</span></div>
    </div>
    <div class="metric-card">
      <div class="label"><i class="ti ti-barbell" style="color:var(--teal-text)"></i>Séances sport</div>
      <div class="value text-green">${sportCount}<span style="font-size:13px;font-weight:400;color:var(--text-secondary)">/${dates.length}</span></div>
      <div class="sub" style="color:var(--text-secondary)">Cette semaine</div>
    </div>
    <div class="metric-card">
      <div class="label"><i class="ti ti-star" style="color:var(--amber)"></i>Meilleur jour</div>
      <div class="value text-amber">${bestDay}<span style="font-size:13px;font-weight:400">%</span></div>
      <div class="sub" style="color:var(--text-secondary)">Cette semaine</div>
    </div>`;
  };

  /* ── Graphique ── */
  const drawChart = () => {
    const canvas = document.getElementById('stats-chart');
    if (!canvas) return;
    if (chartInst) { chartInst.destroy(); chartInst = null; }

    let labels, prayerData, habitData;

    if (period === 'week') {
      const dates = Storage.getWeekDates();
      const dayNames = ['L','M','M','J','V','S','D'];
      labels = dates.map(d => {
        const day = new Date(d).getDay();
        return dayNames[day === 0 ? 6 : day - 1];
      });
      prayerData = dates.map(d => Math.round(Storage.getPrayerScore(d) / 5 * 100));
      habitData  = dates.map(d => Storage.getDayScore(d) ?? 0);
    } else {
      labels = ['S1','S2','S3','S4'];
      prayerData = [80, 91, 77, 60];
      habitData  = [86, 91, 74, 50];
    }

    chartInst = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Prières',
            data: prayerData,
            backgroundColor: '#4A4298',
            borderRadius: 5,
            borderSkipped: false,
          },
          {
            label: 'Habitudes',
            data: habitData,
            backgroundColor: '#1D9E75',
            borderRadius: 5,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => `${ctx.dataset.label} : ${ctx.raw}%` } },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#5E5A75', font: { size: 11 } } },
          y: {
            min: 0, max: 100,
            grid: { color: 'rgba(255,255,255,0.05)' },
            ticks: { color: '#5E5A75', font: { size: 10 }, callback: v => v + '%', maxTicksLimit: 4 },
          },
        },
      },
    });
  };

  /* ── Heatmap prières ── */
  const renderHeatmap = () => {
    const wrap = document.getElementById('stats-heatmap');
    if (!wrap) return;
    const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
    const today = new Date().getDate();
    const year = new Date().getFullYear();
    const month = new Date().getMonth();

    const colorScale = ['var(--bg-card2)', '#3C3489', '#534AB7', '#7F77DD', '#AFA9EC'];

    let html = '';
    PrayerTimes.NAMES.forEach(name => {
      html += `<div style="display:flex;gap:3px;margin-bottom:4px;align-items:center">
        <span style="font-size:9px;color:var(--text-hint);width:22px;flex-shrink:0">${name.slice(0,3)}</span>`;
      for (let d = 1; d <= daysInMonth; d++) {
        if (d > today) {
          html += `<div style="flex:1;height:16px;border-radius:2px;background:transparent"></div>`;
        } else {
          const dateStr = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
          const c = Storage.getPrayerChecks(dateStr);
          const done = !!c[name];
          html += `<div style="flex:1;height:16px;border-radius:2px;background:${done ? colorScale[3] : colorScale[0]};${!done ? 'border:0.5px solid var(--border)' : ''}"></div>`;
        }
      }
      html += '</div>';
    });
    wrap.innerHTML = html;
  };

  const switchPeriod = (p) => {
    period = p;
    document.querySelectorAll('.stats-ps-btn').forEach((b, i) => {
      b.classList.toggle('active', (i === 0 && p === 'week') || (i === 1 && p === 'month'));
    });
    drawChart();
    renderMetrics();
  };

  return { init, render, switchPeriod };
})();
