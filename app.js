// ===================== NAV CONFIG =====================
const NAV = [
  {group:"Start", items:[
    {id:"home", label:"Home", icon:"🏠"},
    {id:"roadmap", label:"Study Roadmap", icon:"🧭"},
  ]},
  {group:"Core Units", items:[
    {id:"cell", label:"Cell Biology", icon:"🔬"},
    {id:"genetics", label:"Genetics", icon:"🧬"},
    {id:"ecology", label:"Ecology", icon:"🌿"},
    {id:"taxonomy", label:"Taxonomy", icon:"🌳"},
    {id:"human", label:"Human Biology", icon:"🫀"},
  ]},
  {group:"Interactive Tools", items:[
    {id:"explorer", label:"Cell Explorer", icon:"🧫"},
    {id:"simulator", label:"Genetics Simulator", icon:"🔗"},
    {id:"flashcards", label:"Flashcards", icon:"🗂"},
    {id:"tests", label:"Practice Tests", icon:"📝"},
    {id:"calculators", label:"Calculator Tools", icon:"🧮"},
  ]},
  {group:"Reference", items:[
    {id:"cheatsheets", label:"Cheat Sheets", icon:"📋"},
    {id:"memory", label:"Memory Techniques", icon:"💡"},
    {id:"dictionary", label:"Biology Dictionary", icon:"📖"},
    {id:"mistakes", label:"Common Mistakes", icon:"⚠️"},
    {id:"tips", label:"Exam Tips", icon:"🎯"},
  ]},
];
const ALL_SECTION_IDS = NAV.flatMap(g=>g.items.map(i=>i.id));

// ===================== PROGRESS / STORAGE =====================
const STORE_KEY = "bioSiteProgress_v1";
function loadProgress(){
  try{ return JSON.parse(localStorage.getItem(STORE_KEY)) || {topics:{}, sections:{}}; }
  catch(e){ return {topics:{}, sections:{}}; }
}
function saveProgress(p){ localStorage.setItem(STORE_KEY, JSON.stringify(p)); }
let PROGRESS = loadProgress();

function topicKey(unit,i){ return unit+"::"+i; }
function toggleTopicDone(unit,i){
  const k = topicKey(unit,i);
  PROGRESS.topics[k] = !PROGRESS.topics[k];
  saveProgress(PROGRESS);
  updateProgressBar();
  render();
}
function markSectionVisited(id){
  if(!PROGRESS.sections[id]){ PROGRESS.sections[id]=true; saveProgress(PROGRESS); }
  updateProgressBar();
}
function totalTopicsCount(){ return allTopics().length; }
function doneTopicsCount(){ return Object.values(PROGRESS.topics).filter(Boolean).length; }
function updateProgressBar(){
  const pct = Math.round((doneTopicsCount()/totalTopicsCount())*100);
  document.getElementById("progressFill").style.width = pct+"%";
  document.getElementById("progressLabel").textContent = pct+"% complete";
}

// ===================== THEME =====================
function initTheme(){
  const saved = localStorage.getItem("bioSiteTheme");
  if(saved === "dark"){ document.body.classList.add("dark"); }
  document.getElementById("themeToggle").textContent = document.body.classList.contains("dark") ? "☀️" : "🌙";
  document.getElementById("themeToggle").addEventListener("click", ()=>{
    document.body.classList.toggle("dark");
    const isDark = document.body.classList.contains("dark");
    localStorage.setItem("bioSiteTheme", isDark ? "dark":"light");
    document.getElementById("themeToggle").textContent = isDark ? "☀️" : "🌙";
  });
}

// ===================== ROUTER =====================
let currentSection = "home";
function goTo(id){
  currentSection = id;
  markSectionVisited(id);
  document.getElementById("sidebar").classList.remove("open");
  render();
  window.scrollTo({top:0, behavior:"smooth"});
}

function renderSidebar(){
  const nav = document.getElementById("sidebar");
  let html = `<div class="brand">
    <div class="brand-mark">
      <svg width="26" height="26" viewBox="0 0 26 26"><path d="M13 24C13 24 4 19 4 11C4 6 8 3 13 3C18 3 22 6 22 11C22 19 13 24 13 24Z" fill="none" stroke="var(--moss)" stroke-width="1.6"/><path d="M13 24V6" stroke="var(--gold)" stroke-width="1.4"/><path d="M13 10L8 7M13 14L18 11M13 18L8 15" stroke="var(--moss)" stroke-width="1.2"/></svg>
      <div><h1>Field Guide</h1><p>Complete Biology</p></div>
    </div>
  </div>`;
  NAV.forEach(group=>{
    html += `<div class="nav-group"><div class="nav-group-label">${group.group}</div>`;
    group.items.forEach(item=>{
      const isUnit = UNITS[item.id];
      let doneMark = "";
      if(isUnit){
        const total = UNITS[item.id].topics.length;
        const done = UNITS[item.id].topics.filter((t,i)=>PROGRESS.topics[topicKey(item.id,i)]).length;
        doneMark = `<span class="nav-check ${done===total && total>0 ? 'done':''}"></span>`;
      } else {
        doneMark = `<span class="nav-check ${PROGRESS.sections[item.id] ? 'done':''}"></span>`;
      }
      html += `<button class="nav-btn ${currentSection===item.id?'active':''}" onclick="goTo('${item.id}')">${doneMark}<span>${item.icon}</span><span>${item.label}</span></button>`;
    });
    html += `</div>`;
  });
  nav.innerHTML = html;
}

