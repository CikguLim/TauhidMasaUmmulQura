// js/engine/praytime-uq.js
class PrayTimeUmmulQura {
  constructor(method = 'Makkah') {
    this.settings = {
      activeMethod: 'Singapore',
      dhuhr: '0 min',
      asr: 'Standard',
      highLats: 'NightMiddle',
      tune: { fajr: 0, sunrise: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 },
      hijriAdjust: 0,
      lang: 'ms',
      format: '24h',
      utcOffset: 'auto',
      customUtcOffset: null,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      location: [3.8077, 103.3260],
      iterations: 1
    };
    this.method(method);
  }

  method(method) {
    const validMethod = PRAYER_METHODS[method] ? method : 'MWL';
    return this.set({ activeMethod: validMethod })
      .set(PRAYER_METHODS.defaults)
      .set(PRAYER_METHODS[validMethod]);
  }

  location(location) { return this.set({ location }); }
  timezone(timezone) { return this.set({ timezone }); }
  tune(tuneObj) { return this.set({ tune: { ...this.settings.tune, ...tuneObj } }); }
  hijriAdjust(days) { return this.set({ hijriAdjust: Number(days) || 0 }); }
  lang(langCode) { return this.set({ lang: langCode === 'en' ? 'en' : 'ms' }); }
  setCustomOffset(offsetHours) { return this.set({ customUtcOffset: offsetHours }); }
  set(settings) { Object.assign(this.settings, settings); return this; }

  utcOffset(utcOffset = 'auto') {
    if (typeof utcOffset === 'number' && Math.abs(utcOffset) < 16) utcOffset *= 60;
    this.set({ timezone: 'UTC' });
    return this.set({ utcOffset });
  }

  // Tentukan offset UTC lokasi semasa dengan tepat (termasuk sandaran longitud jika pelayar sekat zon masa)
  resolveLocalUtcOffset(now = new Date()) {
    const lng = this.settings.location[1];
    let offset = null;

    if (this.settings.customUtcOffset !== null && !isNaN(this.settings.customUtcOffset)) {
      offset = Number(this.settings.customUtcOffset);
    } else {
      offset = -now.getTimezoneOffset() / 60;
    }

    // Jika pelayar menyekat zon masa (offset === 0) tetapi koordinat bukan di zon London/UTC (|lng| > 7.5°)
    if (offset === 0 && Math.abs(lng) > 7.5) {
      if (lng >= 98 && lng <= 120) return 8; // Malaysia, Singapura, Brunei, China, Filipina
      return Math.round(lng / 15);
    }

    return offset;
  }

  checkIsAfterMaghrib(clockDateUTC, maghribTimestampMs, offsetHours) {
    const currentMinutes = clockDateUTC.getUTCHours() * 60 + clockDateUTC.getUTCMinutes();
    const maghribLocalDate = new Date(maghribTimestampMs + (offsetHours * 3600000));
    const maghribMinutes = maghribLocalDate.getUTCHours() * 60 + maghribLocalDate.getUTCMinutes();
    return currentMinutes >= maghribMinutes;
  }

  // 1. Pusat Ummul Qura (Makkah +0)
  getMakkahCenterData(now = new Date()) {
    const dict = I18N[this.settings.lang] || I18N.ms;
    const makkahMs = TawafTime.getMakkahAbsoluteMs(now);
    const makkahClockDate = new Date(makkahMs);

    const makkahEngine = new PrayTimeUmmulQura('Makkah')
      .location(MAKKAH_COORDS)
      .utcOffset(MAKKAH_UTC_OFFSET);

    const cycleArr = [
      makkahClockDate.getUTCFullYear(),
      makkahClockDate.getUTCMonth() + 1,
      makkahClockDate.getUTCDate()
    ];
    const rawCycle = makkahEngine.computeRawTimestamps(cycleArr);
    const isAfterMaghrib = this.checkIsAfterMaghrib(makkahClockDate, rawCycle.maghrib, MAKKAH_UTC_OFFSET);

    const effectiveMs = makkahMs + (isAfterMaghrib ? 86400000 : 0);
    const effectiveDate = new Date(effectiveMs);

    const activeArr = [
      effectiveDate.getUTCFullYear(),
      effectiveDate.getUTCMonth() + 1,
      effectiveDate.getUTCDate()
    ];
    const activeRaw = isAfterMaghrib ? makkahEngine.computeRawTimestamps(activeArr) : rawCycle;

    return {
      clock: TawafTime.formatClockUTC(makkahClockDate),
      clockAmPm: TawafTime.formatClockAmPmUTC(makkahClockDate),
      dates: TawafTime.buildDualDates(effectiveDate, this.settings.hijriAdjust, this.settings.lang),
      isAfterMaghrib,
      statusText: isAfterMaghrib ? dict.makkahAfterMaghrib : dict.makkahBeforeMaghrib,
      prayers: this.formatAllPrayers(activeRaw, makkahEngine)
    };
  }

