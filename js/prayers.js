const PrayerTimes = (() => {
  /* Coordonnées Casablanca */
  const LAT  = 33.5731;
  const LNG  = -7.5898;
  const TZ   = 1; /* UTC+1, passage auto à l'heure d'été géré ci-dessous */

  const NAMES = ['Fajr', 'Dhouhr', 'Asr', 'Maghrib', 'Isha'];

  const toRad = d => d * Math.PI / 180;
  const toDeg = r => r * 180 / Math.PI;

  const getTimezone = () => {
    /* Maroc : UTC+1 toute l'année (depuis 2018) */
    return 1;
  };

  const julianDay = (date) => {
    const y = date.getFullYear();
    const m = date.getMonth() + 1;
    const d = date.getDate();
    const A = Math.floor((14 - m) / 12);
    const Y = y + 4800 - A;
    const M = m + 12 * A - 3;
    return d + Math.floor((153 * M + 2) / 5) + 365 * Y +
      Math.floor(Y / 4) - Math.floor(Y / 100) + Math.floor(Y / 400) - 32045;
  };

  const sunPosition = (jd) => {
    const D = jd - 2451545.0;
    const g = (357.529 + 0.98560028 * D) % 360;
    const q = (280.459 + 0.98564736 * D) % 360;
    const L = (q + 1.915 * Math.sin(toRad(g)) + 0.020 * Math.sin(toRad(2 * g))) % 360;
    const e = 23.439 - 0.00000036 * D;
    const RA = toDeg(Math.atan2(Math.cos(toRad(e)) * Math.sin(toRad(L)), Math.cos(toRad(L)))) / 15;
    const decl = toDeg(Math.asin(Math.sin(toRad(e)) * Math.sin(toRad(L))));
    const EqT = q / 15 - ((RA + 360) % 24);
    return { decl, EqT };
  };

  const hourAngle = (angle, decl) => {
    const num = Math.cos(toRad(angle)) - Math.sin(toRad(LAT)) * Math.sin(toRad(decl));
    const den = Math.cos(toRad(LAT)) * Math.cos(toRad(decl));
    if (Math.abs(num / den) > 1) return null;
    return toDeg(Math.acos(num / den)) / 15;
  };

  const asrAngle = (decl, factor = 1) => {
    const x = toDeg(Math.atan(1 / (factor + Math.tan(toRad(Math.abs(LAT - decl))))));
    return 90 - x;
  };

  const toTime = (h) => {
    const total = ((h % 24) + 24) % 24;
    const hrs = Math.floor(total);
    const mins = Math.round((total - hrs) * 60);
    const m = mins === 60 ? 0 : mins;
    const hh = mins === 60 ? (hrs + 1) % 24 : hrs;
    return `${String(hh).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
  };

  const compute = (date = new Date()) => {
    const tz = getTimezone();
    const jd = julianDay(date);
    const { decl, EqT } = sunPosition(jd);
    const noon = 12 - LNG / 15 - EqT + tz;

    const fajrH  = hourAngle(108, decl); /* 18° below horizon */
    const maghH  = hourAngle(90.833, decl);
    const ishaH  = hourAngle(107, decl); /* 17° below horizon */
    const asrH   = hourAngle(asrAngle(decl, 1), decl);

    return {
      Fajr:    toTime(noon - (fajrH || 0)),
      Dhouhr:  toTime(noon + 0.033),
      Asr:     toTime(noon + (asrH  || 0)),
      Maghrib: toTime(noon + (maghH || 0)),
      Isha:    toTime(noon + (ishaH || 0)),
    };
  };

  const getNext = (times) => {
    const now = new Date();
    const cur = now.getHours() * 60 + now.getMinutes();
    for (const name of NAMES) {
      const [h, m] = times[name].split(':').map(Number);
      if (h * 60 + m > cur) return { name, time: times[name] };
    }
    return { name: NAMES[0], time: times[NAMES[0]], tomorrow: true };
  };

  const countdown = (time) => {
    const [h, m] = time.split(':').map(Number);
    const now = new Date();
    let diff = h * 60 + m - (now.getHours() * 60 + now.getMinutes());
    if (diff < 0) diff += 1440;
    const dh = Math.floor(diff / 60);
    const dm = diff % 60;
    return dh > 0 ? `dans ${dh}h ${dm}min` : `dans ${dm} min`;
  };

  return { compute, getNext, countdown, NAMES };
})();
