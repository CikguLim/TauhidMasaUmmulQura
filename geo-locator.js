// js/engine/geo-locator.js
const GeoLocator = {
  PRESET_CITIES: {
    dubai: { lat: 25.2048, lng: 55.2708, ms: 'Dubai, Emiriah Arab Bersatu', en: 'Dubai, United Arab Emirates', cc: 'AE', tz: 'Asia/Dubai', offset: 4 },
    'abu dhabi': { lat: 24.4539, lng: 54.3773, ms: 'Abu Dhabi, Emiriah Arab Bersatu', en: 'Abu Dhabi, United Arab Emirates', cc: 'AE', tz: 'Asia/Dubai', offset: 4 },
    makkah: { lat: 21.4225, lng: 39.8262, ms: 'Makkah Al-Mukarramah, Arab Saudi', en: 'Makkah, Saudi Arabia', cc: 'SA', tz: 'Asia/Riyadh', offset: 3 },
    mecca: { lat: 21.4225, lng: 39.8262, ms: 'Makkah Al-Mukarramah, Arab Saudi', en: 'Makkah, Saudi Arabia', cc: 'SA', tz: 'Asia/Riyadh', offset: 3 },
    madinah: { lat: 24.5247, lng: 39.5692, ms: 'Madinah Al-Munawwarah, Arab Saudi', en: 'Madinah, Saudi Arabia', cc: 'SA', tz: 'Asia/Riyadh', offset: 3 },
    riyadh: { lat: 24.7136, lng: 46.6753, ms: 'Riyadh, Arab Saudi', en: 'Riyadh, Saudi Arabia', cc: 'SA', tz: 'Asia/Riyadh', offset: 3 },
    kuantan: { lat: 3.8077, lng: 103.3260, ms: 'Kuantan, Pahang, Malaysia', en: 'Kuantan, Pahang, Malaysia', cc: 'MY', tz: 'Asia/Kuala_Lumpur', offset: 8 },
    'kuala lumpur': { lat: 3.1390, lng: 101.6869, ms: 'Kuala Lumpur, Malaysia', en: 'Kuala Lumpur, Malaysia', cc: 'MY', tz: 'Asia/Kuala_Lumpur', offset: 8 },
    singapore: { lat: 1.3521, lng: 103.8198, ms: 'Singapura', en: 'Singapore', cc: 'SG', tz: 'Asia/Singapore', offset: 8 },
    singapura: { lat: 1.3521, lng: 103.8198, ms: 'Singapura', en: 'Singapore', cc: 'SG', tz: 'Asia/Singapore', offset: 8 },
    jakarta: { lat: -6.2088, lng: 106.8456, ms: 'Jakarta, Indonesia', en: 'Jakarta, Indonesia', cc: 'ID', tz: 'Asia/Jakarta', offset: 7 },
    brunei: { lat: 4.9031, lng: 114.9398, ms: 'Bandar Seri Begawan, Brunei', en: 'Bandar Seri Begawan, Brunei', cc: 'BN', tz: 'Asia/Brunei', offset: 8 },
    tokyo: { lat: 35.6762, lng: 139.6503, ms: 'Tokyo, Jepun', en: 'Tokyo, Japan', cc: 'JP', tz: 'Asia/Tokyo', offset: 9 },
    seoul: { lat: 37.5665, lng: 126.9780, ms: 'Seoul, Korea Selatan', en: 'Seoul, South Korea', cc: 'KR', tz: 'Asia/Seoul', offset: 9 },
    beijing: { lat: 39.9042, lng: 116.4074, ms: 'Beijing, China', en: 'Beijing, China', cc: 'CN', tz: 'Asia/Shanghai', offset: 8 },
    istanbul: { lat: 41.0082, lng: 28.9784, ms: 'Istanbul, Turki', en: 'Istanbul, Turkey', cc: 'TR', tz: 'Europe/Istanbul', offset: 3 },
    cairo: { lat: 30.0444, lng: 31.2357, ms: 'Kaherah, Mesir', en: 'Cairo, Egypt', cc: 'EG', tz: 'Africa/Cairo', offset: 2 },
    kaherah: { lat: 30.0444, lng: 31.2357, ms: 'Kaherah, Mesir', en: 'Cairo, Egypt', cc: 'EG', tz: 'Africa/Cairo', offset: 2 },
    london: { lat: 51.5072, lng: -0.1276, ms: 'London, United Kingdom', en: 'London, United Kingdom', cc: 'GB', tz: 'Europe/London', offset: 0 },
    paris: { lat: 48.8566, lng: 2.3522, ms: 'Paris, Perancis', en: 'Paris, France', cc: 'FR', tz: 'Europe/Paris', offset: 1 },
    'new york': { lat: 40.7128, lng: -74.0060, ms: 'New York, Amerika Syarikat', en: 'New York, United States', cc: 'US', tz: 'America/New_York', offset: -5 },
    sydney: { lat: -33.8688, lng: 151.2093, ms: 'Sydney, Australia', en: 'Sydney, Australia', cc: 'AU', tz: 'Australia/Sydney', offset: 11 }
  },

  getCurrentPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('UNSUPPORTED'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => reject(err),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
      );
    });
  },

  getMethodByCountryCode(countryCode) {
    if (!countryCode) return 'MWL';
    const code = countryCode.toUpperCase();
    return COUNTRY_METHOD_MAP[code] || 'MWL';
  },

  getUtcOffsetFromTimezone(timeZoneStr, fallbackLng = null, now = new Date()) {
    if (timeZoneStr === 'Asia/Kuala_Lumpur' || timeZoneStr === 'Asia/Singapore' || timeZoneStr === 'Asia/Brunei') {
      return 8;
    }
    if (timeZoneStr === 'Asia/Dubai') return 4;
    if (timeZoneStr === 'Asia/Riyadh') return 3;

    if (timeZoneStr) {
      try {
        const parts = new Intl.DateTimeFormat('en-US', {
          timeZone: timeZoneStr,
          timeZoneName: 'shortOffset'
        }).formatToParts(now);

        const tzPart = parts.find(p => p.type === 'timeZoneName');
        if (tzPart && tzPart.value) {
          const match = tzPart.value.match(/GMT([+-]\d+)(?::(\d+))?/);
          if (match) {
            const hrs = parseInt(match[1], 10);
            const mins = match[2] ? parseInt(match[2], 10) / 60 : 0;
            return hrs >= 0 ? hrs + mins : hrs - mins;
          }
          if (tzPart.value === 'GMT' || tzPart.value === 'UTC') return 0;
        }
      } catch (e) {}
    }

    if (fallbackLng !== null && !isNaN(fallbackLng)) {
      if (fallbackLng >= 98 && fallbackLng <= 120) return 8;
      return Math.round(fallbackLng / 15);
    }

    const sysOffset = -now.getTimezoneOffset() / 60;
    return sysOffset === 0 ? 8 : sysOffset;
  },

  async getPlaceInfo(lat, lng, lang = 'ms') {
    const acceptLang = lang === 'en' ? 'en' : 'ms,id,en';
    const host = 'https://openstreetmap.org';
    try {
      const res = await fetch(`${host}/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=10&accept-language=${acceptLang}`);
      if (res.ok) {
        const data = await res.json();
        const addr = data.address || {};
        const city = addr.city || addr.town || addr.village || addr.municipality || addr.county || addr.suburb || '';
        const state = addr.state || addr.region || addr.province || '';
        const country = addr.country || '';
        const parts = [...new Set([city, state, country].filter(Boolean))];
        if (parts.length > 0) {
          return { name: parts.join(', '), countryCode: addr.country_code || '' };
        }
      }
    } catch (e) {}

    return { name: `${lat.toFixed(4)}°, ${lng.toFixed(4)}°`, countryCode: '' };
  },

  async searchCity(query, lang = 'ms') {
    const clean = query.trim();
    const key = clean.toLowerCase();

    if (this.PRESET_CITIES[key]) {
      const c = this.PRESET_CITIES[key];
      return {
        lat: c.lat,
        lng: c.lng,
        name: lang === 'en' ? c.en : c.ms,
        countryCode: c.cc,
        timezone: c.tz,
        directOffset: c.offset
      };
    }

    const host = 'https://open-meteo.com';
    const res = await fetch(`${host}/v1/search?name=${encodeURIComponent(clean)}&count=1&language=en&format=json`);
    if (!res.ok) throw new Error('SEARCH_FAILED');

    const data = await res.json();
    if (!data.results || data.results.length === 0) {
      throw new Error('NOT_FOUND');
    }

    const item = data.results[0];
    const parts = [...new Set([item.name, item.admin1, item.country].filter(Boolean))];
    return {
      lat: item.latitude,
      lng: item.longitude,
      name: parts.join(', '),
      countryCode: item.country_code || '',
      timezone: item.timezone || '',
      directOffset: null
    };
  }
};
