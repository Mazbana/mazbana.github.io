{
// Tarifs par défaut (grilles juillet 2026), utilisés tant que la base en ligne n'a pas répondu.
// [nom, nettoyage+repassage, repassage seul (10 DH uniforme)] — prix unique magasin / domicile
const DEF={
'Hauts':[['Chemise sur cintre',20,10],['Chemise pliée',20,10],['Chemise / haut en soie',25,10],['Chemisier / blouse',25,10],['T-shirt',18,10],['T-shirt délicat',20,10],['Polo',18,10],['Polo délicat',20,10],['Débardeur',15,10],['Pull',30,10],['Pull épais',35,10],['Cardigan en laine',40,10],['Gilet',20,10]],
'Bas':[['Pantalon simple',25,10],['Pantalon délicat',30,10],['Pantalon cuir / daim',180,10],['Jean',25,10],['Jupe courte',20,10],['Jupe longue',25,10],['Bermuda',15,10],['Pyjama',20,10],['Survêtement',25,10]],
'Costumes & vestes':[['Costume 2 pièces',50,10],['Costume 3 pièces',70,10],['Veste / blazer',30,10],['Veste / blazer fragile',45,10],['Tailleur femme',50,10],['Cravate',15,10],['Cravate délicate',18,10]],
'Robes':[['Robe courte',35,10],['Robe longue',45,10],['Robe de soirée délicate',200,10,1],['Robe cuir / daim',250,null,1],['Robe de mariage',390,10],['Combinaison',50,10],['Combinaison délicate',70,10]],
'Manteaux':[['Manteau / blouson mi-saison',40,10],['Manteau épais / hiver',60,10],['Manteau simple',45,10],['Parka',50,10],['Doudoune',50,null],['Doudoune délicate',90,null],['Veste cuir / daim',250,null,1]],
'Traditionnel':[['Djellaba simple',35,10,1],['Djellaba délicate',75,10],['Caftan simple',40,10],['Caftan brodé (à partir de)',250,10,1],['Tenue traditionnelle 2 pièces',390,10,1],['Jabadour',80,10],['Selham',100,10]],
'Maison':[['Drap simple',25,10],['Housse de couette',35,10],['Couette 1 place',40,null],['Couette 2 places',50,null],['Couverture laine',45,null],['Oreiller',10,2],['Serviette petite',10,2],['Serviette moyenne',15,10],['Serviette grande',18,10],['Peignoir',20,10],['Nappe standard',18,10],['Serviette de table',5,2],['Tapis de bain',15,null],['Tapis (au m²)',40,null]],
'Accessoires':[['Écharpe / foulard',18,10],['Foulard carré en soie',30,10,1],['Chaussures',35,null],['Chaussures cuir / daim',50,null,1],['Sac',40,null]]

};
const CATS=Object.keys(DEF);
let k0=0;
const DEFALL=Object.entries(DEF).flatMap(([c,a])=>a.map(r=>({id:'a'+String(++k0).padStart(3,'0'),c,n:r[0],p:[r[1],r[2]],o:k0,f:!!r[3]})));
const DEFTIERS={mag:[{m:500,p:5},{m:1000,p:10},{m:1500,p:15}],dom:[{m:1000,p:5},{m:2000,p:10},{m:3000,p:15}]};

const PHOTOS=[['comptoir.jpg','Accueil au comptoir','Vous déposez votre linge, il est compté devant vous.'],['tri.jpg','Contrôle et tri','Poches vidées, taches repérées, tri par tissu et couleur.'],['etiquetage.jpg','Étiquetage','Chaque pièce reçoit le numéro de votre commande.'],['machine.jpg','Nettoyage','Machines professionnelles, programme adapté à chaque tissu.'],['repassage.jpg','Repassage','Défroissage vapeur et finitions à la main.'],['emballage.jpg','Emballage','Une housse sur mesure protège chaque vêtement.'],['convoyeur.jpg','Prêt à rendre','Rangé sur le convoyeur jusqu’au retrait ou à la livraison.']];
const PROS=[['Traiteurs','Mariages et réceptions',['Nappes et jupes de buffet','Housses et nœuds de chaises','Serviettes de table','Tenues de cuisine et de service']],
['Restaurants','Salle et cuisine',['Nappes et sets de table','Serviettes, torchons, lavettes','Vestes et tabliers de cuisine','Tenues des serveurs']],
['Spas & hammams','Bien-être',['Serviettes et draps de bain','Peignoirs et fouta','Draps de table de massage','Tenues du personnel']],
['Salons de coiffure','Coiffure et barbier',['Serviettes de coiffure','Capes de coupe et de coloration','Kimonos clients','Tabliers et blouses']],
['Cliniques','Cabinets et cliniques',['Draps et taies d’oreiller','Blouses de patients','Blouses et tenues du personnel','Housses de table d’examen']]];
const WA='212678730810';

let all=DEFALL.slice(), tiers=DEFTIERS, mode='mag', cat='quotidien', q='', cart={}, autres=0;
try{const s=JSON.parse(localStorage.getItem('mzb-cart2')||'null');if(s){cart=s.cart||{};autres=+s.autres||0}}catch(e){}
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cats=()=>{const s=[...CATS];for(const x of all)if(!s.includes(x.c))s.push(x.c);return s.filter(c=>all.some(x=>x.c===c))};
const find=id=>all.find(x=>x.id===id);
const PALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const pnorm=c=>String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const ppretty=c=>{const n=pnorm(c);return n.length===11&&n.startsWith('MZB')?`MZB-${n.slice(3,7)}-${n.slice(7)}`:n};
async function phash(c){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pnorm(c)),'PBKDF2',false,['deriveBits']);const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode('mazbana.com|promo|v1'),iterations:150000},k,256);return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,40)}
let promoMap=null, promo=null, promos=[];
const fmt=(v,f)=>(f?'à partir de ':'')+v+' DH';
const price=(x,svc)=>{const v=x.p[svc==='r'?1:0];return typeof v==='number'?v:null};
function save(){try{localStorage.setItem('mzb-cart2',JSON.stringify({cart,autres}))}catch(e){}}

