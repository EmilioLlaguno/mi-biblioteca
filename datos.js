// Datos: se guardan primero en este dispositivo y luego se sincronizan con la hoja de Google.
// Cada cambio entra a una cola; la cola se vacía cuando el servidor confirma.
const Datos = (() => {
  const abrir = new Promise((ok, no) => {
    const r = indexedDB.open('mi-biblioteca', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  });
  const kv = async (modo, fn) => { const db = await abrir; return new Promise((ok, no) => { const t = db.transaction('kv', modo), q = fn(t.objectStore('kv')); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => no(t.error); }); };
  const leer = k => kv('readonly', s => s.get(k)), escribir = (k, v) => kv('readwrite', s => s.put(v, k));

  let base = { libros: {}, dias: {}, metas: {} }, cola = [], con = null, fotos = {}, avisar = () => {}, estado = 'local', n = 0, activo = null, reloj, espera = 0;
  const aplicar = (b, op) => {
    if (op.t === 'libro') { if (op.v) b.libros[op.id] = op.v; else delete b.libros[op.id]; }
    if (op.t === 'dia') { if (op.v) b.dias[op.id] = op.v; else delete b.dias[op.id]; }
    if (op.t === 'metas') b.metas = op.v;
    return b;
  };
  const vista = () => cola.reduce(aplicar, { libros: { ...base.libros }, dias: { ...base.dias }, metas: { ...base.metas } });
  const poner = e => { estado = e; avisar(); };

  async function cambiar(op) {
    op.n = Date.now() * 1000 + (n++ % 1000);
    const nueva = [...cola.filter(o => !(o.t === op.t && o.id === op.id)), op];
    await escribir('cola', nueva); cola = nueva; avisar();
    clearTimeout(reloj); reloj = setTimeout(sincronizar, 500);
  }
  async function pedir(cuerpo, c = con) {
    const corte = new AbortController(), t = setTimeout(() => corte.abort(), 40000);
    try {
      const r = await fetch(c.url, { method: 'POST', body: JSON.stringify({ clave: c.clave, ...cuerpo }), redirect: 'follow', signal: corte.signal });
      const j = await r.json(); if (!j.ok) throw Object.assign(Error(j.error || 'error'), { codigo: j.error }); return j;
    } finally { clearTimeout(t); }
  }
  function sincronizar() { return activo ??= vuelta().finally(() => { activo = null; }); }
  async function vuelta() {
    if (!con) return poner('local');
    if (!navigator.onLine) return poner('sin-red');
    poner('sincronizando');
    try {
      const mandados = cola.slice(), r = await pedir({ accion: 'sincronizar', cambios: mandados }), hechos = new Set(mandados.map(o => o.n));
      base = { libros: r.libros, dias: r.dias, metas: r.metas }; cola = cola.filter(o => !hechos.has(o.n));
      await escribir('base', base); await escribir('cola', cola);
      espera = 0; poner('al-dia'); traerFotos();
      if (cola.length) { clearTimeout(reloj); reloj = setTimeout(sincronizar, 300); }
    } catch (e) {
      console.error(e); poner(e.codigo === 'clave' ? 'clave' : navigator.onLine ? 'error' : 'sin-red');
      if (e.codigo !== 'clave') { espera = Math.min(300, (espera || 5) * 2); clearTimeout(reloj); reloj = setTimeout(sincronizar, espera * 1000); }
    }
  }
  // Fotos tomadas por la persona: van aparte para que sincronizar siga siendo ligero.
  let bajando = false;
  async function traerFotos() {
    if (bajando) return; bajando = true;
    try {
      const v = vista();
      for (const b of Object.values(v.libros)) {
        const id = (b.cover || '').startsWith('foto:') && b.cover.slice(5); if (!id) continue;
        if (!fotos[id]) { const g = await leer('foto:' + id); if (g) { fotos[id] = g; avisar(); } }
        if (!fotos[id] && con) { const r = await pedir({ accion: 'foto', id }); if (/^data:image\/jpeg;base64,/.test(r.foto || '')) { fotos[id] = r.foto; await escribir('foto:' + id, r.foto); avisar(); } }
      }
    } catch (e) { console.error(e); } finally { bajando = false; }
  }
  async function guardarFoto(id, data) { await escribir('foto:' + id, data); fotos[id] = data; await cambiar({ t: 'foto', id, v: data }); }

  const urlValida = u => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u);
  async function conectar(url, clave) {
    const c = { url: url.trim(), clave: clave.trim() };
    if (!urlValida(c.url)) throw Error('El enlace debe empezar con https://script.google.com/macros/s/ y terminar en /exec.');
    if (!c.clave) throw Error('Falta la clave.');
    try { await pedir({ accion: 'probar' }, c); }
    catch (e) { console.error(e); throw Error(e.codigo === 'clave' ? 'La clave no coincide. Cópiala otra vez desde tu hoja.' : 'No hubo respuesta de tu hoja. Revisa el enlace y que la implementación permita acceso a «Cualquier usuario».'); }
    await escribir('conexion', c); con = c; await sincronizar();
  }
  async function iniciar(fn) {
    const [b, c, k] = await Promise.all([leer('base'), leer('cola'), leer('conexion')]);
    if (b) base = b; if (c) cola = c; if (k) con = k; avisar = fn; avisar(); traerFotos(); sincronizar();
    addEventListener('online', sincronizar); addEventListener('offline', () => poner(con ? 'sin-red' : 'local'));
    document.addEventListener('visibilitychange', () => { if (!document.hidden) sincronizar(); });
    setInterval(() => { if (!document.hidden) sincronizar(); }, 90000);
    navigator.storage?.persist?.().catch(() => {});
  }
  return { iniciar, vista, cambiar, conectar, sincronizar, guardarFoto, foto: id => fotos[id], estado: () => estado, pendientes: () => cola.length, conectada: () => !!con, conexion: () => con };
})();
