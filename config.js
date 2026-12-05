// js/engine/config.js
const MAKKAH_COORDS = [21.4225, 39.8262];
const MAKKAH_UTC_OFFSET = 3;

const PRAYER_METHODS = {
  MWL: { fajr: 18, isha: 17 },
  ISNA: { fajr: 15, isha: 15 },
  Egypt: { fajr: 19.5, isha: 17.5 },
  Makkah: { fajr: 18.5, isha: '90 min' },
  Karachi: { fajr: 18, isha: 18 },
  Singapore: { fajr: 20, isha: 18 },
  defaults: { isha: 14, maghrib: '1 min', midnight: 'Standard' }
};

// Pemetaan Kod Negara ISO ke Kaedah Hitungan Rasmi
const COUNTRY_METHOD_MAP = {
  MY: 'Malaysia', SG: 'Singapore', BN: 'Brunei', ID: 'Indonesia',
  SA: 'Makkah', AE: 'Makkah', QA: 'Makkah', KW: 'Makkah', BH: 'Makkah', OM: 'Makkah', YE: 'Makkah',
  US: 'ISNA', CA: 'ISNA', MX: 'ISNA',
  EG: 'Egypt', SD: 'Egypt', LY: 'Egypt', SY: 'Egypt', LB: 'Egypt', JO: 'Egypt', PS: 'Egypt',
  PK: 'Karachi', IN: 'Karachi', BD: 'Karachi', AF: 'Karachi'
};