// ---------- site public
const GROUPS=[{k:'quotidien',n:'Habits du quotidien',s:'Chemises, t-shirts, pulls, pantalons',i:'shirt',c:['Hauts','Bas']},{k:'costumes',n:'Costumes & vestes',s:'Costumes, blazers, cravates',i:'suit',c:['Costumes & vestes']},{k:'robes',n:'Robes & soirée',s:'Robes, combinaisons, mariage',i:'longdress',c:['Robes']},{k:'manteaux',n:'Manteaux & doudounes',s:'Manteaux, parkas, doudounes',i:'coat',c:['Manteaux']},{k:'trad',n:'Tenues traditionnelles',s:'Djellabas, caftans, jabadours',i:'caftan',c:['Traditionnel']},{k:'maison',n:'Linge de maison',s:'Draps, couettes, serviettes, tapis',i:'quilt',c:['Maison']},{k:'acc',n:'Accessoires & cuir',s:'Foulards, chaussures, sacs',i:'shoe',c:['Accessoires']}];
const grpOf=x=>{const g=GROUPS.find(g=>g.c.includes(x.c));return g?g.k:'autres'};
function groups(){const gs=GROUPS.slice();if(all.some(x=>grpOf(x)==='autres'))gs.push({k:'autres',n:'Autres articles',s:'Nouveautés',i:'hanger'});return gs.filter(g=>all.some(x=>grpOf(x)===g.k))}
function drawCats(){const gs=groups();if(!gs.some(g=>g.k===cat))cat=gs[0]?.k;
  $('cats').innerHTML=gs.map(g=>{const n=all.filter(x=>grpOf(x)===g.k).reduce((s,x)=>s+((cart[x.id]||{}).q||0),0);return `<button type="button" role="tab" data-c="${g.k}" aria-pressed="${!q&&g.k===cat}" aria-selected="${!q&&g.k===cat}">${n?`<span class="cnt">${n}</span>`:''}<svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[g.i]}</svg>${esc(g.n)}</button>`}).join('');
  const g=gs.find(g=>g.k===cat);$('cattl').innerHTML=q?`Résultats pour « ${esc(q)} »`:(g?`${esc(g.n)} <span>${esc(g.s)}</span>`:'');}
