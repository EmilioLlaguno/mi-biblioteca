{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const MES='enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(' '),cap=s=>s[0].toUpperCase()+s.slice(1);
const p2=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),dt=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const today=()=>iso(new Date()),add=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)},diff=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
const okd=s=>/^\d{4}-\d\d-\d\d$/.test(s||'');
const fd=s=>okd(s)?dt(s).getDate()+' '+MES[dt(s).getMonth()].slice(0,3)+' '+s.slice(0,4):'Sin fecha',N=n=>Math.round(n).toLocaleString('es-MX'),pl=(n,a,b)=>N(n)+' '+(n===1?a:b);
const C=[['#f25c54','#2b1026','#ffe3b3'],['#ffd05a','#2b1026','#e0533d'],['#1d6fa5','#ffffff','#9be0f0'],['#f7a8c4','#2b1026','#a01f56'],['#12806f','#ffffff','#ffd05a'],['#f3ead7','#2b1026','#d94f30'],['#22306b','#ffffff','#f7a8c4'],['#e87a2e','#2b1026','#ffe9c7'],['#8a2342','#ffffff','#f7b267'],['#8ccbe0','#142b45','#ffffff'],['#a99be0','#241447','#fff1a8'],['#2c2630','#ffffff','#f25c54']];
const CN=['Coral','Amarillo','Azul','Rosa','Verde','Marfil','Índigo','Naranja','Granate','Celeste','Lila','Negro'];
const hs=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const ci=b=>C[b.color]?+b.color:hs(b.title)%C.length,sty=b=>{const c=C[ci(b)];return`--c:${c[0]};--k:${c[1]};--a:${c[2]}`};
const ART=[a=>`<circle cx="78" cy="112" r="40" fill="${a}"/>`,a=>`<path d="M0 118Q30 98 60 118T120 118V180H0Z" fill="${a}" opacity=".9"/><circle cx="86" cy="88" r="13" fill="${a}"/>`,a=>`<path d="M30 180V120a30 30 0 0 1 60 0V180Z" fill="${a}"/><path d="M46 180V124a14 14 0 0 1 28 0V180Z" fill="#0003"/>`,a=>[0,1,2,3,4].map(i=>`<rect x="${12+i*21}" y="${86+(i*37)%40}" width="12" height="100" fill="${a}"/>`).join(''),a=>`<path d="M0 180L48 92L76 138L92 114L120 160V180Z" fill="${a}"/>`,a=>[0,1,2].map(i=>`<circle cx="60" cy="116" r="${14+i*15}" fill="none" stroke="${a}" stroke-width="6"/>`).join('')];
const curl=b=>b.preview||((b.cover||'').startsWith('foto:')?Datos.foto(b.cover.slice(5)):/^https:\/\/(books\.google\.com|covers\.openlibrary\.org)\//.test(b.cover||'')?b.cover:'');
const cv=(b,tag='button')=>`<${tag} class="cv" style="${sty(b)}" ${tag=='button'?`data-a="open" data-id="${E(b.id)}" aria-label="${E(b.title)}"`:''}><svg viewBox="0 0 120 180" preserveAspectRatio="none" aria-hidden="true">${ART[(hs(b.title)>>>4)%ART.length](C[ci(b)][2])}</svg><b lang="es">${E(b.title)}</b><em>${E(b.author)}</em>${curl(b)?`<img alt="" referrerpolicy="no-referrer" src="${E(curl(b))}">`:''}</${tag}>`;
document.addEventListener('error',e=>{if(e.target.matches?.('.cv img'))e.target.remove()},true);

let real=[],goals={},demo=null,view='biblioteca',look='lomos',met='b',cm=new Date(),ed=null,detail=null,progId=null,blob=null;
cm.setDate(1);
try{look=localStorage.getItem('look')||look}catch{}
let leidos={};const run=()=>{let d=today(),n=0;if(!leidos[d])d=add(d,-1);while(leidos[d]){n++;d=add(d,-1)}return n},cnt2=(a,b)=>Object.keys(leidos).filter(d=>d>=a&&d<=b).length;
const dia=d=>`${['domingo','lunes','martes','miércoles','jueves','viernes','sábado'][dt(d).getDay()]} ${dt(d).getDate()} de ${MES[dt(d).getMonth()]}`;
async function marcar(d,si,de=''){if(d>today())return;if(demo){si?leidos[d]=1:delete leidos[d];render()}else await Datos.cambiar({t:'dia',id:d,v:si?{src:`App ${de}${today().slice(5)} ${p2(new Date().getHours())}:${p2(new Date().getMinutes())}`}:null})}
let rm=null; // mes que se ve en la tarjeta de racha; null: el actual
const mesR=()=>rm||new Date(new Date().getFullYear(),new Date().getMonth(),1);
const celda=(d,T)=>`<button class="${leidos[d]?'on':''}${d===T?' t':''}" data-a="dia" data-v="${d}" ${d>T?'disabled':''} aria-pressed="${!!leidos[d]}" aria-label="${dia(d)}"><u>${dt(d).getDate()}</u></button>`;
function rRacha(){const T=today(),n=run(),o=!!leidos[T],r=mesR(),y=r.getFullYear(),m=r.getMonth(),a=iso(r),z=iso(new Date(y,m+1,0)),k=cnt2(a,z);
  $('racha').innerHTML=`<div><span>Racha de lectura</span><b>${n?pl(n,'día','días'):'Empieza hoy'}</b></div><div class="rm"><div class="rh"><button data-a="rmes" data-v="-1" aria-label="Mes anterior">‹</button><div aria-live="polite"><strong>${cap(MES[m])} ${y}</strong><span>${k?'Leíste '+pl(k,'día','días'):'Sin días marcados'}</span></div><button data-a="rmes" data-v="1" aria-label="Mes siguiente" ${z>=T?'disabled':''}>›</button></div><div class="w7 mes">${[...'LMMJVSD'].map(x=>`<i aria-hidden="true">${x}</i>`).join('')}${'<span></span>'.repeat((dt(a).getDay()+6)%7)}${Array.from({length:+z.slice(8)},(_,i)=>celda(add(a,i),T)).join('')}</div><p>Toca un día para marcar o quitar que leíste.</p></div>${o?'<button data-a="hoy" style="background:#4a1d40;color:#fff">Leído. Deshacer</button>':'<button class="go" data-a="hoy">Hoy sí leí</button>'}`}
const books=()=>demo?demo.books:real,gl=()=>demo?demo.goals:goals,byId=i=>books().find(b=>b.id===i);
const by=s=>books().filter(b=>b.status===s),dn=()=>by('done').filter(b=>okd(b.end));
/* leido: el año, cuando no se sabe la fecha exacta */
const anio=b=>okd(b.end)?b.end.slice(0,4):/^\d{4}$/.test(b.leido||'')?b.leido:'',soloA=()=>by('done').filter(b=>!okd(b.end)&&anio(b)),ter=b=>okd(b.end)?fd(b.end):anio(b)||'Sin fecha';

/* guardar */
const fail=e=>{console.error(e);toast('No se pudo guardar en este dispositivo. Inténtalo de nuevo.')};
const clean=b=>{const o={...b};delete o.id;delete o.preview;for(const k in o)if(o[k]===undefined||o[k]===null||o[k]==='')delete o[k];return o};
async function put(b){
  if(demo){const i=demo.books.findIndex(x=>x.id===b.id);i<0?demo.books.push(b):demo.books[i]=b;render();return}
  await Datos.cambiar({t:'libro',id:b.id,v:clean(b)})}
async function patch(id,o){
  if(demo){Object.assign(byId(id),o);render();return}
  await put({...byId(id),...o})}
async function del(b){
  if(demo){demo.books=demo.books.filter(x=>x.id!==b.id);render()}else await Datos.cambiar({t:'libro',id:b.id,v:null});
  toast('Eliminaste «'+b.title+'».','Deshacer',()=>put(b).catch(fail))}
const EST={local:['Tus libros se guardan solo en este dispositivo.','Conectar'],'sin-red':['Sin conexión. Tus cambios se enviarán cuando vuelva internet.',''],error:['No pude sincronizar. Lo intentaré de nuevo; tus cambios están guardados aquí.','Reintentar'],clave:['Tu hoja no aceptó la clave. Vuelve a conectar.','Conectar']};
function datos(){const v=Datos.vista();real=Object.entries(v.libros).map(([id,b])=>({title:'',author:'',log:{},quotes:[],...b,id}));goals=v.metas;const s=EST[Datos.estado()];$('msg').hidden=!!demo||!s;if(s){$('mst').textContent=s[0];$('mbt').hidden=!s[1];$('mbt').textContent=s[1]}if(!demo){leidos=v.dias;render()}}
let tt;function toast(m,l,fn){const t=$('toast');t.textContent=m;if(l){const b=document.createElement('button');b.textContent=l;b.onclick=()=>{t.hidden=true;fn()};t.append(b)}t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,l?8000:4500)}

