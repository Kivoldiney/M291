/**
 * Danses — version avec Fallback image + animations d'entrée
 */

const SELECT  = document.getElementById('selectDanse');
const FIGURE  = document.getElementById('figure');
const DETAILS = document.getElementById('details');
const APP     = document.getElementById('app');
const TOGGLE  = document.getElementById('toggleTheme');

// Thème
const saved = localStorage.getItem('theme');
if (saved === 'light') { APP.classList.add('light'); TOGGLE.setAttribute('aria-pressed','true'); }
TOGGLE.addEventListener('click', () => {
  APP.classList.toggle('light');
  const light = APP.classList.contains('light');
  TOGGLE.setAttribute('aria-pressed', light ? 'true' : 'false');
  localStorage.setItem('theme', light ? 'light' : 'dark');
});

// SVG de secours (4:3) si l'image externe échoue
const FALLBACK = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iNjAwIiB2aWV3Qm94PSIwIDAgODAwIDYwMCI+CiAgPHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0iIzFmMjU0MCIvPgogIDxnIGZpbGw9IiNhYWIiIGZvbnQtZmFtaWx5PSJBcmlhbCwgSGVsdmV0aWNhLCBzYW5zLXNlcmlmIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIj4KICAgIDx0ZXh0IHg9IjQwMCIgeT0iMzAwIiBmb250LXNpemU9IjI4Ij5JbWFnZSBpbmRpc3BvbmlibGU8L3RleHQ+CiAgPC9nPgo8L3N2Zz4=';

// Chargement JSON
init();
async function init(){
  try{
    const res = await fetch('./dances.json', { cache:'no-store' });
    if(!res.ok) throw new Error('Impossible de charger dances.json');
    const data = await res.json();

    // Menu
    SELECT.innerHTML = data.map(d => `<option value="${d.id}">${d.nom}</option>`).join('');
    if(data.length){ SELECT.value = data[0].id; render(data[0]); }
    SELECT.addEventListener('change', () => {
      const d = data.find(x => x.id === SELECT.value);
      if(d) render(d);
    });
  }catch(err){
    DETAILS.innerHTML = `<p>Erreur : ${err.message}<br><small>Astuce : lance un mini-serveur local (ex. <code>python3 -m http.server 8000</code>) puis ouvre <code>http://localhost:8000</code>.</small></p>`;
    console.error(err);
  }
}

// Ajoute une classe CSS pour relancer l'animation
function animateOnce(el){
  el.classList.remove('enter');
  // forcer un reflow pour redéclencher l'animation
  void el.offsetWidth;
  el.classList.add('enter');
}

function render(d){
  // Image avec fallback si chargement échoue
  FIGURE.innerHTML = `
    <img src="${d.image || FALLBACK}" alt="${d.nom}"
         onerror="this.onerror=null; this.src='${FALLBACK}'"/>
    <span class="badge"><i class="fa-solid fa-location-dot"></i> ${d.region}</span>
    <span class="palette" style="background:${d.couleur}"></span>
  `;
  DETAILS.innerHTML = `
    <h2>${d.nom}</h2>
    <div class="rows">
      <div class="row"><i class="fa-solid fa-seedling"></i><div><strong>Origine</strong><br/>${d.origine}</div></div>
      <div class="row"><i class="fa-solid fa-shirt"></i><div><strong>Costume</strong><br/>${d.costume}</div></div>
      <div class="row"><i class="fa-solid fa-drum"></i>
        <div><strong>Instruments</strong><br/>${d.instruments.map(i=>`<span class="chip">${i}</span>`).join(' ')}</div>
      </div>
      <div class="row"><i class="fa-regular fa-clock"></i><div><strong>Tempo / Tala</strong><br/>${d.temps}</div></div>
    </div>
    <p class="desc">${d.description}</p>
  `;

  // animations d'entrée
  animateOnce(FIGURE);
  animateOnce(DETAILS);
}