const ICONS={
shirt:'<path d="M17 8l7 4 7-4 9 5-3.5 8-4.5-2v21H16V19l-4.5 2L8 13z" class="f"/><path d="M17 8l3 7 4-3 4 3 3-7"/><path d="M24 15v25"/><circle cx="24" cy="22" r=".8"/><circle cx="24" cy="29" r=".8"/>',
tshirt:'<path d="M17 9c1.5 3 4 4.5 7 4.5S29.5 12 31 9l9 5-3.5 7L32 19v20H16V19l-4.5 2L8 14z" class="f"/>',
polo:'<path d="M17 9c1.5 3 4 4.5 7 4.5S29.5 12 31 9l9 5-3.5 7L32 19v20H16V19l-4.5 2L8 14z" class="f"/><path d="M19.5 10.5L24 16l4.5-5.5"/><path d="M24 16v5"/>',
tank:'<path d="M18 8v4c0 3.5 2.7 6 6 6s6-2.5 6-6V8l4 2.5V40H14V10.5z" class="f"/>',
pull:'<path d="M17 9c2 2.5 4.5 3.5 7 3.5S29 11.5 31 9l8 4 2 22h-6l-2-14v19H15V21l-2 14H7l2-22z" class="f"/><path d="M15 37h18M7.3 32h5.6M35.1 32h5.6"/>',
cardigan:'<path d="M17 9c2 2.5 4.5 3.5 7 3.5S29 11.5 31 9l8 4 2 22h-6l-2-14v19H15V21l-2 14H7l2-22z" class="f"/><path d="M24 13v27"/><circle cx="26.5" cy="20" r=".8"/><circle cx="26.5" cy="26" r=".8"/><circle cx="26.5" cy="32" r=".8"/>',
pants:'<path d="M15 7h18l2 33h-7.5L24 19l-3.5 21H13z" class="f"/><path d="M15 11h18"/>',
jean:'<path d="M15 7h18l2 33h-7.5L24 19l-3.5 21H13z" class="f"/><path d="M15 11h18M17 11c.5 3 2 4.5 4.5 5M31 11c-.5 3-2 4.5-4.5 5M24 11v8"/>',
skirt:'<path d="M18 9h12l7 30H11z" class="f"/><path d="M18 13h12M21 13l-3 26M27 13l3 26"/>',
short:'<path d="M14 10h20l3 19h-9.5L24 19l-3.5 10H11z" class="f"/><path d="M14 14h20"/>',
suit:'<path d="M16 8l8 6 8-6 8 5-2 27H10L8 13z" class="f"/><path d="M16 8l5 14 3-8 3 8 5-14"/><path d="M24 14l-1.8 3 1.8 11 1.8-11z"/>',
jacket:'<path d="M16 8l8 6 8-6 8 5-2 27H10L8 13z" class="f"/><path d="M16 8l5 14 3-6 3 6 5-14M24 16v24"/><circle cx="26.5" cy="28" r=".8"/><circle cx="26.5" cy="34" r=".8"/>',
tie:'<path d="M21 6h6l-1.2 5.5L31 33l-7 8-7-8 5.2-21.5z" class="f"/><path d="M22.2 11.5h3.6"/>',
dress:'<path d="M19 6h10l-1 7 8 21H12l8-21z" class="f"/><path d="M20 13h8"/>',
longdress:'<path d="M19 5h10l-1 8 11 30H9l11-30z" class="f"/><path d="M20 13h8M24 17v4"/>',
jumpsuit:'<path d="M18 6h12l-1 10 3.5 26h-7L24 26l-1.5 16h-7L19 16z" class="f"/><path d="M19 16h10"/>',
coat:'<path d="M16 7l8 5 8-5 7 5-1 30H10L9 12z" class="f"/><path d="M24 12v30M11 26h26"/><circle cx="27" cy="18" r=".8"/><circle cx="27" cy="32" r=".8"/>',
puffer:'<path d="M15 9l9 3 9-3 6 4v26H9V13z" class="f"/><path d="M9 20h30M9 27h30M9 34h30M24 12v27"/>',
djellaba:'<path d="M24 4c-4 0-6 3-6 6l-10 6 3 5 6-2-3 25h20l-3-25 6 2 3-5-10-6c0-3-2-6-6-6z" class="f"/><path d="M24 14v30M21.5 14h5"/>',
caftan:'<path d="M19 6h10l2 7 9 6-2.5 4.5L33 21l4 23H11l4-23-4.5 2.5L8 19l9-6z" class="f"/><path d="M24 7v37M21 18l3 2 3-2M21 26l3 2 3-2M21 34l3 2 3-2"/>',
selham:'<path d="M24 5c-4 0-6 3-6 6L8 42h32L30 11c0-3-2-6-6-6z" class="f"/><path d="M18 11c2 1.5 4 2 6 2s4-.5 6-2M24 13v29"/>',
sheet:'<path d="M8 14h32v8H8zM8 22h32v8H8zM8 30h32v8H8z" class="f"/><path d="M34 14v24"/>',
quilt:'<path d="M8 10h32v28H8z" class="f"/><path d="M8 19.3h32M8 28.6h32M18.7 10v28M29.3 10v28"/>',
pillow:'<path d="M10 14c5 2 23 2 28 0 2 7 2 13 0 20-5-2-23-2-28 0-2-7-2-13 0-20z" class="f"/><path d="M15 24h18" opacity=".5"/>',
towel:'<path d="M12 10h24v28H12z" class="f"/><path d="M12 30h24M12 34h24M9 10h30"/>',
bathrobe:'<path d="M16 7l8 6 8-6 9 7-4 6-3-2v22H14V18l-3 2-4-6z" class="f"/><path d="M20 13l4 14 4-14M14 27h20M20 27l-2 7M28 27l2 7"/>',
napkin:'<path d="M10 36L24 10l14 26z" class="f"/><path d="M17 23h14"/>',
tablecloth:'<path d="M8 15h32l-2 20H10z" class="f"/><path d="M16 15l-1 20M24 15v20M32 15l1 20"/>',
rug:'<path d="M12 12h24v24H12z" class="f"/><path d="M16 16h16v16H16zM14 12V8M19 12V8M24 12V8M29 12V8M34 12V8M14 40v-4M19 40v-4M24 40v-4M29 40v-4M34 40v-4"/>',
scarf:'<path d="M15 9c5 3 13 3 18 0l1.5 6.5c-3 2-6.5 3-10.5 3l3 21h-6l-1-13-3.5 11h-6l5.5-19c-1.5-1-2.5-2.5-3-4z" class="f"/><path d="M21 33h6"/>',
square:'<path d="M24 6l18 18-18 18L6 24z" class="f"/><path d="M24 13l11 11-11 11-11-11z"/>',
shoe:'<path d="M6 32c0-6 1-13 3-15l5 3c2.5 2 6 3 9.5 3L37 26c4 1 5 4 5 6v2H6z" class="f"/><path d="M6 35.5h36M15 20.5l2 3M19 22l1.5 2.5"/>',
bag:'<path d="M10 18h28l-3 22H13z" class="f"/><path d="M18 18c0-6 3-9 6-9s6 3 6 9M10 24h28"/>',
hanger:'<path d="M24 15a3.2 3.2 0 1 1 3.2-3.2c0 2.2-3.2 2.2-3.2 4.2L8.5 26c-2 1.2-1.2 3.5 1 3.5h29c2.2 0 3-2.3 1-3.5z"/>'
};
const ICON_RULES=[[/chemisier|blouse|chemise|haut en soie/,'shirt'],[/t-shirt/,'tshirt'],[/polo/,'polo'],[/débardeur/,'tank'],[/pull/,'pull'],[/cardigan|gilet/,'cardigan'],[/jean/,'jean'],[/pantalon|pyjama|survêtement/,'pants'],[/jupe/,'skirt'],[/bermuda|short/,'short'],[/costume|tailleur/,'suit'],[/veste|blazer/,'jacket'],[/cravate/,'tie'],[/robe de soirée|mariage|robe longue/,'longdress'],[/robe/,'dress'],[/combinaison/,'jumpsuit'],[/doudoune/,'puffer'],[/manteau|parka|blouson/,'coat'],[/djellaba|jabadour/,'djellaba'],[/caftan|tenue traditionnelle/,'caftan'],[/selham/,'selham'],[/drap/,'sheet'],[/housse|couette|couverture/,'quilt'],[/oreiller/,'pillow'],[/peignoir/,'bathrobe'],[/serviette de table/,'napkin'],[/serviette/,'towel'],[/nappe/,'tablecloth'],[/tapis/,'rug'],[/foulard carré/,'square'],[/écharpe|foulard/,'scarf'],[/chaussure/,'shoe'],[/sac/,'bag']];
const iconFor=n=>{const s=String(n||'').toLowerCase();for(const [r,k] of ICON_RULES)if(r.test(s))return k;return 'hanger'};
const iconSvg=n=>`<svg viewBox="0 0 48 48" aria-hidden="true">${ICONS[iconFor(n)]}</svg>`;

