globalThis.TW = (() => {
  const RANGOS = {
    cuentas: 'Cuentas!A5:G', movimientos: 'Movimientos!A5:L', cobrar: "'Por cobrar (app)'!A5:I", pagar: "'Por pagar (app)'!A5:I",
    proyectos: 'Proyectos!A5:J', clientes: 'Clientes!A5:L', proveedores: 'Proveedores!A5:H', sinc: "'Sincronización'!B5:B5", ajustes: 'Ajustes!B1:I120', equipo: 'Equipo!A2:O500',
  };
  const DESDE = '2026-09-01';
  let SOCIOS = [];
  const RELLENO = ['ADMINISTRADOR', 'TEST USER', 'VACANTE'];
  const SIN_CLIENTE = 'Sin cliente asignado', SIN_PROV = 'Sin proveedor asignado';
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  const txt = v => String(v ?? '').replace(/\u2060/g, '').trim();
  const num = v => {
    const t = txt(v); if (!t || t === '-') return 0;
    const n = Number(t.replace(/[^0-9.]/g, '')) || 0;
    return /^\(|^-|^\$-/.test(t) ? -n : n;
  };
  const iso = v => {
    const t = txt(v).toLowerCase();
    if (/^\d{4}-\d\d-\d\d/.test(t)) return t.slice(0, 10);
    const m = t.match(/^(\d{1,2})[ /-]([a-zé]{3})[a-z]*\.?[ /-](\d{4})/); if (!m) return '';
    const i = MES.indexOf(m[2].replace('sept', 'sep')); return i < 0 ? '' : `${m[3]}-${String(i + 1).padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  };
  const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
  const suma = (xs, f) => xs.reduce((s, x) => s + f(x), 0);
  const porFecha = (a, b) => (a.fecha || '9999').localeCompare(b.fecha || '9999');
  const dinero = v => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(v);
  const hoyMx = (t = new Date()) => t.toLocaleDateString('sv-SE', { timeZone: 'America/Mexico_City' });
  const fecha = (f, hoy) => { if (!f) return 'Sin fecha'; const [a, m, d] = f.split('-'); return `${+d} ${MES[m - 1]}${hoy && a !== hoy.slice(0, 4) ? ' ' + a : ''}`; };
  const cuando = (f, hoy) => { if (!f) return 'sin fecha'; const n = dias(hoy, f); return n === 0 ? 'hoy' : n === 1 ? 'mañana' : n === -1 ? 'ayer' : n > 0 ? `en ${n} días` : `hace ${-n} días`; };
  const tarde = (f, hoy) => { const n = dias(f, hoy); return n === 1 ? '1 día' : `${n} días`; };
  const n = (k, uno, varios) => `${k} ${k === 1 ? uno : varios}`;

  const llano = v => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const ORDEN = ['Director', 'Productor', 'Videógrafo', 'Fotógrafo', 'Drone', 'Editor'];
  const ROLES = [[/comision/, 'Comisión'], [/edic|edit/, 'Editor'], [/fot/, 'Fotógrafo'], [/fpv/, 'Drone FPV'], [/dron/, 'Drone'], [/video|camara/, 'Videógrafo']];
  const GASTO = /viatic|vuelo|hotel|hosped|transporte|gasolina|talento|renta|material/;
  function desglose(p, { pagos, cobros, movs }) {
    const gente = new Map(), gastos = new Map(), cargos = (p.eq && p.eq.cargos) || [], frase = t => t.toLowerCase().replace(/^./, c => c.toUpperCase());
    const cargo = t => cargos.find(c => c.crudo === llano(t)), rolDe = t => (cargo(t) || {}).rol || (ROLES.find(([re]) => re.test(llano(t))) || [])[1] || frase(t);
    const alguien = (clave, nombre) => { if (!gente.has(clave)) gente.set(clave, { nombre, roles: [], pendiente: 0, pagado: 0, partidas: [] }); return gente.get(clave); };
    const rol = (g, t) => { if (t && !g.roles.includes(t)) g.roles.push(t); };
    const gasto = (t, k, v) => { const c = frase(t.replace(/\s*\(abono parcial\)/i, '').replace(/^abono /i, '').replace(/viaticos/i, 'viáticos')), q = llano(c); if (!gastos.has(q)) gastos.set(q, { concepto: c, pendiente: 0, pagado: 0 }); gastos.get(q)[k] += v; };
    for (const c of cargos) if (c.nombre) rol(alguien(llano(c.nombre), c.nombre), c.rol);
    for (const x of pagos.filter(x => x.proyecto === p.nombre)) {
      const sin = x.quien === SIN_PROV; if (sin && GASTO.test(llano(x.concepto))) { gasto(x.concepto, 'pendiente', x.monto); continue; }
      const g = alguien(sin ? '?' + llano(x.concepto) : llano(x.quien), sin ? '' : x.quien);
      if (x.concepto) rol(g, rolDe(x.concepto));
      g.pendiente += x.monto; g.partidas.push(x);
    }
    const suyos = movs.filter(m => m.proyecto === p.nombre), otros = [];
    for (const m of suyos.filter(m => m.signo < 0)) {
      if (!m.presupuesto) { otros.push(m); continue; }
      if (!m.quien || RELLENO.includes(m.quien) || GASTO.test(llano(m.que))) { gasto(m.que, 'pagado', m.monto); continue; }
      const g = alguien(llano(m.quien), m.quien); g.pagado += m.monto; if (!/^pago a /i.test(m.que)) rol(g, rolDe(m.que.replace(/\s*\(abono parcial\)/i, '')));
    }
    for (const c of cargos) if (!c.nombre && ![...gente.values()].some(g => g.roles.includes(c.rol))) rol(alguien('?' + c.crudo, ''), c.rol);
    const personas = [...gente.values()].map(g => ({ ...g, total: g.pendiente + g.pagado })).sort((a, b) => b.pendiente - a.pendiente || b.pagado - a.pagado || a.nombre.localeCompare(b.nombre, 'es'));
    const G = [...gastos.values()].sort((a, b) => b.pagado + b.pendiente - a.pagado - a.pendiente), suma2 = k => suma(personas, g => g[k]);
    const debe = cobros.filter(x => x.proyecto === p.nombre), pago = [...new Set(suyos.filter(m => m.signo > 0 && m.quien).map(m => m.quien))];
    return { personas, gastos: G, otros, pendiente: suma2('pendiente'), pagado: suma2('pagado'), total: suma2('total'),
      cliente: { nombre: p.cliente || (debe[0] || {}).quien || (pago.length === 1 ? pago[0] : ''), pendiente: suma(debe, x => x.monto), cobrado: suma(suyos.filter(m => m.signo > 0), m => m.monto) } };
  }
  function equipo(doc) {
    if (!doc || !Array.isArray(doc.roles)) return null;
    const roles = [], cargos = [];
    for (const x of doc.roles) {
      const crudo = txt(x && x.rol), t = llano(crudo), entre = (crudo.match(/\(([^)]+)\)/) || [])[1] || '', num2 = (t.match(/\b\d+\b/) || [''])[0];
      if (!t) continue;
      if (GASTO.test(t) || /comision/.test(t)) { if (/comision/.test(t)) cargos.push({ rol: 'Comisión', nombre: txt(x.nombre), crudo: t }); continue; }
      const edita = /edic|edit/.test(t), graba = /video|camar|graba/.test(t);
      const rol = edita && graba ? 'Videógrafo y editor' : edita ? (/foto/.test(t) ? 'Editor de fotos' : 'Editor') : /product/.test(t) ? (/dron|fpv/.test(t) ? 'Productor y drone' : 'Productor') : /foto/.test(t) ? 'Fotógrafo' : /fpv/.test(t) ? 'Drone FPV' : /dron/.test(t) ? 'Drone' : graba ? 'Videógrafo' : t.replace(/^./, c => c.toUpperCase());
      const alguien = txt(x.nombre).replace(/(^|\s)\S/g, c => c.toUpperCase()) || (entre && !/in ?house|intern/i.test(entre) ? entre.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()) : '');
      roles.push({ rol: rol + (num2 ? ' ' + num2 : ''), nombre: alguien, edita: edita && !/foto/.test(t) });
      cargos.push({ rol: rol + (num2 ? ' ' + num2 : ''), nombre: txt(x.nombre), crudo: t });
    }
    const pos = r => { const i = ORDEN.findIndex(o => r.rol.startsWith(o)); return i < 0 ? 4.5 : i; };
    roles.sort((a, b) => pos(a) - pos(b));
    return { lugar: txt(doc.lugar), leido: txt(doc.leido), roles, cargos, falta: roles.filter(r => !r.nombre), editor: roles.find(r => r.edita && r.nombre) || roles.find(r => r.edita) || null };
  }

  function leerEquipo(filas, leido) {
    const docs = {}, datos = (filas || []).slice(3), socios = [], fila = r => (r || []).map(txt);
    for (const r of datos.map(fila)) {
      if (r[0]) { const d = docs[r[0]] = docs[r[0]] || { lugar: '', leido, roles: [] }; d.lugar = d.lugar || r[2] || ''; if (r[3]) d.roles.push({ rol: r[3], nombre: r[4] || '' }); }
      if (r[14]) socios.push(r[14]);
    }
    for (const r of datos.map(fila)) if (r[6]) {
      const d = docs[r[6]] = docs[r[6]] || { lugar: '', leido: '', roles: null };
      if (r[8]) d.lugar = r[8];
      if (r[9]) d.entrega = { estado: llano(r[9]), resta: r[10] || '' };
      const libre = r[11] && r[12] && d.roles && d.roles.find(x => !x.nombre && llano(x.rol) === llano(r[11])); if (libre) libre.nombre = r[12];
    }
    return { docs, socios };
  }

  function calcular(d, hoy) {
    const q = leerEquipo(d.equipo, iso((d.equipo && d.equipo[0] || [])[1])); SOCIOS = q.socios; d = { ...d, equipo: q.docs };
    const filas = k => (d[k] || []).filter(r => r && txt(r[0]));
    const proyectos = filas('proyectos').map(r => ({
      id: txt(r[9]), nombre: txt(r[0]), cliente: txt(r[1]), evento: iso(r[4]), entrega: iso(r[6]),
      estado: { Postproduccion: 'Postproducción', Revision: 'Revisión' }[txt(r[3])] || txt(r[3]), cerrado: /^(complet|cancel)/i.test(txt(r[3])),
      href: /^[\w-]{8,}$/.test(txt(r[9])) ? 'https://twowaveshq.com/projects/' + txt(r[9]) : 'https://twowaveshq.com/projects',
    }));
    const porNombre = new Map(proyectos.map(p => [p.nombre, p]));
    const partida = vacio => r => {
      const p = porNombre.get(txt(r[0])), f = iso(r[6]), c = txt(r[2]);
      return { proyecto: txt(r[0]), quien: txt(r[1]) || vacio, concepto: /^(pago a |precio de venta)/i.test(c) ? '' : c, monto: num(r[5]),
        evento: p ? p.evento : '', href: p ? p.href : 'https://twowaveshq.com/finances', manda: (p && p.evento) || f };
    };
    const abiertas = (k, vacio) => filas(k).map(partida(vacio)).filter(x => x.monto > 0 && x.manda >= DESDE).sort((a, b) => b.monto - a.monto);
    const cobros = abiertas('cobrar', SIN_CLIENTE), pagos = abiertas('pagar', SIN_PROV);
    const A = d.ajustes || [], ini = A.findIndex(f => /^cobros pendientes fuera de la app/i.test(txt((f || [])[0]))), enApp = new Set([...porNombre.keys(), ...filas('cobrar').map(f => txt(f[0]))]);
    if (ini >= 0) for (const f of A.slice(ini + 1)) {
      const q = txt((f || [])[0]), monto = num((f || [])[3]);
      if (q && monto > 0 && !enApp.has(q)) cobros.push({ proyecto: q, quien: txt(f[1]) || SIN_CLIENTE, concepto: txt(f[2]), monto, evento: '', href: 'https://twowaveshq.com/finances', manda: '' });
    }
    cobros.sort((a, b) => b.monto - a.monto);
    for (const x of pagos) if (x.quien === SIN_PROV && x.concepto) {
      const p = porNombre.get(x.proyecto), doc = p && (d.equipo || {})[p.id], puesto = ((doc && doc.roles) || []).find(y => y && txt(y.nombre) && llano(txt(y.rol)) === llano(x.concepto));
      if (puesto) x.quien = txt(puesto.nombre);
    }
    const agrupar = xs => {
      const m = new Map();
      for (const x of xs) m.set(x.quien, [...(m.get(x.quien) || []), x]);
      return [...m].map(([nombre, partidas]) => ({ nombre, partidas, total: suma(partidas, x => x.monto), socio: SOCIOS.includes(nombre) }))
        .sort((a, b) => b.total - a.total);
    };
    const bloque = xs => ({ total: suma(xs, x => x.monto), partidas: xs, grupos: agrupar(xs) });
    const C = bloque(cobros), P = bloque(pagos);

    const directorio = (k, grupos, hacer) => {
      const lista = filas(k).map(hacer);
      for (const g of grupos) if (!lista.some(x => x.nombre === g.nombre)) lista.push({ nombre: g.nombre, detalle: '', correo: '', telefono: '', suelto: true });
      return lista.map(x => ({ ...x, ...(grupos.find(g => g.nombre === x.nombre) || { partidas: [], total: 0 }) }))
        .sort((a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre, 'es'));
    };
    const correo = v => (/^\S+@\S+\.\S+$/.test(txt(v)) ? txt(v) : '');
    const clientes = directorio('clientes', C.grupos, r => ({ nombre: txt(r[0]), detalle: txt(r[1]), correo: correo(r[2]), telefono: txt(r[3]) }))
      .map(c => ({ ...c, proyectos: proyectos.filter(p => p.cliente === c.nombre && p.evento >= DESDE).sort((a, b) => b.evento.localeCompare(a.evento)) }));
    const proveedores = directorio('proveedores', P.grupos, r => ({ nombre: txt(r[0]), detalle: SOCIOS.includes(txt(r[0])) ? 'Socio' : txt(r[1]) === 'Miembro del equipo' ? 'Equipo' : txt(r[1]), correo: correo(r[2]), telefono: txt(r[3]) }))
      .filter(s => s.total > 0 || !RELLENO.includes(s.nombre));
    const empresa = new Map(clientes.map(c => [c.nombre, c.detalle]));
    const unico = f => { const c = clientes.filter(f); return c.length === 1 ? c[0].nombre : ''; };
    const deCliente = (v, texto = '') => {
      const q = llano(v), t = ' ' + llano(texto).replace(/[^a-z0-9]+/g, ' ') + ' ';
      if (q) return unico(c => llano(c.nombre) === q) || unico(c => c.detalle && llano(c.detalle) === q) || unico(c => llano(c.nombre).startsWith(q + ' ')) || v;
      return unico(c => c.detalle && t.includes(' ' + llano(c.detalle).replace(/[^a-z0-9]+/g, ' ').trim() + ' '));
    };
    const comercial = v => empresa.get(deCliente(v)) || v;
    C.grupos.forEach(g => { g.detalle = empresa.get(g.nombre) || ''; });

    const vigentes = proyectos.filter(p => p.evento >= DESDE).map(p => {
      const doc = (d.equipo || {})[p.id], e = (doc && doc.entrega) || {}, hecho = e.estado === 'entregado';
      return { ...p, eq: equipo(doc), cerrado: p.cerrado || hecho, estado: hecho && !p.cerrado ? 'Entregado' : p.estado, resta: hecho ? '' : txt(e.resta) };
    });
    const eventos = vigentes.filter(p => !p.cerrado && p.evento >= hoy).map(p => ({ ...p, fecha: p.evento })).sort(porFecha);
    const entregas = vigentes.filter(p => !p.cerrado && p.evento < hoy).map(p => ({ ...p, fecha: p.entrega, atrasada: !!p.entrega && p.entrega < hoy })).sort(porFecha);

    const cuentas = filas('cuentas').map(r => ({ nombre: txt(r[0]), saldo: num(r[4]), marca: /bbva/i.test(r[0]) ? 'bbva' : /santander/i.test(r[0]) ? 'santander' : /efectivo/i.test(txt(r[0]) + txt(r[1])) ? 'efectivo' : 'otro' }));
    const total = suma(cuentas, c => c.saldo);
    const deQuien = v => { const q = llano(v), igual = proveedores.find(p => llano(p.nombre) === q), casi = q ? proveedores.filter(p => llano(p.nombre).startsWith(q + ' ')) : []; return igual ? igual.nombre : casi.length === 1 ? casi[0].nombre : v; };
    const movs = filas('movimientos').map(r => {
      const p = porNombre.get(txt(r[6])), entra = txt(r[1]).toLowerCase() === 'ingreso';
      const dicho = txt(r[9]) || txt(r[10]) || (p && entra ? p.cliente : ''), quien = entra ? deCliente(dicho, txt(r[11])) : deQuien(dicho);
      let que = txt(r[11]).replace(/^\[[^\]]*\]\s*/, '').replace(/\s*-\s*\d+ items? del presupuesto$/i, '');
      if (/^precio de venta/i.test(que)) que = quien ? `Pago de ${comercial(quien)}` : 'Pago del cliente';
      que = que || txt(r[6]) || txt(r[7]) || (entra ? 'Ingreso' : 'Gasto');
      return { fecha: iso(r[0]), signo: { ingreso: 1, egreso: -1 }[txt(r[1]).toLowerCase()] || 0, monto: num(r[3]), cuenta: txt(r[4]), proyecto: txt(r[6]), categoria: txt(r[7]), quien, que, presupuesto: /^\[/.test(txt(r[11])) };
    }).filter(m => m.fecha && m.signo && m.fecha >= DESDE).map((m, i) => ({ ...m, i })).sort((a, b) => b.fecha.localeCompare(a.fecha) || b.i - a.i);

    for (const p of proveedores) { p.cobrado = movs.filter(m => m.signo < 0 && m.quien === p.nombre); p.historico = suma(p.cobrado, m => m.monto); }
    for (const c of clientes) c.historico = suma(movs.filter(m => m.signo > 0 && m.quien === c.nombre), m => m.monto);
    clientes.sort((a, b) => b.total - a.total || b.historico - a.historico || (a.detalle || a.nombre).localeCompare(b.detalle || b.nombre, 'es'));
    proveedores.sort((a, b) => b.total - a.total || b.historico - a.historico || a.nombre.localeCompare(b.nombre, 'es'));

    const sueltos = [...new Set([...pagos, ...cobros].map(x => x.proyecto))].filter(q => q && !porNombre.has(q)).map(q => ({ id: '', nombre: q, cliente: (cobros.find(x => x.proyecto === q) || {}).quien || '', evento: '', entrega: '', estado: 'Fuera de la lista de proyectos', cerrado: false, suelto: true, href: 'https://twowaveshq.com/finances', eq: null }));
    const fichas = [...vigentes, ...sueltos];
    for (const p of fichas) p.desglose = desglose(p, { pagos, cobros, movs });
    const cobradoA = q => (clientes.find(c => c.nombre === q) || { historico: 0 }).historico, pagadoA = q => (proveedores.find(p => p.nombre === q) || { historico: 0 }).historico;
    for (const x of [...clientes, ...C.grupos]) x.hecho = cobradoA(x.nombre);
    for (const x of [...proveedores, ...P.grupos]) x.hecho = pagadoA(x.nombre);
    C.hecho = suma(fichas, p => p.desglose.cliente.cobrado);

    const dias0 = diario(movs, total, hoy);
    for (const c of cuentas) c.diario = diario(movs.filter(m => m.cuenta === c.nombre), c.saldo, hoy, dias0.length ? dias0[0].fecha : hoy);
    return { hoy, comercial, cuentas: { total, lista: cuentas, diario: dias0 }, movs,
      cobros: C, pagos: { ...P, socios: suma(P.grupos.filter(g => g.socio), g => g.total) }, eventos, entregas, vigentes, fichas, clientes, proveedores,
      importante: importante({ cobros, pagos, eventos, entregas, comercial }, hoy), sinc: txt(((d.sinc || [])[0] || [])[0]) };
  }

  function diario(movs, total, hoy, desde) {
    if (!movs.length && !desde) return [];
    const m = new Map(); let ini = desde || hoy;
    for (const x of movs) { if (x.fecha > hoy) continue; if (x.fecha < ini) ini = x.fecha; const d = m.get(x.fecha) || { entro: 0, salio: 0 }; d[x.signo > 0 ? 'entro' : 'salio'] += x.monto; m.set(x.fecha, d); }
    const out = []; let s = total;
    for (let t = Date.parse(hoy); t >= Date.parse(ini); t -= 864e5) { const f = new Date(t).toISOString().slice(0, 10), d = m.get(f) || { entro: 0, salio: 0 }; out.unshift({ fecha: f, saldo: s, ...d }); s -= d.entro - d.salio; }
    return out;
  }

  function importante({ cobros, pagos, eventos, entregas, comercial }, hoy) {
    const pronto = x => x.fecha && dias(hoy, x.fecha) >= 0 && dias(hoy, x.fecha) <= 7, out = [];
    for (const e of eventos.filter(e => e.eq && (e.eq.falta.length || !e.eq.roles.length)).slice(0, 2)) out.push({ titulo: e.eq.roles.length ? `${n(e.eq.falta.length, 'integrante', 'integrantes')} por asignar en ${e.nombre}` : `Equipo sin definir en ${e.nombre}`, detalle: `Evento ${cuando(e.fecha, hoy)}${e.eq.falta.length ? ': ' + e.eq.falta.map(f => f.rol.toLowerCase()).join(', ') : ''}`, tipo: 'alerta', ir: '#eventos' });
    for (const e of eventos.filter(pronto).slice(0, 2)) out.push({ titulo: e.nombre, detalle: `Evento ${cuando(e.fecha, hoy)}`, tipo: 'evento', proyecto: e.nombre });
    const ea = entregas.filter(x => x.atrasada), sin = pagos.filter(x => x.quien === SIN_PROV);
    if (ea.length) out.push({ titulo: n(ea.length, 'entrega atrasada', 'entregas atrasadas'), detalle: `${ea[0].nombre}, ${cuando(ea[0].fecha, hoy)}`, tipo: 'entrega', proyecto: ea[0].nombre });
    for (const c of cobros.filter(x => !x.evento || x.evento < hoy).slice(0, 2)) out.push({ titulo: `${dinero(c.monto)} por cobrar a ${comercial(c.quien)}`, detalle: c.proyecto, tipo: 'cobro', vista: 'clientes', id: c.quien });
    if (pagos.length) out.push({ titulo: `${dinero(suma(pagos, x => x.monto))} por pagar`, detalle: `${n(pagos.length, 'pago pendiente', 'pagos pendientes')} de ${n(new Set(pagos.map(x => x.proyecto)).size, 'proyecto', 'proyectos')}`, tipo: 'pago', ir: '#proveedores' });
    if (sin.length) out.push({ titulo: `${dinero(suma(sin, x => x.monto))} sin proveedor asignado`, detalle: n(sin.length, 'pago pendiente', 'pagos pendientes'), tipo: 'alerta', vista: 'proveedores', id: SIN_PROV });
    return out.slice(0, 5);
  }
  return { RANGOS, MESES, calcular, dinero, fecha, cuando, tarde, hoyMx, dias, iso, num, n, suma, MES };
})();
