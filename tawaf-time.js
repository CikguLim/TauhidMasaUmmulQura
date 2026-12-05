// js/engine/tawaf-time.js
const TawafTime = {
  // Makkah (+3 UTC) = Zon Tawaf 0. Malaysia (+8 UTC) = +5 - 24 = -19. Dubai (+4 UTC) = +1 - 24 = -23.
  getTawafOffsetHours(localUtcOffsetHours) {
    let diff = Math.round(localUtcOffsetHours - MAKKAH_UTC_OFFSET);
    if (diff > 0) {
      diff = diff - 24;
    }
    return diff;
  },

  getMakkahAbsoluteMs(now = new Date()) {
    // now.getTime() ialah UTC mutlak sejagat; tambah 3 jam untuk Masa Pusat Makkah (+0)
    return now.getTime() + (MAKKAH_UTC_OFFSET * 3600000);
  },

  formatClockUTC(dateObj) {
    const h = String(dateObj.getUTCHours()).padStart(2, '0');
    const m = String(dateObj.getUTCMinutes()).padStart(2, '0');
    const s = String(dateObj.getUTCSeconds()).padStart(2, '0');
    return `${h}:${m}:${s}`;
  },

  formatClockAmPmUTC(dateObj) {
    let hours = dateObj.getUTCHours();
    const ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const h = String(hours).padStart(2, '0');
    const m = String(dateObj.getUTCMinutes()).padStart(2, '0');
    const s = String(dateObj.getUTCSeconds()).padStart(2, '0');
    return `${h}:${m}:${s} ${ampm}`;
  },

  buildDualDates(utcDateObj, hijriAdjustDays = 0, lang = 'ms') {
    const dict = I18N[lang] || I18N.ms;
    const dayName = dict.days[utcDateObj.getUTCDay()];
    const gDay = String(utcDateObj.getUTCDate()).padStart(2, '0');
    const gMonth = String(utcDateObj.getUTCMonth() + 1).padStart(2, '0');
    const gYear = utcDateObj.getUTCFullYear();

    const adjustedHijriDate = new Date(utcDateObj.getTime() + (hijriAdjustDays * 86400000));

    const hijriParts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric',
      timeZone: 'UTC'
    }).formatToParts(adjustedHijriDate);

    const hDayNum = parseInt(hijriParts.find(p => p.type === 'day').value, 10);
    const hMonthNum = parseInt(hijriParts.find(p => p.type === 'month').value, 10);
    const hYear = hijriParts.find(p => p.type === 'year').value;

    const hDayStr = String(hDayNum).padStart(2, '0');
    const hMonthStr = String(hMonthNum).padStart(2, '0');
    const hMonthName = dict.hijriMonths[hMonthNum - 1] || '';

    return {
      dayName,
      combinedDate: `${hDayStr}/${hMonthStr}/${hYear} H | ${gDay}/${gMonth}/${gYear} M`,
      hijriFull: `${hDayNum} ${hMonthName} ${hYear} ${dict.hijriSuffix}`
    };
  }
};