function drawList(){
  const rows=(q?all.filter(x=>x.n.toLowerCase().includes(q)):all.filter(x=>grpOf(x)===cat)).filter(x=>price(x,'l')!=null||price(x,'r')!=null);
  const kn='';
  $('list').innerHTML=kn+(rows.length?rows.map((x,i)=>{
    const e=cart[x.id]||{q:0,s:'l'}, L=price(x,'l'), R=price(x,'r');
    const s=(L==null)?'r':(R==null?'l':e.s);
    const opt=(L!=null&&R!=null)?`<select class="opt" data-k="${x.id}" aria-label="Prestation pour ${esc(x.n)}"><option value="l"${s==='l'?' selected':''}>Nettoyage + repassage · ${fmt(L,x.f)}</option><option value="r"${s==='r'?' selected':''}>Repassage seul · ${fmt(R,x.f)}</option></select>`:`<span class="opt pr">${fmt(L!=null?L:R,x.f)}${L==null?' · repassage':''}</span>`;
    return `<div class="it" style="animation-delay:${Math.min(i,12)*35}ms"><span class="ic">${iconSvg(x.n)}</span><div><div class="nm">${esc(x.n)}</div></div>${opt}<div class="qty"><button type="button" data-k="${x.id}" data-d="-1" aria-label="Retirer ${esc(x.n)}">−</button><output>${e.q}</output><button type="button" class="add" data-k="${x.id}" data-d="1" aria-label="Ajouter ${esc(x.n)}">+</button></div></div>`}).join(''):'<div class="it"><div class="pr">Aucun article ne correspond. Écrivez-nous sur WhatsApp pour un devis.</div></div>');
}
function lines(){return Object.entries(cart).filter(([,e])=>e.q>0).map(([k,e])=>{const x=find(k);if(!x)return null;const L=price(x,'l'),R=price(x,'r');const s=L==null?'r':(R==null?'l':e.s);const u=price(x,s);if(u==null)return null;return{n:x.n,q:e.q,s,u,t:u*e.q,f:!!x.f}}).filter(Boolean)}
const NOTE='ℹ️ Ce calcul est estimatif. Un ticket sera renvoyé sur WhatsApp dès la réception du linge en magasin, avec le prix définitif et l\'estimation de livraison.';
function detail(L){
  const tot=L.reduce((s,l)=>s+l.t,0);let t='';
  if(L.length)t+=L.map(l=>`• ${l.q} × ${l.n}${l.s==='r'?' (repassage seul)':''} = ${fmt(l.t,l.f)}`).join('\n');
  if(autres)t+=(t?'\n':'')+`• ${autres} × Pièce${autres>1?'s':''} non identifiée${autres>1?'s':''} = prix calculé au magasin`;
  if(L.length)t+=`\n\nTotal estimé : ${fmt(tot,L.some(l=>l.f))}`+(autres?' (hors pièces non identifiées)':'');
  return t;
}
function message(L){return `Bonjour Mazbana.com,\nJe souhaite passer une commande.\n\n`+detail(L)+`\n\n`+NOTE}
function render(){
  const L=lines(), tot=L.reduce((s,l)=>s+l.t,0);
  $('cart').innerHTML=(L.length||autres)?L.map(l=>`<li><span>${l.q} × ${esc(l.n)}${l.s==='r'?' · repassage':''}</span><b>${fmt(l.t,l.f)}</b></li>`).join('')+(autres?`<li><span>${autres} × pièce${autres>1?'s':''} non identifiée${autres>1?'s':''}</span><b>au magasin</b></li>`:''):'<li class="empty">Ajoutez des articles avec le bouton +</li>';
  $('total').textContent=fmt(tot,L.some(l=>l.f));
  $('au-n').textContent=autres;
  save();
}
const refresh=()=>{drawCats();drawList();render()};
const setMode=m=>{mode=m;render()};
$('au-p').onclick=()=>{autres=Math.min(500,autres+1);render()}; $('au-m').onclick=()=>{autres=Math.max(0,autres-1);render()};

