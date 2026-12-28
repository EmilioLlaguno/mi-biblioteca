// Búsqueda de ediciones, sinopsis y portadas. Open Library es la fuente principal; Google Books y Wikipedia completan.
const Buscar = (() => {
  const json = async (u, s) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 15000), f = () => c.abort(); s?.addEventListener('abort', f); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(t); s?.removeEventListener('abort', f); } };
  const OL = 'https://openlibrary.org', nz = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const gCover = i => `https://books.google.com/books/content?vid=ISBN${i}&printsec=frontcover&img=1&zoom=1&fife=w500`, oCover = (id, t = 'L') => `https://covers.openlibrary.org/b/id/${id}-${t}.jpg`;
  // Cuando Google no tiene la portada responde un aviso gris de 128 o 300x506 pixeles: se descarta.
  const probar = u => new Promise(ok => { const i = new Image(), t = setTimeout(() => ok(null), 12000), fin = v => { clearTimeout(t); ok(v); }; i.referrerPolicy = 'no-referrer'; i.onload = () => { const w = i.naturalWidth, h = i.naturalHeight; fin(w < 90 || w === 128 || (w === 300 && h === 506) || h / w < 1.1 || h / w > 2.1 ? null : u); }; i.onerror = () => fin(null); i.src = u; });
  const GEN = [[/science fiction|ciencia ficci/i, 'Ciencia ficción'], [/fantas/i, 'Fantasía'], [/detective|mystery|misterio|crime|thriller|suspense|polic/i, 'Misterio'], [/biograph|biograf|memoir|autobiog/i, 'Biografía'], [/short stories|cuentos/i, 'Cuentos'], [/poetry|poes/i, 'Poesía'], [/graphic novel|comic|historieta/i, 'Cómic'], [/self-help|autoayuda|success/i, 'Desarrollo personal'], [/business|economics|negocios|econom/i, 'Negocios'], [/philosoph|filosof/i, 'Filosofía'], [/psycholog|psicolog/i, 'Psicología'], [/juvenile|children|infantil/i, 'Infantil'], [/essay|ensayo/i, 'Ensayo'], [/fiction|novela|roman/i, 'Novela'], [/history|historia/i, 'Historia'], [/science|ciencia/i, 'Ciencia']];
  const genero = l => { const n = GEN.map(g => (l || []).filter(x => g[0].test(x)).length), m = Math.max(0, ...n); return m ? GEN[n.indexOf(m)][1] : ''; };
  // Google Libros responde solo como script; por eso se consulta desde un marco aislado.
  let marco, num = 0; const espera = new Map();
  addEventListener('message', e => { if (!marco || e.source !== marco.f.contentWindow) return; if (e.data?.listo) marco.ok(); else { espera.get(e.data?.n)?.(e.data.d); espera.delete(e.data?.n); } });
  async function google(ruta) {
    if (!marco) { const f = document.createElement('iframe'); f.hidden = true; f.setAttribute('sandbox', 'allow-scripts'); f.title = 'Google Libros'; let ok; const p = new Promise(r => ok = r); marco = { f, ok, p }; f.src = 'puente.html'; document.body.append(f); }
    const tope = ms => new Promise((_, no) => setTimeout(() => no(Error('sin respuesta')), ms));
    await Promise.race([marco.p, tope(8000)]).catch(x => { marco?.f.remove(); marco = null; throw x; });
    const n = ++num, d = await Promise.race([new Promise(ok => { espera.set(n, ok); marco.f.contentWindow.postMessage({ n, url: 'https://books.google.com/books/feeds/volumes' + ruta }, '*'); }), tope(12000)]).finally(() => espera.delete(n));
    if (!d) throw Error('Google Libros no respondió'); return d;
  }
  const v1 = (x, k) => String(x['dc$' + k]?.[0]?.$t || ''), texto = t => { const d = new DOMParser().parseFromString(String(t).replace(/<|&lt;/g, ' $&'), 'text/html').body.textContent || ''; return /&\w+;|&#\d+;/.test(d) ? new DOMParser().parseFromString(d, 'text/html').body.textContent : d; };
  const volumen = x => ({ gid: String(x.id?.$t || '').split('/').pop(), title: texto(v1(x, 'title')), author: (x.dc$creator || []).slice(0, 2).map(c => texto(String(c.$t))).join(', '), publisher: texto(v1(x, 'publisher')), year: +v1(x, 'date').slice(0, 4) || null, pages: +(x.dc$format || []).map(f => String(f.$t).match(/^(\d+) pages/)?.[1]).find(Boolean) || null, isbn: (x.dc$identifier || []).map(i => String(i.$t).match(/^ISBN:(\d{13})$/)?.[1]).find(Boolean) || '', temas: (x.dc$subject || []).map(t => String(t.$t)), lang: v1(x, 'language'), corta: texto(v1(x, 'description')) });
  const volumenes = async q => ((await google('?lr=es&max-results=10&q=' + encodeURIComponent(q))).feed?.entry || []).map(volumen);
  const limpia = t => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_]{1,3}|\[\d+\]|\(\[.*$/gs, '').replace(/\s+/g, ' ').trim();
  const corta = t => { t = limpia(t); if (t.length <= 900) return t; const k = t.lastIndexOf('. ', 900); return t.slice(0, k > 200 ? k + 1 : 900); };
  // ¿Está en español? Compara palabras muy comunes que distinguen cada idioma.
  const LEN = ['el los las una del con por su y es en un lo más pero', 'the of and to in is that with his her for', 'le les des une est et du dans qui au', 'o os uma um não do da em e com seu na no', 'il gli della di che è una per con sono', 'els amb una dels és i en per del'].map(l => new Set(l.split(' ')));
  const esp = t => { const p = String(t).toLowerCase().match(/\p{L}+/gu) || [], n = LEN.map(l => p.filter(w => l.has(w)).length); return n[0] > 0 && n.slice(1).every(x => x < n[0]); };

  async function ediciones(q, s) {
    const isbn = q.replace(/[\s-]/g, ''), es13 = /^(\d{13}|\d{9}[\dXx])$/.test(isbn), out = [];
    const [ol, gb] = await Promise.allSettled([
      json(`${OL}/search.json?q=${encodeURIComponent(es13 ? 'isbn:' + isbn : q)}&lang=es&limit=8&fields=key,title,author_name,edition_count,subject`, s),
      volumenes(es13 ? 'isbn:' + isbn : q)]);
    if (s?.aborted) throw Error('cancelado');
    if (ol.status === 'rejected' && gb.status === 'rejected') throw ol.reason;
    const docs = ol.value?.docs || [], max = Math.max(1, ...docs.map(d => d.edition_count || 1)), obras = docs.filter(d => d.author_name?.length && (es13 || (d.edition_count || 1) >= max / 12)).slice(0, 3);
    const eds = await Promise.allSettled(obras.map(d => json(`${OL}${d.key}/editions.json?limit=200`, s)));
    eds.forEach((r, k) => { for (const e of r.value?.entries || []) {
      const i = e.isbn_13?.[0] || e.isbn_10?.[0] || '', lang = (e.languages || []).map(l => l.key).join(), cov = (e.covers || []).find(c => c > 0), exacta = es13 && [...(e.isbn_13 || []), ...(e.isbn_10 || [])].includes(isbn);
      if (!e.title) continue;
      out.push({ obra: obras[k].key, title: e.title, author: obras[k].author_name.slice(0, 2).join(', '), publisher: e.publishers?.[0] || '', year: +(String(e.publish_date || '').match(/\d{4}/)?.[0]) || null, pages: e.number_of_pages > 0 ? e.number_of_pages : null, isbn: i, genre: genero(obras[k].subject), format: /audio/i.test(e.physical_format) ? 'Audiolibro' : /ebook|electronic|kindle/i.test(e.physical_format) ? 'Digital' : 'Papel', cover: cov ? oCover(cov) : '', mini: cov ? oCover(cov, 'M') : '', p: (exacta ? 100 : 0) + (/spa/.test(lang) ? 12 : lang ? 0 : nz(e.title) === nz(obras[k].title) ? 6 : 2) - k * 4 + (e.number_of_pages ? 4 : 0) + (cov ? 3 : 0) + (i ? 1 : 0) + (/createspace|independent/i.test(e.publishers?.[0]) ? -9 : 0) });
    } });
    const pal = nz(q).split(' ').filter(w => w.length > 2);
    for (const v of gb.value || []) { const t = nz(v.title + ' ' + v.author + ' ' + v.publisher); if (!v.title || !v.author || (!es13 && !pal.every(w => t.includes(w)))) continue; out.push({ gid: v.gid, title: v.title, author: v.author, publisher: v.publisher, year: v.year, pages: v.pages, isbn: v.isbn || (es13 ? isbn : ''), genre: genero(v.temas), format: 'Papel', cover: '', mini: '', p: 7 + (v.pages ? 4 : -4) + (v.publisher ? 2 : -3) + (es13 ? 95 : 0) }); }
    const vistos = new Set();
    return out.sort((a, b) => b.p - a.p).filter(e => { const k = nz(e.title) + nz(e.publisher) + (e.pages || ''); return !vistos.has(k) && vistos.add(k); }).slice(0, 8);
  }
  // Quita avisos de editorial del inicio («ENGLISH DESCRIPTION …») y se queda con la parte en español.
  const sinAviso = t => { const m = t.match(/DESCRIPCI[ÓO]N EN ESPA[ÑN]OL:?\s*/i); return m ? t.slice(m.index + m[0].length) : t; };
  async function deGoogle(e) {
    const ti = nz(e.title.split(/[:(\/]/)[0]), ap = nz(e.author.split(',')[0]).split(' ').pop(), isbn = String(e.isbn || '').replace(/\D/g, '');
    const dos = await Promise.allSettled([volumenes(`intitle:"${ti}" ${ap && 'inauthor:' + ap}`), volumenes(`${ti} ${ap}`)]);
    if (dos.every(x => x.status === 'rejected')) throw dos[0].reason;
    const ids = new Set(), l = dos.flatMap(x => x.value || []).filter(v => !ids.has(v.gid) && ids.add(v.gid) && v.corta && (!/gr[aá]fic|graphic|resumen|summary|gu[ií]a de/i.test(v.title) || /gr[aá]fic|resumen|gu[ií]a/i.test(e.title)) && (nz(v.title) === ti || nz(v.title).startsWith(ti + ' ') || nz(v.title.split(/[:(\/]/)[0]) === ti) && (!ap || nz(v.author).includes(ap)));
    l.sort((a, b) => (b.gid === e.gid) - (a.gid === e.gid) || (!!isbn && b.isbn === isbn) - (!!isbn && a.isbn === isbn) || esp(b.corta) - esp(a.corta) || b.corta.length - a.corta.length);
    const t = await Promise.all(l.slice(0, 6).map(v => google('/' + v.gid).then(d => limpia(sinAviso(texto(v1(d.entry, 'description')))), () => v.corta)));
    return t.filter(x => x.length > 80);
  }
  async function deOpenLibrary(e) {
    let k = e.obra; if (!k) { const d = (await json(`${OL}/search.json?q=${encodeURIComponent(e.title + ' ' + e.author)}&limit=3&fields=key,title,edition_count`)).docs || []; k = d.sort((a, b) => (b.edition_count || 0) - (a.edition_count || 0))[0]?.key; }
    if (!k) return []; const w = await json(OL + k + '.json'), d = limpia(w.description?.value || w.description); return d.length > 80 ? [d] : [];
  }
  async function deWikipedia(e) {
    const r = await json('https://es.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=4&prop=extracts&exintro=1&explaintext=1&exlimit=4&gsrsearch=' + encodeURIComponent(e.title + ' ' + e.author + ' libro')), ap = nz(e.author.split(',')[0]).split(' ').pop();
    return Object.values(r.query?.pages || {}).filter(p => [p.title, p.title.split(/[:(]/)[0]].some(x => nz(x) === nz(e.title)) && nz(p.extract).includes(ap)).map(p => limpia(p.extract) + ' (Wikipedia)');
  }
  // Devuelve la sinopsis en español; si no existe, la que haya en otro idioma. '' si no hay ninguna.
  async function sinopsis(e) {
    e = { ...e, title: e.title || '', author: e.author || '' }; if (!e.title) return '';
    const r = await Promise.allSettled([deGoogle(e), deOpenLibrary(e), deWikipedia(e)]), [g, o, w] = r.map(x => x.value || []);
    if (!g.length && !o.length && !w.length && r.some(x => x.status === 'rejected')) throw Error('sin conexión');
    const es = o.find(t => esp(t) && t.length > 180); if (es) return corta(es);
    // Entre las de Google gana la que cuenta de qué va el libro: larga, en español, parecida a las demás y sin hablar de la edición ni abrir con una cita.
    const pal = t => new Set(nz(t).split(' ').filter(x => x.length > 5)), P = g.map(pal), ti = nz(e.title);
    const nota = (t, k) => (esp(t) ? 20 : 0) + Math.min(6, t.length / 100) + Math.min(6, P.reduce((s, p, j) => s + (j === k ? 0 : [...p].filter(x => P[k].has(x)).length / Math.max(8, p.size) * 6), 0)) + (nz(t).includes(ti) ? 2 : 0) - (/^["«“'‘]/.test(t) ? 4 : 0) - (/esta edici[oó]n|las ediciones|diseño|adaptaci[oó]n gr|ilustra|ENGLISH|esta gu[ií]a|resumen/i.test(t) ? 5 : 0) + (/novela|historia|narra|cuenta|libro/i.test(t) ? 1 : 0);
    const orden = g.map((t, k) => [nota(t, k), t]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
    return corta([orden[0], ...w, ...o].filter(Boolean).find(t => esp(t) && t.length > 180) || orden.find(esp) || o.find(esp) || orden[0] || o[0] || '');
  }
  async function portadas(b) {
    // Cada edición tiene varias fuentes posibles: se usa la primera que de verdad tenga imagen.
    const c = [], i = String(b.isbn || '').replace(/[^\dXx]/g, ''), oIsbn = x => `https://covers.openlibrary.org/b/isbn/${x}-L.jpg?default=false`;
    if (i.length === 13 || i.length === 10) c.push({ urls: [gCover(i), oIsbn(i)], label: 'Tu edición' });
    const pub = nz(b.publisher), l = await ediciones([b.title, b.author].filter(Boolean).join(' ')).catch(e => { if (!c.length) throw e; return []; });
    l.sort((x, y) => (pub && nz(y.publisher).includes(pub) ? 1 : 0) - (pub && nz(x.publisher).includes(pub) ? 1 : 0));
    for (const e of l) if (!i || e.isbn !== i || e.cover) c.push({ urls: [e.cover, e.isbn && gCover(e.isbn)].filter(Boolean), label: e.isbn && e.isbn === i ? 'Tu edición' : [e.publisher, e.year].filter(Boolean).join(', ') || 'Otra edición' });
    const ok = await Promise.all(c.map(async x => { for (const u of x.urls) if (await probar(u)) return { url: u, label: x.label }; })), vistos = new Set();
    return ok.filter(x => x && !vistos.has(x.url) && vistos.add(x.url)).slice(0, 6);
  }
  return { ediciones, sinopsis, portadas, enEspanol: esp };
})();
