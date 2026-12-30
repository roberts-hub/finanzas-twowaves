{
  const { RANGOS, MES, MESES, calcular, dinero, fecha, cuando, tarde, hoyMx, dias, n, suma, iso } = globalThis.TW;
  const $ = id => document.getElementById(id);
  const VISTAS = { resumen: 'Resumen', movimientos: 'Movimientos', clientes: 'Clientes', proveedores: 'Proveedores', eventos: 'Eventos' };
  const PERIODOS = [['todo', 'Todo'], ['3', '3 meses'], ['mes', 'Mes']];
  const est = { periodo: 'todo', mes: '', banco: '', filtro: 'todos', mov: 'todos', serie: 'ambos', q: '', modo: 'lista', oculto: false };
  try { est.oculto = localStorage.getItem('tw-oculto') === '1'; } catch {}
  let r = null, error = null, leyendo = false, leido = 0, hojas, limpiar = [];

  const LOGOS = {
    bbva: ['-60 -60 3663.2 1179.5', 56, 'M642.6,561.6c11.6,3.9,25.1,9.7,40.5,17.4c27,15.5,50.1,36.7,69.5,63.7c23.2,38.6,34.7,84.9,34.7,138.9 c0,185.3-112,277.9-335.8,277.9H17.4c-11.6,0-17.4-5.8-17.4-17.4V150.5c0-11.6,5.8-17.4,17.4-17.4h457.4 c81.1,0,146.6,22.3,196.8,66.6c50.1,44.4,75.3,103.3,75.3,176.6c0,42.5-9.7,80.1-28.9,112.9C698.6,522.1,673.5,546.2,642.6,561.6z M445.8,926.3c65.6,0,113.8-10.6,144.7-31.8c30.8-21.2,46.3-57.9,46.3-110c0-52.1-15.5-88.7-46.3-110 c-30.9-21.2-79.2-31.8-144.7-31.8H173.7c-15.5,0-23.2,5.8-23.2,17.4v249c0,11.6,7.7,17.4,23.2,17.4H445.8z M173.7,266.3 c-11.6,0-17.4,5.8-17.4,17.4v208.4c0,11.6,5.8,17.4,17.4,17.4H440c100.3,0,150.5-40.5,150.5-121.6c0-81.1-50.2-121.6-150.5-121.6 H173.7z M1580.6,561.6c11.6,3.9,23.2,9.7,34.7,17.4c30.8,15.5,54,36.7,69.5,63.7c27,38.6,40.5,84.9,40.5,138.9 c0,185.3-112,277.9-335.8,277.9H955.3c-11.6,0-17.4-5.8-17.4-17.4V150.5c0-11.6,5.8-17.4,17.4-17.4h457.4 c77.2,0,141.8,22.3,194,66.6c52.1,44.4,78.2,103.3,78.2,176.6c0,42.5-9.7,80.1-28.9,112.9C1636.5,522.1,1611.4,546.2,1580.6,561.6z M1105.8,266.3c-11.6,0-17.4,5.8-17.4,17.4v208.4c0,11.6,5.8,17.4,17.4,17.4h272.1c100.3,0,150.5-40.5,150.5-121.6 c0-81.1-50.2-121.6-150.5-121.6H1105.8z M1383.7,926.3c65.6,0,113.8-10.6,144.7-31.8c30.8-21.2,46.3-57.9,46.3-110 c0-52.1-15.5-88.7-46.3-110c-30.9-21.2-79.2-31.8-144.7-31.8h-277.9c-11.6,0-17.4,5.8-17.4,17.4v249c0,11.6,5.8,17.4,17.4,17.4 H1383.7z M2553.2,144.7c3.8-7.7,7.7-11.6,11.6-11.6h150.5c3.8,0,7.7,2,11.6,5.8c3.8,3.9,3.8,7.8,0,11.6l-480.5,903.2 c-3.9,3.9-8.7,5.8-14.5,5.8c-5.8,0-10.7-1.9-14.5-5.8l-480.5-903.2c-3.9-3.8-4.9-7.7-2.9-11.6c1.9-3.8,6.7-5.8,14.5-5.8h144.7 c7.7,0,13.5,3.9,17.4,11.6l306.8,579c0,3.9,3.8,5.8,11.6,5.8c7.7,0,13.5-1.9,17.4-5.8L2553.2,144.7z M2726.9,914.8 c-3.9,7.8-9.7,11.6-17.4,11.6H2559c-3.9,0-6.8-1.9-8.7-5.8c-2-3.8-2.9-7.7-2.9-11.6L3028,5.8c3.8-3.8,9.6-5.8,17.4-5.8 c7.7,0,13.5,2,17.4,5.8L3543.2,909c0,3.9-1,7.8-2.9,11.6c-2,3.9-4.9,5.8-8.7,5.8h-150.5c-7.8,0-13.6-3.8-17.4-11.6l-301.1-579 c-3.9-7.7-9.7-11.6-17.4-11.6c-7.8,0-13.6,3.9-17.4,11.6L2726.9,914.8z'],
    santander: ['-186.53 284.29 95.45 86.9', 36, 'M -137.25896,287.82282 C -137.53748,290.28292 -137.42095,292.92088 -136.71336,295.05097 C -135.76046,297.9195 -134.44241,299.98751 -129.58905,306.30164 C -124.46782,312.96425 -122.82885,315.37921 -121.61009,318.83428 C -120.61377,321.65874 -120.59328,323.29079 -121.02061,325.85474 C -116.53369,326.70939 -109.17944,329.09201 -104.25001,332.04797 C -99.677697,334.85994 -96.353472,338.50601 -95.13597,342.04337 C -94.415735,344.13595 -94.445169,347.37943 -95.209416,349.40805 C -95.943377,351.35627 -96.949571,352.98288 -98.434385,354.60939 C -104.33564,361.0738 -116.02077,365.71729 -130.0965,367.19545 C -133.21004,367.52242 -140.84031,367.75504 -143.45708,367.60274 C -162.25976,366.50845 -177.37971,360.01209 -181.68264,351.18412 C -183.47212,347.51278 -183.42843,344.35212 -181.54242,340.72133 C -179.98733,337.7276 -175.72483,334.02779 -170.7124,331.3135 C -165.89035,328.99199 -161.36323,327.2573 -156.51052,325.89182 C -156.27492,329.05968 -150.10112,336.63161 -148.0575,339.31249 C -143.60141,345.1455 -141.83866,347.92758 -140.57931,350.15586 C -139.82291,351.49424 -139.39558,352.34889 -139.60924,354.8965 C -139.60924,354.8965 -137.8945,353.34401 -137.24751,352.02541 C -136.41039,350.3193 -136.11177,348.58786 -136.27268,346.36336 C -136.4665,343.68387 -136.92167,342.04204 -138.20232,339.41932 C -139.44744,336.86937 -141.23206,334.28988 -144.62555,330.12501 C -149.41713,324.24423 -151.19143,321.01357 -151.92346,316.81784 C -152.73601,312.16056 -151.42706,307.21052 -148.74523,304.79932 C -148.16169,304.27467 -147.22288,303.76439 -147.22288,303.76439 C -147.22288,303.76439 -147.303,304.96451 -147.303,306.32834 C -147.303,309.21281 -146.97396,310.71454 -145.86746,312.91182 C -144.4934,315.64041 -142.59156,318.19116 -136.7601,325.13064 C -131.59913,331.27224 -129.99634,334.39239 -129.99634,338.29092 C -129.99634,339.20634 -129.99444,340.17013 -129.99444,340.17013 C -129.99444,340.17013 -128.63114,339.13024 -127.99994,338.17741 C -125.99917,335.15713 -125.6823,330.44576 -127.20538,326.2724 C -128.24947,323.41155 -129.94143,320.808 -134.94397,314.52097 C -140.03657,308.12075 -142.1732,302.99285 -142.1732,298.7196 C -142.1732,294.44635 -141.24551,290.36962 -137.25897,287.82282 L -137.25896,287.82282 z'],
  };

  const NS = 'http://www.w3.org/2000/svg';
  const poner = (el, p, hijos) => {
    for (const [k, v] of Object.entries(p || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v); }
    el.append(...hijos.flat(9).filter(x => x != null && x !== false && x !== '')); return el;
  };
  const h = (t, p, ...c) => poner(document.createElement(t), p, c);
  const s = (t, p, ...c) => poner(document.createElementNS(NS, t), p, c);
  const TRAZOS = {
    salir: 'M16 17l5-5-5-5M21 12H9M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4',
    resumen: 'M4 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1zM15 3h5a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1zM15 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1zM4 14h5a1 1 0 0 1 1 1v5a1 1 0 0 1 -1 1h-5a1 1 0 0 1 -1 -1v-5a1 1 0 0 1 1 -1z',
    movimientos: 'M3 16l4 4 4-4M7 20V4M21 8l-4-4-4 4M17 4v16',
    clientes: 'M10 12h4M10 8h4M14 21v-3a2 2 0 0 0-4 0v3M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16',
    proveedores: 'M7 8a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M20 21a8 8 0 0 0-16 0',
    eventos: 'M8 2v3M16 2v3M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2zM3 9h18M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01',
    listo: 'M20 6 9 17l-5-5',
    entra: 'M17 7 7 17M17 17H7V7',
    sale: 'M7 7h10v10M7 17 17 7',
    evento: 'M8 2v3M16 2v3M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2zM3 9h18M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01',
    entrega: 'M2 12a10 10 0 1 0 20 0a10 10 0 1 0 -20 0M12 6v6l4 2',
    alerta: 'M21.73 18l-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01',
    cobro: 'M17 7 7 17M17 17H7V7',
    pago: 'M7 7h10v10M7 17 17 7',
    leer: 'M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8M21 3v5h-5M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16M8 16H3v5',
    ojo: 'M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0M9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0',
    ojono: 'M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.8 10.8 0 0 1-1.444 2.49M14.084 14.158a3 3 0 0 1-4.242-4.242M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143M2 2l20 20',
    buscar: 'M21 21l-4.34-4.34M3 11a8 8 0 1 0 16 0a8 8 0 1 0 -16 0',
    cerrar: 'M18 6 6 18M6 6l12 12',
    lista: 'M3 5h.01M3 12h.01M3 19h.01M8 5h13M8 12h13M8 19h13',
    sale2: 'M7 7h10v10M7 17 17 7',
    atras: 'M15 18l-6-6 6-6',
    sigue: 'M9 18l6-6-6-6',
    billete: 'M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-8a2 2 0 0 1 2 -2zM10 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M6 12h.01M18 12h.01',
    banco: 'M10 18v-7M11.119 2.205a2 2 0 0 1 1.762 0l7.84 3.846A.5.5 0 0 1 20.5 7h-17a.5.5 0 0 1-.22-.949zM14 18v-7M18 18v-7M3 22h18M6 18v-7',
  };
  const ic = (k, c = 'ic') => s('svg', { class: c, viewBox: '0 0 24 24', 'aria-hidden': 'true' }, s('path', { d: TRAZOS[k] }));
  const logo = marca => { const l = LOGOS[marca]; return h('span', { class: 'lg', 'aria-hidden': 'true' }, l ? s('svg', { viewBox: l[0], width: l[1], height: l[1] * l[0].split(' ')[3] / l[0].split(' ')[2], fill: 'currentColor' }, s('path', { d: l[2] })) : ic(marca === 'efectivo' ? 'billete' : 'banco')); };
  const deBanco = nombre => { const c = r.cuentas.lista.find(x => x.nombre === nombre); return `var(--${c ? c.marca : 'otro'})`; };
  const elBanco = () => r.cuentas.lista.find(c => c.nombre === est.banco) || null;
  const $$ = v => h('span', { class: 'din' }, dinero(v));
  const pill = (c, ...t) => h('span', { class: 'pill ' + c }, t);
  const afuera = (href, p, ...c) => h('a', { href, target: '_blank', rel: 'noopener noreferrer', ...p }, c);
  const vigente = q => r.fichas.find(p => p.nombre === q);
  const alProyecto = (q, p, ...c) => (vigente(q) ? h('button', { type: 'button', ...p, onclick: () => verProyecto(q) }, c) : h('div', p, c));
  const mayus = t => t.replace(/^./, c => c.toUpperCase());
  const nom = q => (/^Sin /.test(q) ? q : q.replace(/(^|\s)(?!(?:de|del|la|las|los|y|e)\s)\p{Ll}/gu, c => c.toUpperCase()));
  const frasear = t => (t === t.toUpperCase() && /\p{L}{4}/u.test(t) ? mayus(t.toLowerCase()).replace(/\(\p{L}/gu, c => c.toUpperCase()) : mayus(t));
  const bancoCorto = q => { const a = q.split(' ')[0]; return r.cuentas.lista.filter(c => c.nombre.split(' ')[0] === a).length > 1 ? q : a.length < 5 ? a : mayus(a.toLowerCase()); };
  const emp = q => (q ? r.comercial(q) : ''), trato = q => (emp(q) === q ? '' : q);
  const limpio = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const vista = () => (VISTAS[location.hash.slice(1)] ? location.hash.slice(1) : 'resumen');

  let tonos = null, tonosDe = null;
  const tono = nombre => {
    if (tonosDe !== r) {
      tonosDe = r; tonos = new Map(); const usados = new Set(), gente = new Set([...r.proveedores.map(p => p.nombre), ...[...r.eventos, ...r.entregas].flatMap(e => (e.eq ? e.eq.roles.map(m => m.nombre) : []))].filter(Boolean).map(limpio));
      for (const g of [...gente].sort()) { let k = 7; for (const c of g) k = (k * 31 + c.codePointAt(0)) % 9973; k %= 24; if (usados.size < 24) while (usados.has(k)) k = (k + 7) % 24; usados.add(k); tonos.set(g, `--h:${[345, 15, 45, 72, 100, 125, 150, 175, 200, 225, 250, 272][k % 12]};--l:${k < 12 ? .27 : .34}`); }
    }
    return tonos.get(limpio(nombre)) || null;
  };
  const cara = (x, g = '') => (/^Sin /.test(x) ? h('span', { class: `av-c nadie ${g}`, 'aria-hidden': 'true' }, '?') : h('span', { class: `av-c ${g}${tono(x) ? ' tn' : ''}`, style: tono(x), 'aria-hidden': 'true' }, x.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase()));
  const PEND = () => pill('pe', 'Pendiente');
  const estado = (g, cl) => (g.total ? PEND() : g.hecho > 0 ? pill('ok', cl ? 'Cobrado' : 'Pagado') : '');
  const avance = (g, max, cl) => h('div', { class: 'barra', style: 'height:6px;margin:0;background:none', title: `${dinero(g.hecho)} ${cl ? 'cobrado' : 'pagado'}, ${dinero(g.total)} pendiente` }, g.hecho > 0 && h('i', { style: `--c:var(--verde);width:${100 * g.hecho / max}%` }), g.total > 0 && h('i', { style: `--c:var(--crema2);width:${100 * g.total / max}%` }));

  function segmento(op, valor, cambiar, etiqueta) {
    const ind = h('span'), caja = h('div', { class: 'seg', role: 'group', 'aria-label': etiqueta }, ind);
    const mover = () => { const b = caja.querySelector('[aria-pressed=true]'); if (b && b.offsetWidth) { ind.style.width = b.offsetWidth + 'px'; ind.style.transform = `translateX(${b.offsetLeft}px)`; } };
    for (const [k, t] of op) caja.append(h('button', { type: 'button', 'data-k': k, 'aria-pressed': String(k === valor), onclick: e => { caja.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); mover(); cambiar(k); } }, t));
    const o = new ResizeObserver(mover); o.observe(caja); limpiar.push(() => o.disconnect());
    return caja;
  }

  function tramo() {
    const xs = (elBanco() || r.cuentas).diario;
    return { xs, inicio: xs.length ? xs[0].saldo - xs[0].entro + xs[0].salio : 0, fin: xs.length ? xs[xs.length - 1].saldo : 0 };
  }
  function flujo() {
    const d = r.cuentas.diario, sem = f => Math.min(4, Math.floor((+f.slice(8) - 1) / 7)), porMes = est.periodo === 'todo', m = new Map();
    const atras = new Date(r.hoy + 'T12:00Z'); atras.setUTCMonth(atras.getUTCMonth() - 3); const lim = atras.toISOString().slice(0, 10), clave = f => (porMes ? f.slice(0, 7) : `${f.slice(0, 7)}-${sem(f)}`);
    for (const x of d) {
      if (est.periodo === 'mes' && !x.fecha.startsWith(elMes())) continue;
      if (est.periodo === '3' && (x.fecha <= lim || clave(x.fecha) === clave(lim))) continue;
      const k = clave(x.fecha), y = m.get(k) || { ini: x.fecha, ing: 0, egr: 0 }; y.fin = x.fecha; y.ing += x.entro; y.egr += x.salio; m.set(k, y);
    }
    const xs = [...m.values()]; xs.forEach(x => { x.util = x.ing - x.egr; });
    return { xs, porMes, ing: suma(xs, x => x.ing), egr: suma(xs, x => x.egr) };
  }
  function cambia(clase, nueva, foco) { const n = nueva(); n.classList.add('quieta'); document.querySelector(clase).replaceWith(n); document.querySelector(`${clase} ${foco}`)?.focus({ preventScroll: true }); }

  const nomMes = (m, anio = true) => MESES[+m.slice(5, 7) - 1] + (anio ? ` de ${m.slice(0, 4)}` : '');
  const desdeMes = () => { const d = r.cuentas.diario[0]; return d ? `desde ${nomMes(d.fecha.slice(0, 7))}` : ''; };
  const meses = () => [...new Set(r.cuentas.diario.map(d => d.fecha.slice(0, 7)))];
  const elMes = () => { const ms = meses(); return ms.includes(est.mes) ? est.mes : ms[ms.length - 1] || r.hoy.slice(0, 7); };
  function selector(ms, m, que, nombre, ir) {
    const k = ms.indexOf(m);
    const flecha = (d, etq, a) => h('button', { type: 'button', 'aria-label': etq, disabled: !ms[k + a], onclick: e => { ir(ms[k + a]); if (e.detail) document.activeElement.blur(); } }, s('svg', { class: 'ic', viewBox: '0 0 24 24', 'aria-hidden': 'true' }, s('path', { d })));
    const lista = h('select', { 'aria-label': que, onchange: e => ir(e.target.value) }, [...ms].reverse().map(x => h('option', { value: x, selected: x === m }, nombre(x))));
    return h('div', { class: 'mesero' }, flecha(TRAZOS.atras, `${que} anterior`, -1), lista, flecha(TRAZOS.sigue, `${que} siguiente`, 1));
  }
  function principal() {
    const { xs, porMes, ing, egr } = flujo(), util = ing - egr, signo = v => (v < 0 ? '−' : ''), otra = foco => cambia('.hero', principal, foco);
    const nota = !xs.length ? '' : est.periodo === 'mes' ? (elMes() === r.hoy.slice(0, 7) ? 'Mes en curso' : mayus(nomMes(elMes()))) : porMes ? `Desde ${fecha(xs[0].ini).replace(/^\d+ /, '')} ${xs[0].ini.slice(0, 4)}` : `Desde el ${fecha(xs[0].ini)}`;
    const cE = h('p', { class: 'cifra' }), cU = h('p', { class: 'cifra' }), cI = h('p', { class: 'gigante din' }), pN = h('p', { class: 't p' }), pM = h('p', { class: 't p' }), total = { ing, egr, util };
    const poner = (d, texto) => {
      cI.dataset.cuenta = d.ing; cI.textContent = dinero(d.ing); pN.textContent = texto || '\u00a0'; cE.replaceChildren($$(d.egr));
      cU.className = 'cifra ' + (d.util < 0 ? 'mal' : 'mas'); cU.replaceChildren(signo(d.util), $$(Math.abs(d.util))); pM.textContent = d.ing > 0 ? `Margen de ${pct(d)}` : '\u00a0';
    };
    const deTal = d => (porMes ? mayus(nomMes(d.ini.slice(0, 7))) : d.ini === d.fin ? `${+d.ini.slice(8)} de ${nomMes(d.ini, false)}` : `Del ${+d.ini.slice(8)} al ${+d.fin.slice(8)} de ${nomMes(d.ini, false)}`);
    const ancho = v => `min-width:${dinero(Math.abs(v)).length * 11.6}px`; poner(total, nota);
    return h('section', { class: 't-card hero doble g8' },
      h('div', { class: 'cab' }, h('div', null, h('h2', { class: 'pto' }, h('i', { style: '--c:var(--verde)' }), 'Ingresos'), cI, pN),
        h('div', { class: 'cf3' }, h('div', { style: ancho(egr) }, h('p', { class: 's' }, h('i', { style: '--c:var(--rojo)' }), 'Egresos'), cE), h('div', { style: ancho(util) }, h('p', { class: 's' }, 'Utilidad bruta'), cU, pM))),
      h('div', { class: 'mandos' }, segmento([['ambos', 'Ambos'], ['entra', 'Ingresos'], ['sale', 'Egresos']], est.serie, k => { est.serie = k; otra('.seg [aria-pressed=true]'); }, 'Qué mostrar en la gráfica'),
        h('div', { class: 'filtros' }, est.periodo === 'mes' && selector(meses(), elMes(), 'Mes', x => `${mayus(MES[+x.slice(5) - 1])} ${x.slice(0, 4)}`, x => { est.mes = x; otra('select'); }), segmento(PERIODOS, est.periodo, k => { est.periodo = k; otra('.filtros .seg [aria-pressed=true]'); }, 'Periodo de la gráfica'))),
      xs.length ? curvas(xs, porMes, d => (d ? poner(d, deTal(d)) : poner(total, nota))) : h('p', { class: 'vacio' }, 'Sin movimientos registrados en el periodo.'));
  }

  const monotona = ps => {
    if (ps.length < 3) return 'M' + ps.map(p => p.join(' ')).join('L');
    const m = [], dx = [], dy = [];
    for (let i = 0; i < ps.length - 1; i++) { dx[i] = ps[i + 1][0] - ps[i][0]; dy[i] = (ps[i + 1][1] - ps[i][1]) / dx[i]; }
    m[0] = dy[0]; for (let i = 1; i < dy.length; i++) m[i] = dy[i - 1] * dy[i] <= 0 ? 0 : 2 * dy[i - 1] * dy[i] / (dy[i - 1] + dy[i]); m[ps.length - 1] = dy[dy.length - 1];
    let d = `M${ps[0].join(' ')}`;
    for (let i = 0; i < dx.length; i++) d += `C${ps[i][0] + dx[i] / 3} ${ps[i][1] + m[i] * dx[i] / 3} ${ps[i + 1][0] - dx[i] / 3} ${ps[i + 1][1] - m[i + 1] * dx[i] / 3} ${ps[i + 1][0]} ${ps[i + 1][1]}`;
    return d;
  };
  const escalon = v => [1e3, 2e3, 5e3, 1e4, 2e4, 2.5e4, 5e4, 1e5, 2e5, 2.5e5, 5e5, 1e6, 2e6, 5e6, 1e7].find(x => v / x <= 4) || 5e7;
  const pct = d => `${Math.round(100 * d.util / d.ing)}%`.replace('-', '−');
  const corto = v => (v ? `$${v / 1e3}k` : '$0');
  function lienzo(xs, max, etq, pinta, burbuja, etiqueta) {
    const caja = h('div', { class: 'graf', tabindex: 0, role: 'group', 'aria-label': etiqueta + '. Usa las flechas para recorrerla.' }), svg = s('svg', { 'aria-hidden': 'true' }), punta = h('div', { class: 'punta', 'aria-live': 'polite' }), pie = h('div', { class: 'fecha', 'aria-hidden': 'true' });
    caja.append(svg, punta, pie);
    const ult = pinta.ult ?? xs.length - 1, reposo = pinta.reposo ?? ult, tinta = pinta.color || 'var(--crema)'; let i = reposo, W, H, g, donde, puntos, textos = [];
    const marcar = k => {
      i = Math.max(pinta.pri || 0, Math.min(ult, k)); const [px, py] = donde(i), bolas = puntos ? puntos(i) : pinta.punto === false ? [] : [[py, tinta]];
      g.replaceChildren(s('path', { d: `M${px} ${Math.min(py, H - 40)}V${H - 34}`, stroke: 'var(--texto)', 'stroke-opacity': .5, 'stroke-dasharray': '3 4' }), pinta.arriba && s('path', { d: `M0 ${py}H${W}`, stroke: 'var(--texto)', 'stroke-opacity': .2, 'stroke-dasharray': '5 5' }), ...bolas.flatMap(([cy, c]) => [!pinta.arriba && s('circle', { cx: px, cy, r: 10, fill: c, 'fill-opacity': .22 }), s('circle', { cx: px, cy, r: 5, fill: c, stroke: 'var(--card)', 'stroke-width': 2 })]));
      punta.replaceChildren(...burbuja(xs[i])); pie.textContent = etq(xs[i], true);
      const w = punta.offsetWidth, a = punta.offsetHeight, wp = pie.offsetWidth, lado = px + 16 + w > W ? px - 16 - w : px + 16, m = pinta.libre ? 10 : 0, cx = Math.max(m, Math.min(W - wp - m, px - wp / 2));
      let gx = Math.max(0, lado), gy = Math.max(0, Math.min(py - a + 14, H - 40 - a));
      if (pinta.arriba) { gx = Math.max(10, Math.min(W - w - 10, px - w / 2)); gy = Math.max(0, py - a - 12); }
      punta.style.transform = `translate(${gx}px,${gy}px)`; pie.style.transform = `translateX(${cx}px)`;
      for (const t of textos) t.el.setAttribute('opacity', Math.abs(t.x + 18 - cx - wp / 2) < wp / 2 + 26 ? 0 : 1);
    };
    const dibujar = () => {
      W = caja.clientWidth; H = caja.clientHeight; if (!W || !H) return;
      const libre = pinta.libre, izq = libre ? 8 : 50, paso = libre ? max / 4 : escalon(max), tope = libre ? max : Math.ceil(max / paso) * paso, aire = pinta.arriba ? 92 : 12, y = v => aire + (H - 40 - aire) * (1 - v / tope), ancho = W - izq - (libre ? izq : 8), eje = [];
      if (libre) for (let k = 0; k < 5; k++) eje.push(s('path', { d: `M0 ${y(tope * k / 4)}H${W}`, stroke: 'var(--texto)', 'stroke-opacity': .045 }));
      else for (let v = 0; v <= tope; v += paso) eje.push(s('path', { d: `M${izq} ${y(v)}H${W}`, stroke: 'var(--linea2)', 'stroke-opacity': v ? .55 : 1, 'stroke-dasharray': v ? '3 5' : null }), s('text', { x: 0, y: y(v) + 4 }, corto(v)));
      const x = pinta.banda ? k => izq + ancho * (k + .5) / xs.length : k => izq + (xs.length > 1 ? ancho * k / (xs.length - 1) : ancho / 2);
      const cada = Math.max(1, Math.ceil(xs.length / Math.floor(ancho / (pinta.paso || 74)))); textos = [];
      const uf = pinta.fin ? xs.length - 1 : 0;
      if (uf) { const el = s('text', { x: x(uf), y: H - 8, 'text-anchor': 'end' }, etq(xs[uf])); if (libre) el.setAttribute('x', W - 20); textos.push({ el, x: x(uf) - (libre ? 48 : 36) }); }
      xs.forEach((d, k) => { if (k % cada || x(k) > W - 30 || (uf && (x(k) > x(uf) - (pinta.paso || 74) || (k && x(k) - 16 < x(0) + etq(xs[0]).length * 7.2 + (libre ? 12 : 0))))) return; const el = s('text', { x: x(k), y: H - 8, 'text-anchor': k ? 'middle' : 'start' }, etq(d)); if (libre && !k) el.setAttribute('x', 20); textos.push({ el, x: k ? x(k) - 18 : x(k) }); });
      g = s('g'); const res = pinta({ xs, x, y, W, H, izq, ancho, tope }); donde = res.donde; puntos = res.puntos;
      svg.replaceChildren(...eje, ...textos.map(t => t.el), ...res.capas, g);
      for (const e of [punta, pie]) e.style.transition = 'none';
      marcar(i); caja.offsetWidth; for (const e of [punta, pie]) e.style.transition = '';
    };
    const cerca = e => { const px = e.clientX - caja.getBoundingClientRect().left; let m = pinta.pri || 0; xs.forEach((_, k) => { if (k <= ult && k >= m && Math.abs(donde(k)[0] - px) < Math.abs(donde(m)[0] - px)) m = k; }); if (m !== i) marcar(m); pinta.mira?.(xs[m]); };
    const soltar = () => { marcar(reposo); pinta.mira?.(null); };
    caja.addEventListener('pointermove', cerca); caja.addEventListener('pointerdown', cerca); caja.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') soltar(); });
    caja.addEventListener('keydown', e => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (k) { e.preventDefault(); marcar(i + k); pinta.mira?.(xs[i]); } });
    if (pinta.mira) {
      const fuera = e => { if (!caja.contains(e.target)) soltar(); }; document.addEventListener('pointerdown', fuera); limpiar.push(() => document.removeEventListener('pointerdown', fuera));
      caja.addEventListener('pointercancel', soltar); caja.addEventListener('blur', soltar);
    }
    const o = new ResizeObserver(dibujar); o.observe(caja); limpiar.push(() => o.disconnect()); document.fonts?.ready.then(() => caja.isConnected && dibujar());
    return caja;
  }
  function curvas(xs, porMes, mira) {
    const ver = { entra: est.serie !== 'sale', sale: est.serie !== 'entra' }, dos = xs[0].ini.slice(0, 4) !== xs[xs.length - 1].ini.slice(0, 4);
    const series = [ver.entra && ['ing', 'var(--verde)', 'var(--verde-t)', .6], ver.sale && ['egr', '#fff', 'var(--rojo-t)', .1]].filter(Boolean);
    const pinta = ({ xs, x, y, W }) => {
      const ls = series.map(([k, c, t, o]) => ({ k, c, t, o, ps: xs.map((d, i) => [x(i), y(d[k])]) }));
      const y0 = y(0), orilla = (p, q, hasta) => (q ? Math.min(y0, p[1] + (q[1] - p[1]) / (q[0] - p[0]) * (hasta - p[0])) : p[1]);
      for (const l of ls) { const n = l.ps.length - 1; l.linea = `M0 ${orilla(l.ps[0], l.ps[1], 0)}L${monotona(l.ps).slice(1)}L${W} ${orilla(l.ps[n], l.ps[n - 1], W)}`; }
      return { donde: i => [x(i), Math.min(...ls.map(l => l.ps[i][1]))], puntos: i => ls.map(l => [l.ps[i][1], l.t]),
        capas: [s('defs', null, ls.map(l => s('linearGradient', { id: 'f-' + l.k, x1: 0, x2: 0, y1: 0, y2: 1 }, s('stop', { offset: 0, 'stop-color': l.c, 'stop-opacity': l.o }), s('stop', { offset: 1, 'stop-color': l.c, 'stop-opacity': 0 }))), ls.length > 1 && s('mask', { id: 'hueco', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: W, height: y0 }, s('path', { d: `M0 0H${W}V${y0}H0Z`, fill: '#fff' }), s('path', { d: `${ls[1].linea}V${y0}H0Z`, fill: '#000' }))),
          s('g', { class: 'trazo' }, ls.flatMap(l => { const linea = l.linea, area = `${linea}V${y0}H0Z`;
            return [s('path', { d: area, fill: `url(#f-${l.k})`, mask: l.k === 'ing' && ls.length > 1 ? 'url(#hueco)' : null }), s('path', { d: linea, fill: 'none', stroke: l.t, 'stroke-width': 1.5, 'stroke-linejoin': 'round' })]; }).filter(Boolean),
            ls.length > 1 && s('path', { d: ls[0].linea, fill: 'none', stroke: ls[0].t, 'stroke-width': 1.5 }))] };
    };
    const con = xs.map((d, i) => (d.ing || d.egr ? i : -1)).filter(i => i >= 0); if (con.length) pinta.reposo = con[con.length - 1];
    pinta.arriba = pinta.libre = true; pinta.mira = mira; pinta.fin = true; pinta.paso = porMes ? 44 : 62; pinta.color = 'var(--verde-t)';
    const corta = (d, k) => (porMes ? mayus(MES[+d.ini.slice(5, 7) - 1]) + (dos && (d === xs[0] || d.ini.slice(5, 7) === '01') ? ' ' + d.ini.slice(2, 4) : '') : fecha(d.ini));
    const cuando = d => { const mes = MES[+d.ini.slice(5, 7) - 1], a = +d.ini.slice(8), b = +d.fin.slice(8); return porMes ? `${mayus(mes)} ${d.ini.slice(0, 4)}` : a === b ? `${a} ${mes}` : `${a} al ${b} ${mes}`; };
    const [rotulo, clave] = { ambos: ['Utilidad bruta', 'util'], entra: ['Ingresos', 'ing'], sale: ['Egresos', 'egr'] }[est.serie];
    const g = lienzo(xs, Math.max(1, ...xs.flatMap(d => series.map(([k]) => d[k]))), corta, pinta, d => [h('span', { class: 's' }, rotulo), h('b', { class: 'din', style: d[clave] < 0 ? 'color:var(--rojo-t)' : null }, (d[clave] < 0 ? '−' : '') + dinero(Math.abs(d[clave]))), h('span', { class: 't' }, cuando(d))], `Ingresos y egresos por ${porMes ? 'mes' : 'semana'}`);
    g.classList.add('gd'); return g;
  }
  function curvaSaldo(t) {
    const b = elBanco(), tinte = b ? `var(--${b.marca})` : 'var(--verde-t)';
    const pinta = ({ xs, x, y, W, izq }) => {
      const ps = xs.map((d, k) => [x(k), y(Math.max(0, d.saldo))]), d = monotona(ps), yi = y(Math.max(0, t.inicio)), derecha = t.fin > t.inicio && (W > 500 || yi - ps[ps.length - 1][1] > 90);
      const alto = (o, a) => s('stop', { offset: o, style: `stop-color:${tinte}`, 'stop-opacity': a });
      return { donde: k => ps[k], capas: [s('defs', null, s('linearGradient', { id: 'grad', x1: 0, x2: 0, y1: 0, y2: 1 }, alto(0, b ? .3 : .17), alto(1, 0))),
        s('g', { class: 'trazo' }, s('path', { d: `${d}L${ps[ps.length - 1][0]} ${y(0)}L${ps[0][0]} ${y(0)}Z`, fill: 'url(#grad)' }), s('path', { d, fill: 'none', stroke: tinte, 'stroke-width': 1.7, 'stroke-linecap': 'round' })),
        s('path', { d: `M${izq} ${yi}H${W}`, stroke: 'var(--crema)', 'stroke-opacity': .55, 'stroke-dasharray': '2 5', 'stroke-linecap': 'round' }), s('text', { x: derecha ? W : izq + 10, 'text-anchor': derecha ? 'end' : 'start', y: yi - 8, style: 'fill:var(--crema)', opacity: .8 }, 'Saldo inicial')] };
    };
    pinta.color = tinte;
    return lienzo(t.xs, Math.max(...t.xs.map(d => d.saldo), t.inicio, 1), d => fecha(d.fecha), pinta, d => [h('span', { class: 's p' }, d.fecha === r.hoy ? 'Saldo actual' : 'Saldo al cierre'), h('b', { class: 'din' }, dinero(d.saldo)), (d.entro || d.salio) ? h('div', { class: 'l' }, d.entro > 0 && h('span', { class: 'mas din' }, '+' + dinero(d.entro)), d.salio > 0 && h('span', { class: 'din', style: 'color:var(--rojo-t)' }, '−' + dinero(d.salio))) : h('span', { class: 't p' }, 'Sin movimientos')].filter(Boolean), b ? `Saldo por día de ${b.nombre}` : 'Saldo por día');
  }
  function saldo(alElegir) {
    const t = tramo(), { total, lista } = r.cuentas, cambio = t.fin - t.inicio, b = elBanco(), ver = b ? b.saldo : total;
    const elige = c => { const y = scrollY; est.banco = b && c.nombre === b.nombre ? '' : c.nombre; cambia('.hero', () => saldo(alElegir), `.cuentas button[data-b="${lista.indexOf(c)}"]`); alElegir(); scrollTo(0, y); };
    const lapso = t.xs.length ? `desde el ${fecha(t.xs[0].fecha, r.hoy)}` : '';
    return h('section', { class: 't-card hero saldo g12' + (b ? ' con-b' : ''), style: b && `--b:var(--${b.marca})` },
      h('div', { class: 'cab' }, h('div', null, h('div', { class: 'tit-s' }, h('h2', null, b ? `Saldo en ${b.nombre}` : 'Saldo total en cuentas'), b && h('button', { type: 'button', class: 'ver', onclick: () => elige(b) }, 'Ver total')), h('div', { class: 'cifras' }, h('p', { class: 'gigante din', 'data-cuenta': ver }, dinero(ver)), t.xs.length > 0 && (Math.abs(cambio) < 1 ? pill('nt', 'Sin cambios ', lapso) : pill(cambio > 0 ? 'ok' : 'cr', h('span', { class: 'din' }, (cambio > 0 ? '+' : '−') + dinero(Math.abs(cambio))), lapso))))),
      h('div', { class: 'cuerpo' }, t.xs.length ? curvaSaldo(t) : h('p', { class: 'vacio' }, 'Sin movimientos registrados en el periodo.'),
        h('div', { class: 'cuentas' + (lista.some(c => Math.abs(c.saldo) >= 1e6) ? ' largas' : '') }, lista.map((c, i) => h('button', { type: 'button', 'data-b': i, 'aria-pressed': String(c === b), title: c === b ? 'Ver todas las cuentas' : `Ver saldo y movimientos de ${c.nombre}`, style: `--b:var(--${c.marca})`, onclick: () => elige(c) }, h('span', { class: 'arr' }, logo(c.marca)), h('span', { class: 'p f nom' }, c.nombre), h('span', { class: 'p f tit', 'aria-hidden': 'true' }, mayus(c.nombre.replace(/^(BBVA|SANTANDER)\s+/i, '').toLowerCase())), h('span', { class: 'aba' }, h('b', null, $$(c.saldo)), h('span', { class: 'p' }, `${total > 0 ? Math.round(Math.max(0, 100 * c.saldo / total)) : 0}%`)))))));
  }

  const parte = (a, b) => (b ? Math.round(100 * a / b) : 0);
  function deben() {
    const { total, hecho, grupos } = r.cobros, p = parte(hecho, hecho + total), ver = grupos.slice(0, 4), d = 'M12 122A108 108 0 0 1 228 122', w = 5;
    const arco = (ini, largo, c) => largo > 0 && s('path', { class: 'v', d, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', pathLength: 100, 'stroke-dasharray': `${Math.max(.1, largo)} 200`, 'stroke-dashoffset': -ini });
    return h('section', { class: 't-card g4 cob' }, h('div', { class: 'cab' }, h('h2', null, 'Por cobrar'), h('a', { class: 'ver', href: '#clientes' }, 'Ver clientes')),
      h('div', { class: 'arco', role: 'img', 'aria-label': `${dinero(total)} por cobrar y ${dinero(hecho)} ya cobrado` }, s('svg', { viewBox: '0 0 240 130' }, s('path', { d, fill: 'none', stroke: 'var(--ficha)', 'stroke-width': w, 'stroke-linecap': 'round' }), arco(1, p >= 100 ? 98 : p - 4, 'var(--verde)'), arco(p > 0 ? p + 3 : 1, p > 0 ? 96 - p : total ? 98 : 0, 'var(--crema2)')),
        h('div', null, h('p', { class: 'cifra din', 'data-cuenta': total }, dinero(total)), h('p', { class: 's' }, hecho > 0 ? [h('span', { class: 'mas' }, `${p}% cobrado`), ', ', $$(hecho)] : total ? 'Pendiente' : 'Sin cuentas por cobrar'))),
      h('div', { class: 'mini-c' }, h('div', { class: 'mini' }, ver.map(g => h('button', { type: 'button', onclick: () => ficha('clientes', g.nombre) }, cara(emp(g.nombre)), h('span', null, h('span', { class: 'f emp', style: 'display:block', title: emp(g.nombre) }, emp(g.nombre)), h('span', { class: 'f t p', style: 'display:block', title: trato(g.nombre) || null }, trato(g.nombre))), h('b', { class: 'debe' }, $$(g.total)), PEND())))));
  }

  function cifras() {
    const ev = r.eventos[0], E = r.entregas, tardes = E.filter(e => e.atrasada).length;
    const van = ev && ev.eq ? [...new Set(ev.eq.roles.map(m => m.nombre).filter(Boolean))] : [];
    const una = (c, i, et, val, pie, mas, gente) => h('section', { class: 't-card kpi' }, h('div', { class: 'et' }, h('span', { class: 'chip ' + c }, ic(i)), h('h2', null, et), gente && gente.length > 0 && h('span', { class: 'van', role: 'img', 'aria-label': 'Equipo: ' + gente.join(', '), title: gente.join(', ') }, gente.slice(0, 5).map(x => cara(x)))), h('p', { class: 'cifra' }, val), pie, mas);
    return h('div', { class: 'pila g12' }, una('cr', 'evento', 'Próximo evento', ev ? mayus(cuando(ev.fecha, r.hoy)) : 'Ninguno', ev ? alProyecto(ev.nombre, { class: 't p', title: ev.nombre }, `${ev.nombre}, ${fecha(ev.fecha, r.hoy)}`) : h('span', { class: 't p' }, 'Sin eventos programados'), r.eventos.slice(1, 4).map(e => alProyecto(e.nombre, { class: 't p' }, `${e.nombre}, ${fecha(e.fecha, r.hoy)}`)), van),
      una(tardes ? 'av' : 'cr', 'entrega', 'Entregas pendientes', !E.length ? 'Ninguna' : tardes ? n(tardes, 'atrasada', 'atrasadas') : `${E.length} en curso`,
        E.length ? h('ul', { class: 'en' }, E.slice(0, 3).map(e => h('li', null, alProyecto(e.nombre, { class: 'en-f' }, h('span', { class: 'f t p', title: e.nombre }, `${e.nombre}, ${e.resta ? `${e.resta.toLowerCase()} pendiente` : e.estado.toLowerCase()}`), e.atrasada ? pill('av', `${tarde(e.fecha, r.hoy)} de atraso`) : pill('cr', mayus(cuando(e.fecha, r.hoy))))))) : h('span', { class: 't p' }, 'Todo entregado'),
        E.length > 3 && h('a', { class: 't p', href: '#eventos' }, `Ver las ${E.length} entregas`)));
  }

  const cabeza = cols => h('thead', null, h('tr', null, cols.map(([t, w, c]) => h('th', { scope: 'col', class: c, style: w && `width:${w}` }, t))));
  const quien = (nombre, bajo, alClic, fuerte) => h('button', { type: 'button', class: 'quien', onclick: alClic }, cara(nombre), h('span', null, h('span', { class: 'f n' + (fuerte ? ' emp' : ''), title: nombre }, fuerte ? nombre : nom(nombre)), bajo && h('span', { class: 'f t p' }, bajo)));
  function debemos() {
    const { total, grupos, socios } = r.pagos, cuerpo = h('tbody'), cifra = h('p', { class: 'cifra' }), sub = h('p', { class: 's' }), mas = h('a', { class: 'ver-mas', href: '#proveedores' });
    const llenar = () => {
      const ver = grupos.filter(g => est.filtro === 'todos' || (est.filtro === 'socios') === g.socio), max = Math.max(...ver.map(g => g.total + g.hecho), 1), v = suma(ver, g => g.partidas.length);
      cifra.replaceChildren($$({ todos: total, socios, proveedores: total - socios }[est.filtro])); sub.textContent = v ? n(v, 'pago pendiente', 'pagos pendientes') : 'Sin pagos pendientes';
      const corte = ver.length > 7 ? 6 : 7; mas.hidden = ver.length <= 7; mas.textContent = `Ver los ${ver.length} proveedores`;
      cuerpo.replaceChildren(...(ver.length ? ver.slice(0, corte).map(g => { const con = [...new Set(g.partidas.map(x => x.concepto).filter(Boolean))].map(c => mayus(c.toLowerCase())), pr = new Set(g.partidas.map(x => x.proyecto)).size;
        return h('tr', null, h('td', null, quien(g.nombre, /^Sin /.test(g.nombre) && con.length ? con.join(', ') : `${g.socio ? 'Socio, ' : ''}${n(g.partidas.length, 'pago', 'pagos')} en ${n(pr, 'proyecto', 'proyectos')}`, () => ficha('proveedores', g.nombre))),
          h('td', { class: 'op' }, avance(g, max)), h('td', { class: 'op d' }, h('span', { class: g.hecho ? '' : 't' }, $$(g.hecho))), h('td', { class: 'd fin' }, h('b', null, $$(g.total)), h('div', { class: 'solo-movil', style: 'margin-top:4px' }, PEND()))); }) : [h('tr', null, h('td', { colspan: 4, class: 't' }, 'Sin saldos pendientes.'))]));
    };
    llenar();
    return h('section', { class: 't-card g8' }, h('div', { class: 'cab' }, h('div', null, h('h2', null, 'Por pagar'), cifra, sub), segmento([['todos', 'Todos'], ['proveedores', 'Proveedores'], ['socios', 'Socios']], est.filtro, k => { est.filtro = k; llenar(); }, 'Tipo de beneficiario')),
      h('div', { class: 'tb' }, h('table', null, cabeza([['Proveedor', '44%'], ['Pagado y pendiente', '', 'op'], ['Pagado', '16%', 'op d'], ['Pendiente', '16%', 'd fin']]), cuerpo)), mas);
  }
  const TONO = { alerta: 'av', pago: 'cr', cobro: 'ok', evento: 'cr', entrega: 'av' };
  const urgente = () => h('section', { class: 't-card g4' }, h('div', { class: 'cab' }, h('h2', null, 'Prioridades')), r.importante.length ? h('ul', { class: 'lista pri' }, r.importante.map(x => { const c = [h('span', { class: 'chip ' + TONO[x.tipo] }, ic(x.tipo)), h('div', null, h('span', { class: 'f n din', title: x.titulo }, x.titulo), h('span', { class: 'f t p', title: x.detalle }, x.detalle))];
    return h('li', null, x.ir ? h('a', { class: 'fila', href: x.ir }, c) : x.proyecto ? alProyecto(x.proyecto, { class: 'fila' }, c) : h('button', { type: 'button', class: 'fila', onclick: () => ficha(x.vista, x.id) }, c)); })) : h('p', { class: 'vacio' }, 'Sin asuntos prioritarios.'));
  const filaMov = (m, dia) => {
    const persona = m.quien && m.quien !== 'ADMINISTRADOR' && !limpio(m.que).includes(limpio(m.quien)) && nom(m.quien), sub = [persona, m.proyecto !== m.que && m.proyecto].filter(Boolean).join(', ');
    return h('li', null, alProyecto(m.proyecto, { class: 'fila' }, h('span', { class: 'chip ' + (m.signo > 0 ? 'ok' : 'ro') }, ic(m.signo > 0 ? 'entra' : 'sale')),
      h('div', { class: 'mv' }, h('span', { class: 'f n', title: m.que }, m.que === m.proyecto ? m.que : frasear(m.que)), h('span', { class: 'mv-s t p' }, sub && h('span', { class: 'f', title: sub }, sub), dia && h('span', { class: 'mv-d' }, m.fecha === r.hoy ? 'Hoy' : fecha(m.fecha, r.hoy)), m.cuenta && h('span', { class: 'bco', style: `--b:${deBanco(m.cuenta)}`, title: m.cuenta }, bancoCorto(m.cuenta)))),
      h('div', null, h('span', { class: 'n din ' + (m.signo > 0 ? 'mas' : 'menos') }, (m.signo > 0 ? '+' : '−') + dinero(m.monto)))));
  };
  const porFechas = xs => { const out = []; let f = ''; for (const m of xs) { if (m.fecha !== f) { f = m.fecha; const suyos = xs.filter(q => q.fecha === f), neto = suma(suyos, q => q.signo * q.monto); out.push(h('li', { class: 'dia' }, h('span', null, f === r.hoy ? 'Hoy' : mayus(fecha(f, r.hoy))), suyos.length > 1 && h('span', { class: 'din', title: 'Neto del día' }, (neto > 0 ? '+' : neto < 0 ? '−' : '') + dinero(Math.abs(neto))))); } out.push(filaMov(m)); } return out; };
  const ultimos = () => h('section', { class: 't-card g12' }, h('div', { class: 'cab' }, h('h2', null, 'Últimos movimientos'), h('a', { class: 'ver', href: '#movimientos' }, 'Ver todos')), r.movs.length ? h('ul', { class: 'lista ancha' }, r.movs.slice(0, 6).map(m => filaMov(m, true))) : h('p', { class: 'vacio' }, 'Sin movimientos desde septiembre.'));

  function movimientos() {
    let tope = 40; const lista = h('ul', { class: 'lista' }), desg = h('ul', { class: 'ux' }), tit = h('h2'), tot = h('p', { class: 'cifra' }), sub = h('p', { class: 's' });
    const llenar = () => {
      const q = limpio(est.q.trim()), base = r.movs.filter(m => m.fecha <= r.hoy), xs = base.filter(m => (est.mov === 'todos' || (est.mov === 'entra') === m.signo > 0) && (!elBanco() || m.cuenta === est.banco) && limpio([m.que, m.quien, m.signo > 0 && emp(m.quien), m.proyecto, m.cuenta, m.categoria].join(' ')).includes(q));
      let corte = Math.min(tope, xs.length); while (corte < xs.length && xs[corte].fecha === xs[corte - 1].fecha) corte++;
      lista.replaceChildren(...(xs.length ? [porFechas(xs.slice(0, corte)), xs.length > corte && h('li', { class: 'mas-f' }, h('button', { type: 'button', class: 'bt', onclick: () => { tope += 80; llenar(); } }, `Mostrar más (${xs.length - corte})`))].flat().filter(Boolean) : [h('li', { class: 'vacio' }, q ? `Sin resultados para “${est.q}”.` : 'Sin movimientos para los filtros seleccionados.')]));
      const e = suma(xs.filter(m => m.signo > 0), m => m.monto), g = suma(xs.filter(m => m.signo < 0), m => m.monto), signo = est.mov === 'entra' ? 1 : -1, m = new Map();
      for (const x of xs) if (x.signo === signo) { const k = x.proyecto || x.categoria || 'Sin proyecto'; m.set(k, (m.get(k) || 0) + x.monto); }
      const orden = [...m].sort((a, b) => b[1] - a[1]), top = orden.slice(0, 9), resto = suma(orden.slice(9), z => z[1]), sum = signo > 0 ? e : g; if (resto) top.push([`Otros ${orden.length - 9}`, resto]);
      tit.style.color = `var(--${signo > 0 ? 'verde' : 'rojo'}-t)`; tit.textContent = signo > 0 ? 'Distribución de ingresos' : 'Distribución de egresos'; tot.replaceChildren($$(sum)); sub.textContent = mayus(desdeMes()) + (elBanco() ? `, ${est.banco}` : ''); const max = Math.max(...top.map(z => z[1]), 1);
      desg.replaceChildren(...top.map(([k, v]) => h('li', { style: `--p:${100 * v / max}%` }, alProyecto(k, { class: 'f lk', title: k }, k), h('b', { class: 'din' }, dinero(v)), h('span', { class: 't p d' }, parte(v, sum) + '%'))));
    };
    llenar();
    const buscar = h('label', { class: 'busca' }, ic('buscar'), h('span', { class: 'solo' }, 'Buscar movimiento'), h('input', { id: 'buscar', type: 'search', placeholder: 'Proyecto, persona o concepto', value: est.q, autocomplete: 'off', oninput: e => { est.q = e.target.value; llenar(); } }));
    return h('div', { class: 'red' }, saldo(() => { tope = 40; llenar(); }),
      h('section', { class: 't-card g7' }, h('div', { class: 'cab' }, segmento([['todos', 'Todos'], ['entra', 'Ingresos'], ['sale', 'Egresos']], est.mov, k => { est.mov = k; llenar(); }, 'Tipo de movimiento'), buscar), lista), h('section', { class: 't-card g5 fijo' }, tit, tot, sub, desg));
  }

  const junta = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}`);
  const sinEditor = e => !!e.eq && !(e.eq.editor && e.eq.editor.nombre);
  const pendientes = () => r.entregas.filter(sinEditor);
  function tarjetaEvento(e) {
    const q = e.eq, f = new Date(e.fecha + 'T12:00Z'), dia = f.toLocaleDateString('es-MX', { weekday: 'long', timeZone: 'UTC' }), falta = q ? q.falta : [], vacio = q && !q.roles.length, k = dias(r.hoy, e.fecha), prox = e.fecha === r.eventos[0].fecha;
    const persona = m => h('li', { class: m.nombre ? (tono(m.nombre) ? 'tn' : '') : 'hueco', style: tono(m.nombre) }, m.nombre ? cara(m.nombre) : h('span', { class: 'chip av' }, ic('alerta')), h('div', null, h('span', { class: 'f n', title: m.nombre || null }, nom(m.nombre || '') || 'Sin asignar'), h('span', { class: 'f t p' }, m.rol)));
    return h('article', { class: 't-card ev g12' + (prox ? ' prox' : '') + (falta.length || vacio ? ' alerta' : '') },
      h('header', null, h('div', { class: 'hoja' }, h('span', null, MES[+e.fecha.slice(5, 7) - 1]), h('b', null, +e.fecha.slice(8))), h('div', { class: 'ev-t' }, prox && h('p', { class: 's' }, 'Próximo evento'), h('h2', null, alProyecto(e.nombre, { class: 'lk' }, e.nombre)), h('p', { class: 's' }, [mayus(dia), q && q.lugar, emp(e.cliente)].filter(Boolean).join(', '))),
        h('div', { class: 'ev-p' }, q && (vacio ? pill('av', 'Equipo sin definir') : falta.length ? pill('av', `${falta.length} por asignar`) : pill('ok', ic('listo'), 'Equipo completo'))),
        h('p', { class: 'cdr' }, k > 1 ? [h('b', { class: 'din' }, k), h('span', null, 'días')] : h('b', null, mayus(cuando(e.fecha, r.hoy))))),
      q && q.roles.length > 0 && h('ul', { class: 'crew' }, q.roles.map(persona)),
      !q ? h('p', { class: 's ev-n' }, 'El equipo de este evento aún no se ha sincronizado desde TwowavesHQ.') : (falta.length > 0 || vacio) ? h('div', { class: 'ev-a', role: 'status' }, ic('alerta'), h('p', null, vacio ? 'Este evento no tiene roles definidos en su presupuesto.' : `Falta asignar ${junta(falta.map(m => m.rol.toLowerCase()))}.`), afuera(e.href, { class: 'bt' }, 'Asignar en TwowavesHQ')) : null,
      q && !vacio && h('footer', null, h('span', { class: 't p' }, q.editor ? `Entrega: ${fecha(e.entrega, r.hoy)}` : `Entrega: ${fecha(e.entrega, r.hoy)}. Edición no contemplada en el presupuesto.`), alProyecto(e.nombre, { class: 'ver' }, 'Ver desglose de pagos')));
  }
  function eventos() {
    const out = []; let mes = '';
    for (const e of r.eventos) { const m = e.fecha.slice(0, 7); if (m !== mes) { mes = m; out.push(h('h2', { class: 'g12 ev-m' }, mayus(nomMes(m)))); } out.push(tarjetaEvento(e)); }
    if (!out.length) out.push(h('section', { class: 't-card g12' }, h('p', { class: 'vacio' }, 'Sin eventos programados.')));
    const leidos = r.vigentes.map(p => p.eq && p.eq.leido).filter(Boolean).sort();
    if (r.entregas.length) out.push(h('section', { class: 't-card g12' }, h('div', { class: 'cab' }, h('div', null, h('h2', null, 'Pendientes de entrega'), h('p', { class: 't p' }, 'Eventos realizados y editor responsable'))),
      h('ul', { class: 'por-e' }, r.entregas.map(e => { const ed = e.eq && e.eq.editor; return h('li', null, alProyecto(e.nombre, null, h('div', null, h('span', { class: 'f n' }, e.nombre), h('span', { class: 'f t p' }, `${e.resta ? `Pendiente: ${e.resta.toLowerCase()}. ` : ''}Evento ${fecha(e.evento, r.hoy)}${e.cliente ? ', ' + emp(e.cliente) : ''}`)),
        h('div', { class: 'por-q' }, !e.eq ? h('span', { class: 't p' }, 'Sin sincronizar') : sinEditor(e) ? pill('av', ic('alerta'), 'Editor sin asignar') : [cara(ed.nombre), h('span', { class: 'f' }, nom(ed.nombre))]),
        h('div', { class: 'd' }, pill(e.atrasada ? 'av' : 'nt', e.atrasada ? `${tarde(e.fecha, r.hoy)} de atraso` : `Entrega ${fecha(e.fecha, r.hoy)}`)))); }))));
    if (leidos.length) out.push(h('p', { class: 't p g12' }, `Equipo según el presupuesto de cada proyecto en TwowavesHQ, al ${fecha(leidos[0], r.hoy)}.`));
    return h('div', { class: 'red' }, out);
  }
  function fraseEventos() {
    const k = r.eventos.length, falta = suma(r.eventos, e => (e.eq ? e.eq.falta.length : 0)), sin = pendientes().length;
    return `${k ? `${n(k, 'evento próximo', 'eventos próximos')}${falta ? `, ${n(falta, 'integrante', 'integrantes')} por asignar` : ''}.` : 'Sin eventos próximos.'}${sin ? ` ${n(sin, 'entrega', 'entregas')} sin editor asignado.` : ''}`;
  }

  function directorio(v) {
    const cl = v === 'clientes', lista = r[v], B = cl ? r.cobros : r.pagos, caja = h('div');
    const bajo = (t, x) => (x.historico > 0 ? [t, h('span', { class: 'en-movil' }, 'Histórico ', $$(x.historico))] : t);
    const contacto = x => x.correo || (/\d/.test(x.telefono) && x.telefono) || (x.suelto ? 'Sin asignar' : 'Sin contacto');
    const llenar = () => {
      const q = limpio(est.q.trim()), xs = lista.filter(x => limpio(x.nombre + ' ' + x.detalle).includes(q)), max = Math.max(...lista.map(x => x.total + x.hecho), 1), abre = x => () => ficha(v, x.nombre);
      caja.replaceChildren(!xs.length ? h('p', { class: 'vacio' }, `Sin resultados para “${est.q}”.`) : est.modo === 'tarjetas'
        ? h('div', { class: 'rejilla' }, xs.map(x => h('button', { type: 'button', onclick: abre(x) }, h('span', { class: 'quien' }, cara(cl ? emp(x.nombre) : x.nombre), h('span', null, h('span', { class: 'f n' + (cl ? ' emp' : ''), title: cl ? emp(x.nombre) : x.nombre }, cl ? emp(x.nombre) : nom(x.nombre)), h('span', { class: 'f t p' }, (cl ? trato(x.nombre) : x.detalle) || contacto(x)))), h('span', null, h('span', { class: 'cifra' + (cl && x.total ? ' debe' : ''), style: `display:block;font-size:22px${x.total ? '' : ';color:var(--tenue)'}` }, $$(x.total)), h('span', { style: 'display:block;margin-top:6px' }, estado(x, cl) || pill('nt', 'Sin saldo')), h('span', { class: 's p', style: 'display:block;margin-top:10px' }, 'Ingreso histórico ', h('b', { style: 'color:var(--texto);font-weight:500' }, $$(x.historico)))))))
        : h('div', { class: 'tb' }, h('table', null, cabeza([[cl ? 'Cliente' : 'Proveedor', cl ? '27%' : '26%'], ['Contacto', cl ? '18%' : '21%', 'op ct'], [cl ? 'Cobrado y pendiente' : 'Pagado y pendiente', '', 'op'], ['Estado', '12%', 'op es'], ['Pendiente', '12%', 'd fin'], ['Ingreso histórico', '14%', 'op d hi']]), h('tbody', null, xs.map(x => h('tr', null, h('td', null, cl ? quien(emp(x.nombre), bajo(trato(x.nombre), x), abre(x), true) : quien(x.nombre, bajo(x.detalle, x), abre(x))), h('td', { class: 'op ct f t' }, contacto(x)), h('td', { class: 'op' }, avance(x, max, cl)), h('td', { class: 'op' }, estado(x, cl)), h('td', { class: 'd fin' }, x.total ? h('b', { class: cl ? 'debe' : null }, $$(x.total)) : h('span', { class: 't' }, '$0'), h('div', { class: 'solo-movil', style: 'margin-top:4px' }, estado(x, cl))), h('td', { class: 'op d' }, h('span', { class: x.historico ? '' : 't' }, $$(x.historico)))))))));
    };
    llenar();
    return h('div', { class: 'red' }, h('section', { class: 't-card g12' }, h('div', { class: 'cab' }, h('div', { class: 'cf3 dir' }, h('div', null, h('h2', null, cl ? 'Por cobrar' : 'Por pagar'), h('p', { class: 'cifra din', 'data-cuenta': B.total }, dinero(B.total))),
        r.movs.length > 0 && h('div', null, h('p', { class: 's' }, 'Ingreso histórico'), h('p', { class: 'cifra' }, $$(suma(lista, x => x.historico))), h('p', { class: 't p' }, `Desde el ${fecha(r.movs[r.movs.length - 1].fecha, r.hoy)}`))),
      h('div', { class: 'filtros' }, h('label', { class: 'busca' }, ic('buscar'), h('span', { class: 'solo' }, 'Buscar'), h('input', { id: 'buscar', type: 'search', placeholder: cl ? 'Buscar empresa o contacto' : 'Buscar proveedor', value: est.q, autocomplete: 'off', oninput: e => { est.q = e.target.value; llenar(); } })), segmento([['lista', 'Lista'], ['tarjetas', 'Tarjetas']], est.modo, k => { est.modo = k; llenar(); }, 'Formato de vista'))), caja));
  }

  const D = $('ficha');
  D.addEventListener('click', e => { if (e.target === D) D.close(); });
  let atras = [];
  D.addEventListener('close', () => { atras = []; });
  function abrir(yo, ...c) {
    if (!D.open) atras = []; if (atras[atras.length - 1] !== yo) atras.push(yo);
    const previo = atras.length > 1 && h('button', { type: 'button', class: 'volver', onclick: () => { atras.pop(); atras[atras.length - 1](); } }, ic('atras'), 'Volver');
    D.replaceChildren(...[h('button', { type: 'button', class: 'cuad cierra', 'aria-label': 'Cerrar', onclick: () => D.close() }, ic('cerrar')), previo, ...c.flat()].filter(Boolean)); if (!D.open) D.showModal(); D.scrollTop = 0;
  }
  const reparto = (xs, total) => h('div', { class: 'barra', style: 'height:6px;margin-top:14px;background:none' }, xs.map(([v, c]) => v > 0 && h('i', { style: `--c:var(--${c});width:${100 * v / total}%` })));
  const dato = (et, v, c) => h('div', null, h('span', { class: 't p' }, et), h('b', { style: v > 0 ? c && `color:${c}` : 'color:var(--tenue)' }, $$(v)));
  function verProyecto(q, yo = () => verProyecto(q, yo)) {
    const p = vigente(q); if (!p) return; const d = p.desglose, C = d.cliente;
    const persona = g => {
      const prov = r.proveedores.some(x => x.nombre === g.nombre), parcial = g.pendiente > 0 && g.pagado > 0, c = [g.nombre ? cara(g.nombre) : h('span', { class: 'av-c nadie', 'aria-hidden': 'true' }, '?'),
        h('div', null, h('span', { class: 'f n', title: g.nombre || null }, nom(g.nombre) || 'Sin asignar'), h('span', { class: 'f t p', title: g.roles.join(', ') || null }, g.roles.join(', ') || (r.proveedores.find(x => x.nombre === g.nombre) || {}).detalle || 'Proveedor'), parcial && h('span', { class: 'f t p' }, 'Pagado ', $$(g.pagado), ' de ', $$(g.total))),
        h('div', null, g.total ? h('span', { class: 'n' }, $$(g.pendiente || g.pagado)) : h('span', { class: 't p' }, 'Sin monto registrado'), g.pendiente > 0 ? PEND() : g.pagado > 0 && pill('ok', 'Pagado'))];
      return h('li', null, prov ? h('button', { type: 'button', class: 'fila', onclick: () => ficha('proveedores', g.nombre) }, c) : h('div', { class: 'fila' }, c));
    };
    const hay = d.personas.length, seccion = (t, xs) => xs.length > 0 && [h('h3', { class: 'pf-t' }, t), h('ul', { class: 'pros caja' }, xs)];
    abrir(yo, h('div', { class: 'pf' }, p.evento ? h('div', { class: 'hoja' }, h('span', null, MES[+p.evento.slice(5, 7) - 1]), h('b', null, +p.evento.slice(8))) : h('span', { class: 'chip cr' }, ic('evento')), h('div', null, h('h2', { id: 'ficha-t' }, p.nombre), h('p', { class: 's' }, [emp(C.nombre), p.eq && p.eq.lugar, p.entrega && `entrega ${fecha(p.entrega, r.hoy)}`].filter(Boolean).join(', ')), pill(p.cerrado ? 'ok' : 'cr', p.estado))),
      h('div', { class: 'saldo-f' }, h('p', { class: 's' }, 'Por pagar al equipo'), h('div', { class: 'cifras' }, h('p', { class: 'cifra', style: 'font-size:34px;line-height:40px' }, $$(d.pendiente)), !d.total ? pill('nt', 'Sin montos registrados') : d.pendiente ? PEND() : pill('ok', 'Pagado')),
        d.total > 0 && [reparto([[d.pagado, 'verde'], [d.pendiente, 'crema2']], d.total), h('div', { class: 'tres' }, dato('Pagado', d.pagado, 'var(--verde-t)'), dato('Total acordado', d.total))]),
      seccion(`Equipo (${hay})`, d.personas.map(persona)), !hay && h('p', { class: 'vacio' }, 'Este proyecto no tiene equipo registrado.'),
      seccion('Gastos del proyecto', d.gastos.map(g => h('li', { class: 'fila' }, h('div', null, h('span', { class: 'f' }, g.concepto)), h('div', null, h('span', { class: 'n' }, $$(g.pagado + g.pendiente)), h('span', { class: g.pendiente ? 'p falta' : 't p', style: 'display:block' }, g.pendiente ? g.pagado ? ['Pendiente ', $$(g.pendiente)] : 'Pendiente' : 'Pagado'))))),
      seccion('Otros movimientos vinculados', d.otros.map(m => h('li', { class: 'fila' }, h('div', null, h('span', { class: 'f', title: m.que }, mayus(m.que)), h('span', { class: 'f t p' }, [m.quien, fecha(m.fecha, r.hoy)].filter(Boolean).join(', '))), h('div', null, h('span', { class: 'n' }, $$(m.monto)))))),
      (C.nombre || C.cobrado > 0) && seccion(C.pendiente ? 'Por cobrar al cliente' : 'Cliente', [h('li', null, (() => { const c = [cara(emp(C.nombre) || 'Sin cliente'), h('div', null, h('span', { class: 'f n emp' }, emp(C.nombre) || 'Sin cliente asignado'), trato(C.nombre) && h('span', { class: 'f t p' }, trato(C.nombre)), C.pendiente > 0 && C.cobrado > 0 && h('span', { class: 'f t p' }, 'Cobrado ', $$(C.cobrado), ' de ', $$(C.cobrado + C.pendiente))), h('div', null, C.pendiente + C.cobrado > 0 ? h('span', { class: 'n' + (C.pendiente ? ' debe' : '') }, $$(C.pendiente || C.cobrado)) : h('span', { class: 't p' }, 'Sin saldo'), C.pendiente ? PEND() : C.cobrado > 0 && pill('ok', 'Cobrado'))]; return r.clientes.some(x => x.nombre === C.nombre) ? h('button', { type: 'button', class: 'fila', onclick: () => ficha('clientes', C.nombre) }, c) : h('div', { class: 'fila' }, c); })())]),
      h('div', { class: 'pf-a' }, afuera(p.href, { class: 'bt' }, 'Abrir en TwowavesHQ', ic('sale2'))));
  }
  function ficha(v, nombre, yo = () => ficha(v, nombre, yo)) {
    const x = r[v].find(y => y.nombre === nombre); if (!x) return; const cl = v === 'clientes', tel = x.telefono.replace(/[^\d+]/g, '');
    const suyos = r.movs.filter(m => (cl ? m.signo > 0 : m.signo < 0) && m.quien === nombre), ficha1 = n => r.vigentes.find(p => p.nombre === n);
    const nombres = [...new Set([...x.partidas.map(p => p.proyecto), ...(cl ? x.proyectos.map(p => p.nombre) : []), ...suyos.map(m => m.proyecto).filter(q => ficha1(q))])];
    const ligados = nombres.map(q => { const ps = x.partidas.filter(p => p.proyecto === q); return { q, p: ficha1(q), ps, falta: suma(ps, p => p.monto), hecho: suma(suyos.filter(m => m.proyecto === q && (cl || m.presupuesto)), m => m.monto) }; }).sort((a, b) => b.falta - a.falta || ((b.p && b.p.evento) || '').localeCompare((a.p && a.p.evento) || ''));
    const otros = cl ? suyos.filter(m => !m.proyecto).slice(0, 5) : suyos;
    const historico = h('div', { class: 'sf-h' }, h('div', null, h('p', { class: 's' }, 'Ingreso histórico'),
      h('p', { class: 't p' }, suyos.length ? `${n(suyos.length, cl ? 'cobro' : 'pago', cl ? 'cobros' : 'pagos')}, ${suyos[0].fecha !== suyos[suyos.length - 1].fecha ? `del ${fecha(suyos[suyos.length - 1].fecha, r.hoy)} al ${fecha(suyos[0].fecha, r.hoy)}` : fecha(suyos[0].fecha, r.hoy)}` : cl ? 'Sin cobros registrados' : 'Sin pagos registrados')), h('p', { class: 'cifra' }, $$(x.historico)));
    const proyecto = ({ q, p, ps, falta, hecho }) => h('li', { class: 'pro' }, alProyecto(q, { class: 'pro-c' }, h('span', null, h('span', { class: 'n' }, q), h('span', { class: 't p' }, p ? [!cl && emp(p.cliente), `evento ${fecha(p.evento, r.hoy)}`, p.entrega && `entrega ${fecha(p.entrega, r.hoy)}`].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase()) : q === TW.FIJOS ? 'Pago recurrente' : 'Proyecto no registrado')), p && pill(p.cerrado ? 'ok' : 'cr', p.estado), ic('sigue')),
      ps.map(o => h('div', { class: 'pro-l' }, h('span', { class: 'f' }, o.concepto ? mayus(o.concepto.toLowerCase()) : cl ? 'Saldo del proyecto' : 'Pago del proyecto'), PEND(), h('b', { class: cl ? 'debe' : null }, $$(o.monto)))),
      hecho > 0 && h('div', { class: 'pro-l' }, h('span', { class: 'f' }, cl ? 'Cobros recibidos' : 'Pagos realizados'), pill('ok', cl ? 'Cobrado' : 'Pagado'), h('b', { class: 'n' }, $$(hecho))), !falta && !hecho && h('div', { class: 'pro-l' }, h('span', { class: 't' }, 'Sin saldo')));
    abrir(yo, h('div', { class: 'pf' }, cara(cl ? emp(nombre) : nombre, 'g'), h('div', null, h('h2', { id: 'ficha-t' }, cl ? emp(nombre) : nom(nombre)), h('p', { class: 's' }, (cl ? trato(nombre) : x.detalle) || (x.suelto ? 'Pendiente de asignar en TwowavesHQ' : cl ? 'Cliente' : 'Proveedor')))),
      h('div', { class: 'saldo-f' }, h('p', { class: 's' }, cl ? 'Por cobrar' : 'Por pagar'), h('div', { class: 'cifras' }, h('p', { class: 'cifra' + (cl && x.total ? ' debe' : ''), style: 'font-size:34px;line-height:40px' }, $$(x.total)), estado(x, cl) || pill('nt', 'Sin saldo')), historico),
      (x.correo || tel) && h('div', { class: 'pf-a' }, x.correo && h('a', { class: 'bt', href: 'mailto:' + x.correo }, 'Correo'), tel && h('a', { class: 'bt', href: 'tel:' + tel }, 'Llamar'), tel.replace(/\D/g, '').length >= 10 && afuera(`https://wa.me/${tel.replace(/\D/g, '').replace(/^(\d{10})$/, '52$1')}`, { class: 'bt' }, 'WhatsApp')),
      ligados.length > 0 && [h('h3', { class: 'pf-t' }, ligados.length === 1 ? 'Proyecto relacionado' : `Proyectos relacionados (${ligados.length})`), h('ul', { class: 'pros' }, ligados.map(proyecto))],
      otros.length > 0 && [h('h3', { class: 'pf-t' }, cl ? 'Movimientos sin proyecto' : 'Historial de pagos'), h('ul', { class: 'lista', style: 'margin:0' }, otros.map((m, i) => h('li', { class: 'fila', hidden: i > 4 }, h('div', null, h('span', { class: 'f n' }, m.proyecto || mayus(m.que)), h('span', { class: 'f t p' }, `${fecha(m.fecha, r.hoy)}, ${m.cuenta}`)), h('div', null, $$(m.monto))))), otros.length > 5 && h('button', { type: 'button', class: 'bt', style: 'width:100%;margin-top:12px', onclick: e => { const ul = e.currentTarget.previousElementSibling; [...ul.children].forEach(li => { li.hidden = false; }); e.currentTarget.remove(); } }, `Ver los ${otros.length} pagos`)],
      !ligados.length && !otros.length && h('p', { class: 'vacio' }, 'Sin proyectos ni movimientos desde septiembre.'));
  }

  function contar(raiz) {
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    raiz.querySelectorAll('[data-cuenta]').forEach(el => { const fin = +el.dataset.cuenta, t0 = performance.now(), paso = t => { if (+el.dataset.cuenta !== fin) return; const k = Math.min(1, (t - t0) / 600); el.textContent = dinero(k < 1 ? fin * (1 - (1 - k) ** 3) : fin); if (k < 1 && el.isConnected) requestAnimationFrame(paso); }; requestAnimationFrame(paso); });
  }
  const conSaldo = (v, uno, s = 's') => `${r[v].filter(x => x.total).length} de ${n(r[v].length, uno, uno + s)} con saldo pendiente.`;
  const frase = v => (v === 'resumen' ? (r.cobros.total || r.pagos.total ? ['Pendiente: ', h('b', { style: 'color:var(--texto);font-weight:600' }, $$(r.cobros.total)), ' por cobrar y ', h('b', { style: 'color:var(--texto);font-weight:600' }, $$(r.pagos.total)), ' por pagar.'] : ['Sin saldos pendientes por cobrar ni por pagar.'])
    : [{ eventos: v === 'eventos' && fraseEventos(), movimientos: `${n(r.movs.length, 'movimiento', 'movimientos')} ${desdeMes()}.`, clientes: conSaldo('clientes', 'cliente'), proveedores: conSaldo('proveedores', 'proveedor', 'es') }[v]]);
  function esqueleto(v) {
    const b = (w, a, c = '') => h('i', { class: 'hu ' + c, style: `width:${w};height:${a}px` }), fila = () => h('div', { class: 'hu-f' }, b('32px', 32, 'o'), h('div', null, b('46%', 12), b('28%', 10)), b('64px', 12));
    const caja = (g, alto, ...c) => h('div', { class: 't-card ' + g, style: `min-height:${alto}px` }, c), filas = k => Array.from({ length: k }, fila), cifra = () => [b('84px', 12), b('168px', 32, 'g')];
    return h('div', { class: 'red', 'aria-hidden': 'true' }, { resumen: () => [caja('g8 hu-h', 476, cifra(), b('100%', 260, 'x')), caja('g4 hu-h', 476, b('84px', 12), b('100%', 128, 'x'), filas(3)), h('div', { class: 'pila g12' }, caja('kpi', 122, cifra()), caja('kpi', 122, cifra())), caja('g8', 440, cifra(), filas(5)), caja('g4', 440, b('84px', 12), filas(5))],
      movimientos: () => [caja('g12 hu-h', 440, cifra(), b('100%', 280, 'x')), caja('g7', 560, filas(8)), caja('g5', 330, cifra(), filas(3))], eventos: () => [caja('g12', 300, cifra(), filas(2)), caja('g12', 150, b('120px', 12), filas(1))] }[v]?.() || [caja('g12', 640, cifra(), filas(9))]);
  }
  function pintar(anima, llega) {
    const v = vista(), cont = $('vista'); limpiar.forEach(f => f()); limpiar = [];
    document.body.classList.toggle('oculto', est.oculto);
    $('titulo').textContent = VISTAS[v]; $('frase').replaceChildren(...(r ? frase(v) : []));
    $('nav').replaceChildren(...Object.entries(VISTAS).map(([k, t]) => h('a', { href: '#' + k, 'aria-current': k === v ? 'page' : null, title: t }, ic(k), h('span', null, t), r && k !== 'resumen' && h('i', k === 'eventos' && (r.eventos.some(e => e.eq && (e.eq.falta.length || !e.eq.roles.length)) || pendientes().length) ? { class: 'ojo', title: 'Hay asignaciones pendientes' } : null, k === 'movimientos' ? r.movs.length : r[k].length))));
    const sf = r && iso(r.sinc), viejo = sf && dias(sf, r.hoy) > 1;
    $('sinc').textContent = !r ? (error ? 'Sin conexión' : 'Cargando datos') : sf ? `Sincronizado ${dias(sf, r.hoy) === 0 ? 'hoy' : cuando(sf, r.hoy)}` : 'En vivo'; $('luz').className = 'punto' + (viejo || error ? ' av' : ''); $('sinc').title = sf ? `Última sincronización completa: ${fecha(sf, r.hoy)} ${(r.sinc.match(/\d\d:\d\d/) || [''])[0]}` : '';
    const icono = ic('leer', 'ic' + (leyendo ? ' gira' : '')); $('leer').disabled = leyendo || (!r && !error); $('leer').setAttribute('aria-label', 'Actualizar'); $('leer').replaceChildren(icono, h('span', null, leyendo ? 'Actualizando' : 'Actualizar'));
    $('acc').replaceChildren(...(r ? [h('button', { type: 'button', class: 'cuad', 'aria-pressed': String(est.oculto), 'aria-label': est.oculto ? 'Mostrar montos' : 'Ocultar montos', title: est.oculto ? 'Mostrar montos' : 'Ocultar montos', onclick: e => { est.oculto = !est.oculto; try { localStorage.setItem('tw-oculto', est.oculto ? '1' : '0'); } catch {} document.body.classList.toggle('oculto', est.oculto); e.currentTarget.setAttribute('aria-label', est.oculto ? 'Mostrar montos' : 'Ocultar montos'); e.currentTarget.replaceChildren(ic(est.oculto ? 'ojono' : 'ojo')); } }, ic(est.oculto ? 'ojono' : 'ojo')), h('button', { type: 'button', class: 'cuad solo-movil', 'aria-label': 'Actualizar', onclick: cargar, style: 'place-items:center' }, h('span', { style: 'display:grid;place-items:center;height:100%' }, ic('leer', 'ic' + (leyendo ? ' gira' : '')))), h('button', { type: 'button', class: 'cuad', 'aria-label': 'Salir', title: 'Salir', onclick: TW_ACCESO.salir }, ic('salir'))] : []).filter(Boolean));
    $('aviso').hidden = !(error && r); $('aviso').textContent = error && r ? `${error} Se muestran los últimos datos disponibles.` : '';
    cont.classList.toggle('entra', !!anima && !llega); cont.classList.toggle('llega', !!llega);
    if (r) { cont.replaceChildren(v === 'resumen' ? h('div', { class: 'red' }, principal(), deben(), cifras(), debemos(), urgente(), ultimos()) : v === 'eventos' ? eventos() : v === 'movimientos' ? movimientos() : directorio(v)); [...cont.firstChild.children].forEach((e, i) => e.style.setProperty('--i', Math.min(i, 8))); if (anima) contar(cont); }
    else if (error) cont.replaceChildren(h('div', { class: 'esq' }, h('p', { class: 'esq-t' }, error), h('button', { type: 'button', class: 'bt pri', onclick: cargar }, 'Reintentar')));
    else cont.replaceChildren(esqueleto(v));
  }

  const espera = ms => new Promise(ok => setTimeout(ok, ms)), LISTAS = Object.keys(RANGOS);
  async function traer(otra = true) {
    try { const v = await TW_ACCESO.leer(LISTAS.map(k => RANGOS[k])); return Object.fromEntries(LISTAS.map((k, i) => [k, v[i]])); }
    catch (e) { if (otra && e && e.otra) { await espera(700 + Math.random() * 900); return traer(false); } throw e; }
  }
  async function cargar() {
    if (leyendo) return; leyendo = true; error = null; const primera = !r; if (primera) pintar(); else { $('leer').disabled = true; document.querySelectorAll('#leer .ic,#acc .solo-movil .ic').forEach(i => i.classList.add('gira')); }
    try {
      const d = await traer(); if (!d.cuentas.length || !d.proyectos.length) throw { code: 'vacio' };
      hojas = d; r = calcular(hojas, hoyMx()); leido = Date.now();
    } catch (e) {
      if (e && e.code === 'sesion') return;
      error = e && e.code === 'vacio' ? 'La hoja no devolvió datos; es posible que se esté sincronizando. Intenta de nuevo en unos minutos.' : e && e.code === 'red' ? 'Google Sheets no respondió. Intenta de nuevo en unos minutos.' : 'No se pudo cargar la información financiera. Intenta de nuevo.';
    }
    leyendo = false; const y = scrollY, foco = document.activeElement?.id; pintar(primera, primera && !!r); if (!primera) { scrollTo(0, y); if (foco) $(foco)?.focus({ preventScroll: true }); }
  }

  $('leer').addEventListener('click', cargar);
  addEventListener('hashchange', () => { if (!r) return pintar(); if (!TW_ACCESO.viva()) return; est.q = ''; est.banco = ''; if (D.open) D.close(); pintar(true); scrollTo(0, 0); });
  document.addEventListener('visibilitychange', () => { if (document.hidden || !r) return; if (!TW_ACCESO.viva()) return void cargar(); if (!D.open && Date.now() - leido > 3e5) cargar(); });
  pintar(); TW_ACCESO.iniciar(cargar);
}