$('cats').onclick=e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;q='';$('q').value='';drawCats();drawList();if(innerWidth<900){const l=$('cattl');const y=l.getBoundingClientRect().top+scrollY-80;if(l.getBoundingClientRect().top>innerHeight*.6||l.getBoundingClientRect().top<0)scrollTo({top:y,behavior:'smooth'})}};
$('q').oninput=e=>{q=e.target.value.trim().toLowerCase();drawCats();drawList()};
$('list').onclick=e=>{const b=e.target.closest('button[data-k]');if(!b)return;const k=b.dataset.k;const c=cart[k]||{q:0,s:'l'};c.q=Math.max(0,c.q+ +b.dataset.d);cart[k]=c;const o=b.parentNode.querySelector('output');o.textContent=c.q;render();drawCats();const bp=el=>{el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')};bp(o);bp($('total'))};
$('list').onchange=e=>{const s=e.target.closest('select[data-k]');if(!s)return;const k=s.dataset.k;const c=cart[k]||{q:0,s:'l'};c.s=s.value;cart[k]=c;render()};

$('copy').onclick=async()=>{const L=lines();if(!L.length&&!autres){$('msg').textContent='Ajoutez au moins un article.';return}
  const t=message(L);
  try{await navigator.clipboard.writeText(t);$('msg').textContent='Message copié : collez-le dans WhatsApp au 06 78 73 08 10.'}catch(err){$('msg').textContent='Copie impossible ici : utilisez le bouton WhatsApp.'}};

$('gal').innerHTML=PHOTOS.map(([f,t,d])=>`<figure><img src="img/${f}" alt="${esc(t)}" loading="lazy"><figcaption><b>${esc(t)}</b><span>${esc(d)}</span></figcaption></figure>`).join('');
const go=d=>{const g=$('gal');g.scrollBy({left:d*(g.firstElementChild.offsetWidth+16),behavior:'smooth'})};
$('gp').onclick=()=>go(-1); $('gn').onclick=()=>go(1);
$('gal').onkeydown=e=>{if(e.key==='ArrowRight'){go(1);e.preventDefault()}if(e.key==='ArrowLeft'){go(-1);e.preventDefault()}};

let pi=0;
function pros(){
  $('pgrid').innerHTML=PROS.map(([n,s],i)=>`<button type="button" class="pro" data-i="${i}" aria-pressed="${i===pi}"><b>${esc(n)}</b><span>${esc(s)}</span></button>`).join('');
  const [n,,l]=PROS[pi];
  const msg=encodeURIComponent(`Bonjour Mazbana.com, je suis un professionnel (${n}) et je souhaite un rendez-vous pour une offre linge.`);
  $('pdet').innerHTML=`<b>Ce que nous prenons en charge pour les ${esc(n.toLowerCase())}</b><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><a class="btn wa" href="https://wa.me/${WA}?text=${msg}" target="_blank" rel="noopener">Demander un rendez-vous</a>`;
}
$('pgrid').onclick=e=>{const b=e.target.closest('.pro');if(!b)return;pi=+b.dataset.i;pros()};

const H=[['Lundi','9h – 18h30',[9,18.5]],['Mardi','9h – 18h30',[9,18.5]],['Mercredi','9h – 18h30',[9,18.5]],['Jeudi','9h – 18h30',[9,18.5]],['Vendredi','9h – 18h30',[9,18.5]],['Samedi','9h – 16h30',[9,16.5]],['Dimanche','Fermé',null]];
const now=new Date(), di=(now.getDay()+6)%7, hh=now.getHours()+now.getMinutes()/60;
$('hours').innerHTML=H.map(([d,t],i)=>`<tr${i===di?' class="today"':''}><td>${d}</td><td>${t}</td></tr>`).join('');
const rr=H[di][2], isOpen=rr&&hh>=rr[0]&&hh<rr[1], o=$('open');
o.textContent=isOpen?'Ouvert en ce moment':'Fermé en ce moment';
o.style.background=isOpen?'var(--lime)':'var(--line)'; o.style.color=isOpen?'#14200A':'var(--ink)';
refresh(); pros();

// ---------- espace gérant
let db=null, canEdit=false, gpending=false;
const num=v=>{v=String(v).replace(',','.').trim();if(v==='')return null;const n=Number(v);return isFinite(n)&&n>=0?Math.round(n*100)/100:undefined};
const gin=()=>$('g-rows').contains(document.activeElement);
function showGerant(){
  const want=location.hash==='#gerant';
  $('gerant').classList.toggle('on',want);
  $('gno').hidden=!want||canEdit; $('gbody').hidden=!want||!canEdit;
  if(want)$('gerant').scrollIntoView();
}
function gCats(){
  const cs=cats(); const opts=c=>cs.map(x=>`<option${x===c?' selected':''}>${esc(x)}</option>`).join('');
  const cur=$('g-c').value||'Toutes';
  $('g-c').innerHTML=`<option>Toutes</option>`+opts(cur); $('g-c').value=cs.includes(cur)?cur:'Toutes';
  if(!$('a-c').options.length)$('a-c').innerHTML=opts('Hauts');
}
function gRows(){
  if(gin()){gpending=true;return}
  gpending=false; gCats();
  const c=$('g-c').value, qq=$('g-q').value.trim().toLowerCase();
  const rows=all.filter(x=>(c==='Toutes'||x.c===c)&&(!qq||x.n.toLowerCase().includes(qq)));
  const cs=cats();
  $('g-rows').innerHTML=rows.map(x=>`<tr data-id="${x.id}"><td><input class="gin" data-f="n" value="${esc(x.n)}" aria-label="Nom"></td><td><select class="gin" data-f="c" aria-label="Catégorie">${cs.map(y=>`<option${y===x.c?' selected':''}>${esc(y)}</option>`).join('')}</select></td>${[0,1].map(i=>`<td><input class="gin n" data-f="p${i}" inputmode="decimal" value="${x.p[i]==null?'':x.p[i]}" aria-label="Prix"></td>`).join('')}<td><select class="gin" data-f="f" aria-label="Type de prix"><option value=""${x.f?'':' selected'}>Prix fixe</option><option value="1"${x.f?' selected':''}>À partir de</option></select></td><td class="ok"></td><td><button type="button" class="del">Supprimer</button></td></tr>`).join('')||'<tr><td colspan="7">Aucun article.</td></tr>';
}
async function saveRow(tr){
  const id=tr.dataset.id, x=find(id); if(!x)return;
  const n=tr.querySelector('[data-f=n]').value.trim(), c=tr.querySelector('[data-f=c]').value;
  const p=[0,1].map(i=>num(tr.querySelector(`[data-f=p${i}]`).value)), f=tr.querySelector('[data-f=f]').value==='1';
  const ok=tr.querySelector('.ok');
  if(!n||p.some(v=>v===undefined)){ok.textContent='Valeur invalide';ok.style.color='#B3261E';return}
  if(n===x.n&&c===x.c&&f===!!x.f&&p.every((v,i)=>v===(x.p[i]??null)))return;
  ok.style.color=''; ok.textContent='Enregistrement…';
  try{await db.doc('tarifs/'+id).set({n,c,p,o:x.o,f});Object.assign(x,{n,c,p,f});ok.textContent='Enregistré';refresh()}
  catch(e){ok.textContent='Échec';ok.style.color='#B3261E'}
}
$('g-rows').addEventListener('change',e=>{const tr=e.target.closest('tr[data-id]');if(tr)saveRow(tr)});
$('g-rows').addEventListener('focusout',()=>setTimeout(()=>{if(gpending&&!gin())gRows()},0));
$('g-rows').addEventListener('click',async e=>{
  const b=e.target.closest('.del');if(!b)return;const tr=b.closest('tr');
  if(!b.classList.contains('warn')){b.classList.add('warn');b.textContent='Confirmer ?';setTimeout(()=>{b.classList.remove('warn');b.textContent='Supprimer'},4000);return}
  try{await db.doc('tarifs/'+tr.dataset.id).delete();all=all.filter(x=>x.id!==tr.dataset.id);tr.remove();refresh()}catch(err){tr.querySelector('.ok').textContent='Échec'}
});
$('g-c').onchange=gRows; $('g-q').oninput=gRows;
$('gadd').onsubmit=async e=>{
  e.preventDefault(); const n=$('a-n').value.trim(), c=$('a-c').value, p=[0,1].map(i=>num($('a-'+i).value)), f=$('a-f').value==='1';
  if(!n||p.some(v=>v===undefined)||p.every(v=>v==null)){$('a-msg').textContent='Indiquez un nom et au moins un prix valide.';return}
  const id='a'+Date.now(), o=Math.max(0,...all.map(x=>x.o||0))+1;
  try{await db.doc('tarifs/'+id).set({n,c,p,o,f});all.push({id,n,c,p,o,f});$('gadd').reset();$('a-msg').textContent=`« ${n} » ajouté.`;refresh();gRows()}
  catch(err){$('a-msg').textContent='Échec de l’enregistrement.'}
};
function pRows(){
  if(document.activeElement?.closest?.('#p-rows'))return;
  const fp=$('p-fp').value,fa=$('p-fa').value;
  const rows=promos.filter(x=>(!fp||String(x.p)===fp)&&(!fa||(x.a?'1':'0')===fa));
  $('p-rows').innerHTML=rows.map(x=>`<tr data-h="${esc(x.id)}" class="${x.a?'':'off'}"><td>${esc(x.code)}</td><td>−${+x.p} %</td><td><input class="gin" data-f="n" value="${esc(x.n||'')}" aria-label="Client ou note"></td><td><select class="gin" data-f="a" aria-label="Statut"><option value="1"${x.a?' selected':''}>Actif</option><option value="0"${x.a?'':' selected'}>Désactivé</option></select></td><td class="ok"><button type="button" class="del pc">Copier</button></td></tr>`).join('')||`<tr><td colspan="5">${promos.length?'Aucun code pour ce filtre.':'Aucun code pour l\'instant.'}</td></tr>`;
}
$('p-fp').onchange=pRows;$('p-fa').onchange=pRows;
$('p-rows').addEventListener('change',async e=>{
  const tr=e.target.closest('tr[data-h]');if(!tr)return;const x=promos.find(y=>y.id===tr.dataset.h);if(!x)return;
  const n=tr.querySelector('[data-f=n]').value.trim(),aa=tr.querySelector('[data-f=a]').value==='1';
  try{if(aa!==x.a)await db.doc('promoh/'+x.id).set({p:x.p,a:aa});await db.doc('promos/'+x.id).set({code:x.code,p:x.p,a:aa,n,t:x.t||Date.now()});Object.assign(x,{n,a:aa});tr.className=aa?'':'off'}
  catch(err){$('p-msg').textContent='Échec de l’enregistrement.'}
});
$('p-rows').addEventListener('click',async e=>{
  const b=e.target.closest('.pc');if(!b)return;const x=promos.find(y=>y.id===b.closest('tr').dataset.h);if(!x)return;
  const txt=`Bonjour, merci pour votre fidélité ! Voici votre code promo Mazbana.com : ${x.code} (−${x.p} %). Saisissez-le dans le formulaire « Passer commande » sur notre site.`;
  try{await navigator.clipboard.writeText(txt);b.textContent='Copié !'}catch(err){b.textContent=x.code}
  setTimeout(()=>b.textContent='Copier',2500);
});
$('padd').onsubmit=async e=>{
  e.preventDefault();const p=+$('p-p').value,q=Math.max(1,Math.min(20,+$('p-q').value||1)),n=$('p-n').value.trim();
  $('p-msg').textContent='Création…';const made=[];
  try{for(let i=0;i<q;i++){const r=crypto.getRandomValues(new Uint8Array(8));const code='MZB-'+[...r].map(v=>PALPHA[v%32]).join('').replace(/^(.{4})/,'$1-');const h=await phash(code);
      await db.doc('promoh/'+h).set({p,a:true});await db.doc('promos/'+h).set({code,p,a:true,n,t:Date.now()});made.push(code)}
    $('p-msg').textContent=`${made.length} code${made.length>1?'s':''} créé${made.length>1?'s':''} : ${made.join(', ')}`;$('p-n').value=''}
  catch(err){$('p-msg').textContent=(made.length?`${made.length} créé(s), puis échec.`:'Échec de la création.')}
};
window.addEventListener('hashchange',showGerant);
// ===== Animations =====
{const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 // nav shadow
 const nv=document.querySelector('nav');addEventListener('scroll',()=>nv&&nv.classList.toggle('sc',scrollY>10),{passive:true});
 // hero slider
 const sl=[...document.querySelectorAll('#hslide img.sl')],dots=$('hdots');let hi=0,ht=null;
 if(sl.length>1&&dots){dots.innerHTML=sl.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('');
   const show=i=>{sl[hi].classList.remove('on');dots.children[hi].classList.remove('on');hi=(i+sl.length)%sl.length;sl[hi].classList.add('on');dots.children[hi].classList.add('on')};
   if(!calm)ht=setInterval(()=>{if(!document.hidden)show(hi+1)},5000)}
 // gallery autoplay
 const g=$('gal');if(g&&!calm){let pause=false;['pointerenter','touchstart','focusin'].forEach(ev=>g.addEventListener(ev,()=>pause=true,{passive:true}));['pointerleave'].forEach(ev=>g.addEventListener(ev,()=>pause=false));
   setInterval(()=>{if(pause||document.hidden||!g.firstElementChild)return;const r=g.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const end=g.scrollLeft+g.clientWidth>=g.scrollWidth-8;g.scrollTo({left:end?0:g.scrollLeft+g.firstElementChild.offsetWidth+16,behavior:'smooth'})},3800)}
 // scroll reveal
 if(!calm&&'IntersectionObserver' in window){
   const sel='.band:not(.hero):not(#gerant) h2, .band:not(.hero):not(#gerant) .lead, .steps>*, .slots, .fbanner, #videos figure, #gal, #pack .of, #pack figure, #pack .tag, #pros .pgrid>*, #app .pc, #app .cta, #infos .card, #infos details, .shop, footer .in>*, #cats';
   const els=[...document.querySelectorAll(sel)].filter(e=>!e.closest('#cmd'));
   const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target)}}),{threshold:.12,rootMargin:'0px 0px -40px 0px'});
   els.forEach(e=>{const sib=[...e.parentNode.children].filter(c=>els.includes(c));e.style.transitionDelay=Math.min(sib.indexOf(e),6)*80+'ms';e.classList.add('rv');io.observe(e)});
   // fail-safe
   setTimeout(()=>els.forEach(e=>{const r=e.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)e.classList.add('in')}),1500);
 }
}
{const SITE=location.href.split('#')[0],ua=navigator.userAgent||'';
 const ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),and=/Android/.test(ua);
 if(ios)$('pc-ios').classList.add('me');else if(and)$('pc-and').classList.add('me');
 if(and&&!ios)$('pc-and').parentNode.prepend($('pc-and'));
 const say=t=>{$('app-msg').textContent=t};
 $('app-copy').onclick=async()=>{try{await navigator.clipboard.writeText(SITE);say('Lien copié : '+SITE)}catch(e){say(SITE)}};
 $('app-share').onclick=async()=>{if(navigator.share){try{await navigator.share({title:'Mazbana.com · Pressing & Blanchisserie',text:'Pressing Mazbana.com : prix, collecte à domicile et commande WhatsApp.',url:SITE})}catch(e){}}else $('app-copy').click()};
}
$('pack-wa').href=`https://wa.me/${WA}?text=`+encodeURIComponent('Bonjour Mazbana.com, je souhaite réserver un pack au kilo (8 kg lavage + séchage).\nPack : trié (90 DH) / non trié (70 DH)\nRepassage en option (10 DH la pièce) : oui / non — nombre de pièces : …\nMerci de me proposer un créneau.');

