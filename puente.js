// Corre dentro de un marco aislado (sandbox): lo que responde Google Libros no puede ver la biblioteca ni la clave.
addEventListener('message', e => {
  if (e.source !== parent) return;
  const { n, url } = e.data || {}; if (!/^https:\/\/books\.google\.com\/books\/feeds\/volumes[?\/]/.test(url || '')) return;
  const f = 'r' + n, s = document.createElement('script'), fin = d => { delete window[f]; s.remove(); parent.postMessage({ n, d }, '*'); };
  window[f] = fin; s.onerror = () => fin(null); s.src = url + (url.includes('?') ? '&' : '?') + 'alt=json-in-script&callback=' + f; document.head.append(s);
});
parent.postMessage({ listo: 1 }, '*');