// ===================== RENDER: TOPIC UNIT =====================
function renderUnitTopics(unitKey){
  const unit = UNITS[unitKey];
  let html = `<div class="hero" style="padding:26px 30px;"><span class="eyebrow">${unit.icon} Unit</span><h2 style="margin-top:6px;">${unit.title}</h2><p class="lead" style="margin:0;">${unit.topics.length} core topics — definitions, real-world examples, memory tricks, and a quick check for each.</p></div>`;
  unit.topics.forEach((t,i)=>{
    const key = topicKey(unitKey,i);
    const done = !!PROGRESS.topics[key];
    html += `<div class="topic">
      <div class="topic-head">
        <div><span class="topic-num">TOPIC ${String(i+1).padStart(2,'0')}</span><h3 style="margin-top:2px;">${t.term}</h3></div>
        <button class="mark-btn ${done?'done':''}" onclick="toggleTopicDone('${unitKey}',${i})">${done ? '✓ Learned' : 'Mark learned'}</button>
      </div>
      <div class="def">${t.def}</div>
      <div class="example"><b>Example</b>${t.example}</div>
      <div class="mnemonic"><b>Memory trick</b>${t.mnemonic}</div>
      <details class="quick-q"><summary>Quick check</summary>
        <p style="margin:8px 0 4px;">${t.quiz.q}</p>
        <ol style="padding-left:18px; margin:4px 0;">${t.quiz.options.map((o,oi)=>`<li style="${oi===t.quiz.answer?'color:var(--moss); font-weight:600;':''}">${o}${oi===t.quiz.answer?' ✓':''}</li>`).join('')}</ol>
      </details>
    </div>`;
  });
  return html;
}

// ===================== RENDER: HOME =====================
function renderHome(){
  const total = totalTopicsCount(), done = doneTopicsCount();
  return `
  <div class="hero">
    <span class="eyebrow">Your complete biology reference</span>
    <h1>One field guide, every unit you need.</h1>
    <p class="lead">From cell structure to ecosystems, genetics to human anatomy — real explanations, worked examples, mnemonics, interactive simulators, and self-testing tools, all in one place.</p>
    <div class="stat-grid">
      <div class="stat-card"><div class="n">${Object.keys(UNITS).length}</div><div class="l">Core Units</div></div>
      <div class="stat-card"><div class="n">${total}</div><div class="l">Topics</div></div>
      <div class="stat-card"><div class="n">${GLOSSARY.length}</div><div class="l">Glossary Terms</div></div>
      <div class="stat-card"><div class="n">${Math.round((done/total)*100)}%</div><div class="l">Your Progress</div></div>
    </div>
  </div>
  <h2>Jump into a unit</h2>
  <div class="unit-grid">
    ${Object.keys(UNITS).map(k=>`<a class="unit-card" onclick="goTo('${k}')">
      <span class="eyebrow">${UNITS[k].icon} ${UNITS[k].topics.length} topics</span>
      <h3 style="margin-bottom:4px;">${UNITS[k].title}</h3>
      <p style="margin:0; font-size:.82rem; color:var(--ink-soft);">${UNITS[k].topics[0].term} & more</p>
    </a>`).join('')}
  </div>
  <h2 style="margin-top:30px;">Or try a tool</h2>
  <div class="unit-grid">
    <a class="unit-card" onclick="goTo('explorer')"><span class="eyebrow">🧫 Interactive</span><h3>Cell Explorer</h3><p style="margin:0;font-size:.82rem;color:var(--ink-soft);">Click through a labeled cell diagram</p></a>
    <a class="unit-card" onclick="goTo('simulator')"><span class="eyebrow">🔗 Interactive</span><h3>Genetics Simulator</h3><p style="margin:0;font-size:.82rem;color:var(--ink-soft);">Build Punnett squares & DNA strands</p></a>
    <a class="unit-card" onclick="goTo('tests')"><span class="eyebrow">📝 Practice</span><h3>Practice Tests</h3><p style="margin:0;font-size:.82rem;color:var(--ink-soft);">Timed multiple-choice quiz, all units</p></a>
  </div>`;
}