(async()=>{
  if(!window.claude?.use){showGerant();
    try{const r=await fetch('prix.json?t='+Date.now(),{cache:'no-store'});if(r.ok){const j=await r.json();const L=(j.articles||[]).map((v,i)=>({id:String(v.id||('x'+i)),n:String(v.n||''),c:String(v.c||'Divers'),p:[0,1].map(k=>typeof v.p?.[k]==='number'?v.p[k]:null),o:+v.o||i,f:v.f===true})).filter(x=>x.n);if(L.length){all=L.sort((a,b)=>a.o-b.o);refresh()}}}catch(e){}
    return}
  const [d,u]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
  db=d; canEdit=(await u?.canEdit?.())??false;
  $('gbtn').hidden=!canEdit||!db;
  if(!db){canEdit=false;showGerant();$('gst').textContent='Base de tarifs indisponible ici.';return}
  showGerant();
  let first=true;
  const timer=setTimeout(()=>{if(first)$('gst').textContent='La base de tarifs ne répond pas ; les tarifs par défaut sont affichés.'},10000);
  db.collection('promoh').onSnapshot(snap=>{const m={};snap.docs.forEach(s=>{const v=s.data();m[s.id]={p:+v.p||0,a:v.a===true}});promoMap=m},()=>{});
  if(canEdit)db.collection('promos').onSnapshot(snap=>{promos=snap.docs.map(s=>{const v=s.data();return{id:s.id,code:String(v.code||''),p:+v.p||0,a:v.a===true,n:String(v.n||''),t:+v.t||0}}).sort((x,y)=>x.p-y.p||x.t-y.t||x.code.localeCompare(y.code));pRows()},()=>{$('p-rows').innerHTML='<tr><td colspan="5">Lecture des codes impossible.</td></tr>'});
  db.collection('tarifs').onSnapshot(snap=>{
    clearTimeout(timer); first=false;
    if(snap.docs.length){
      all=snap.docs.map(s=>{const v=s.data();return{id:s.id,n:String(v.n||''),c:String(v.c||'Divers'),p:[0,1,2,3].map(i=>typeof v.p?.[i]==='number'?v.p[i]:null),o:+v.o||0,f:v.f===true}}).filter(x=>x.n).sort((a,b)=>a.o-b.o);
      $('gst').textContent=`${all.length} articles en ligne · chaque modification est visible aussitôt par les visiteurs.`;
    }else $('gst').textContent='La base est vide : les tarifs par défaut sont affichés.';
    refresh(); gRows();
  },()=>{clearTimeout(timer);$('gst').textContent='Lecture de la base impossible ; les tarifs par défaut sont affichés.'});
})();

