// ==========================================
// FAIL: js/wakelock.js
// ==========================================

window.addEventListener('load', async () => { 
  let wakeLock = null; 
  let timeoutId = null; 
  const DEFAULT_TIMEOUT = 15 * 60 * 1000; // Had sempadan masa aktif: 15 Minit

  const requestWakeLock = async () => { 
    try { 
      if ('wakeLock' in navigator) { 
        wakeLock = await navigator.wakeLock.request('screen'); 
        startAutoReleaseTimer(); 
        console.log('Sistem Wake Lock Aktif: Skrin dikekalkan menyala.');
      } 
    } catch (err) { 
      console.warn(`Wake Lock API Tersekat: ${err.message}`); 
    } 
  }; 

  const releaseWakeLock = async () => { 
    if (wakeLock !== null) { 
      await wakeLock.release(); 
      wakeLock = null;
      if (timeoutId) clearTimeout(timeoutId); 
    } 
  }; 

  const startAutoReleaseTimer = () => { 
    if (timeoutId) clearTimeout(timeoutId); 
    timeoutId = setTimeout(async () => { 
      await releaseWakeLock(); 
      console.log('Had keselamatan tamat. Melepaskan kawalan skrin.');
    }, DEFAULT_TIMEOUT); 
  }; 

  // Pemicu automatik mengikut kebolehlihatan tab pelayar web peranti
  await requestWakeLock(); 
  document.addEventListener('visibilitychange', async () => { 
    if (document.visibilityState === 'visible') { 
      await requestWakeLock(); 
    } else { 
      await releaseWakeLock(); 
    } 
  }); 
});