// ===================== RENDER: ROADMAP =====================
function renderRoadmap(){
  const steps = [
    {id:"cell", desc:"Start with cell structure & function — the foundation for everything else."},
    {id:"genetics", desc:"Build on cells with DNA, inheritance, and Punnett squares."},
    {id:"ecology", desc:"Zoom out to populations, energy flow, and ecosystems."},
    {id:"taxonomy", desc:"Learn how all living things are classified and related."},
    {id:"human", desc:"Apply everything to human organ systems."},
  ];
  const tools = [
    {id:"explorer", desc:"Reinforce cell structure visually."},
    {id:"simulator", desc:"Practice genetics crosses hands-on."},
    {id:"flashcards", desc:"Drill key terms with spaced repetition."},
    {id:"tests", desc:"Check retention with a full practice test."},
  ];
  function stepHtml(s, isTool){
    const done = isTool ? !!PROGRESS.sections[s.id] : (UNITS[s.id].topics.every((t,i)=>PROGRESS.topics[topicKey(s.id,i)]));
    const label = isTool ? NAV.flatMap(g=>g.items).find(i=>i.id===s.id).label : UNITS[s.id].title;
    return `<div class="roadmap-step ${done?'done':''}">
      <div>
        <div class="rs-title">${label} ${done ? '✓' : ''}</div>
        <div class="rs-desc">${s.desc}</div>
        <button class="btn secondary" style="margin-top:8px; padding:5px 12px; font-size:.78rem;" onclick="goTo('${s.id}')">Open →</button>
      </div>
    </div>`;
  }
  return `<h1>Study Roadmap</h1>
  <p style="color:var(--ink-soft); max-width:600px;">A suggested path through the material — learn the five core units in order, then reinforce with the interactive tools. Mark topics "learned" as you go and your progress here updates automatically.</p>
  <h3 style="margin-top:26px;">1. Core Units</h3>
  ${steps.map(s=>stepHtml(s,false)).join('')}
  <h3 style="margin-top:10px;">2. Reinforce with Tools</h3>
  ${tools.map(s=>stepHtml(s,true)).join('')}`;
}