const I18N = {
  ms: {
    title: 'Tauhid Masa Ummul Qura',
    subtitle: 'Putaran Tawaf Linear (+0 hingga -23) • Hari Baru Pada Maghrib',
    makkahBadge: 'PUSAT MASA (+0)',
    makkahTitle: 'Makkah Al-Mukarramah',
    localTitleDefault: 'Kuantan, Pahang, Malaysia',
    localTitleDetecting: 'Mengesan Lokasi Semasa...',
    zonePrefix: 'ZON TAWAF:',
    zoneCenter: '+0 (Pusat)',
    methodPrefix: 'KAEDAH:',
    makkahAfterMaghrib: 'Hari Baharu (Selepas Maghrib Makkah)',
    makkahBeforeMaghrib: 'Hari Semasa (Sebelum Maghrib Makkah)',
    localAfterMaghrib: 'Hari Baharu (Selepas Maghrib Setempat)',
    localBeforeMaghrib: 'Hari Semasa (Sebelum Maghrib Setempat)',
    searchPlaceholder: 'Cari bandar (cth: Dubai, Tokyo, London)...',
    btnSearch: 'Cari',
    btnDetect: 'GPS',
    searchingCity: 'Mencari lokasi...',
    cityNotFound: 'Bandar tidak ditemui. Cuba ejaan lain.',
    coordsDefault: 'Koordinat: 3.8077°, 103.3260°',
    coordsDetecting: 'Mencari isyarat satelit GPS...',
    coordsDenied: 'Akses GPS ditolak. Menggunakan lokasi lalai.',
    coordsUnsupported: 'GPS tidak disokong pelayar ini.',
    coordsLabel: 'Koordinat:',
    modalTitle: 'Tetapan Laras Masa & Solat',
    autosaveActive: 'Auto-simpan aktif',
    autosaveSaved: 'Tersimpan secara automatik!',
    labelHijriAdj: 'Laras Tarikh Hijri (Hari)',
    labelPrayerAdj: 'Laras Waktu Solat Setempat (Minit)',
    btnReset: 'Set Semula (0)',
    btnDone: 'Selesai',
    btnDefaultLoc: 'Lalai',
    hijriSuffix: 'Hijrah',
    infoTitle: 'Prinsip Tauhid Masa Ummul Qura',
    infoBtnClose: 'Faham',
    prayerPanelTitle: 'Waktu Solat Lokasi Semasa',
    infoPoints: [
      {
        title: '1. Pusat Masa Mutlak Makkah (+0)',
        desc: 'Makkah Al-Mukarramah menjadi titik mula rujukan masa dunia (+0). Tiada mana-mana zon atau negara di dunia yang mendahului jam, hari, atau tarikh Makkah.'
      },
      {
        title: '2. Putaran Tawaf Linear (+0 hingga -23)',
        desc: 'Semua zon masa diukur mundur berlawanan arah jam dari Makkah (+0) hingga ke Dubai (-23) mengikut putaran Tawaf linear tanpa garis tarikh antarabangsa yang memisahkan hari secara mendadak.'
      },
      {
        title: '3. Hari Baharu Bermula Pada Maghrib',
        desc: 'Selaras dengan takwim Islam, pertukaran hari dan tarikh (Hijrah & Masihi) berlaku tepat apabila masuk waktu Maghrib setempat, bukan pada jam 12:00 tengah malam.'
      }
    ],
    prayers: {
      fajr: 'Subuh',
      sunrise: 'Syuruk',
      dhuhr: 'Zohor',
      asr: 'Asar',
      maghrib: 'Maghrib',
      isha: 'Isyak'
    },
    hijriMonths: [
      'Muharam', 'Safar', 'Rabiulawal', 'Rabiulakhir',
      'Jamadilawal', 'Jamadilakhir', 'Rejab', 'Syaaban',
      'Ramadan', 'Syawal', 'Zulkaedah', 'Zulhijjah'
    ],
    days: ['Ahad', 'Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu']
  },
  en: {
    title: 'Ummul Qura Time Tawhid',
    subtitle: 'Linear Tawaf Rotation (+0 to -23) • New Day Begins at Maghrib',
    makkahBadge: 'TIME CENTER (+0)',
    makkahTitle: 'Makkah Al-Mukarramah',
    localTitleDefault: 'Kuantan, Pahang, Malaysia',
    localTitleDetecting: 'Detecting Current Location...',
    zonePrefix: 'TAWAF ZONE:',
    zoneCenter: '+0 (Center)',
    methodPrefix: 'METHOD:',
    makkahAfterMaghrib: 'New Day (After Makkah Maghrib)',
    makkahBeforeMaghrib: 'Current Day (Before Makkah Maghrib)',
    localAfterMaghrib: 'New Day (After Local Maghrib)',
    localBeforeMaghrib: 'Current Day (Before Local Maghrib)',
    searchPlaceholder: 'Search city (e.g. Dubai, Tokyo, London)...',
    btnSearch: 'Search',
    btnDetect: 'GPS',
    searchingCity: 'Searching location...',
    cityNotFound: 'City not found. Try another spelling.',
    coordsDefault: 'Coordinates: 3.8077°, 103.3260°',
    coordsDetecting: 'Acquiring GPS satellite signal...',
    coordsDenied: 'GPS access denied. Using default location.',
    coordsUnsupported: 'GPS is not supported by this browser.',
    coordsLabel: 'Coordinates:',
    modalTitle: 'Time & Prayer Adjustment Settings',
    autosaveActive: 'Auto-save enabled',
    autosaveSaved: 'Automatically saved!',
    labelHijriAdj: 'Hijri Date Adjustment (Days)',
    labelPrayerAdj: 'Local Prayer Time Adjustment (Minutes)',
    btnReset: 'Reset All (0)',
    btnDone: 'Done',
    btnDefaultLoc: 'Default',
    hijriSuffix: 'AH',
    infoTitle: 'Ummul Qura Time Tawhid Principles',
    infoBtnClose: 'Got It',
    prayerPanelTitle: 'Current Location Prayer Times',
    infoPoints: [
      {
        title: '1. Makkah as Absolute Time Center (+0)',
        desc: 'Makkah Al-Mukarramah serves as the primary global time reference (+0). No time zone or country in the world precedes Makkah in hour, day, or date.'
      },
      {
        title: '2. Linear Tawaf Rotation (+0 to -23)',
        desc: 'All global zones are measured backward counter-clockwise from Makkah (+0) down to Dubai (-23) following a continuous linear Tawaf cycle.'
      },
      {
        title: '3. New Day Begins at Maghrib',
        desc: 'In accordance with the Islamic calendar, the day and date (Hijri & Gregorian) transition precisely at local Maghrib sunset rather than midnight.'
      }
    ],
    prayers: {
      fajr: 'Fajr',
      sunrise: 'Sunrise',
      dhuhr: 'Dhuhr',
      asr: 'Asr',
      maghrib: 'Maghrib',
      isha: 'Isha'
    },
    hijriMonths: [
      'Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani',
      'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', 'Shaban',
      'Ramadan', 'Shawwal', 'Dhul Qadah', 'Dhul Hijjah'
    ],
    //days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
    days: ['Al-Ahad', 'Al-Ithnain', `Ath-Thulatha'`, `Al-Arbi'a'`, `Al-Khamis`, `Al-Jumu'ah`, `As-Sabt`]
  }
};
