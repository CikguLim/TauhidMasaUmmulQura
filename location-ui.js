// js/ui/location-ui.js
const LocationUI = {
  init(state, engine, onLocationUpdated) {
    const input = document.getElementById('city-search-input');
    const suggestionsBox = document.getElementById('city-suggestions');

    const applyLocation = (lat, lng, name, countryCode, timezone = '', directOffset = null) => {
      state.isCustomLocation = true;
      state.coords = [lat, lng];
      state.placeName = name;
      state.countryCode = countryCode;
      state.timezone = timezone;

      const autoMethod = GeoLocator.getMethodByCountryCode(countryCode);
      engine.location(state.coords).method(autoMethod);

      if (directOffset !== null && !isNaN(directOffset)) {
        engine.setCustomOffset(directOffset);
      } else if (timezone) {
        engine.setCustomOffset(GeoLocator.getUtcOffsetFromTimezone(timezone, lng));
      } else {
        // Menggunakan jam zon masa sebenar peranti semasa (GPS)
        engine.setCustomOffset(null);
      }

      const dict = I18N[state.userSettings.lang];
      document.getElementById('local-title').textContent = name;
      document.getElementById('coords-display').textContent =
        `${dict.coordsLabel} ${lat.toFixed(4)}°, ${lng.toFixed(4)}°`;

      state.userSettings.savedLocation = { coords: state.coords, name, countryCode, timezone, directOffset };
      onLocationUpdated();
    };

    const resetToDefaultLocation = () => {
      state.isCustomLocation = false;
      state.coords = [3.8077, 103.3260];
      state.placeName = '';
      state.countryCode = 'MY';
      state.timezone = '';
      state.userSettings.savedLocation = null;

      // Kembali kepada zon masa sebenar peranti semasa
      engine.location(state.coords).method('Singapore').setCustomOffset(null);

      const dict = I18N[state.userSettings.lang];
      document.getElementById('local-title').textContent = dict.localTitleDefault;
      document.getElementById('coords-display').textContent = dict.coordsDefault;
      onLocationUpdated();
    };

    const detectGPS = async () => {
      const dict = I18N[state.userSettings.lang];
      const coordsLabel = document.getElementById('coords-display');
      const titleLabel = document.getElementById('local-title');

      coordsLabel.textContent = dict.coordsDetecting;
      if (!state.isCustomLocation) titleLabel.textContent = dict.localTitleDetecting;

      try {
        const pos = await GeoLocator.getCurrentPosition();
        const info = await GeoLocator.getPlaceInfo(pos.lat, pos.lng, state.userSettings.lang);
        applyLocation(pos.lat, pos.lng, info.name, info.countryCode, '', null);
      } catch (err) {
        if (err.message === 'UNSUPPORTED') {
          coordsLabel.textContent = dict.coordsUnsupported;
        } else if (!state.isCustomLocation) {
          titleLabel.textContent = dict.localTitleDefault;
          coordsLabel.textContent = dict.coordsDenied;
        }
      }
    };

    const renderSuggestions = (filterText = '') => {
      const lang = state.userSettings.lang;
      const query = filterText.trim().toLowerCase();
      const seenNames = new Set();
      const matches = [];

      Object.keys(GeoLocator.PRESET_CITIES).forEach(key => {
        const c = GeoLocator.PRESET_CITIES[key];
        const displayName = lang === 'en' ? c.en : c.ms;
        if (seenNames.has(displayName)) return;

        if (!query || key.includes(query) || displayName.toLowerCase().includes(query)) {
          seenNames.add(displayName);
          const utcHrs = (c.offset !== undefined) ? c.offset : GeoLocator.getUtcOffsetFromTimezone(c.tz, c.lng);
          const tawafHrs = TawafTime.getTawafOffsetHours(utcHrs);
          matches.push({
            key,
            name: displayName,
            zoneLabel: tawafHrs === 0 ? '+0' : `${tawafHrs}`,
            data: c
          });
        }
      });

      if (matches.length === 0) {
        suggestionsBox.classList.add('hidden');
        return;
      }

      suggestionsBox.innerHTML = matches.map(m => `
        <li class="suggestion-item" data-city-key="${m.key}">
          <span>${m.name}</span>
          <span class="suggestion-zone">Zon ${m.zoneLabel}</span>
        </li>
      `).join('');
      suggestionsBox.classList.remove('hidden');
    };

    input.addEventListener('focus', () => renderSuggestions(input.value));
    input.addEventListener('input', () => renderSuggestions(input.value));

    suggestionsBox.addEventListener('click', (e) => {
      const item = e.target.closest('.suggestion-item');
      if (!item) return;

      const c = GeoLocator.PRESET_CITIES[item.dataset.cityKey];
      if (c) {
        const lang = state.userSettings.lang;
        applyLocation(c.lat, c.lng, lang === 'en' ? c.en : c.ms, c.cc, c.tz, c.offset);
        input.value = '';
      }
      suggestionsBox.classList.add('hidden');
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.search-wrapper')) {
        suggestionsBox.classList.add('hidden');
      }
    });

    document.getElementById('city-search-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      suggestionsBox.classList.add('hidden');
      const query = input.value.trim();
      if (!query) return;

      const dict = I18N[state.userSettings.lang];
      document.getElementById('coords-display').textContent = dict.searchingCity;

      try {
        const res = await GeoLocator.searchCity(query, state.userSettings.lang);
        applyLocation(res.lat, res.lng, res.name, res.countryCode, res.timezone, res.directOffset);
        input.value = '';
      } catch (err) {
        document.getElementById('coords-display').textContent = dict.cityNotFound;
      }
    });

    document.getElementById('btn-detect-location').addEventListener('click', detectGPS);
    document.getElementById('btn-default-location').addEventListener('click', resetToDefaultLocation);

    return { detectGPS };
  }
};
