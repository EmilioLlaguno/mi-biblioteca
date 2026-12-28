// Búsqueda de ediciones, sinopsis y portadas. Open Library es la fuente principal; Google Books y Wikipedia completan.
const Buscar = (() => {
  const json = async (u, s) => { const c = new AbortController(), t = setTimeout(() => c.abort(), 15000), f = () => c.abort(); s?.addEventListener('abort', f); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(t); s?.removeEventListener('abort', f); } };
  const OL = 'https://openlibrary.org', nz = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const gCover = i => `https://books.google.com/books/content?vid=ISBN${i}&printsec=frontcover&img=1&zoom=1&fife=w500`, oCover = (id, t = 'L') => `https://covers.openlibrary.org/b/id/${id}-${t}.jpg`;
  // Cuando Google no tiene la portada responde un aviso gris de 128 o 300x506 pixeles: se descarta.
  const probar = u => new Promise(ok => { const i = new Image(), t = setTimeout(() => ok(null), 12000), fin = v => { clearTimeout(t); ok(v); }; i.referrerPolicy = 'no-referrer'; i.onload = () => { const w = i.naturalWidth, h = i.naturalHeight; fin(w < 90 || w === 128 || (w === 300 && h === 506) || h / w < 1.1 || h / w > 2.1 ? null : u); }; i.onerror = () => fin(null); i.src = u; });
  const GEN = [[/science fiction|ciencia ficci/i, 'Ciencia ficción'], [/fantas/i, 'Fantasía'], [/detective|mystery|misterio|crime|thriller|suspense|polic/i, 'Misterio'], [/biograph|biograf|memoir|autobiog/i, 'Biografía'], [/short stories|cuentos/i, 'Cuentos'], [/poetry|poes/i, 'Poesía'], [/graphic novel|comic|historieta/i, 'Cómic'], [/self-help|autoayuda|success/i, 'Desarrollo personal'], [/business|economics|negocios|econom/i, 'Negocios'], [/philosoph|filosof/i, 'Filosofía'], [/psycholog|psicolog/i, 'Psicología'], [/juvenile|children|infantil/i, 'Infantil'], [/essay|ensayo/i, 'Ensayo'], [/fiction|novela|roman/i, 'Novela'], [/history|historia/i, 'Historia'], [/science|ciencia/i, 'Ciencia']];
  const genero = l => { const n = GEN.map(g => (l || []).filter(x => g[0].test(x)).length), m = Math.max(0, ...n); return m ? GEN[n.indexOf(m)][1] : ''; };
  const limpia = t => String(t || '').replace(/<[^>]+>/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_]{1,3}|\[\d+\]|\(\[.*$/gs, '').replace(/\s+/g, ' ').trim();
  const corta = t => { t = limpia(t); if (t.length <= 700) return t; const k = t.lastIndexOf('. ', 700); return t.slice(0, k > 200 ? k + 1 : 700); };
  const esp = t => (` ${nz(t)} `.match(/ (de|la|el|que|los|las|una|en|y) /g) || []).length > (` ${nz(t)} `.match(/ (the|of|and|to|a|in|is) /g) || []).length;

  async function ediciones(q, s) {
    const isbn = q.replace(/[\s-]/g, ''), es13 = /^(\d{13}|\d{9}[\dXx])$/.test(isbn), out = [];
    const [ol, gb] = await Promise.allSettled([
      json(`${OL}/search.json?q=${encodeURIComponent(es13 ? 'isbn:' + isbn : q)}&lang=es&limit=8&fields=key,title,author_name,edition_count,subject`, s),
      json(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(es13 ? 'isbn:' + isbn : q)}&langRestrict=es&printType=books&maxResults=10`, s)]);
    if (s?.aborted) throw Error('cancelado');
    if (ol.status === 'rejected' && gb.status === 'rejected') throw ol.reason;
    const docs = ol.value?.docs || [], max = Math.max(1, ...docs.map(d => d.edition_count || 1)), obras = docs.filter(d => d.author_name?.length && (es13 || (d.edition_count || 1) >= max / 12)).slice(0, 3);
    const eds = await Promise.allSettled(obras.map(d => json(`${OL}${d.key}/editions.json?limit=200`, s)));
    eds.forEach((r, k) => { for (const e of r.value?.entries || []) {
      const i = e.isbn_13?.[0] || e.isbn_10?.[0] || '', lang = (e.languages || []).map(l => l.key).join(), cov = (e.covers || []).find(c => c > 0), exacta = es13 && [...(e.isbn_13 || []), ...(e.isbn_10 || [])].includes(isbn);
      if (!e.title) continue;
      out.push({ obra: obras[k].key, title: e.title, author: obras[k].author_name.slice(0, 2).join(', '), publisher: e.publishers?.[0] || '', year: +(String(e.publish_date || '').match(/\d{4}/)?.[0]) || null, pages: e.number_of_pages > 0 ? e.number_of_pages : null, isbn: i, genre: genero(obras[k].subject), format: /audio/i.test(e.physical_format) ? 'Audiolibro' : /ebook|electronic|kindle/i.test(e.physical_format) ? 'Digital' : 'Papel', cover: cov ? oCover(cov) : '', mini: cov ? oCover(cov, 'M') : '', p: (exacta ? 100 : 0) + (/spa/.test(lang) ? 12 : lang ? 0 : nz(e.title) === nz(obras[k].title) ? 6 : 2) - k * 4 + (e.number_of_pages ? 4 : 0) + (cov ? 3 : 0) + (i ? 1 : 0) + (/createspace|independent/i.test(e.publishers?.[0]) ? -9 : 0) });
    } });
    for (const v of gb.value?.items || []) { const x = v.volumeInfo || {}, i = x.industryIdentifiers?.find(t => t.type === 'ISBN_13')?.identifier || ''; if (!x.title) continue; out.push({ title: x.title, author: (x.authors || []).join(', '), publisher: x.publisher || '', year: +String(x.publishedDate || '').slice(0, 4) || null, pages: x.pageCount || null, isbn: i, genre: genero(x.categories), format: v.saleInfo?.isEbook ? 'Digital' : 'Papel', synopsis: corta(x.description), cover: '', mini: '', p: 9 + (x.pageCount ? 4 : 0) + (x.description ? 2 : 0) + (i === isbn ? 100 : 0) }); }
    const vistos = new Set();
    return out.sort((a, b) => b.p - a.p).filter(e => { const k = nz(e.title) + nz(e.publisher) + (e.pages || ''); return !vistos.has(k) && vistos.add(k); }).slice(0, 8);
  }
  async function sinopsis(e) {
    if (e.synopsis) return e.synopsis;
    if (e.obra) try { const w = await json(OL + e.obra + '.json'), d = w.description?.value || w.description; if (d && esp(d)) return corta(d); } catch {}
    try {
      const r = await json('https://es.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=4&prop=extracts&exintro=1&explaintext=1&exlimit=4&gsrsearch=' + encodeURIComponent(e.title + ' ' + e.author + ' libro')), ap = nz(e.author.split(',')[0]).split(' ').pop();
      const p = Object.values(r.query?.pages || {}).sort((a, b) => a.index - b.index).find(p => { const t = nz(p.title.replace(/\(.*\)/, '')); return t === nz(e.title) && nz(p.extract).includes(ap); });
      if (p) return corta(p.extract) + ' (Wikipedia)';
    } catch {}
    return '';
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
  return { ediciones, sinopsis, portadas };
})();