// ===================== CELL EXPLORER =====================
let explorerMode = "animal";
const ORGANELLE_INFO = {
  nucleus:{name:"Nucleus", text:"Stores DNA and controls cell activity — the cell's control center."},
  mito:{name:"Mitochondria", text:"Produces ATP through cellular respiration — the cell's powerhouse."},
  rough_er:{name:"Rough ER", text:"Studded with ribosomes; folds and transports proteins."},
  golgi:{name:"Golgi Apparatus", text:"Packages, modifies, and ships proteins to their destination."},
  ribosome:{name:"Ribosomes", text:"Synthesize proteins by translating mRNA."},
  lysosome:{name:"Lysosome", text:"Contains digestive enzymes that break down waste and debris."},
  membrane:{name:"Cell Membrane", text:"A selectively permeable barrier controlling what enters and exits the cell."},
  vacuole:{name:"Vacuole", text:"Storage sac — large and central in plant cells, small in animal cells."},
  chloroplast:{name:"Chloroplast", text:"Site of photosynthesis; contains chlorophyll (plants only)."},
  wall:{name:"Cell Wall", text:"Rigid outer layer providing structure and protection (plants, fungi, bacteria)."},
};
function cellSVG(mode){
  const isPlant = mode === "plant";
  return `<svg viewBox="0 0 400 320" xmlns="http://www.w3.org/2000/svg" style="width:100%; height:auto;">
    ${isPlant ? `<rect x="20" y="20" width="360" height="280" rx="26" fill="var(--card)" stroke="var(--moss)" stroke-width="4" class="organelle" onclick="showOrganelle('wall')"/>` : ``}
    <ellipse cx="200" cy="160" rx="${isPlant?160:170}" ry="${isPlant?120:130}" fill="var(--card)" stroke="var(--ink-soft)" stroke-width="2.5" class="organelle" onclick="showOrganelle('membrane')"/>
    <circle cx="150" cy="130" r="42" fill="var(--gold-soft)" stroke="var(--moss)" stroke-width="2" class="organelle" onclick="showOrganelle('nucleus')"/>
    <circle cx="150" cy="130" r="16" fill="var(--gold)" opacity=".6"/>
    <ellipse cx="255" cy="110" rx="24" ry="14" fill="#d98a5f" stroke="var(--rust)" stroke-width="2" class="organelle" onclick="showOrganelle('mito')"/>
    <ellipse cx="255" cy="150" rx="24" ry="14" fill="#d98a5f" stroke="var(--rust)" stroke-width="2" class="organelle" onclick="showOrganelle('mito')"/>
    <path d="M90 190 q20 -20 40 0 q20 -20 40 0" fill="none" stroke="var(--moss)" stroke-width="4" class="organelle" onclick="showOrganelle('rough_er')"/>
    <circle cx="95" cy="185" r="2.4" fill="var(--rust)"/><circle cx="115" cy="178" r="2.4" fill="var(--rust)"/><circle cx="135" cy="185" r="2.4" fill="var(--rust)"/><circle cx="155" cy="178" r="2.4" fill="var(--rust)"/>
    <g class="organelle" onclick="showOrganelle('golgi')">
      <path d="M230 200 q30 -6 30 8 M226 212 q30 -6 30 8 M222 224 q30 -6 30 8" fill="none" stroke="var(--gold)" stroke-width="4"/>
    </g>
    <circle cx="180" cy="220" r="3" fill="var(--rust)" class="organelle" onclick="showOrganelle('ribosome')"/>
    <circle cx="190" cy="230" r="3" fill="var(--rust)" class="organelle" onclick="showOrganelle('ribosome')"/>
    <circle cx="170" cy="235" r="3" fill="var(--rust)" class="organelle" onclick="showOrganelle('ribosome')"/>
    <circle cx="300" cy="200" r="14" fill="#8fae84" opacity=".7" stroke="var(--moss)" stroke-width="2" class="organelle" onclick="showOrganelle('lysosome')"/>
    ${isPlant ? `
    <ellipse cx="200" cy="170" rx="90" ry="65" fill="none" stroke="#7ca7c9" stroke-width="2.5" stroke-dasharray="4 3" class="organelle" onclick="showOrganelle('vacuole')"/>
    <ellipse cx="320" cy="150" rx="18" ry="11" fill="#4c7a4c" stroke="var(--moss)" stroke-width="2" class="organelle" onclick="showOrganelle('chloroplast')"/>
    <ellipse cx="90" cy="230" rx="18" ry="11" fill="#4c7a4c" stroke="var(--moss)" stroke-width="2" class="organelle" onclick="showOrganelle('chloroplast')"/>
    ` : `<ellipse cx="290" cy="230" rx="14" ry="10" fill="#c9dceb" opacity=".8" stroke="#7ca7c9" stroke-width="2" class="organelle" onclick="showOrganelle('vacuole')"/>`}
  </svg>`;
}
function showOrganelle(key){
  const info = ORGANELLE_INFO[key];
  const box = document.getElementById("organelleInfo");
  if(box) box.innerHTML = `<span class="eyebrow">Selected</span><h3 style="margin-top:6px;">${info.name}</h3><p style="font-size:.9rem;">${info.text}</p>`;
}
function renderExplorer(){
  setTimeout(()=>{ const first = document.getElementById("organelleInfo"); if(first) first.innerHTML = `<span class="eyebrow">Tip</span><h3 style="margin-top:6px;">Click any structure</h3><p style="font-size:.9rem; color:var(--ink-soft);">Select an organelle in the diagram to see what it does.</p>`; }, 0);
  return `<h1>Interactive Cell Explorer</h1>
  <p style="color:var(--ink-soft); max-width:600px;">Toggle between an animal and plant cell, then click any structure to see its function.</p>
  <div class="tab-toggle">
    <button class="${explorerMode==='animal'?'active':''}" onclick="setExplorerMode('animal')">Animal Cell</button>
    <button class="${explorerMode==='plant'?'active':''}" onclick="setExplorerMode('plant')">Plant Cell</button>
  </div>
  <div class="explorer-wrap">
    <div class="explorer-svg-box">${cellSVG(explorerMode)}</div>
    <div class="organelle-info" id="organelleInfo"></div>
  </div>`;
}
function setExplorerMode(m){ explorerMode = m; render(); }