/* biblioteca */
const spine=b=>{const w=Math.max(32,Math.min(66,(b.pages||260)/10)),h=146+hs(b.title+'h')%54;return`<button class="spn" style="width:${w}px;${sty(b)}" data-a="open" data-id="${E(b.id)}" aria-label="${E(b.title+', '+(b.author||''))}" title="${E(b.title)}"><i style="height:${h}px"><u>${E(b.title)}</u></i></button>`};
const shelf=l=>`<div class="shelf">${l.map(b=>look=='lomos'?spine(b):`<button class="cs" data-a="open" data-id="${E(b.id)}" aria-label="${E(b.title)}">${cv(b,'span')}</button>`).join('')}</div>`;
let fo=null; // origen elegido en el filtro; null: todos, '': sin indicar
function rLib(){rRacha();
  const now=by('reading').sort((a,b)=>(b.start||'').localeCompare(a.start||''));
  $('nowbox').hidden=!books().length;
  $('now').innerHTML=now.map(b=>{const pc=b.pages?Math.min(100,Math.round((b.page||0)/b.pages*100)):0,ds=okd(b.start)?diff(b.start,today()):-1;return`<div class="nw">${cv(b)}<div><h3>${E(b.title)}</h3><p class="mut">${E(b.author)}</p><div class="pb"><i style="width:${pc}%"></i></div><p class="sm">${b.pages?`Página ${N(b.page||0)} de ${N(b.pages)}, ${pc}%`:`Página ${N(b.page||0)}`}${ds>=0?`<br><span class="mut">Lo empezaste ${ds?ds===1?'ayer':`hace ${ds} días`:'hoy'}</span>`:''}</p>${planTxt(b)?`<p class="plan">${planTxt(b)}</p>`:''}<div class="row"><button class="go" data-a="prog" data-id="${E(b.id)}">Avance</button><button class="alt" data-a="finish" data-id="${E(b.id)}">Lo terminé</button></div></div></div>`}).join('')||'<p class="mut">No tienes ningún libro empezado. Elige uno de tu lista por leer o agrega uno nuevo.</p>';
  const gs=[...new Set(books().map(b=>b.genre).filter(Boolean))].sort(),g=$('fg').value;
  $('fg').innerHTML='<option value="">Todos los géneros</option>'+gs.map(x=>`<option${x===g?' selected':''}>${E(x)}</option>`).join('');$('gl').innerHTML=gs.map(x=>`<option value="${E(x)}">`).join('');
  document.querySelectorAll('#seg1 button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===look));
  $('ctl').hidden=$('fo').hidden=!books().length;
  const nz=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),q=nz($('q').value.trim()),hit0=b=>nz(b.title+' '+b.author).includes(q)&&(!$('fg').value||b.genre===$('fg').value),hit=b=>hit0(b)&&(fo===null||(ORI[b.origen]?b.origen:'')===fo);
  if(!books().length){$('shelves').innerHTML=`<div class="void"><h2>Tu primer estante está listo</h2><p class="mut">Agrega el libro que estás leyendo hoy, o los que ya terminaste, aunque no recuerdes cuándo. Cada uno ocupará su lugar en la estantería.</p><div class="row"><button class="go" data-a="new">Agregar mi primer libro</button><button data-a="demo" style="background:#6d3560;color:#fff">Ver con libros de ejemplo</button></div></div><div class="shelf" aria-hidden="true">${[40,58,34,48,62,36,44,54,33,50].map((w,i)=>`<span class="spn" style="width:${w}px;margin-bottom:16px"><i style="height:${150+i*37%50}px;background:#5d2a51"></i></span>`).join('')}</div>`;return}
  const S=[...by('done'),...by('drop')],nO=k=>S.filter(b=>hit0(b)&&(ORI[b.origen]?b.origen:'')===k).length;if(fo===''&&!S.some(b=>!ORI[b.origen]))fo=null;
  $('fo').innerHTML=[['*','Todos',S.filter(hit0).length],...Object.keys(ORI).map(k=>[k,ORI[k][2]+ORI[k][0],nO(k)]),...(S.some(b=>!ORI[b.origen])?[['','Sin indicar',nO('')]]:[])].map(([k,t,n])=>`<button data-a="fori" data-v="${k}" aria-pressed="${(fo??'*')===k}">${t} <b>${n}</b></button>`).join('');
  const L=by('done').filter(hit).sort((a,b)=>(b.end||anio(b)).localeCompare(a.end||anio(a))),ys=[...new Set(L.map(b=>anio(b)||'Sin fecha'))],dr=by('drop').filter(hit);
  const tot=by('done').length;
  $('shelves').innerHTML=(tot&&!q&&!$('fg').value&&fo===null?`<p class="tot">Has leído <b>${pl(tot,'libro','libros')}</b> en total</p>`:'')+(ys.map(y=>{const l=L.filter(b=>(anio(b)||'Sin fecha')===y);return`<div class="yr"><h3>${y=='Sin fecha'?'Leídos en algún momento':y}</h3><span class="mut">${pl(l.length,'libro','libros')}</span></div>${shelf(l)}`}).join('')||(dr.length?'':`<p class="mut">${q||$('fg').value||fo!==null?'Ningún libro terminado coincide con lo que elegiste.':'Aquí aparecerán los libros que termines, ordenados por año.'}</p>`))+(dr.length?`<div class="yr"><h3>Abandonados</h3><span class="mut">${dr.length}</span></div>${shelf(dr)}`:'');
}
/* por leer */
const nexts=()=>by('next').sort((a,b)=>(a.order||0)-(b.order||0));
const pace=()=>{const l=dn().filter(b=>okd(b.start)&&b.pages&&b.start<=b.end).sort((a,b)=>b.end.localeCompare(a.end)).slice(0,10),d=l.reduce((s,b)=>s+diff(b.start,b.end)+1,0);return l.length>1?l.reduce((s,b)=>s+b.pages,0)/d:0};
function rNext(){const l=nexts(),r=pace();$('rand').hidden=l.length<2;
  $('next').innerHTML=l.map((b,i)=>`<li>${cv(b)}<div><h3>${E(b.title)}</h3><p class="mut">${E(b.author)}</p><p class="sm" style="margin-top:6px">${b.pages?pl(b.pages,'página','páginas')+(r?`, unos ${pl(Math.max(1,Math.round(b.pages/r)),'día','días')} a tu ritmo`:''):''}</p>${b.why?`<p style="margin-top:6px">${E(b.why)}</p>`:''}<div class="row"><button class="go" data-a="begin" data-id="${E(b.id)}">Empezar</button><button class="mv" data-a="up" data-id="${E(b.id)}" aria-label="Subir ${E(b.title)}" ${i?'':'disabled'}>↑</button><button class="mv" data-a="down" data-id="${E(b.id)}" aria-label="Bajar ${E(b.title)}" ${i<l.length-1?'':'disabled'}>↓</button></div></div></li>`).join('')||'<li style="display:block" class="mut">Tu lista está vacía. Guarda aquí los libros que te recomienden o se te antojen, en el orden en que quieras leerlos.</li>'}
