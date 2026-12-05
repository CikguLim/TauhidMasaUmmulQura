// js/app.js
document.addEventListener('DOMContentLoaded', () => {
  // Nyahdaftar Service Worker lama supaya fail baharu sentiasa dimuatkan
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(regs => {
      regs.forEach(reg => reg.unregister());
    });
  }

  const userSettings = AppStorage.load();

  const state = {
    userSettings,
    coords: [3.8077, 103.3260],
    isCustomLocation: false,
    placeName: '',
    countryCode: 'MY',
    timezone: ''
  };

  if (userSettings.savedLocation) {
    const loc = userSettings.savedLocation;
    state.coords = loc.coords;
    state.placeName = loc.name;
    state.countryCode = loc.countryCode || 'MY';
    state.timezone = loc.timezone || '';
    state.isCustomLocation = true;
  }

  const initialMethod = GeoLocator.getMethodByCountryCode(state.countryCode);
  const engine = new PrayTimeUmmulQura(initialMethod)
    .location(state.coords)
    .lang(userSettings.lang)
    .hijriAdjust(userSettings.hijriAdjust)
    .tune(userSettings.tune);

  // Tetapkan offset tepat jika terdapat lokasi tersimpan
  if (state.isCustomLocation) {
    const savedLoc = userSettings.savedLocation || {};
    if (savedLoc.directOffset !== undefined && savedLoc.directOffset !== null) {
      engine.setCustomOffset(savedLoc.directOffset);
    } else if (state.timezone) {
      const calcOffset = GeoLocator.getUtcOffsetFromTimezone(state.timezone, state.coords[1]);
      engine.setCustomOffset(calcOffset);
    } else {
      engine.setCustomOffset(null);
    }
  }

  function handleAutoSave() {
    AppStorage.save(userSettings);
    engine
      .lang(userSettings.lang)
      .hijriAdjust(userSettings.hijriAdjust)
      .tune(userSettings.tune);

    const dict = I18N[userSettings.lang];
    const indicator = document.getElementById('autosave-indicator');
    if (indicator) {
      indicator.textContent = dict.autosaveSaved;
      setTimeout(() => { indicator.textContent = dict.autosaveActive; }, 1200);
    }
    AppRenderer.renderClocksAndDates(engine, userSettings.lang);
  }

  // Terapkan Tema Terang / Gelap tersimpan
  function applyTheme(themeName) {
    const isLight = themeName === 'light';
    document.documentElement.setAttribute('data-theme', isLight ? 'light' : 'dark');
    const btnTheme = document.getElementById('btn-theme-toggle');
    if (btnTheme) btnTheme.textContent = isLight ? '☀️' : '🌙';
  }

  applyTheme(userSettings.theme || 'dark');

  const btnThemeToggle = document.getElementById('btn-theme-toggle');
  if (btnThemeToggle) {
    btnThemeToggle.addEventListener('click', () => {
      userSettings.theme = userSettings.theme === 'light' ? 'dark' : 'light';
      applyTheme(userSettings.theme);
      handleAutoSave();
    });
  }

  // Togol Dwi-Bahasa (MY / EN)
  document.getElementById('btn-lang-toggle').addEventListener('click', async () => {
    userSettings.lang = userSettings.lang === 'ms' ? 'en' : 'ms';
    AppRenderer.applyLanguage(userSettings.lang, state.isCustomLocation, state.placeName, state.coords);
    SettingsModal.renderControls(userSettings);
    handleAutoSave();

    if (state.isCustomLocation) {
      const info = await GeoLocator.getPlaceInfo(state.coords[0], state.coords[1], userSettings.lang);
      state.placeName = info.name;
      document.getElementById('local-title').textContent = info.name;
      if (userSettings.savedLocation) {
        userSettings.savedLocation.name = info.name;
        handleAutoSave();
      }
    }
  });

  SettingsModal.init(userSettings, engine, handleAutoSave);
  const locationCtrl = LocationUI.init(state, engine, () => {
    handleAutoSave();
    document.getElementById('prayer-panel-loc').textContent = state.placeName || I18N[userSettings.lang].localTitleDefault;
  });

  AppRenderer.applyLanguage(userSettings.lang, state.isCustomLocation, state.placeName, state.coords);
  SettingsModal.renderControls(userSettings, engine);

  AppRenderer.renderClocksAndDates(engine, userSettings.lang);

  if (!state.isCustomLocation) {
    locationCtrl.detectGPS();
  }

  setInterval(() => {
    AppRenderer.renderClocksAndDates(engine, userSettings.lang);
  }, 1000);

    // Kawalan Modal Informasi (i)
  const infoOverlay = document.getElementById('info-overlay');
  document.getElementById('btn-open-info').addEventListener('click', () => {
    AppRenderer.renderInfoModal(userSettings.lang);
    infoOverlay.classList.remove('hidden');
  });

  const closeInfo = () => infoOverlay.classList.add('hidden');
  document.getElementById('btn-close-info').addEventListener('click', closeInfo);
  document.getElementById('btn-done-info').addEventListener('click', closeInfo);
  infoOverlay.addEventListener('click', (e) => {
    if (e.target === infoOverlay) closeInfo();
  });

  // Tutup mana-mana popup apabila kekunci Escape ditekan
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.getElementById('settings-overlay')?.classList.add('hidden');
      document.getElementById('info-overlay')?.classList.add('hidden');
    }
  });

});