// ===================== GENETICS SIMULATOR =====================
let simMode = "mono";
function computePunnett(p1, p2){
  // p1, p2 are strings like "Aa"
  const gametes1 = p1.split("");
  const gametes2 = p2.split("");
  let grid = [];
  for(const g1 of gametes1){
    let row = [];
    for(const g2 of gametes2){
      row.push([g1,g2].sort((a,b)=> a.toLowerCase()===b.toLowerCase() ? (a===a.toUpperCase()?-1:1) : a.localeCompare(b)).join(""));
    }
    grid.push(row);
  }
  return {grid, gametes1, gametes2};
}
function renderSimulator(){
  return `<h1>Genetics Simulator</h1>
  <p style="color:var(--ink-soft); max-width:600px;">Build a monohybrid or dihybrid Punnett square, or test DNA base-pairing.</p>
  <div class="tab-toggle">
    <button class="${simMode==='mono'?'active':''}" onclick="setSimMode('mono')">Punnett Square</button>
    <button class="${simMode==='dna'?'active':''}" onclick="setSimMode('dna')">DNA Base-Pairing</button>
  </div>
  ${simMode==='mono' ? renderPunnettTool() : renderDNATool()}`;
}
function setSimMode(m){ simMode = m; render(); }
function renderPunnettTool(){
  return `<div class="calc-box">
    <div class="calc-row">
      <label>Parent 1 genotype:</label>
      <input type="text" id="p1geno" value="Aa" maxlength="4" style="width:70px;">
      <label>Parent 2 genotype:</label>
      <input type="text" id="p2geno" value="Aa" maxlength="4" style="width:70px;">
      <button class="btn" onclick="runPunnett()">Generate</button>
    </div>
    <p style="font-size:.78rem; color:var(--ink-soft); margin-top:6px;">Use one letter pair for a monohybrid cross (e.g., Aa × Aa), or two letter pairs for a dihybrid cross (e.g., AaBb × AaBb). Capital = dominant, lowercase = recessive.</p>
    <div id="punnettOut"></div>
  </div>`;
}
function runPunnett(){
  const p1 = document.getElementById("p1geno").value.trim();
  const p2 = document.getElementById("p2geno").value.trim();
  const out = document.getElementById("punnettOut");
  if(!p1 || !p2 || p1.length%2!==0 || p2.length%2!==0){
    out.innerHTML = `<p style="color:var(--rust);">Enter valid genotypes using pairs of letters, e.g. Aa or AaBb.</p>`;
    return;
  }
  // build gamete combinations for dihybrid (simple even split, no linkage)
  function gametesFor(geno){
    const pairs = [];
    for(let i=0;i<geno.length;i+=2) pairs.push([geno[i],geno[i+1]]);
    let combos = [""];
    pairs.forEach(pair=>{
      let next = [];
      combos.forEach(c=>{ pair.forEach(allele=>{ next.push(c+allele); }); });
      combos = next;
    });
    return combos;
  }
  const g1 = gametesFor(p1), g2 = gametesFor(p2);
  let html = `<div class="punnett-grid" style="grid-template-columns:60px repeat(${g2.length},60px);">`;
  html += `<div class="head"></div>` + g2.map(g=>`<div class="head">${g}</div>`).join('');
  const results = {};
  g1.forEach(a=>{
    html += `<div class="head">${a}</div>`;
    g2.forEach(b=>{
      const combined = a.split("").map((ch,idx)=>[ch,b[idx]].sort((x,y)=> x.toUpperCase()===y.toUpperCase() ? (x===x.toUpperCase()?-1:1): x.toUpperCase().localeCompare(y.toUpperCase())).join("")).join("");
      html += `<div>${combined}</div>`;
      results[combined] = (results[combined]||0)+1;
    });
  });
  html += `</div>`;
  const total = g1.length*g2.length;
  const ratioStr = Object.entries(results).map(([k,v])=>`${k}: ${v}/${total}`).join(" &nbsp;|&nbsp; ");
  html += `<div class="ratio-out"><b>Genotype ratio</b><br>${ratioStr}</div>`;
  out.innerHTML = html;
}
function renderDNATool(){
  return `<div class="calc-box">
    <div class="calc-row">
      <label>Enter a DNA strand (A/T/C/G only):</label>
      <input type="text" id="dnaInput" value="ATCGGCTA" style="width:180px;">
      <button class="btn" onclick="runDNA()">Find complement</button>
    </div>
    <div id="dnaOut"></div>
  </div>`;
}
function runDNA(){
  const input = document.getElementById("dnaInput").value.trim().toUpperCase();
  const out = document.getElementById("dnaOut");
  const map = {A:"T",T:"A",C:"G",G:"C"};
  if(!/^[ATCG]+$/.test(input)){
    out.innerHTML = `<p style="color:var(--rust);">Please use only the letters A, T, C, and G.</p>`;
    return;
  }
  const complement = input.split("").map(ch=>map[ch]).join("");
  out.innerHTML = `<div class="calc-result">
    5'-${input.split("").join(" ")}-3' (original)<br>
    3'-${complement.split("").join(" ")}-5' (complementary strand)
  </div>
  <p style="font-size:.8rem; color:var(--ink-soft); margin-top:8px;">Remember: strands are antiparallel and A pairs with T, C pairs with G.</p>`;
}