async function move(id,s){const l=nexts(),i=l.findIndex(b=>b.id===id),j=i+s;if(j<0||j>=l.length)return;[l[i],l[j]]=[l[j],l[i]];await Promise.all(l.map((b,k)=>b.order===k?0:patch(b.id,{order:k})))}
/* calendario */
/* avances por día; al terminar un libro, las páginas que faltaban cuentan en el día en que se terminó */
const avances=b=>{const l={...b.log},k=Object.keys(l).filter(okd).sort().pop();if(b.status==='done'&&b.pages>0&&okd(b.end)&&(k?b.end>=k:b.start===b.end))l[b.end]=b.pages;return l};
function rCal(){const y=cm.getFullYear(),m=cm.getMonth(),T=today();$('mt').textContent=cap(MES[m])+' '+y;
  const first=iso(new Date(y,m,1)),last=iso(new Date(y,m+1,0));let s=add(first,-((dt(first).getDay()+6)%7));
  const B=books().filter(b=>(b.status!='next')&&(okd(b.start)||okd(b.end))).map(b=>{const a=okd(b.start)?b.start:b.end,e=okd(b.end)?b.end:b.status=='reading'?(T<a?a:T):a;return{b,a,e,fin:okd(b.end)}}).sort((x,z)=>x.a.localeCompare(z.a));
  const pg={};for(const b of books()){let pr=0,p1=1;const lg=avances(b);for(const k of Object.keys(lg).filter(okd).sort()){const v=+lg[k]||0;if(p1){p1=0;if(okd(b.start)&&b.start<add(k,-1)){pr=v;continue}}if(v>pr)pg[k]=(pg[k]||0)+v-pr;pr=v}}
  let h='<div class="wd">'+['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(d=>`<span>${d}</span>`).join('')+'</div>';
  while(s<=last){const we=add(s,6),lanes=[];h+='<div class="wk">';
    for(let i=0;i<7;i++){const d=add(s,i);h+=`<button class="d${d<first||d>last?' o':''}${d==T?' t':''}${leidos[d]?' rd':''}" style="grid-column:${i+1}" data-a="dia" data-v="${d}" ${d>T?'disabled':''} aria-pressed="${!!leidos[d]}" aria-label="${dia(d)}${leidos[d]?', leíste':''}"><b>${dt(d).getDate()}</b>${pg[d]?`<span title="Páginas leídas">+${N(pg[d])}<span class="hidem"> págs.</span></span>`:''}</button>`}
    for(const x of B){if(x.a>we||x.e<s)continue;const c1=x.a<s?0:diff(s,x.a),c2=x.e>we?6:diff(s,x.e);let r=lanes.findIndex(v=>v<c1);if(r<0)r=lanes.length;lanes[r]=c2;
      h+=`<button class="${x.a>=s?'s ':''}${x.e<=we&&(x.fin||x.b.status!='reading')?'e':''}" style="grid-column:${c1+1}/${c2+2};grid-row:${r+2};${sty(x.b)}" data-a="open" data-id="${E(x.b.id)}" title="${E(x.b.title)}: ${fd(x.a)} a ${x.fin?fd(x.e):'hoy'}">${E(x.b.title)}</button>`}
    h+='</div>';s=add(s,7)}
  $('cal').innerHTML=h;const nd=cnt2(first,last);$('cd').innerHTML=(nd?`Leíste <b>${pl(nd,'día','días')}</b> ${first<=T&&T<=last?'este mes':'en '+MES[m]}. `:'')+'Toca un día para marcar o quitar que leíste.';
  const f=dn().filter(b=>b.end>=first&&b.end<=last).sort((a,b)=>a.end.localeCompare(b.end));
  $('mdone').innerHTML=`<h3>${f.length?'Terminados este mes':'Ningún libro terminado este mes'}</h3><div class="done">${f.map(b=>`<div>${cv(b)}<p><b>${dt(b.end).getDate()} de ${MES[m]}</b><br>${okd(b.start)?pl(diff(b.start,b.end)+1,'día','días')+' de lectura':''}</p></div>`).join('')}</div>`}
/* estadísticas */
const st=n=>n?'★'.repeat(n)+'☆'.repeat(5-n):'Sin calificar';
let rg=null;
function range(){const m=$('pm').value,y=+$('py').value,k=+$('pmo').value;
  if(m=='y')return{a:y+'-01-01',b:y+'-12-31',l:'en '+y,pa:(y-1)+'-01-01',pb:(y-1)+'-12-31',pl:'en '+(y-1)};
  if(m=='m'){const q=new Date(y,k-1,1);return{a:iso(new Date(y,k,1)),b:iso(new Date(y,k+1,0)),l:`en ${MES[k]} de ${y}`,pa:iso(q),pb:iso(new Date(y,k,0)),pl:'en '+MES[q.getMonth()]}}
  if(m=='c'){const{a,b}=rg;return{a,b,l:`del ${fd(a)} al ${fd(b)}`}}
  const e=[...dn().map(b=>b.end),...soloA().map(b=>b.leido+'-01-01')].sort();return{a:e[0]||today(),b:e.at(-1)||today(),l:'en total'}}
function buckets(r){const m=$('pm').value,o=[];const Y1=+r.a.slice(0,4),Y2=+r.b.slice(0,4);
  if(m=='m'){for(let a=r.a;a<=r.b;a=add(a,7)){const b=add(a,6)>r.b?r.b:add(a,6);o.push({a,b,l:dt(a).getDate()+'–'+dt(b).getDate(),n:`Del ${dt(a).getDate()} al ${dt(b).getDate()}`})}return[o,'por semana']}
  const ms=(Y2-Y1)*12+ +r.b.slice(5,7)-r.a.slice(5,7)+1;
  if(m=='a'||ms>14){for(let y=Y1;y<=Y2;y++)o.push({a:y+'-01-01',b:y+'-12-31',l:y,n:y});return[o,'por año']}
  for(let i=0;i<ms;i++){const d=new Date(Y1,+r.a.slice(5,7)-1+i,1);o.push({a:iso(d),b:iso(new Date(d.getFullYear(),d.getMonth()+1,0)),l:MES[d.getMonth()].slice(0,3),n:cap(MES[d.getMonth()])+' '+d.getFullYear()})}return[o,'por mes']}
const sum=l=>l.reduce((s,b)=>s+(b.pages||0),0),avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0,days=l=>l.filter(b=>okd(b.start)&&b.start<=b.end).map(b=>diff(b.start,b.end)+1);
const cnt=(l,k)=>{const m={};l.forEach(b=>{const v=b[k];if(v)m[v]=(m[v]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])};
const hb=(t,l,e)=>{const x=Math.max(1,...l.map(v=>v[1]));return`<h3>${t}</h3>`+(l.length?l.map(([k,n])=>`<div class="hb"><span>${E(k)}</span><div><i style="width:${n/x*80}%"></i>${n}</div></div>`).join(''):`<p class="mut" style="margin-top:8px">${e}</p>`)};
function rStat(){
  const now=new Date(),D=dn(),yrs=[...new Set([now.getFullYear(),...by('done').map(b=>+anio(b)).filter(Boolean)])].sort((a,b)=>b-a),cy=+$('py').value||now.getFullYear();
  $('py').innerHTML=yrs.map(y=>`<option${y===cy?' selected':''}>${y}</option>`).join('');
  if(!$('pmo').options.length){$('pmo').innerHTML=MES.map((x,i)=>`<option value="${i}">${cap(x)}</option>`).join('');$('pmo').value=now.getMonth();$('pa').value=add(today(),-90);$('pb').value=today()}
  rg??={a:$('pa').value,b:$('pb').value};
  const m=$('pm').value;$('py').hidden=m!='y'&&m!='m';$('pmo').hidden=m!='m';$('rf').hidden=m!='c';document.querySelectorAll('.pl button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===m));
  const r=range(),inn=(a,b)=>D.filter(x=>x.end>=a&&x.end<=b),A=soloA(),del=y=>A.filter(b=>+b.leido===y),U=by('done').filter(b=>!anio(b)),L=[...inn(r.a,r.b).sort((a,b)=>b.end.localeCompare(a.end)),...(m=='a'?[...A].sort((a,b)=>b.leido-a.leido).concat(U):m=='y'?del(cy):[])],P=r.pa?[...inn(r.pa,r.pb),...(m=='y'?del(cy-1):[])]:[],pv=(v)=>P.length?`<span class="mut sm">${v} ${r.pl}</span>`:'';
  $('sh').textContent=L.length?`Leíste ${pl(L.length,'libro','libros')} ${r.l}`:`Sin libros terminados ${r.l}`;
  const dy=days(L),rt=L.map(b=>b.rating).filter(Boolean),pd=days(P),pr=P.map(b=>b.rating).filter(Boolean),pcL=L.filter(b=>b.pages&&okd(b.start)&&b.start<=b.end),pc=pcL.length?sum(pcL)/days(pcL).reduce((s,x)=>s+x,0):0;
  $('kp').innerHTML=[[N(sum(L)),'páginas leídas',pv(N(sum(P)))],[N(cnt2(r.a,m=='a'?today():r.b)),'días que leíste','<span class="mut sm">Racha actual: '+run()+'</span>'],[dy.length?N(avg(dy)):'–','días por libro',pd.length?pv(N(avg(pd))):''],[pc?N(pc):'–','páginas por día de lectura',''],[rt.length?avg(rt).toFixed(1):'–','calificación media',pr.length?pv(avg(pr).toFixed(1)):'']].map(k=>`<div><strong>${k[0]}</strong>${k[1]}<br>${k[2]}</div>`).join('');
  const[bk,bl]=buckets(r);bk.forEach(k=>{const l=L.filter(x=>okd(x.end)?x.end>=k.a&&x.end<=k.b:m=='a'&&anio(x)===k.a.slice(0,4));k.c=l.length;k.p=sum(l);k.v=met=='b'?k.c:k.p});const mx=Math.max(1,...bk.map(k=>k.v));
  $('cht').textContent=(met=='b'?'Libros':'Páginas')+' '+bl;document.querySelectorAll('#seg2 button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===met));
  const big=mx>1?bk.findIndex(k=>k.v===mx):-1;
  $('ch').innerHTML=bk.map((k,i)=>`<button data-tip="${E(k.n)}: ${pl(k.c,'libro','libros')}, ${pl(k.p,'página','páginas')}" aria-label="${E(k.n)}: ${k.c} libros, ${k.p} páginas">${k.v&&(met=='b'||i===big)?N(k.v):''}<i style="height:${k.v/mx*88}%"></i></button>`).join('');
  $('cx').innerHTML=bk.map(k=>`<span>${k.l}</span>`).join('');
  const sm=m=='y'?del(cy).length:0,av=[sm&&`${pl(sm,'libro','libros')} de ${cy} sin fecha exacta: ${sm===1?'cuenta':'cuentan'} en los totales, pero no en esta gráfica por mes.`,U.length&&(m=='a'?`${pl(U.length,'libro','libros')} sin fecha: ${U.length===1?'cuenta':'cuentan'} en los totales, pero no en esta gráfica.`:`Tienes ${pl(U.length,'libro','libros')} sin fecha. ${U.length===1?'Aparece':'Aparecen'} en «Todo».`)].filter(Boolean);
  $('und').hidden=!av.length;$('und').textContent=av.join(' ');
  $('goal').hidden=m!='y';
  if(m=='y'){const g=+gl()['y'+cy]||0,n=L.length;$('goal').innerHTML=g?`<div class="row sp"><h3>Meta ${cy}: ${n} de ${g}</h3><div class="row"><button data-a="goal" data-v="${g-1}" aria-label="Bajar la meta" ${g<2?'disabled':''}>−</button><button data-a="goal" data-v="${g+1}" aria-label="Subir la meta">+</button></div></div><p class="mut" style="margin-top:6px">${n>=g?'¡Meta cumplida!':goalMsg(cy,g,n)}</p><div class="slots">${Array.from({length:Math.min(80,Math.max(g,n))},(_,i)=>{const b=L[n-1-i];return b?`<i style="${sty(b)}" title="${E(b.title)}"></i>`:'<i class="no"></i>'}).join('')}</div>`:`<h3>Meta ${cy}</h3><p class="mut" style="margin:6px 0 14px">¿Cuántos libros quieres leer este año? Empieza con 12 y ajústala.</p><button class="go" data-a="goal" data-v="12">Fijar meta de 12</button>`}
  $('gen').innerHTML=hb('Géneros',cnt(L,'genre').slice(0,7),'Agrega el género a tus libros para ver el reparto.');
  $('aut').innerHTML=hb('Autores más leídos',cnt(L,'author').slice(0,6),'Aún no hay autores en este periodo.');
  $('rat').innerHTML=hb('Calificaciones',rt.length?[5,4,3,2,1].map(n=>[st(n),rt.filter(x=>x===n).length]):[],'Aún no hay libros calificados en este periodo.');
  const wp=L.filter(b=>b.pages).sort((a,b)=>b.pages-a.pages),wd=L.filter(b=>okd(b.start)&&b.start<=b.end).sort((a,b)=>diff(a.start,a.end)-diff(b.start,b.end));
  $('recs').innerHTML=[wp[0]&&['El más largo',wp[0],pl(wp[0].pages,'página','páginas')],wp[1]&&['El más corto',wp.at(-1),pl(wp.at(-1).pages,'página','páginas')],wd[0]&&['El más rápido',wd[0],pl(diff(wd[0].start,wd[0].end)+1,'día','días')],wd[1]&&['El que más tardó',wd.at(-1),pl(diff(wd.at(-1).start,wd.at(-1).end)+1,'día','días')]].filter(Boolean).map(([t,b,v])=>`<button data-a="open" data-id="${E(b.id)}">${cv(b,'span')}<span><span class="mut">${t}</span><br><b>${E(b.title)}</b><br>${v}</span></button>`).join('')||'<p class="mut" style="margin-top:8px">Aparecerán cuando termines libros en este periodo.</p>';
  $('tb').innerHTML=L.length?`<table><thead><tr><th>Libro</th><th>Terminado</th><th>Págs.</th></tr></thead><tbody>${L.map(b=>`<tr><td><b>${E(b.title)}</b><br><span class="mut sm">${E(b.author)}</span></td><td>${ter(b)}</td><td>${b.pages?N(b.pages):'–'}</td></tr>`).join('')}</tbody></table>`:'<p class="mut">Cambia el periodo para ver otros libros.</p>'}
function goalMsg(y,g,n){const T=today(),Y=+T.slice(0,4);if(y!==Y)return`Faltaron ${pl(g-n,'libro','libros')}.`;const left=diff(T,y+'-12-31')+1;return`Te ${g-n===1?'falta':'faltan'} ${pl(g-n,'libro','libros')} y ${left===1?'queda':'quedan'} ${pl(left,'día','días')} del año.`}
function render(){$('demo').hidden=!demo;
  document.querySelectorAll('.view').forEach(v=>v.hidden=v.id!=='v-'+view);
  ({biblioteca:rLib,'por-leer':rNext,calendario:rCal,estadisticas:rStat})[view]();if($('d').open&&detail)byId(detail)?rDet():$('d').close()}
function route(){const h=location.hash.slice(1);view=['biblioteca','por-leer','calendario','estadisticas'].includes(h)?h:'biblioteca';document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+view?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));render()}
/* detalle */
const SN={reading:'Leyendo',done:'Terminado',next:'Por leer',drop:'Abandonado'};
/* dónde tengo el libro: dibujo, texto y clase de color */
const svgO=d=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`,
ORI={'Apple Books':['Apple Books','oa',svgO('<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10.5 18.5h3"/>')],Kindle:['Kindle','ok',svgO('<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 7h8M8 11h8M8 15h5"/>')],'Libro físico':['Físico','of',svgO('<path d="M12 6C9.500 4 6 3.500 2 4v14.500c4-.5 7.500 0 10 2 2.500-2 6-2.500 10-2V4c-4-.5-7.500 0-10 2zM12 6v14.500"/>')]};
const oriH=b=>{const o=ORI[b.origen];return o?`<p class="ori ${o[1]}">${o[2]}<span><small>Lo tengo en</small>${o[0]}</span></p>`:`<div class="oriq"><p id="oq">¿Dónde lo tienes?</p><div role="group" aria-labelledby="oq">${Object.keys(ORI).map(k=>`<button data-a="ori" data-v="${k}" data-id="${E(b.id)}">${ORI[k][2]}${k==='Libro físico'?'En físico':k}</button>`).join('')}</div></div>`};
function rDet(){const b=byId(detail),i=E(b.id),D=[['Estado',SN[b.status]],b.pages&&['Páginas',N(b.pages)],b.genre&&['Género',b.genre],b.publisher&&['Editorial',b.publisher+(b.year?', '+b.year:'')],okd(b.start)&&['Empecé',fd(b.start)],okd(b.end)&&[b.status=='drop'?'Lo dejé':'Terminé',fd(b.end)],b.status=='done'&&!okd(b.end)&&['Terminé',anio(b)?'En '+anio(b):'No recuerdo cuándo'],okd(b.start)&&okd(b.end)&&['Duración',pl(diff(b.start,b.end)+1,'día','días')],b.status=='reading'&&['Voy en la página',N(b.page||0)],b.status=='reading'&&okd(b.meta)&&['Quiero terminarlo',fd(b.meta)],plan(b)?.dias&&['Para lograrlo',pl(Math.ceil(plan(b).cuota),'página','páginas')+' al día'],b.status=='done'&&okd(b.meta)&&okd(b.end)&&['Meta',fd(b.meta)+(b.end<=b.meta?', cumplida':`, ${pl(diff(b.meta,b.end),'día','días')} después`)]].filter(Boolean);
  $('din').innerHTML=`<div class="dt">${cv(b,'div')}<div><h2>${E(b.title)}</h2><p class="mut" style="font-size:18px;margin-top:6px">${E(b.author)}</p>${oriH(b)}${b.rating?`<p style="font-size:24px" aria-label="${b.rating} de 5 estrellas">${st(+b.rating)}</p>`:''}<dl>${D.map(x=>`<div><dt>${x[0]}</dt><dd>${E(x[1])}</dd></div>`).join('')}</dl><div class="row">${b.status=='reading'?`<button class="go" data-a="finish" data-id="${i}">Lo terminé</button><button data-a="prog" data-id="${i}">Avance</button>`:b.status=='next'?`<button class="go" data-a="begin" data-id="${i}">Empezar a leer</button>`:''}<button data-a="edit" data-id="${i}">Editar</button><button class="txt" data-a="del" data-id="${i}">Eliminar</button></div></div></div>${[['Por qué quiero leerlo',b.why],['Sinopsis',b.synopsis]].map(([t,v])=>v?`<div class="sec"><h3>${t}</h3><p class="pre">${E(v)}</p></div>`:'').join('')}`}
/* meta: cuántas páginas al día para terminar en la fecha deseada. La cuota de hoy no cambia al ir avanzando. */
function plan(b){if(b.status!='reading'||!okd(b.meta))return null;const T=today(),m={f:b.meta,venc:b.meta<T};if(!(b.pages>0)||m.venc)return m;
  /* base: la página con la que amaneció hoy. Si el primer avance es de hoy y el libro se empezó antes, no se sabe cuánto fue de hoy: no se cuenta. */
  const pg=+b.page||0,log=b.log||{},k=Object.keys(log).filter(d=>okd(d)&&d<T).sort().pop(),base=log[T]===undefined?pg:k?Math.min(pg,+log[k]||0):okd(b.start)&&b.start<T?pg:0;m.leidas=pg-base;
  m.dias=diff(T,b.meta)+1;m.falta=Math.max(0,b.pages-pg);m.cuota=Math.max(0,Math.ceil((b.pages-base)/m.dias));m.hasta=Math.min(b.pages,base+m.cuota);m.hoy=Math.max(0,m.hasta-pg);
  m.sig=m.dias>1?Math.ceil(m.falta/(m.dias-1)):0;return m}
const dd=n=>n===1?'solo queda hoy':n===2?'es mañana':`quedan ${n} días contando hoy`;
function planTxt(b){const m=plan(b);if(!m)return'';if(m.venc)return`Querías terminarlo el ${fd(m.f)}. <button class="lk" data-a="edit" data-id="${E(b.id)}">Cambiar la fecha</button>`;
  if(m.dias===undefined)return`Meta: ${fd(m.f)}. Agrega las páginas del libro para calcular cuánto leer al día.`;
  if(!m.falta)return'Llegaste a la última página. ¡Ya puedes marcarlo como terminado!';
  const sig=m.dias===2?`Mañana, ${pl(m.sig,'página','páginas')} para terminarlo.`:m.sig?`Desde mañana, ${pl(m.sig,'página','páginas')} al día.`:'',ya=!!leidos[today()];
  return(!m.hoy?`<b>Meta de hoy cumplida:</b> leíste ${pl(m.leidas,'página','páginas')}. ${sig}`:m.leidas?`<b>Te faltan ${pl(m.hoy,'página','páginas')} hoy</b>, hasta la ${N(m.hasta)}. Llevas ${N(m.leidas)}.`:ya?`<b>Ya leíste hoy.</b> Anota en «Avance» en qué página vas. La meta es llegar a la ${N(m.hasta)}.`:`<b>Hoy: ${pl(m.hoy,'página','páginas')}</b>, hasta la ${N(m.hasta)}.`)+`<br><span class="mut">Meta: ${fd(m.f)}, ${dd(m.dias)}</span>`}
/* guarda un avance: de hoy, o de antes de hoy si hoy no se ha leído */
function anota(b,v,hoy){const T=today(),Y=add(T,-1),log={...b.log},antes=!okd(b.start)||b.start<T,prev=log[T]??(+b.page||0);
  if(hoy||!antes){if(antes&&prev>0&&!Object.keys(log).some(d=>d<T))log[Y]=prev;log[T]=v}else{delete log[T];log[Y]=v}return log}
function fPlan(){const e=$('plan'),b={...ed.b,status:$('fs').value,pages:+$('fp').value||0,page:+$('fpa').value||0,meta:$('fm').value},m=plan(b);$('fm').min=today();e.hidden=!m;if(!m)return;
  if(m.venc){e.textContent='Esa fecha ya pasó. Elige una de hoy en adelante.';return}if(m.dias===undefined){e.textContent='Escribe las páginas del libro y te digo cuánto leer al día.';return}
  const r=pace(),c=Math.ceil(m.falta/m.dias);e.innerHTML=`<b>${pl(c,'página','páginas')} al día</b> ${m.dias===1?'para terminarlo hoy':`durante ${m.dias} días`}.${r?` Tu ritmo habitual es de ${N(r)} al día${c>r*1.3?', así que esta meta es exigente':''}.`:''}`}
/* formulario */
const F={title:'ft',author:'fa',status:'fs',pages:'fp',page:'fpa',start:'f1',end:'f2',meta:'fm',genre:'fge',origen:'ff2',why:'fw',synopsis:'fsy',publisher:'fpu',year:'fy',isbn:'fi'};
function form(b,isNew,h){sims=[];$('covm').textContent='';ed={b:{...b},isNew,auto:{},raw:null};blob=null;$('fh').textContent=h||(isNew?'Agregar libro':'Editar libro');for(const k in F)$(F[k]).value=b[k]??'';$('sinm').textContent='';busq='';$('fc').value=$('fcam').value='';$('fe').textContent='';$('fl').value=b.leido||'';$('nd').checked=b.nd??(!isNew&&(b.status=='done'||b.status=='drop')&&!b.end);sync();fPrev();if($('d').open)$('d').close();if(!$('f').open)$('f').showModal();$('f').scrollTop=0}
function sync(){const s=$('fs').value,fin=s=='done'||s=='drop',nd=fin&&$('nd').checked;$('l0').hidden=!fin;$('l4').hidden=!nd;$('l1').hidden=s=='next'||nd;$('l2').hidden=!fin||nd;$('l2t').textContent=s=='drop'?'Lo dejé':'Terminé';$('starbox').hidden=s=='next'||s=='reading';$('l3').hidden=$('l5').hidden=s!='reading';fPlan();$('lw').hidden=s!='next';
  if(s=='reading'&&!$('f1').value){$('f1').value=today();ed.auto.f1=1}if(fin&&!nd&&!$('f2').value){$('f2').value=today();ed.auto.f2=1}
  if(s=='done'&&ed.auto.f1){$('f1').value='';delete ed.auto.f1}}
function fPrev(){const b={...ed.b,title:$('ft').value||'Título',author:$('fa').value,color:ed.b.color};$('prev').innerHTML=cv(b,'div');$('nocover').hidden=!(b.preview||b.cover);rOpt();
  $('sw').innerHTML=C.map((c,i)=>`<button type="button" data-a="col" data-v="${i}" style="--c:${c[0]}" aria-label="Color ${CN[i]}" aria-pressed="${i===ci(b)}"></button>`).join('');
  $('stars').innerHTML=[1,2,3,4,5].map(n=>`<button type="button" data-a="star" data-v="${n}" class="${n<=(ed.b.rating||0)?'on':''}" aria-label="${pl(n,'estrella','estrellas')}" aria-pressed="${n===ed.b.rating}">${n<=(ed.b.rating||0)?'★':'☆'}</button>`).join('')}
async function pic(file){if(!file||!file.type.startsWith('image/'))return;const cur=ed;
  try{const im=await createImageBitmap(file),k=Math.min(1,560/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);let q=.84,u=c.toDataURL('image/jpeg',q);while(u.length>46000&&q>.3)u=c.toDataURL('image/jpeg',q-=.08);if(u.length>46000)throw Error('grande');if(ed!==cur)return;blob=u;ed.b.noCover=false;ed.b.preview=u;$('fe').textContent='';fPrev()}catch{$('fe').textContent='No pude leer esa imagen. Prueba con un JPG o PNG.'}}
$('ff').addEventListener('submit',async e=>{e.preventDefault();const o={...ed.b},err=m=>{$('fe').textContent=m};
  for(const k in F)o[k]=$(F[k]).value.trim();for(const[i,k]of[['f1','start'],['f2','end']])if(ed.auto[i])o[k]=today();delete o.nd;if((o.status=='done'||o.status=='drop')&&$('nd').checked){o.start=o.end='';o.leido=$('fl').value.trim();if(o.leido&&!(/^\d{4}$/.test(o.leido)&&+o.leido>1900&&+o.leido<=+today().slice(0,4))){err('Revisa el año en que lo leíste.');$('fl').focus();return}}else o.leido='';
  o.pages=o.pages?Math.round(+o.pages):null;
  if(!o.title){err('Escribe el título del libro.');$('ft').focus();return}if(o.pages!==null&&!(o.pages>0)){err('Las páginas deben ser un número mayor que cero.');$('fp').focus();return}
  const va=Math.round(+o.page||0);o.page=va;if(o.status=='reading'){if(va<0||(o.pages&&va>o.pages)){err(o.pages?`La página en la que vas debe estar entre 0 y ${o.pages}.`:'Revisa la página en la que vas.');$('fpa').focus();return}if(va!==(+ed.b.page||0))o.log=anota({...ed.b,start:o.start},va,false)}
  if(o.status=='next'){o.start=o.end='';o.rating=null}if(o.status=='reading'){o.end='';o.rating=null}
  if(o.start&&o.end&&o.end<o.start){err('La fecha de fin es anterior a la de inicio.');$('f2').focus();return}
  if(o.status!='reading')o.meta=ed.b.meta||'';else if(o.meta&&o.meta<today()&&o.meta!==(ed.b.meta||'')){err('La fecha para terminarlo ya pasó. Elige una de hoy en adelante.');$('fm').focus();return}
  if((o.start>today())||(o.end>today())){err('La fecha no puede ser posterior a hoy.');return}
  if(o.status=='next'&&(ed.isNew||byId(o.id)?.status!='next'))o.order=1+Math.max(-1,...nexts().map(b=>b.order||0));
  if(o.status=='done'&&o.pages)o.page=o.pages;
  if(ed.isNew)o.created=Date.now();o.sinSinopsis=!o.synopsis&&!ed.isNew&&!!(ed.b.synopsis||ed.b.sinSinopsis);
  $('fsave').disabled=true;err('');
  try{if(blob&&!demo){const fid=uid();await Datos.guardarFoto(fid,blob);o.cover='foto:'+fid;ed.b.cover=o.cover;delete ed.b.preview;blob=null}if(!demo)delete o.preview;delete o.coverReq;if(o.cover)o.noCover=false;const w=ed.isNew,fin=byId(o.id)?.status==='reading'&&o.status==='done'&&okd(o.end)&&!leidos[o.end];await put(o);if(fin)await marcar(o.end,true,'al terminar ');ed=null;$('f').close();completar(o.id);toast(w?`«${o.title}» ya está en tu biblioteca.`:'Cambios guardados.')}
  catch(x){console.error(x);err('No se pudo guardar. Tus datos siguen aquí; inténtalo de nuevo.')}finally{$('fsave').disabled=false}});
$('fs').onchange=$('nd').onchange=sync;$('ft').oninput=$('fa').oninput=fPrev;$('fp').oninput=$('fpa').oninput=$('fm').oninput=$('fm').onchange=fPlan;$('ft').onchange=$('fa').onchange=()=>{if($('ft').value.trim()&&$('fa').value.trim())sinop(false)};for(const i of['f1','f2'])$(i).oninput=()=>{delete ed.auto[i]};
$('fc').onchange=$('fcam').onchange=e=>pic(e.target.files[0]);$('f').addEventListener('paste',e=>{const f=[...(e.clipboardData?.files||[])][0];if(f){e.preventDefault();pic(f)}});
let base=null,found=[],ctl=null;
function find(b,q=''){base=b;found=[];$('sq').value=q;$('sm').textContent='';$('sr').innerHTML='';if($('d').open)$('d').close();if(!$('s').open)$('s').showModal();$('sq').focus()}
$('s').addEventListener('close',()=>ctl?.abort());
$('sf').addEventListener('submit',async e=>{e.preventDefault();const q=$('sq').value.trim();if(!q){$('sm').textContent='Escribe el título del libro.';return}
  ctl?.abort();const me=ctl=new AbortController();$('sgo').disabled=true;$('sr').innerHTML='';$('sm').textContent='Buscando ediciones…';
  try{const l=await Buscar.ediciones(q,me.signal);if(ctl!==me||!$('s').open)return;found=l;
    rFound()}
  catch(x){if(ctl!==me||me.signal.aborted)return;console.error(x);$('sm').textContent='No se pudo buscar. Revisa tu conexión o escríbelo a mano.'}finally{if(ctl===me)$('sgo').disabled=false}});
function rFound(){$('sm').textContent=found.length?`Elige tu edición. Podrás corregir todo antes de guardar.`:'No encontré ese libro. Prueba agregando el autor.';
  $('sr').innerHTML=found.map((v,i)=>`<button type="button" data-a="pick" data-v="${i}">${cv({title:v.title,author:v.author,cover:v.mini||v.cover},'i')}<b>${E(v.title)}</b><strong>${v.pages?N(v.pages):'–'}</strong><span class="mut">${E([v.author,v.publisher,v.year].filter(Boolean).join(', '))}</span><span class="mut sm" style="text-align:right">páginas</span></button>`).join('')}
function pick(v){const o=found[v],isNew=base.fresh!==undefined?base.fresh:true,b={...base};delete b.fresh;for(const k of['title','author','genre','publisher','format','synopsis'])if(o[k])b[k]=o[k];b.pages=o.pages||null;b.isbn=o.isbn;b.year=o.year;
  if(!b.cover||base.isbn!==o.isbn){b.cover=o.cover||'';b.noCover=false}
  $('s').close();if($('f').open)$('f').close();form(b,isNew,isNew?'Revisa y guarda':undefined);
  sinop(!isNew,o);
  if(!b.cover&&o.isbn)cov(true)}
/* sinopsis: se llena sola; nunca pisa lo que la persona escribió salvo que lo pida */
let busq='';
async function sinop(forzar,o={}){const cu=ed,b=cur(),antes=$('fsy').value,k=b.title+'|'+b.author;if(!b.title||(!forzar&&(antes.trim()||busq===k)))return;busq=k;$('sin').disabled=true;$('sinm').textContent='Buscando sinopsis…';let t='',mal=false;
  try{t=await Buscar.sinopsis({...o,title:b.title,author:b.author,isbn:b.isbn})}catch(e){console.error(e);mal=true}
  if(ed!==cu)return;if(busq!==k)return;$('sin').disabled=false;const toco=$('fsy').value!==antes;if(t&&!toco)$('fsy').value=t;if(mal)busq='';$('sinm').textContent=toco?'':t?Buscar.enEspanol(t)?'Lista. Puedes corregirla.':'Solo la encontré en otro idioma. Puedes cambiarla.':mal?'No se pudo buscar. Inténtalo de nuevo.':'No encontré la sinopsis de este libro.'}
const enCurso=new Set();
async function completar(id){const b=byId(id);if(demo||!b||!b.title||!b.author||b.synopsis||b.sinSinopsis||enCurso.has(id)||!navigator.onLine)return;enCurso.add(id);
  try{const t=await Buscar.sinopsis(b),v=!demo&&byId(id);if(t&&v&&!v.synopsis&&!v.sinSinopsis)await patch(id,{synopsis:t})}catch(e){console.error(e);enCurso.delete(id)}}
function cur(){const b={...ed.b};for(const k in F)b[k]=$(F[k]).value.trim();return b}
/* portadas: la página deja la solicitud y Claude Code guarda las opciones */
const TRIG='trig_019UmdQG8Li6quGmcTsWpj5c',CCR='Claude Code Remote',WAIT=10*6e4;let mcp=null,reqs={},covErr='';
const rq=b=>b?.coverReq?reqs[b.coverReq]:null,opts=q=>(q?.status=='done'&&Array.isArray(q.options)?q.options:[]).filter(o=>cid(o?.id)),busy=q=>q?.status=='pending'&&Date.now()-q.at<WAIT;
let sims=[];
function rOpt(){if(!ed)return;$('copt').innerHTML=sims.map((o,i)=>`<button type="button" data-a="usecov" data-v="${i}" aria-pressed="${!ed.b.preview&&ed.b.cover===o.url}"><img alt="" referrerpolicy="no-referrer" src="${E(o.url)}">${E(o.label)}</button>`).join('')}
async function cov(solo){const cu=ed,b=cur();if(!b.title){$('fe').textContent='Escribe el título del libro.';$('ft').focus();return}$('cov').disabled=true;$('covm').textContent='Buscando portadas…';
  let l=[],mal=false;try{l=await Buscar.portadas(b)}catch(e){console.error(e);mal=true}
  $('cov').disabled=false;if(ed!==cu)return;sims=l;$('covm').textContent=l.length?'Toca la que quieras. Si no está, toma una foto o sube la imagen.':mal?'No se pudo buscar. Inténtalo de nuevo.':'No encontré portadas de este libro. Toma una foto o sube la imagen.';
  if(solo===true&&l[0]?.label==='Tu edición'&&!ed.b.cover&&!ed.b.preview&&!ed.b.noCover)ed.b.cover=l[0].url;fPrev()}
function usecov(v){blob=null;delete ed.b.preview;ed.b.cover=sims[v].url;ed.b.noCover=false;fPrev()}
/* avance */
function prog(id){const b=byId(id);progId=id;$('pt').textContent=b.title+(b.pages?', '+pl(b.pages,'página','páginas'):'');$('pp').value=b.page||'';$('pe').textContent='';$('phl').hidden=!!leidos[today()];$('phc').checked=!!leidos[today()]||b.page>0||b.start===today();if($('d').open)$('d').close();$('p').showModal();$('pp').select()}
$('pf').addEventListener('submit',async e=>{e.preventDefault();const b=byId(progId),v=Math.round(+$('pp').value);if(!b)return;if(!(v>=0)||(b.pages&&v>b.pages)){$('pe').textContent=b.pages?`Escribe un número entre 0 y ${b.pages}.`:'Escribe un número válido.';return}
  try{const hoy=$('phc').checked;await patch(b.id,{page:v,log:anota(b,v,hoy)});if(hoy&&!leidos[today()])await marcar(today(),true,'con avance ');$('p').close();b.pages&&v===b.pages?toast('Llegaste a la última página.','Marcar como terminado',()=>finish(b.id)):toast('Avance guardado.')}catch(x){console.error(x);$('pe').textContent='No se pudo guardar. Inténtalo de nuevo.'}});
const finish=id=>{const b=byId(id);if(b){form({...b,status:'done',nd:false},false,'¡Lo terminaste!')}};
const uid=()=>'b'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),fresh=s=>({id:uid(),title:'',author:'',status:s,page:0,log:{},quotes:[]});
/* ejemplos: solo en memoria */
function mk(){const T=today(),R=[['Cien años de soledad','Gabriel García Márquez',471,'Novela',5,9,24],['El infinito en un junco','Irene Vallejo',452,'Ensayo',5,38,27],['Pedro Páramo','Juan Rulfo',136,'Novela',5,70,4],['Dune','Frank Herbert',704,'Ciencia ficción',4,80,41],['La sombra del viento','Carlos Ruiz Zafón',576,'Misterio',4,128,19],['Sapiens','Yuval Noah Harari',496,'Historia',4,150,33],['Como agua para chocolate','Laura Esquivel',272,'Novela',4,190,8],['El principito','Antoine de Saint-Exupéry',96,'Infantil',5,205,2],['Ficciones','Jorge Luis Borges',224,'Cuentos',5,232,14],['1984','George Orwell',352,'Ciencia ficción',4,262,12],['La casa de los espíritus','Isabel Allende',456,'Novela',4,300,21],['Orgullo y prejuicio','Jane Austen',448,'Clásicos',5,345,18],['El hobbit','J. R. R. Tolkien',310,'Fantasía',5,390,11],['Rayuela','Julio Cortázar',736,'Novela',3,430,52],['El túnel','Ernesto Sabato',160,'Novela',4,470,5],['Drácula','Bram Stoker',560,'Clásicos',4,520,30],['Crónica de una muerte anunciada','Gabriel García Márquez',144,'Novela',5,560,3],['Frankenstein','Mary Shelley',288,'Clásicos',4,610,13]];
  const l=R.map((r,i)=>({id:'x'+i,title:r[0],author:r[1],pages:r[2],genre:r[3],rating:r[4],status:'done',end:add(T,-r[5]),start:add(T,-r[5]-r[6]+1),origen:['Kindle','Libro físico','Apple Books'][i%3],color:(i*5+ (i>11?1:0))%12}));
  l.push({id:'r1',title:'El nombre de la rosa',author:'Umberto Eco',pages:784,genre:'Misterio',status:'reading',meta:add(T,14),start:add(T,-12),page:318,log:{[add(T,-11)]:42,[add(T,-8)]:120,[add(T,-5)]:201,[add(T,-2)]:270,[add(T,-1)]:318},color:8,synopsis:'En una abadía del siglo XIV, fray Guillermo de Baskerville investiga una serie de muertes misteriosas.'},{id:'r2',title:'Temporada de huracanes',author:'Fernanda Melchor',pages:224,genre:'Novela',status:'reading',start:add(T,-4),page:96,log:{[add(T,-3)]:50,[add(T,0)]:96},color:1});
  [['Los detectives salvajes','Roberto Bolaño',624,'Novela',''],['Fahrenheit 451','Ray Bradbury',192,'Ciencia ficción','Para leerlo después de 1984'],['Distancia de rescate','Samanta Schweblin',128,'Novela','Recomendado en el club de lectura'],['El Aleph','Jorge Luis Borges',208,'Cuentos','']].forEach((r,i)=>l.push({id:'n'+i,title:r[0],author:r[1],pages:r[2],genre:r[3],why:r[4],status:'next',order:i,color:[4,0,10,2][i]}));
  return{books:l,goals:{['y'+T.slice(0,4)]:15}}}
/* acciones */
const A={new:()=>find(fresh(view=='por-leer'?'next':'reading')),newnext:()=>find(fresh('next')),look:v=>{look=v;try{localStorage.setItem('look',v)}catch{}rLib()},per:v=>{$('pm').value=v;rStat()},met:v=>{met=v;rStat()},
  sin:()=>{$('fsy').value.trim()&&!confirm('¿Cambiar la sinopsis que ya tienes por otra?')||sinop(true)},open:(v,id)=>{detail=id;rDet();completar(id);if(!$('d').open){$('d').showModal();$('d').focus()}$('d').scrollTop=0},edit:(v,id)=>form(byId(id),false),close:(v,id,el)=>el.closest('dialog').close(),
  del:(v,id)=>{const b=byId(id);$('d').close();del(b).catch(fail)},prog:(v,id)=>prog(id),finish:(v,id)=>finish(id),
  begin:(v,id)=>{const b=byId(id);if($('d').open)$('d').close();patch(id,{status:'reading',start:today(),page:0}).then(()=>toast(`Empezaste «${b.title}». ¡Buena lectura!`,'Poner meta',()=>{form(byId(id),false);$('fm').focus()})).catch(fail)},
  up:(v,id)=>move(id,-1).catch(fail),down:(v,id)=>move(id,1).catch(fail),rand:()=>{const l=nexts();A.open(0,l[Math.floor(Math.random()*l.length)].id)},
  fori:v=>{fo=v==='*'||v===fo?null:v;rLib();document.querySelector('#fo [aria-pressed=true]')?.focus({preventScroll:true})},
  ori:(v,id)=>patch(id,{origen:v}).then(()=>{rDet();toast('Guardado: '+v+'.')}).catch(fail),
  rmes:v=>{const r=mesR(),T=today();rm=new Date(r.getFullYear(),r.getMonth()+ +v,1);if(iso(rm).slice(0,7)>=T.slice(0,7))rm=null;rRacha();(document.querySelector(`[data-a=rmes][data-v="${v}"]:not(:disabled)`)||document.querySelector('[data-a=rmes]')).focus({preventScroll:true})},
  mon:v=>{cm=+v?new Date(cm.getFullYear(),cm.getMonth()+ +v,1):new Date(new Date().getFullYear(),new Date().getMonth(),1);rCal()},
  goal:v=>{const k='y'+$('py').value;if(demo){demo.goals[k]=+v;rStat();return}Datos.cambiar({t:'metas',id:'metas',v:{...goals,[k]:+v}}).catch(fail)},
  col:v=>{ed.b.color=+v;fPrev()},star:v=>{ed.b.rating=ed.b.rating===+v?null:+v;fPrev()},cov:()=>cov(),usecov:(v,id)=>usecov(v,id),cam:()=>$('fcam').click(),up1:()=>$('fc').click(),nocover:()=>{blob=null;ed.b.noCover=true;ed.b.cover='';delete ed.b.preview;$('fc').value=$('fcam').value='';fPrev()},ai:()=>{const b={...cur(),fresh:ed.isNew};find(b,[b.title,b.author].filter(Boolean).join(', '))},pick:v=>pick(v),manual:()=>{const b={...base,title:base.title||$('sq').value.trim()},n=b.fresh??true;delete b.fresh;$('s').close();if(!$('f').open)form(b,n)},
  hoy:()=>marcar(today(),!leidos[today()]).catch(fail),dia:async v=>{const si=!leidos[v];try{await marcar(v,si)}catch(e){fail(e);return}document.querySelector(`.view:not([hidden]) [data-a=dia][data-v="${v}"]`)?.focus({preventScroll:true});toast(si?`Marcaste el ${dia(v)}.`:`Quitaste el ${dia(v)}.`,'Deshacer',()=>marcar(v,!si).catch(fail))},con:()=>{if(Datos.estado()==='error'){Datos.sincronizar();return}$('ke').textContent='';$('ku').value=Datos.conexion()?.url||'';$('k').showModal()},demo:()=>{$('toast').hidden=true;demo=mk();leidos={};for(let i=1;i<200;i++)if(i<6||(i*7)%10<6&&i!==6)leidos[add(today(),-i)]=1;$('msg').hidden=true;render()},undemo:()=>{$('toast').hidden=true;demo=null;$('d').close();datos()},
  csv:async()=>{const q=s=>'"'+String(s??'').replace(/"/g,'""')+'"',K=['title','author','status','pages','start','end','rating','genre','origen','synopsis','publisher','isbn'],t='\ufeff'+[['Título','Autor','Estado','Páginas','Inicio','Fin','Calificación','Género','Origen','Sinopsis','Editorial','ISBN'],...books().map(b=>K.map(k=>k=='status'?SN[b.status]:b[k]))].map(r=>r.map(q).join(',')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download='mi-biblioteca.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}};
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(el){A[el.dataset.a]?.(el.dataset.v,el.dataset.id,el)}else if(e.target===$('d'))$('d').close()});
$('q').oninput=$('fg').onchange=rLib;for(const i of['py','pmo'])$(i).onchange=rStat;
$('rf').addEventListener('submit',e=>{e.preventDefault();const a=$('pa').value,b=$('pb').value;if(!a||!b){$('re').textContent='Elige las dos fechas.';return}if(a>b){$('re').textContent='«Desde» tiene que ser anterior a «Hasta».';return}$('re').textContent='';rg={a,b};rStat()});
const tip=e=>{const t=e.target.closest?.('[data-tip]');$('tip').hidden=!t;if(t){$('tip').textContent=t.dataset.tip;const r=t.getBoundingClientRect(),w=$('tip').offsetWidth;$('tip').style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';$('tip').style.top=r.top-14+'px'}};
document.addEventListener('pointerover',tip);document.addEventListener('focusin',tip);addEventListener('scroll',()=>$('tip').hidden=true,{passive:true});
addEventListener('hashchange',route);
$('kf').addEventListener('submit',async e=>{e.preventDefault();$('kg').disabled=true;$('ke').textContent='';$('kg').textContent='Conectando…';try{await Datos.conectar($('ku').value,$('kc').value);$('kc').value='';$('k').close();toast('Listo. Este dispositivo ya está conectado.')}catch(x){$('ke').textContent=x.message}finally{$('kg').disabled=false;$('kg').textContent='Conectar'}});
route();
Datos.iniciar(datos).catch(e=>{console.error(e);$('msg').hidden=false;$('mst').textContent='Este navegador no permite guardar datos. Sal del modo privado y vuelve a abrir la app.';$('mbt').hidden=true});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(e=>console.error(e));
}