  // 2. Lokasi Semasa Setempat (Dihitung Mundur 0 hingga -23 dari Makkah +0)
  getLocalData(now = new Date()) {
    const dict = I18N[this.settings.lang] || I18N.ms;
    const localUtcOffsetHours = this.resolveLocalUtcOffset(now);
    const tawafOffset = TawafTime.getTawafOffsetHours(localUtcOffsetHours);

    const makkahMs = TawafTime.getMakkahAbsoluteMs(now);
    const localTawafMs = makkahMs + (tawafOffset * 3600000);
    const localClockDate = new Date(localTawafMs);

    const localEngine = new PrayTimeUmmulQura(this.settings.activeMethod)
      .location(this.settings.location)
      .tune(this.settings.tune)
      .utcOffset(localUtcOffsetHours);

    const cycleArr = [
      localClockDate.getUTCFullYear(),
      localClockDate.getUTCMonth() + 1,
      localClockDate.getUTCDate()
    ];
    const rawCycle = localEngine.computeRawTimestamps(cycleArr);
    const isAfterMaghrib = this.checkIsAfterMaghrib(localClockDate, rawCycle.maghrib, localUtcOffsetHours);

    const effectiveMs = localTawafMs + (isAfterMaghrib ? 86400000 : 0);
    const effectiveDate = new Date(effectiveMs);

    const activeArr = [
      effectiveDate.getUTCFullYear(),
      effectiveDate.getUTCMonth() + 1,
      effectiveDate.getUTCDate()
    ];
    const activeRaw = isAfterMaghrib ? localEngine.computeRawTimestamps(activeArr) : rawCycle;

    return {
      zone: tawafOffset === 0 ? dict.zoneCenter : `${tawafOffset}`,
      methodName: this.settings.activeMethod.toUpperCase(),
      clock: TawafTime.formatClockUTC(localClockDate),
      clockAmPm: TawafTime.formatClockAmPmUTC(localClockDate),
      dates: TawafTime.buildDualDates(effectiveDate, this.settings.hijriAdjust, this.settings.lang),
      isAfterMaghrib,
      statusText: isAfterMaghrib ? dict.localAfterMaghrib : dict.localBeforeMaghrib,
      prayers: this.formatAllPrayers(activeRaw, localEngine)
    };
  }

  formatAllPrayers(rawTimes, engineInstance) {
    const keys = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
    const result = {};
    keys.forEach(k => result[k] = engineInstance.formatTime(rawTimes[k]));
    return result;
  }

  computeRawTimestamps(dateArr) {
    this.utcTime = Date.UTC(dateArr[0], dateArr[1] - 1, dateArr[2]);
    let times = { fajr: 5, sunrise: 6, dhuhr: 12, asr: 13, sunset: 18, maghrib: 18, isha: 18, midnight: 24 };
    for (let i = 0; i < this.settings.iterations; i++) times = this.processTimes(times);
    this.adjustHighLats(times);
    this.updateTimes(times);
    this.tuneTimes(times);
    this.convertTimes(times);
    return times;
  }

  processTimes(times) {
    const p = this.settings;
    const loc = p.location;
    const h = 0.833;
    return {
      fajr: AstroMath.angleTime(this.utcTime, loc, p.fajr, times.fajr, -1),
      sunrise: AstroMath.angleTime(this.utcTime, loc, h, times.sunrise, -1),
      dhuhr: AstroMath.midDay(this.utcTime, loc[1], times.dhuhr),
      asr: AstroMath.angleTime(this.utcTime, loc, AstroMath.asrAngle(this.utcTime, loc, p.asr, times.asr), times.asr),
      sunset: AstroMath.angleTime(this.utcTime, loc, h, times.sunset),
      maghrib: AstroMath.angleTime(this.utcTime, loc, p.maghrib, times.maghrib),
      isha: AstroMath.angleTime(this.utcTime, loc, p.isha, times.isha),
      midnight: AstroMath.midDay(this.utcTime, loc[1], times.midnight) + 12
    };
  }

  updateTimes(times) {
    const p = this.settings;
    if (AstroMath.isMin(p.maghrib)) times.maghrib = times.sunset + AstroMath.value(p.maghrib) / 60;
    if (AstroMath.isMin(p.isha)) times.isha = times.maghrib + AstroMath.value(p.isha) / 60;
    times.dhuhr += AstroMath.value(p.dhuhr) / 60;
  }

  tuneTimes(times) {
    const mins = this.settings.tune || {};
    for (let i in times) {
      if (mins[i]) times[i] += Number(mins[i]) / 60;
    }
  }

  convertTimes(times) {
    const lng = this.settings.location[1];
    for (let i in times) {
      const time = times[i] - lng / 15;
      const timestamp = this.utcTime + Math.floor(time * 36e5);
      times[i] = Math.round(timestamp / 6e4) * 6e4;
    }
  }

  adjustHighLats(times) {
    const p = this.settings;
    if (p.highLats === 'None') return;
    const night = 24 + times.sunrise - times.sunset;
    times.fajr = this.adjustTime(times.fajr, times.sunrise, night, -1);
    times.isha = this.adjustTime(times.isha, times.sunset, night, 1);
  }

  adjustTime(time, base, night, dir) {
    const portion = 0.5 * night;
    if (isNaN(time) || (time - base) * dir > portion) return base + portion * dir;
    return time;
  }

  formatTime(timestamp) {
    if (isNaN(timestamp)) return '--:--';
    const utcOffset = this.settings.utcOffset;
    const date = new Date(timestamp + (utcOffset === 'auto' ? 0 : utcOffset) * 6e4);
    return date.toLocaleTimeString('en-GB', {
      timeZone: this.settings.timezone,
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