// ===================== FLASHCARDS =====================
let flashDeck = [];
let flashIndex = 0;
function buildFlashDeck(){
  flashDeck = allTopics().map(t=>({term:t.term, def:t.def.replace(/<[^>]+>/g,''), unit:t.unit}));
  shuffleArray(flashDeck);
  flashIndex = 0;
}
function shuffleArray(arr){ for(let i=arr.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; } }
function renderFlashcards(){
  if(flashDeck.length===0) buildFlashDeck();
  const card = flashDeck[flashIndex];
  return `<h1>Flashcards</h1>
  <p style="color:var(--ink-soft);">${flashIndex+1} of ${flashDeck.length} — click the card to flip.</p>
  <div class="flash-stage">
    <div class="flash-card" id="flashCard" onclick="this.classList.toggle('flipped')">
      <div class="flash-inner">
        <div class="flash-face front"><div><span class="eyebrow">${UNITS[card.unit].title}</span><div class="term">${card.term}</div></div></div>
        <div class="flash-face back">${card.def}</div>
      </div>
    </div>
    <div class="flash-controls">
      <button class="btn secondary" onclick="flashPrev()">← Prev</button>
      <button class="btn secondary" onclick="buildFlashDeck(); render();">🔀 Shuffle</button>
      <button class="btn" onclick="flashNext()">Next →</button>
    </div>
  </div>`;
}
function flashNext(){ flashIndex = (flashIndex+1)%flashDeck.length; render(); }
function flashPrev(){ flashIndex = (flashIndex-1+flashDeck.length)%flashDeck.length; render(); }

// ===================== PRACTICE TESTS =====================
let quizQuestions = [];
let quizAnswered = [];
let quizStarted = false;
function buildQuiz(){
  quizQuestions = allTopics().map(t=>({...t.quiz, unit:t.unit}));
  shuffleArray(quizQuestions);
  quizQuestions = quizQuestions.slice(0,15);
  quizAnswered = new Array(quizQuestions.length).fill(null);
  quizStarted = true;
}
function renderTests(){
  if(!quizStarted) buildQuiz();
  const answeredCount = quizAnswered.filter(a=>a!==null).length;
  const correctCount = quizAnswered.filter(a=>a && a.correct).length;
  let html = `<h1>Practice Test</h1>
  <p style="color:var(--ink-soft);">${quizQuestions.length} mixed questions across all units. Score: <b>${correctCount}/${answeredCount}</b> answered so far.</p>
  <div style="margin-bottom:16px;"><button class="btn secondary" onclick="buildQuiz(); render();">🔀 New random test</button></div>`;
  quizQuestions.forEach((q,i)=>{
    const ans = quizAnswered[i];
    html += `<div class="quiz-q"><span class="eyebrow">${UNITS[q.unit].title} · Q${i+1}</span>
      <p style="font-weight:600; margin:6px 0 2px;">${q.q}</p>
      ${q.options.map((opt,oi)=>{
        let cls = "quiz-opt";
        let disabled = ans!==null ? "disabled":"";
        if(ans!==null){
          if(oi===q.answer) cls += " correct";
          else if(oi===ans.picked) cls += " wrong";
        }
        return `<button class="${cls}" ${disabled} onclick="answerQuiz(${i},${oi})">${opt}</button>`;
      }).join('')}
    </div>`;
  });
  if(answeredCount===quizQuestions.length){
    html += `<div class="topic" style="text-align:center;"><h3>Test complete: ${correctCount}/${quizQuestions.length}</h3><p style="color:var(--ink-soft);">${correctCount/quizQuestions.length >= 0.8 ? "Excellent recall — try the flashcards for anything that felt shaky." : "Solid effort — revisit the units for any topics you missed, then try a new random test."}</p></div>`;
  }
  return html;
}
function answerQuiz(i, picked){
  if(quizAnswered[i]!==null) return;
  quizAnswered[i] = {picked, correct: picked===quizQuestions[i].answer};
  render();
}

// ===================== CHEAT SHEETS =====================
function renderCheatsheets(){
  let html = `<h1 class="no-print">Cheat Sheets</h1>
  <p class="no-print" style="color:var(--ink-soft);">A condensed, printable summary of every unit. Use your browser's print function (Ctrl/Cmd+P) to save as PDF.</p>
  <button class="btn no-print" style="margin-bottom:16px;" onclick="window.print()">🖨 Print / Save as PDF</button>
  <div class="cheat-cols">`;
  Object.keys(UNITS).forEach(k=>{
    UNITS[k].topics.forEach(t=>{
      html += `<div class="cheat-block"><h4>${t.term}</h4><div>${t.def.replace(/<[^>]+>/g,(m)=>m.includes('strong')?'':'')}</div></div>`;
    });
  });
  html += `</div>`;
  return html;
}