// ===== Formulaire « Passer commande » =====
(()=>{
  const dlg=$('cmd'),f=$('cmd-f'),ok=$('cmd-ok'),err=$('c-err');
  const ids=['c-nom','c-pre','c-tel','c-adr','c-nb'];
  const pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
  const modeV=()=>f.querySelector('input[name=c-mode]:checked').value;
  function sel(){
    const L=lines(),tot=L.reduce((s,l)=>s+l.t,0),n=L.reduce((s,l)=>s+l.q,0)+autres;
    const li=L.map(l=>`<li><span>${l.q} × ${esc(l.n)}${l.s==='r'?' · repassage seul':''}</span><b>${fmt(l.t,l.f)}</b></li>`).join('')+(autres?`<li><span>${autres} × pièce${autres>1?'s':''} non identifiée${autres>1?'s':''}</span><b>au magasin</b></li>`:'');
    $('c-sel').innerHTML=n
      ?`<b>Votre sélection (${n} pièce${n>1?'s':''})</b><ul>${li}</ul>${L.length?`<div class="st"><span>Total estimé${autres?' *':''}</span><span>${fmt(tot,L.some(l=>l.f))}</span></div>`+(promo&&promo.p?`<div class="rm"><span>Remise ${esc(promo.code)} (−${promo.p} %)</span><span>−${Math.round(tot*promo.p/100)} DH</span></div><div class="st"><span>Total après remise</span><span>${fmt(tot-Math.round(tot*promo.p/100),L.some(l=>l.f))}</span></div>`:''):''}<p style="margin:6px 0;font-size:13px;color:var(--soft)">${autres?'* Hors pièces non identifiées. ':''}Montant estimatif : vous recevrez un ticket sur WhatsApp dès réception de votre linge en magasin, avec le prix définitif et l'estimation de livraison.</p><a href="#tarifs" data-edit>Modifier ma sélection</a>`
      :`Aucun article choisi. <a href="#tarifs" data-edit>Calculer mon prix</a> pour joindre le détail et le total à votre commande (facultatif).`;
    $('c-sel').querySelector('[data-edit]').onclick=()=>dlg.close();
    if(n)$('c-nb').value=n;
  }
  const SEC={cas:{n:'Casablanca',d:[1,3,5],t:'le lundi, mercredi et vendredi'},bou:{n:'Bouskoura',d:[1,4],t:'le lundi et jeudi'},dar:{n:'Dar Bouazza',d:[2,6],t:'le mardi et samedi'}};
  function okDay(g){const dom=modeV()==='dom';return dom?SEC[$('c-sec').value].d.includes(g):g!==0}
  function nextDay(){const t=new Date();for(let k=0;k<8&&!okDay(t.getDay());k++)t.setDate(t.getDate()+1);$('c-date').value=iso(t)}
  $('c-sec').onchange=()=>{const v=$('c-date').value;if(!v||!okDay(new Date(v+'T12:00').getDay()))nextDay()};
  function syncMode(){const dom=modeV()==='dom';$('c-adr-l').hidden=!dom;$('c-sec-l').hidden=!dom;{const v=$('c-date').value;if(v&&!okDay(new Date(v+'T12:00').getDay()))nextDay()}$('c-date').previousSibling.textContent=dom?'Jour de passage':'Jour de dépôt';
    sel()}
  f.querySelectorAll('input[name=c-mode]').forEach(r=>r.onchange=syncMode);
  function open(){
    try{const m=JSON.parse(localStorage.getItem('mzb-client')||'{}');ids.forEach(i=>{if(m[i]&&!$(i).value&&i!=='c-nb')$(i).value=m[i]})}catch(e){}
    $('c-date').min=iso(new Date());if(!$('c-date').value)nextDay();
    err.textContent='';f.hidden=false;ok.hidden=true;syncMode();
    dlg.showModal?dlg.showModal():dlg.setAttribute('open','');
  }
  document.querySelectorAll('[data-cmd]').forEach(b=>b.addEventListener('click',open));
  $('cmd-x').onclick=()=>dlg.close();
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  $('c-back').onclick=()=>{ok.hidden=true;f.hidden=false};
  const pst=$('c-pst');
  async function applyPromo(){
    const raw=$('c-promo').value,n=pnorm(raw);
    pst.className='pst';
    if(!n){promo=null;pst.textContent='';sel();return true}
    if(!promoMap){promo={code:ppretty(raw),p:null};pst.textContent='Code noté : la remise sera vérifiée en magasin.';sel();return true}
    pst.textContent='Vérification…';
    let h='';try{h=await phash(n)}catch(e){promo={code:ppretty(raw),p:null};pst.textContent='Code noté : la remise sera vérifiée en magasin.';sel();return true}
    if(pnorm($('c-promo').value)!==n)return false;
    const x=promoMap[h];
    if(x&&x.a){promo={code:ppretty(raw),p:x.p,n};pst.className='pst ok';pst.textContent=`Code valide : −${x.p} % sur votre commande.`;sel();return true}
    promo=null;pst.className='pst no';pst.textContent=x?'Ce code n\'est plus valable.':'Code inconnu. Vérifiez l\'orthographe.';sel();return false
  }
  $('c-papp').onclick=applyPromo;
  $('c-promo').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();applyPromo()}});
  $('c-promo').addEventListener('input',()=>{if(promo&&pnorm($('c-promo').value)!==pnorm(promo.code)){promo=null;pst.textContent='';pst.className='pst';sel()}});
  f.onsubmit=async e=>{
    e.preventDefault();
    if(pnorm($('c-promo').value)&&!(promo&&pnorm(promo.code)===pnorm($('c-promo').value))){if(!await applyPromo()){err.textContent='Code promo invalide : corrigez-le ou videz le champ.';return}}
    const v=i=>$(i).value.trim(),dom=modeV()==='dom';
    const tel=v('c-tel').replace(/[\s.\-()]/g,'');
    let m='';
    if(!v('c-nom')||!v('c-pre'))m='Merci d\'indiquer votre nom et votre prénom.';
    else if(!/^(\+?212|0)[5-7]\d{8}$/.test(tel))m='Numéro de téléphone invalide (ex. 06 12 34 56 78).';
    else if(dom&&v('c-adr').length<5)m='Merci d\'indiquer votre adresse complète.';
    else if(!v('c-date'))m='Choisissez le jour de passage.';
    else if(!$('c-cr').value)m='Choisissez un créneau.';
    else if(!(+v('c-nb')>=1))m='Indiquez le nombre de pièces.';
    const d=v('c-date')?new Date(v('c-date')+'T12:00'):null;
    if(!m&&d){if(v('c-date')<iso(new Date()))m='Ce jour est déjà passé.';else if(d.getDay()===0)m='Nous sommes fermés le dimanche, choisissez un autre jour.';else if(d.getDay()===6&&$('c-cr').value.startsWith('Fin'))m='Le samedi, nous fermons à 16h30 : choisissez Matin ou Après-midi.';else if(dom&&!okDay(d.getDay())){const z=SEC[$('c-sec').value];m=`À ${z.n}, nos tournées passent ${z.t} : choisissez l'un de ces jours.`}}
    if(m){err.textContent=m;return}
    const jour=d.toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
    let t=`Bonjour Mazbana.com, je souhaite passer commande.\n\n`+
      `Nom : ${v('c-nom')}\nPrénom : ${v('c-pre')}\nTéléphone : ${v('c-tel')}\n`+
      `Service : ${dom?'Collecte et livraison à domicile (gratuites)':'Dépôt au magasin'}\n`+
      (dom?`Secteur : ${SEC[$('c-sec').value].n}\nAdresse : ${v('c-adr').replace(/\s*\n\s*/g,', ')}\n`:'')+
      `${dom?'Passage':'Dépôt'} : ${jour}, ${$('c-cr').value}\nNombre de pièces : ${+v('c-nb')}`;
    const L=lines(),D=detail(L);if(D)t+=`\n\nDétail de la commande :\n`+D;
    if(promo){const tot=L.reduce((s,l)=>s+l.t,0),fr=L.some(l=>l.f);
      t+=`\n\n🎁 Code promo : ${promo.code}`+(promo.p?` (−${promo.p} %)`:' (à vérifier en magasin)');
      if(promo.p&&L.length){const r=Math.round(tot*promo.p/100);t+=`\nRemise : −${r} DH\nTotal estimé après remise : ${fmt(tot-r,fr)}`}}
    t+=`\n\n`+NOTE;
    if(dom)t+=`\n\nJe vous envoie ma localisation juste après.`;
    try{localStorage.setItem('mzb-client',JSON.stringify(Object.fromEntries(ids.filter(i=>i!=='c-nb').map(i=>[i,v(i)]))))}catch(e){}
    const url=`https://wa.me/${WA}?text=`+encodeURIComponent(t);
    $('c-recap').textContent=t;$('c-wa').href=url;f.hidden=true;ok.hidden=false;
    let w=null;try{w=window.open(url,'_blank','noopener')}catch(e){}
  };
})();
}
