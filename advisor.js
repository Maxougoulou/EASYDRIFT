(async function(){
  const out  = document.getElementById('out');
  const make = document.getElementById('make');
  const model= document.getElementById('model');
  const year = document.getElementById('year');
  const q    = document.getElementById('q');

  // charge le catalogue V2
  let CATALOG = [];
  try {
    const r = await fetch('data/catalogue-easydrift-v2.json',{cache:'no-store'});
    const j = await r.json();
    CATALOG = j.items || [];
  } catch(e){
    show(`<b>Erreur :</b> catalogue introuvable. Place le fichier dans <code>/data/catalogue-easydrift-v2.json</code>.`);
    return;
  }

  // marques
  const makes = [...new Set(CATALOG.map(x=>x.make))].sort((a,b)=>a.localeCompare(b,'fr'));
  makes.forEach(m => { const o=document.createElement('option'); o.value=o.textContent=m; make.appendChild(o); });
  make.addEventListener('change', fillModels);
  model.addEventListener('change', displayBySelection);
  document.getElementById('search').addEventListener('click', runSearch);

  function fillModels(){
    const list = CATALOG.filter(x=>x.make===make.value).map(x=>x.model);
    const unique = [...new Set(list)].sort((a,b)=>a.localeCompare(b,'fr'));
    model.innerHTML = '<option value="">—</option>';
    unique.forEach(m => { const o=document.createElement('option'); o.value=o.textContent=m; model.appendChild(o); });
    model.disabled = unique.length===0;
  }

  function show(html){ out.style.display='block'; out.innerHTML = html; }
  function normalize(s){ return (s||'').toLowerCase().replace(/[^a-z0-9 àâäçéèêëîïôöùûü-]/gi,' ').replace(/\s+/g,' ').trim(); }

  function display(item){
    const s = item.setup || {};
    const nankaModel = s.model || guessNankangModelForSegment(item.segment, s.tire);
    const clip = `${item.make} ${item.model}${item.years?` (${item.years})`:''}\n` +
                 `Anneau: ${s.ring}\nJante: ${s.wheel_in}"\nPneu support: ${s.tire} – NANKANG ${nankaModel}`;

    show(`
      <div style="font-weight:700">${item.make} ${item.model}${item.years?` <span class="muted">(${item.years})</span>`:''}</div>
      <div class="pill">Anneau : <b>${s.ring}</b></div>
      <div class="pill">Jante : <b>${s.wheel_in}"</b></div>
      <div class="pill">Pneu support : <b>${s.tire} – NANKANG ${nankaModel}</b></div>
      ${s.note?`<div style="margin-top:8px" class="muted">${s.note}</div>`:''}
      <div style="margin-top:10px"><button class="button" id="copy">Copier</button></div>
    `);

    document.getElementById('copy').onclick = async () => {
      try { await navigator.clipboard.writeText(clip); document.getElementById('copy').textContent='Copié !'; }
      catch(e){ alert('Impossible de copier'); }
    };
  }

  function displayBySelection(){
    if(!make.value || !model.value){ show('Sélectionne Marque + Modèle.'); return; }
    const hit = CATALOG.find(x=>x.make===make.value && x.model===model.value);
    if(!hit){ show('Aucun setup pour ce modèle.'); return; }
    display(hit);
  }

  function runSearch(){
    const nq = normalize(q.value);
    if(!nq && !make.value){ show('Tape un mot-clé ou choisis Marque/Modèle.'); return; }
    if(make.value && model.value){ displayBySelection(); return; }
    // recherche libre
    const hits = CATALOG.map(x => ({score: scoreMatch(nq,x), item:x}))
                        .filter(x => x.score>0)
                        .sort((a,b)=>b.score-a.score);
    if(!hits.length){ show('Aucun résultat. Essaie "clio", "golf", "megane", "yaris"...'); return; }
    display(hits[0].item);
  }

  function scoreMatch(q, item){
    if(!q) return 0;
    const hay = normalize(`${item.make} ${item.model}`);
    let s=0; q.split(' ').forEach(tok => { if(hay.includes(tok)) s+=1; });
    return s;
  }

  function guessNankangModelForSegment(segment, tireStr){
    const w = (()=>{ const m=(tireStr||'').match(/^(\d{2,3})\//); return m?parseInt(m[1],10):0; })();
    if(segment==='SUV' || segment==='EV SUV' || w>=235) return 'NS-25';
    if(w>=225) return 'NS-20';
    if(w>=205) return 'NS-20';
    return 'AS-1';
  }

  show('Choisis Marque/Modèle, ou tape un mot-clé (ex. <em>gr yaris</em>).');
})();