// ===================== MEMORY TECHNIQUES =====================
function renderMemory(){
  let html = `<h1>Memory Techniques</h1>
  <p style="color:var(--ink-soft); max-width:620px;">General strategies, plus every mnemonic from this guide collected in one place.</p>
  <div class="tip-card"><h3>1. Spaced repetition</h3><p style="font-size:.88rem;">Review a topic shortly after learning it, then again a day later, then a week later. The Flashcards tool is built for this — shuffle and revisit topics you marked as unlearned.</p></div>
  <div class="tip-card"><h3>2. Chunking</h3><p style="font-size:.88rem;">Break long lists (like the 8 taxonomic ranks or the phases of mitosis) into a mnemonic sentence rather than memorizing raw words — your brain holds sentences better than lists.</p></div>
  <div class="tip-card"><h3>3. Visual association</h3><p style="font-size:.88rem;">Picture a process rather than reading about it — e.g., imagine Golgi apparatus as a post office wrapping and shipping packages (proteins) to different addresses (cell locations).</p></div>
  <div class="tip-card"><h3>4. Teach it back</h3><p style="font-size:.88rem;">Explain a topic out loud in your own words, as if teaching a classmate. Gaps in your explanation reveal gaps in your understanding faster than re-reading does.</p></div>
  <h2 style="margin-top:28px;">All mnemonics, by unit</h2>`;
  Object.keys(UNITS).forEach(k=>{
    html += `<h3 style="margin-top:18px;">${UNITS[k].icon} ${UNITS[k].title}</h3>`;
    UNITS[k].topics.forEach(t=>{
      html += `<div class="mnemonic" style="margin-bottom:10px;"><b>${t.term}</b>${t.mnemonic}</div>`;
    });
  });
  return html;
}

// ===================== DICTIONARY =====================
function renderDictionary(filter=""){
  const list = GLOSSARY.filter(g=> g.term.toLowerCase().includes(filter.toLowerCase()) || g.def.toLowerCase().includes(filter.toLowerCase()));
  return `<h1>Biology Dictionary</h1>
  <input type="text" placeholder="Search terms..." value="${filter}" oninput="filterDictionary(this.value)" style="width:100%; max-width:340px; padding:10px 14px; margin-bottom:18px;">
  <div id="dictList">
    ${list.length ? list.map(g=>`<div class="dict-item"><div class="dict-term">${g.term}</div><div style="font-size:.88rem;">${g.def}</div></div>`).join('') : `<p style="color:var(--ink-soft);">No terms match "${filter}".</p>`}
  </div>`;
}
function filterDictionary(val){
  document.getElementById("dictList").innerHTML = (()=>{
    const list = GLOSSARY.filter(g=> g.term.toLowerCase().includes(val.toLowerCase()) || g.def.toLowerCase().includes(val.toLowerCase()));
    return list.length ? list.map(g=>`<div class="dict-item"><div class="dict-term">${g.term}</div><div style="font-size:.88rem;">${g.def}</div></div>`).join('') : `<p style="color:var(--ink-soft);">No terms match "${val}".</p>`;
  })();
}

