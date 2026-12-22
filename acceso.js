globalThis.TW_ACCESO = (() => {
  const { cliente, hoja, dominio } = globalThis.TW_CONFIG, PERMISO = 'https://www.googleapis.com/auth/spreadsheets.readonly', REGRESO = location.origin + '/entrada.html', GOOGLE = 'https://accounts.google.com/o/oauth2/v2/auth';
  const AVISOS = {
    salida: 'Sesión cerrada.',
    vencida: 'La sesión terminó por seguridad. Vuelve a entrar.',
    negada: 'Esta cuenta no tiene acceso. Entra con la cuenta autorizada.',
    apagada: 'Falta activar Google Sheets API en el proyecto de Google.',
  };
  const $ = id => document.getElementById(id);
  const decir = t => { $('puerta-t').textContent = t || ''; };
  const caja = (al, k) => ({ lee: () => { try { return al().getItem(k) || ''; } catch { return ''; } }, pon: v => { try { v ? al().setItem(k, v) : al().removeItem(k); } catch {} } });
  const recuerdo = caja(() => localStorage, 'tw-recordar'), aviso = caja(() => sessionStorage, 'tw-aviso'), ida = caja(() => sessionStorage, 'tw-ida'), pausa = caja(() => sessionStorage, 'tw-pausa'), visto = caja(() => sessionStorage, 'tw-visto'), intentos = caja(() => sessionStorage, 'tw-intentos');
  const ver = puerta => { $('puerta').hidden = !puerta; $('app').hidden = puerta; };
  const boton = si => { $('entrar').hidden = !si; $('entrar').disabled = !si; if (si) ver(true); };
  const seccion = () => (/^#[a-z]{3,20}$/.test(location.hash) ? location.hash : '');
  let llave = '', vence = 0, entro = 0, reloj = 0, espera = 0, elegir = false, alEntrar = () => {};

  function cerrar(motivo) {
    if (motivo === 'salida') recuerdo.pon('0'); if (motivo === 'negada') recuerdo.pon('');
    if (motivo !== 'vencida' || Date.now() - entro < 6e4) pausa.pon('1');
    llave = ''; vence = 0; clearTimeout(reloj); aviso.pon(motivo); $('app').hidden = true; $('app').replaceChildren(); $('ficha').remove(); location.reload();
  }
  const viva = () => !!llave && Date.now() < vence;

  const cuantos = () => { const [n, t] = intentos.lee().split(' ').map(Number); return n && Date.now() - t < 8e3 ? n : 0; };
  async function ir(sola, toque) {
    boton(false); decir('Entrando…'); if (!toque) ver(false); if (toque) { visto.pon('1'); intentos.pon(''); } else intentos.pon(cuantos() + 1 + ' ' + Date.now());
    if (sola) await Promise.all([portero(), cargada()]);
    const s = [...crypto.getRandomValues(new Uint8Array(24))].map(x => x.toString(16).padStart(2, '0')).join(''), cuenta = recuerdo.lee();
    ida.pon(JSON.stringify({ s, sola, v: seccion(), t: Date.now() }));
    if (!ida.lee()) return boton(true), decir('El navegador no permite entrar en este modo. Abre la página en una ventana normal.');
    const q = new URLSearchParams({ client_id: cliente, redirect_uri: REGRESO, response_type: sola ? 'token' : 'code id_token', response_mode: 'fragment', scope: 'openid ' + PERMISO, include_granted_scopes: 'false', state: s, hd: dominio });
    if (!sola) q.set('nonce', s);
    if (!elegir && /^\d{5,30}$/.test(cuenta)) q.set('login_hint', cuenta);
    if (sola) q.set('prompt', 'none'); else if (elegir) q.set('prompt', 'select_account');
    location.replace(GOOGLE + '?' + q);
    if (sola) espera = setTimeout(() => { boton(true); decir('Google tardó en responder. Toca el botón para entrar.'); }, 15e3);
  }
  const pasa = (p, ms) => Promise.race([p, new Promise(ok => setTimeout(ok, ms))]);
  const cargada = () => (document.readyState === 'complete' ? null : pasa(new Promise(ok => addEventListener('load', () => setTimeout(ok), { once: true })), 2000));
  async function portero() {
    const w = navigator.serviceWorker; if (!w) return;
    try { await pasa(w.register('/portero.js', { updateViaCache: 'none' }), 4000); if (!w.controller) await pasa(new Promise(ok => w.addEventListener('controllerchange', ok, { once: true })), 2500); } catch {}
  }
  function respuesta(texto) {
    const q = new URLSearchParams(texto); let i = null; try { i = JSON.parse(ida.lee()); } catch {}
    if (!i || typeof i.s !== 'string' || i.s.length !== 48 || q.get('state') !== i.s || Date.now() - i.t > 9e5) return null;
    ida.pon(''); return { q, sola: i.sola, v: /^#[a-z]{3,20}$/.test(i.v) ? i.v : '' };
  }
  function volver() {
    const t = location.hash.slice(1), hay = /(^|&)(access_token|code|error|state)=/.test(t); if (!hay && location.pathname !== '/entrada.html') return null;
    const x = hay ? respuesta(t) : null; if (hay) ida.pon(''); history.replaceState(null, '', '/' + (x ? x.v : '')); return x;
  }
  function escuchar() {
    navigator.serviceWorker?.addEventListener('message', e => { const x = !llave && typeof e.data === 'string' ? respuesta(e.data) : null; e.ports[0]?.postMessage(!!x); if (x) recibir(x); });
  }
  const toco = () => recuerdo.lee() === '0';
  function recibir({ q, sola }) {
    clearTimeout(espera);
    if (!sola && q.get('code')) { elegir = false; visto.pon('1'); pausa.pon(''); recuerdo.pon(numero(q.get('id_token'), q.get('state')) || '1'); return void ir(true); }
    const k = q.get('access_token'), e = q.get('error');
    if (!k && sola && !visto.lee() && !toco()) { visto.pon('1'); return void ir(false); }
    if (!k) { boton(true); pausa.pon('1'); return decir(sola ? 'Toca el botón para entrar con Google.' : e === 'access_denied' ? 'Google no autorizó el acceso con esta cuenta.' : 'No se pudo entrar. Intenta de nuevo.'); }
    if (!(q.get('scope') || '').split(' ').includes(PERMISO)) { elegir = true; boton(true); pausa.pon('1'); return decir('Falta aceptar el permiso de lectura de Google Sheets. Entra de nuevo y márcalo.'); }
    const seg = Math.min(3600, Number(q.get('expires_in')) || 0) - 60; if (seg <= 0) return boton(true), pausa.pon('1'), decir('No se pudo entrar. Intenta de nuevo.');
    llave = k; entro = Date.now(); vence = entro + seg * 1000; reloj = setTimeout(() => cerrar('vencida'), seg * 1000);
    aviso.pon(''); pausa.pon(''); if (!(Number(recuerdo.lee()) > 0)) recuerdo.pon('1'); setTimeout(() => { visto.pon(''); intentos.pon(''); }, 4e3);
    $('puerta').remove(); $('app').hidden = false; alEntrar(); return true;
  }
  function numero(t, nonce) {
    try { const d = JSON.parse(atob(t.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))); return d.nonce === nonce && d.aud === cliente && /^\d{5,30}$/.test(d.sub) ? d.sub : ''; } catch { return ''; }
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
    addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
    addEventListener('storage', e => { if ((e.key === 'tw-recordar' || e.key === null) && (toco() || !recuerdo.lee()) && viva()) cerrar('salida'); });
    if (!/^\d+-[\w]+\.apps\.googleusercontent\.com$/.test(cliente)) return ver(true), decir('El acceso todavía no está configurado.');
    escuchar(); $('entrar').addEventListener('click', () => ir(false, true));
    const v = volver(); if (v) return void recibir(v);
    const a = aviso.lee(); aviso.pon(''); if (a === 'negada') elegir = true;
    if (!toco() && !pausa.lee() && cuantos() < 6) {
      decir('Entrando…'); ver(false); const va = () => { if (document.hidden) return; document.removeEventListener('visibilitychange', va); ir(true); };
      if (document.hidden) document.addEventListener('visibilitychange', va); else ir(true); return;
    }
    boton(true); decir(AVISOS[a] || (cuantos() >= 6 ? 'No se pudo entrar. Intenta de nuevo.' : ''));
  }
  return Object.freeze({ iniciar, leer, viva, salir: () => cerrar('salida') });
})();
