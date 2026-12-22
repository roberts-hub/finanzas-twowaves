globalThis.TW_ACCESO = (() => {
  const { cliente, hoja } = globalThis.TW_CONFIG, PERMISO = 'https://www.googleapis.com/auth/spreadsheets.readonly';
  const AVISOS = {
    salida: 'Sesión cerrada.',
    vencida: 'La sesión terminó por seguridad. Vuelve a entrar.',
    negada: 'Esta cuenta no tiene acceso. Entra con la cuenta autorizada.',
    apagada: 'Falta activar Google Sheets API en el proyecto de Google.',
  };
  const $ = id => document.getElementById(id);
  const decir = t => { $('puerta-t').textContent = t || ''; };
  const guardar = v => { try { v ? sessionStorage.setItem('tw-aviso', v) : sessionStorage.removeItem('tw-aviso'); } catch {} };
  const leerAviso = () => { try { return sessionStorage.getItem('tw-aviso') || ''; } catch { return ''; } };
  let llave = '', vence = 0, reloj = 0, pide = null, elegir = false, alEntrar = () => {};

  function cerrar(motivo) { llave = ''; vence = 0; clearTimeout(reloj); guardar(motivo); $('app').hidden = true; $('app').replaceChildren(); $('ficha').remove(); location.reload(); }
  const viva = () => !!llave && Date.now() < vence;

  function recibir(q) {
    $('entrar').disabled = false;
    if (!q || q.error || !q.access_token) return decir(q && q.error === 'access_denied' ? 'Google no autorizó el acceso con esta cuenta.' : 'No se pudo entrar. Intenta de nuevo.');
    if (!google.accounts.oauth2.hasGrantedAllScopes(q, PERMISO)) { elegir = true; return decir('Falta aceptar el permiso de lectura de Google Sheets. Entra de nuevo y márcalo.'); }
    const seg = Math.min(3600, Number(q.expires_in) || 0) - 60; if (seg <= 0) return decir('No se pudo entrar. Intenta de nuevo.');
    llave = q.access_token; vence = Date.now() + seg * 1000; reloj = setTimeout(() => cerrar('vencida'), seg * 1000);
    guardar(''); $('puerta').remove(); $('app').hidden = false; alEntrar();
  }
  function preparar() {
    const g = globalThis.google && google.accounts && google.accounts.oauth2; if (!g || pide) return;
    pide = g.initTokenClient({ client_id: cliente, scope: PERMISO, include_granted_scopes: false, callback: recibir,
      error_callback: e => { $('entrar').disabled = false; decir(e && e.type === 'popup_failed_to_open' ? 'El navegador bloqueó la ventana de Google. Permite las ventanas emergentes de este sitio.' : 'Se cerró la ventana de Google antes de terminar.'); } });
    $('entrar').disabled = false;
  }

  async function leer(rangos) {
    if (!viva()) { cerrar('vencida'); throw { code: 'sesion' }; }
    const q = new URLSearchParams(); for (const r of rangos) q.append('ranges', r);
    let x; try { x = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${hoja}/values:batchGet?${q}`, { headers: { Authorization: 'Bearer ' + llave }, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', redirect: 'error' }); } catch { throw { code: 'red', otra: true }; }
    if (x.status === 401) { cerrar('vencida'); throw { code: 'sesion' }; }
    if (x.status === 403 || x.status === 404) { const t = await x.text().catch(() => ''); cerrar(/SERVICE_DISABLED/.test(t) ? 'apagada' : 'negada'); throw { code: 'sesion' }; }
    if (!x.ok) throw { code: 'red', otra: x.status === 429 || x.status >= 500 };
    const d = await x.json(); if (!d || !Array.isArray(d.valueRanges) || d.valueRanges.length !== rangos.length) throw { code: 'formato' };
    return d.valueRanges.map(v => v.values || []);
  }

  function iniciar(fn) {
    alEntrar = fn;
    if (self !== top) { document.body.replaceChildren(); return; }
    const a = leerAviso(); if (AVISOS[a]) decir(AVISOS[a]); if (a === 'negada') elegir = true; guardar('');
    addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
    if (!/^\d+-[\w]+\.apps\.googleusercontent\.com$/.test(cliente)) return decir('El acceso todavía no está configurado.');
    $('entrar').addEventListener('click', () => { if (!pide) return; decir(''); $('entrar').disabled = true; pide.requestAccessToken({ prompt: elegir ? 'select_account' : '' }); });
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = preparar; s.onerror = () => decir('No se pudo cargar la entrada de Google. Revisa tu conexión y recarga la página.'); document.head.append(s);
  }
  return Object.freeze({ iniciar, leer, viva, salir: () => cerrar('salida') });
})();