// ===================== CALCULATOR TOOLS =====================
function renderCalculators(){
  return `<h1>Calculator Tools</h1>
  <p style="color:var(--ink-soft);">Bio-specific calculators for common exam problem types.</p>

  <div class="calc-box">
    <h3>Population Growth (Exponential)</h3>
    <p style="font-size:.82rem; color:var(--ink-soft);">N = N₀ × e^(r×t)</p>
    <div class="calc-row">
      <label>N₀ (start pop.):</label><input type="number" id="popN0" value="100" style="width:90px;">
      <label>r (growth rate, decimal):</label><input type="number" id="popR" value="0.1" step="0.01" style="width:90px;">
      <label>t (time):</label><input type="number" id="popT" value="10" style="width:70px;">
      <button class="btn" onclick="calcPopGrowth()">Calculate</button>
    </div>
    <div id="popOut"></div>
  </div>

  <div class="calc-box">
    <h3>Hardy-Weinberg Equilibrium</h3>
    <p style="font-size:.82rem; color:var(--ink-soft);">p² + 2pq + q² = 1, where p + q = 1 (p = dominant allele freq., q = recessive allele freq.)</p>
    <div class="calc-row">
      <label>q² (frequency of recessive phenotype, 0–1):</label><input type="number" id="hwQ2" value="0.09" step="0.01" style="width:90px;">
      <button class="btn" onclick="calcHW()">Calculate</button>
    </div>
    <div id="hwOut"></div>
  </div>

  <div class="calc-box">
    <h3>Punnett Probability</h3>
    <p style="font-size:.82rem; color:var(--ink-soft);">For a quick monohybrid cross probability without the full grid — enter both parents' genotypes for one gene.</p>
    <div class="calc-row">
      <label>Parent 1:</label><input type="text" id="ppP1" value="Aa" maxlength="2" style="width:60px;">
      <label>Parent 2:</label><input type="text" id="ppP2" value="Aa" maxlength="2" style="width:60px;">
      <button class="btn" onclick="calcPunnettProb()">Calculate</button>
    </div>
    <div id="ppOut"></div>
  </div>`;
}
function calcPopGrowth(){
  const n0 = parseFloat(document.getElementById("popN0").value);
  const r = parseFloat(document.getElementById("popR").value);
  const t = parseFloat(document.getElementById("popT").value);
  const n = n0 * Math.exp(r*t);
  document.getElementById("popOut").innerHTML = `<div class="calc-result">N = ${n0} × e^(${r}×${t}) = <b>${n.toFixed(1)}</b> individuals</div>`;
}
function calcHW(){
  const q2 = parseFloat(document.getElementById("hwQ2").value);
  if(isNaN(q2) || q2<0 || q2>1){ document.getElementById("hwOut").innerHTML = `<p style="color:var(--rust);">Enter a value between 0 and 1.</p>`; return; }
  const q = Math.sqrt(q2);
  const p = 1-q;
  const p2 = p*p;
  const twopq = 2*p*q;
  document.getElementById("hwOut").innerHTML = `<div class="calc-result">
    q = √${q2} = ${q.toFixed(3)} &nbsp;|&nbsp; p = 1 − q = ${p.toFixed(3)}<br>
    p² (homozygous dominant) = ${p2.toFixed(3)} (${(p2*100).toFixed(1)}%)<br>
    2pq (heterozygous carriers) = ${twopq.toFixed(3)} (${(twopq*100).toFixed(1)}%)<br>
    q² (homozygous recessive) = ${q2.toFixed(3)} (${(q2*100).toFixed(1)}%)
  </div>`;
}
function calcPunnettProb(){
  const p1 = document.getElementById("ppP1").value.trim().split("");
  const p2 = document.getElementById("ppP2").value.trim().split("");
  if(p1.length!==2 || p2.length!==2){ document.getElementById("ppOut").innerHTML = `<p style="color:var(--rust);">Enter exactly two letters per parent, e.g. Aa.</p>`; return; }
  const combos = [];
  p1.forEach(a=> p2.forEach(b=> combos.push([a,b].sort((x,y)=> x.toUpperCase()===y.toUpperCase() ? (x===x.toUpperCase()?-1:1) : x.toUpperCase().localeCompare(y.toUpperCase())).join(""))));
  const counts = {};
  combos.forEach(c=> counts[c]=(counts[c]||0)+1);
  const total = combos.length;
  const dominantCount = combos.filter(c=> c[0]===c[0].toUpperCase()).length;
  document.getElementById("ppOut").innerHTML = `<div class="calc-result">
    ${Object.entries(counts).map(([k,v])=>`${k}: ${v}/${total} (${Math.round(v/total*100)}%)`).join('<br>')}
    <br><br>Dominant phenotype probability: <b>${Math.round(dominantCount/total*100)}%</b>
  </div>`;
}

// ===================== MISTAKES & TIPS =====================
function renderMistakes(){
  return `<h1>Common Mistakes</h1>
  <p style="color:var(--ink-soft);">Frequent misconceptions, organized by unit — review before an exam.</p>
  ${MISTAKES.map(m=>`<div class="mistake"><b>${m.unit}:</b> ${m.text}</div>`).join('')}`;
}
function renderTips(){
  return `<h1>Exam Tips</h1>
  <p style="color:var(--ink-soft);">General strategy for biology exams, from multiple choice to short answer.</p>
  ${EXAM_TIPS.map(t=>`<div class="tip-card"><h3>${t.title}</h3><p style="font-size:.88rem; margin:0;">${t.body}</p></div>`).join('')}`;
}

// ===================== MAIN RENDER DISPATCH =====================
function render(){
  renderSidebar();
  const c = document.getElementById("content");
  let html = "";
  if(currentSection==="home") html = renderHome();
  else if(currentSection==="roadmap") html = renderRoadmap();
  else if(UNITS[currentSection]) html = renderUnitTopics(currentSection);
  else if(currentSection==="explorer") html = renderExplorer();
  else if(currentSection==="simulator") html = renderSimulator();
  else if(currentSection==="flashcards") html = renderFlashcards();
  else if(currentSection==="tests") html = renderTests();
  else if(currentSection==="calculators") html = renderCalculators();
  else if(currentSection==="cheatsheets") html = renderCheatsheets();
  else if(currentSection==="memory") html = renderMemory();
  else if(currentSection==="dictionary") html = renderDictionary();
  else if(currentSection==="mistakes") html = renderMistakes();
  else if(currentSection==="tips") html = renderTips();
  c.innerHTML = `<div class="section active">${html}</div>`;
  if(currentSection==="explorer"){ showOrganelle("membrane"); }
}

// ===================== INIT =====================
document.addEventListener("DOMContentLoaded", ()=>{
  initTheme();
  updateProgressBar();
  render();
});
