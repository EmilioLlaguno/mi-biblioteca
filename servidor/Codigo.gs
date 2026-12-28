// Mi biblioteca: este código vive dentro de tu hoja de Google y guarda lo que envía la app.
// 1) Ejecuta "instalar" una vez. 2) Implementar > Nueva implementación > Aplicación web
//    Ejecutar como: Yo. Quién tiene acceso: Cualquier usuario. 3) Copia el enlace /exec.
// Solo quien tenga la clave puede leer o cambiar tus datos. No la compartas.

const HOJAS = {
  Dias: ['Fecha', 'Marcado desde'],
  Libros: ['ID', 'Título', 'Autor', 'Estado', 'Páginas', 'Inicio', 'Fin', 'Calificación', 'Género', 'Editorial', 'Datos (no editar)'],
  Metas: ['Metas (no editar)'],
  Fotos: ['ID', 'Imagen (no editar)'],
};
const ESTADOS = { reading: 'Leyendo', done: 'Terminado', next: 'Por leer', drop: 'Abandonado' };

function instalar() {
  const ss = SpreadsheetApp.getActive();
  Object.keys(HOJAS).forEach(n => hoja_(ss, n));
  const p = PropertiesService.getScriptProperties();
  p.setProperty('HOJA', ss.getId());
  if (!p.getProperty('CLAVE')) p.setProperty('CLAVE', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  Logger.log('Tu clave: ' + p.getProperty('CLAVE'));
}
function onOpen() { SpreadsheetApp.getUi().createMenu('Mi biblioteca').addItem('Ver mi clave', 'verClave').addToUi(); }
function verClave() { instalar(); SpreadsheetApp.getUi().alert('Tu clave', PropertiesService.getScriptProperties().getProperty('CLAVE'), SpreadsheetApp.getUi().ButtonSet.OK); }

function doGet() { return salida_({ ok: true, app: 'Mi biblioteca' }); }
function doPost(e) {
  try {
    const p = PropertiesService.getScriptProperties(), q = JSON.parse(e.postData.contents), clave = p.getProperty('CLAVE');
    if (!clave || q.clave !== clave) return salida_({ ok: false, error: 'clave' });
    if (q.accion === 'probar') return salida_({ ok: true });
    const ss = SpreadsheetApp.openById(p.getProperty('HOJA'));
    if (q.accion === 'foto') { const f = filas_(ss, 'Fotos').find(r => r[0] === String(q.id)); return salida_({ ok: true, foto: f ? f[1] : null }); }
    if (q.accion !== 'sincronizar') return salida_({ ok: false, error: 'accion' });
    const candado = LockService.getScriptLock(); candado.waitLock(25000);
    try { (q.cambios || []).forEach(c => aplicar_(ss, c)); SpreadsheetApp.flush(); return salida_(Object.assign({ ok: true }, todo_(ss))); }
    finally { candado.releaseLock(); }
  } catch (x) { console.error(x); return salida_({ ok: false, error: 'servidor' }); }
}
function salida_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function hoja_(ss, n) {
  let h = ss.getSheetByName(n);
  if (!h) { h = ss.insertSheet(n); h.getRange(1, 1, h.getMaxRows(), HOJAS[n].length).setNumberFormat('@'); h.getRange(1, 1, 1, HOJAS[n].length).setValues([HOJAS[n]]).setFontWeight('bold'); h.setFrozenRows(1); }
  return h;
}
function filas_(ss, n) { const h = hoja_(ss, n), u = h.getLastRow(); return u < 2 ? [] : h.getRange(2, 1, u - 1, HOJAS[n].length).getValues(); }
function fecha_(ss, v) { if (v instanceof Date) return Utilities.formatDate(v, ss.getSpreadsheetTimeZone(), 'yyyy-MM-dd'); const m = String(v).trim().match(/^\d{4}-\d{2}-\d{2}/); return m ? m[0] : ''; }
function texto_(v) { const s = v === null || v === undefined ? '' : String(v); return /^[=+\-@']/.test(s) ? "'" + s : s; }   // nunca como fórmula
function poner_(ss, n, id, fila) {
  const h = hoja_(ss, n), i = filas_(ss, n).findIndex(r => String(r[0]) === id);
  if (!fila) { if (i >= 0) h.deleteRow(i + 2); return; }
  const r = h.getRange(i >= 0 ? i + 2 : h.getLastRow() + 1, 1, 1, fila.length); r.setNumberFormat('@'); r.setValues([fila]);
}
function aplicar_(ss, c) {
  const id = String(c.id || '');
  if (c.t === 'dia' && /^\d{4}-\d{2}-\d{2}$/.test(id)) {
    const h = hoja_(ss, 'Dias'), f = filas_(ss, 'Dias'), hay = f.some(r => fecha_(ss, r[0]) === id);
    if (c.v && !hay) { const r = h.getRange(h.getLastRow() + 1, 1, 1, 2); r.setNumberFormat('@'); r.setValues([[id, texto_(c.v.src || 'App')]]); }
    if (!c.v) for (let i = f.length - 1; i >= 0; i--) if (fecha_(ss, f[i][0]) === id) h.deleteRow(i + 2);
  }
  if (c.t === 'libro' && /^[\w-]{1,60}$/.test(id)) {
    const b = c.v, d = b && JSON.stringify(b);
    if (d && d.length > 49000) throw Error('libro demasiado grande');
    poner_(ss, 'Libros', id, b && [id, texto_(b.title), texto_(b.author), ESTADOS[b.status] || '', texto_(b.pages), texto_(b.start), texto_(b.end), texto_(b.rating), texto_(b.genre), texto_(b.publisher), d]);
  }
  if (c.t === 'metas') { const h = hoja_(ss, 'Metas'); h.getRange(2, 1).setNumberFormat('@').setValue(JSON.stringify(c.v || {})); }
  if (c.t === 'foto' && /^[\w-]{1,60}$/.test(id) && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(c.v || '') && c.v.length < 49000) poner_(ss, 'Fotos', id, [id, c.v]);
}
function todo_(ss) {
  const libros = {}, dias = {}; let metas = {};
  filas_(ss, 'Libros').forEach(r => { try { if (r[0]) libros[r[0]] = JSON.parse(r[10]); } catch (x) { console.error('Fila de libro ilegible: ' + r[0]); } });
  filas_(ss, 'Dias').forEach(r => { const d = fecha_(ss, r[0]); if (d && !dias[d]) dias[d] = { src: String(r[1] || '') }; });
  try { metas = JSON.parse((filas_(ss, 'Metas')[0] || ['{}'])[0] || '{}'); } catch (x) {}
  return { libros, dias, metas };
}
