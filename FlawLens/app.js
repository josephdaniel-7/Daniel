const icons = {
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  folder:'<path d="M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 16l9 5 9-5"/>',
  chart:'<path d="M3 20h18M5 16l5-6 4 3 6-9"/>',
  file:'<path d="M6 3h8l5 5v13H6zM14 3v6h5M9 13h7M9 17h7"/>',
  flag:'<path d="M5 21V4m0 1c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>',
  sliders:'<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 9h18c0-1-3-2-3-9M10 20h4"/>',
  plus:'<path d="M12 5v14M5 12h14"/>', arrow:'<path d="m9 18 6-6-6-6"/>',
  shield:'<path d="m12 2 9 4v6c0 5-4 8-9 10-5-2-9-5-9-10V6l9-4z"/><path d="m8 12 3 3 5-6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  check:'<path d="m4 12 5 5L20 6"/>', users:'<circle cx="9" cy="8" r="3"/><path d="M2 20v-2a7 7 0 0 1 14 0v2M16 5a3 3 0 0 1 0 6m2 3a6 6 0 0 1 4 6"/>',
  play:'<path d="m8 4 12 8-12 8z"/>', menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>', activity:'<path d="M2 12h5l3-8 4 16 3-8h5"/>'
};
const ico = n => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+(icons[n]||icons.grid)+'</svg>';
const esc = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S, page='Overview', selected='', step=0, draft={}, modalKind='', mobile=false, query='', filter='All', theme=localStorage.getItem('theme')||'dark';
const computerFacts=[
  'The first computer mouse was made of wood.',
  'A byte usually contains eight bits.',
  'Charles Babbage designed the Difference Engine to calculate mathematical tables.',
  'A CPU can perform billions of operations in a second.',
  'The first website explained the World Wide Web project.',
  'RAM normally loses its stored data when power is switched off.',
  'Unicode gives characters from many writing systems a shared standard.',
  'An SSD stores data using flash memory and has no moving parts.',
  'The word bug was used for technical faults long before electronic computers.',
  'A QR code can still be read when part of it is damaged.',
  'The Apollo Guidance Computer used less memory than a typical modern image.',
  'A computer can represent colors using combinations of red, green and blue.'
];
let factIndex=Math.floor(Math.random()*computerFacts.length), factsVisible=localStorage.getItem('factsVisible')!=='off';
function nextFact(){
  factIndex=(factIndex+1+Math.floor(Math.random()*(computerFacts.length-1)))%computerFacts.length;
  const text=$('#computer-fact-text');if(text)text.textContent=computerFacts[factIndex];
}
setInterval(nextFact,120000);
function factCard(){return factsVisible?'<aside class="fact-card" aria-label="Computer fact"><span class="fact-icon">'+ico('activity')+'</span><div><span class="eyebrow">Computer fact</span><p id="computer-fact-text">'+esc(computerFacts[factIndex])+'</p></div><button class="icon-btn fact-close" data-act="hide-facts" aria-label="Hide computer facts">'+ico('close')+'</button></aside>':''}
let motion=localStorage.getItem('motion')||'auto';
function applyMotion(){document.documentElement.classList.toggle('motion-enabled',motion==='on');document.documentElement.classList.toggle('motion-off',motion==='off')}
applyMotion();
const palettes={
  'Neon Ember':{bg:'#101014',panel:'#1a191f',accent:'#f43bb5',secondary:'#ff8a32',text:'#fff8f4'},
  'Electric Magenta':{bg:'#170e1c',panel:'#25172d',accent:'#f02db5',secondary:'#b788ff',text:'#fff2fc'},
  'Solar Orange':{bg:'#18120e',panel:'#281c15',accent:'#ff812e',secondary:'#ffca65',text:'#fff7ee'},
  'Midnight Black':{bg:'#09090c',panel:'#17171d',accent:'#a8a5ff',secondary:'#7b80ff',text:'#f7f7fa'},
  'Pearl White':{bg:'#f4f2f5',panel:'#ffffff',accent:'#a91d79',secondary:'#d65e15',text:'#221b25',light:true},
  'Cobalt':{bg:'#0c1424',panel:'#16243b',accent:'#538cff',secondary:'#63d4f4',text:'#edf5ff'},
  'Emerald':{bg:'#0b1915',panel:'#142b22',accent:'#31cf91',secondary:'#8de5ad',text:'#e9fff2'}
};
let themePrefs;
let themeAccount='', pauseStarted=0;
try{themePrefs=JSON.parse(localStorage.getItem('themePrefs')||'null')}catch{}
if(!themePrefs||!palettes[themePrefs.name]&&themePrefs.name!=='Custom')themePrefs={name:'Neon Ember',auto:true,custom:{...palettes['Neon Ember']},changed:Date.now()};
function saveThemes(){localStorage.setItem(themeAccount?'themePrefs:'+themeAccount:'themePrefs',JSON.stringify(themePrefs))}
function syncThemeAccount(){
  if(!S||themeAccount===S.user.id)return;
  const first=!themeAccount;
  themeAccount=S.user.id;
  let saved;try{saved=JSON.parse(localStorage.getItem('themePrefs:'+themeAccount)||'null')}catch{}
  if(saved)themePrefs=saved;
  else if(!first)themePrefs={name:'Neon Ember',auto:true,custom:{...palettes['Neon Ember']},changed:Date.now()};
  pauseStarted=0;saveThemes();applyPalette();
}
saveThemes();
function applyPalette(){
  const p=themePrefs.name==='Custom'?themePrefs.custom:palettes[themePrefs.name];
  if(!p)return;
  theme=p.light?'light':'dark';
  const root=document.documentElement;
  for(const [key,value] of Object.entries({'--bg':p.bg,'--panel':p.panel,'--accent':p.accent,'--accent2':p.secondary,'--text':p.text}))root.style.setProperty(key,value);
  root.classList.toggle('light',!!p.light);
  root.classList.add('custom-palette');
}
function rotateTheme(){
  const paused=!!document.querySelector('.modal-back')||['Project details','Reports'].includes(page);
  if(paused){if(!pauseStarted)pauseStarted=Date.now();return}
  if(pauseStarted){themePrefs.changed+=Date.now()-pauseStarted;pauseStarted=0;saveThemes()}
  if(!themePrefs.auto||Date.now()-(themePrefs.changed||0)<60000)return;
  const names=Object.keys(palettes), i=names.indexOf(themePrefs.name);
  themePrefs.name=names[(i+1)%names.length];themePrefs.changed=Date.now();saveThemes();applyPalette();
  document.querySelectorAll('.theme-tile').forEach(el=>el.classList.toggle('chosen',el.dataset.id===themePrefs.name));
}
applyPalette();setInterval(rotateTheme,1000);
const $ = s=>document.querySelector(s);
async function api(path, data) {
  const r=await fetch('/api/'+path, data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{});
  const j=await r.json(); if(!r.ok) throw Error(j.error||'Request failed'); return j;
}
function toast(msg){const t=$('#toast');t.textContent=msg;t.style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.style.display='none',3200)}
async function action(data){try{S=await api('action',data); closeModal(); render();toast('Workspace updated');return true}catch(e){toast(e.message);return false}}
function nav(p,id=''){page=p;selected=id;query='';filter='All';mobile=false;closeModal();render();window.scrollTo(0,0)}
const navItems=[['Overview','grid'],['Projects','folder'],['Test catalog','layers'],['Findings','flag'],['Reports','file'],['Performance','chart']];
const adminItems=[['Review queue','clock'],['User management','users'],['Admin settings','sliders']];
function navButton(p,i){return '<button data-nav="'+esc(p)+'" class="'+(page===p?'active':'')+'">'+ico(i)+esc(p)+'</button>'}
function pill(s){let c=['Completed','Passed','Confirmed','User-ready within assessed scope','Resolved on retest'].includes(s)?'good':['Failed','Critical','High','Not ready'].includes(s)?'bad':['In review','Medium','Pending','Needs improvement'].includes(s)?'warn':'info';return '<span class="pill '+c+'"><span class="dot" style="background:currentColor"></span>'+esc(s)+'</span>'}
const date = s => s ? new Date(s).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}) : '—';
const btn=(label,act,icon='plus',cls='primary',id='')=>'<button class="btn '+cls+'" data-act="'+esc(act)+'" data-id="'+esc(id)+'">'+ico(icon)+esc(label)+'</button>';
function heroArt(){return `<svg class="hero-art" viewBox="0 0 340 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><linearGradient id="layer" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#7775ff" stop-opacity=".65"/><stop offset="1" stop-color="#5f63d5" stop-opacity=".09"/></linearGradient><pattern id="dots" width="17" height="17" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#858bff" opacity=".35"/></pattern></defs>
<rect width="340" height="190" fill="url(#dots)"/>
<g stroke="#8c91ff" stroke-width="1.3" stroke-linejoin="round">
<path d="m45 125 112-50 122 55-112 53z" fill="url(#layer)" opacity=".45"/>
<path d="m45 106 112-50 122 55-112 53z" fill="url(#layer)" opacity=".65"/>
<path d="m45 86 112-50 122 55-112 53z" fill="url(#layer)"/>
<path d="m45 86 0 10 122 58 112-53V91M167 144v10" fill="#363a77"/>
<path d="m71 86 87-38 94 43-86 41z" fill="#45458e" fill-opacity=".35"/>
<path d="m102 86 56-25 62 29-55 27z" fill="#6864de" fill-opacity=".5"/>
<path d="m142 87 13 7 22-13" stroke="#d2d0ff" stroke-width="3" fill="none"/>
<path d="M157 36V20m122 71 24-11M45 86 22 76" stroke-dasharray="3 4" opacity=".7"/>
<circle cx="157" cy="19" r="3" fill="#b2adff"/><circle cx="305" cy="79" r="3" fill="#b2adff"/>
</g>
<defs>
  <linearGradient id="scan-beam"><stop stop-color="#8b8aff" stop-opacity="0"/><stop offset=".5" stop-color="#a5eaff" stop-opacity=".8"/><stop offset="1" stop-color="#8b8aff" stop-opacity="0"/></linearGradient>
  <clipPath id="scan-area"><rect x="27" y="12" width="285" height="174" rx="10"/></clipPath>
</defs>
<g clip-path="url(#scan-area)" class="scan-overlay">
  <g class="scan-sweep">
    <rect x="28" y="0" width="282" height="24" fill="url(#scan-beam)" opacity=".28"/>
    <path d="M28 23H310" stroke="url(#scan-beam)" stroke-width="2.5"/>
  </g>
</g>
<g class="orbit-points" fill="#b4edff">
  <circle cx="46" cy="86" r="3"/><circle cx="279" cy="91" r="3"/>
</g></svg>`}
function heading(title,sub,action=''){return '<div class="heading"><div><h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p></div>'+action+'</div>'}
function shell(content){
  const name=S.user.name||'Account';
  return '<div class="shell"><aside class="sidebar '+(mobile?'open':'')+'"><div class="brand"><span class="mark">'+ico('shield')+'</span>FlawLens</div>'+
  '<div class="workspace"><span class="workspace-icon">'+ico('layers')+'</span><div><b>Review workspace</b><div class="small muted">'+esc(S.user.role)+(S.user.id==='demo'?' · Local demo':' workspace')+'</div></div></div>'+
  '<div class="section-label">WORKSPACE</div><div class="nav">'+navItems.map(x=>navButton(...x)).join('')+'</div>'+
  (S.user.role!=='Client'?'<div class="section-label">MANAGEMENT</div><div class="nav">'+adminItems.filter(x=>S.user.role==='Admin'||x[0]==='Review queue').map(x=>navButton(...x)).join('')+'</div>':'')+
  '<div class="side-bottom">'+navButton('Settings','sliders')+navButton('About','shield')+'</div></aside>'+
  '<main class="main"><header class="topbar"><div class="crumb"><button class="icon-btn mobile-menu" data-act="menu" aria-label="Toggle menu">'+ico('menu')+'</button><span class="optional">Workspace</span>'+ico('arrow')+'<b>'+esc(page)+'</b></div><div class="top-actions">'+
  '<button class="icon-btn" data-act="motion" aria-label="Toggle animations" title="Toggle animations">'+ico('activity')+'</button><button class="icon-btn" data-act="theme" aria-label="Customize themes" title="Customize themes">'+ico('sun')+'</button><button class="icon-btn" data-act="notifications" aria-label="Notifications">'+ico('bell')+'</button>'+
  '<button class="profile" data-act="account"><span class="avatar">'+esc(name.split(' ').map(x=>x[0]).slice(0,2).join(''))+'</span><span class="profile-name"><b>'+esc(name)+'</b><br><span class="small muted">'+esc(S.user.role)+'</span></span>'+ico('arrow')+'</button></div></header><div class="content">'+(S.user.id==='demo'?'<div class="notice">Example workspace · Sample data and documentation-only reviews are labeled. <button class="link" data-act="workspace">Open personal workspace</button></div>':'')+content+contactFooter()+'</div></main></div>'+factCard();
}
function contactFooter(){return '<footer class="contact-footer"><div><span class="eyebrow">Contact</span><h3>Joseph Daniyel</h3></div><div class="contact-links"><a href="tel:7386034216">7386034216</a><a href="mailto:josephdanielrai@gmail.com">josephdanielrai@gmail.com</a></div></footer>'}
function metric(label,value,sub,icon,color){return '<div class="card metric"><div class="metric-top"><span>'+label+'</span><span class="metric-icon '+color+'">'+ico(icon)+'</span></div><strong>'+value+'</strong><div class="small">'+sub+'</div></div>'}
function projectTable(ps){return '<div class="table-wrap"><table><thead><tr><th>Project</th><th>Status</th><th>Findings</th><th>Submitted</th><th></th></tr></thead><tbody>'+
  ps.map(p=>'<tr><td><button class="project-name" data-project="'+esc(p.id)+'"><span class="project-icon">'+esc(p.name[0].toUpperCase())+'</span><span>'+esc(p.name)+'<br><span class="small muted">'+esc(p.category||'Application')+'</span></span></button></td><td>'+pill(p.status)+'</td><td>'+S.records.filter(r=>r.projectId===p.id&&r.type==='finding').length+'</td><td>'+date(p.date)+'</td><td><button class="link" data-project="'+esc(p.id)+'" aria-label="Open '+esc(p.name)+'">'+ico('arrow')+'</button></td></tr>').join('')+
  '</tbody></table>'+(ps.length?'':'<div class="empty">No projects found.</div>')+'</div>'}
function overview(){
  const findings=S.records.filter(r=>r.type==='finding'), results=S.records.filter(r=>r.type==='result'), active=S.projects.filter(p=>p.status==='In review').length, completed=S.projects.filter(p=>p.status==='Completed').length;
  const sevs=['Critical','High','Medium','Low','Informational'], colors=['#ff697d','#ffac61','#aaa0ff','#64bfea','#64748b'];
  const counts=sevs.map(s=>findings.filter(f=>f.severity===s).length);
  let start=0;const segments=counts.map((n,i)=>{const a=start;start+=findings.length?n/findings.length*100:0;return colors[i]+' '+a+'% '+start+'%'}).join(',');
  const passed=results.filter(r=>r.status==='Passed').length, failed=results.filter(r=>r.status==='Failed').length, other=results.length-passed-failed;
  const tested=new Set(results.filter(r=>['Passed','Failed'].includes(r.status)&&!r.demo).map(r=>r.projectId)).size;
  const docReviews=S.projects.filter(p=>p.reviewKind==='Documentation review').length;
  const total=Math.max(results.length,1), values=[passed,failed,other];
  let grid='';for(let i=0;i<5;i++)grid+='<line x1="36" y1="'+(12+i*33)+'" x2="490" y2="'+(12+i*33)+'" stroke="currentColor" opacity=".12"/>';
  const bars=values.map((v,i)=>{let h=v/total*132;return '<rect x="'+(75+i*143)+'" y="'+(144-h)+'" width="69" height="'+h+'" rx="5" fill="'+['#7775ff','#ff788b','#56647c'][i]+'"/><text x="'+(109+i*143)+'" y="'+(138-h)+'" text-anchor="middle" fill="currentColor" font-size="12">'+v+'</text><text x="'+(109+i*143)+'" y="163" text-anchor="middle" fill="currentColor" font-size="11">'+['Passed','Failed','Other'][i]+'</text>'}).join('');
  return heading('Workspace overview','Monitor application reviews and assessment results.','<div class="toolbar">'+(globalThis.APPREVIEW_PREVIEW?'<button class="btn ghost" data-act="public-names">Public app names</button><button class="btn ghost" data-act="private-review">Create private review</button>':'')+btn('Submit project','submit')+'</div>')+
  '<section class="hero"><div class="hero-copy"><span class="eyebrow">'+ico('activity')+' Free assessment workspace</span><h2>See the flaws before your users do.</h2><p>Define your scope, review behavior and get an evidence-based report in three stages.</p></div>'+heroArt()+'</section>'+
  '<div class="metrics">'+metric('Total projects',S.projects.length,'Across your workspace','folder','')+metric('Active reviews',active,'Currently in review','clock','blue')+metric('Tested projects',tested,docReviews+' documentation reviews','check','green')+metric('Findings',findings.length,'Recorded issues','flag','orange')+'</div>'+
  '<div class="split"><section class="panel"><div class="panel-head"><div><h2>Test results</h2><p>Recorded outcomes across projects</p></div><span class="pill info">All runs</span></div><div class="chart-wrap"><svg class="chart" viewBox="0 0 500 174" role="img" aria-label="Test results: '+passed+' passed, '+failed+' failed, '+other+' other" style="color:var(--muted)">'+grid+bars+'</svg></div></section>'+
  '<section class="panel"><div class="panel-head"><div><h2>Finding severity</h2><p>Distribution of recorded issues</p></div></div><div class="severity"><div class="donut" style="background:'+(findings.length?'conic-gradient('+segments+')':'var(--border)')+'"><div class="donut-inner"><strong>'+findings.length+'</strong><span class="small muted">Findings</span></div></div><div class="severity-list">'+sevs.map((s,i)=>'<div class="severity-row"><span><i class="dot" style="background:'+colors[i]+'"></i>'+s+'</span><b>'+counts[i]+'</b></div>').join('')+'</div></div></section></div>'+
  '<section class="panel"><div class="panel-head"><div><h2>Recent projects</h2><p>Your latest application submissions</p></div><button class="link" data-nav="Projects">View all '+ico('arrow')+'</button></div>'+projectTable([...S.projects].sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,5))+'</section>'+
  '<section class="panel" style="margin-top:18px"><div class="panel-head"><h2>Recent activity</h2></div><div class="pad">'+activityList(S.activity.slice(0,4))+'</div></section>';
}
function activityList(items){return items.length?items.map(a=>'<div class="activity"><span class="metric-icon">'+ico('activity')+'</span><div><b>'+esc(a.message)+'</b><div class="small muted">'+date(a.date)+'</div></div></div>').join(''):'<div class="empty">No activity yet.</div>'}
const beginnerGuides={
  Frontend:['Open the app and try its main buttons and links.','Each button opens the page or action its label promises.'],
  Backend:['Complete a normal task with sample data, then check the result.','The app saves and shows the result you expected.'],
  Accessibility:['Try the page using only the keyboard and check the labels.','You can reach the controls and understand what they do.'],
  Forms:['Leave a required field blank, then try a valid entry.','The app explains missing information and accepts a valid entry.'],
  Responsive:['Open the same page on a phone and a wider screen.','Text and buttons remain visible and usable at both sizes.'],
  'User journeys':['Follow one complete task from start to finish.','The task finishes and shows a clear confirmation.'],
  Performance:['Time a normal task in the agreed test environment.','The task finishes within the agreed time.'],
  'Data accuracy':['Compare the displayed result with a known sample calculation.','The displayed values match the sample calculation.'],
  Recovery:['Interrupt a sample task, then return to it.','The app explains what happened and preserves work where expected.'],
  'AI quality':['Compare a sample answer with the supplied reference.','The answer matches the reference or clearly states uncertainty.'],
  Consent:['Read the choices and explanations shown to the user.','A person can understand what they are agreeing to.'],
  Compatibility:['Try the same task in each browser the app supports.','The task behaves consistently across those browsers.']
};
function beginnerGuide(category){
  const guide=beginnerGuides[category];
  return guide?'<div class="beginner-guide"><p><b>What to do</b> · '+esc(guide[0])+'</p><p><b>What good looks like</b> · '+esc(guide[1])+'</p></div>':'';
}
function recordCards(items){
  return items.length?'<div class="stack">'+items.map(r=>'<article class="panel pad"><div class="heading" style="margin-bottom:8px"><div><span class="eyebrow">'+esc(r.type||'Record')+'</span><h2>'+esc(r.title)+'</h2><p>'+esc(S.projects.find(p=>p.id===r.projectId)?.name||'')+' · '+date(r.date)+'</p></div>'+pill(r.severity||r.status||'Published')+'</div>'+
  (r.impact?'<p class="muted">'+esc(r.impact)+'</p>':'')+
  (r.expected?'<p class="small"><b>Expected</b> · '+esc(r.expected)+'</p>':'')+
  (r.actual||r.observed?'<p class="small"><b>Observed</b> · '+esc(r.actual||r.observed)+'</p>':'')+
  (r.steps?'<p class="small"><b>Steps</b> · '+esc(r.steps)+'</p>':'')+
  (r.evidence&&/^data:image\/(png|jpeg|webp);base64,/.test(r.evidence)?'<img alt="Attached finding evidence" style="max-width:100%;max-height:240px;border-radius:8px" src="'+esc(r.evidence)+'">':'')+
  (r.type==='report'?'<button class="link" data-act="report-view" data-id="'+esc(r.id)+'">Open report '+ico('arrow')+'</button>':'')+
  (S.user.role!=='Client'&&['finding','retest'].includes(r.type)?'<button class="link" data-act="record-status" data-id="'+esc(r.id)+'">Update status '+ico('arrow')+'</button>':'')+
  (r.demo?'<div class="small muted">Demonstration record</div>':'')+'</article>').join('')+'</div>':'<div class="panel empty">No records yet.</div>';
}
function listPage(type,title,subtitle){
  const items=S.records.filter(r=>r.type===type && (!query||JSON.stringify(r).toLowerCase().includes(query.toLowerCase())) && (filter==='All'||r.severity===filter||r.status===filter));
  return heading(title,subtitle)+toolbar(type==='finding'?['Critical','High','Medium','Low','Informational']:[])+recordCards(items);
}
function toolbar(options=[]){return '<div class="toolbar"><input id="search" aria-label="Search records" placeholder="Search…" value="'+esc(query)+'">'+
  (options.length?'<select id="filter" aria-label="Filter"><option>All</option>'+options.map(o=>'<option '+(filter===o?'selected':'')+'>'+esc(o)+'</option>').join('')+'</select>':'')+'</div>'}
function projectsPage(queue=false){
  let ps=S.projects.filter(p=>(!queue||p.status!=='Completed')&&(!query||p.name.toLowerCase().includes(query.toLowerCase()))&&(filter==='All'||p.status===filter));
  return heading(queue?'Review queue':'Projects',queue?'Assign and manage incoming reviews.':'Manage application submissions and review progress.',btn('Submit project','submit'))+toolbar(['Submitted','In review','Completed','Draft'])+'<section class="panel">'+projectTable(ps)+'</section>';
}
function projectPage(){
  const p=S.projects.find(x=>x.id===selected);if(!p)return projectsPage();
  const rs=S.records.filter(r=>r.projectId===p.id), staff=S.user.role!=='Client';
  return '<button class="link" data-nav="Projects">← All projects</button><div style="height:15px"></div>'+
  heading(p.name,p.description||'Application review',btn('Request retest','retest','clock','ghost',p.id))+
  verificationStages(p,rs)+
  '<div class="panel pad" style="margin-bottom:18px"><div class="heading"><div><span class="eyebrow">Project details</span><h2>'+esc(p.category||'Application')+'</h2></div>'+pill(p.status)+'</div>'+
  '<p class="muted">Readiness · '+esc(p.readiness||'Insufficient evidence')+'</p><p class="small muted">'+esc(p.assessment?.reason||'No assessment yet')+'</p><p class="small muted">Environment · '+esc(p.staging||p.url||'Not provided')+'</p>'+
  (typeof p.github==='string'&&/^https:\/\/github\.com\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+\/?$/.test(p.github)?'<p class="small">Repository · <a class="link" href="'+esc(p.github)+'" target="_blank" rel="noopener noreferrer">'+esc(p.github)+'</a></p>':'')+
  '<p class="small muted">Features · '+esc(p.features||'Not specified')+'</p>'+
  (staff?'<div class="toolbar" style="margin-top:15px">'+btn('Manage review','review','sliders','ghost',p.id)+btn('Test plan','plan','layers','ghost',p.id)+btn('Add finding','finding','flag','primary',p.id)+btn('Run snapshot checks','snapshot','play','ghost',p.id)+btn('Render benchmark','benchmark','chart','ghost',p.id)+btn('Record test','result','check','ghost',p.id)+btn('Compare results','compare','activity','ghost',p.id)+btn('Publish report','report','file','ghost',p.id)+'</div>':'')+'</div>'+
  '<div class="panel pad" style="margin-bottom:18px"><h2>Planned coverage</h2><p class="muted">'+(p.assessment?.coverage.assessed||0)+' of '+(p.assessment?.coverage.planned||0)+' planned checks assessed</p>'+
  (p.assessment?.checks||[]).map(c=>'<div class="activity"><div><b>'+esc(c.title)+(c.critical?' · Critical':'')+'</b></div>'+pill(c.status)+'</div>').join('')+'</div>'+
  '<div class="panel pad" style="margin-bottom:18px"><h2>Review scope</h2><p class="muted">'+esc(p.scope||p.features||'No scope specified')+'</p><p class="small muted">'+esc(p.materials||'No additional materials provided')+'</p></div>'+
  '<h2 style="margin:20px 0 12px">Findings</h2>'+recordCards(rs.filter(r=>r.type==='finding'))+
  '<h2 style="margin:20px 0 12px">Test results</h2>'+recordCards(rs.filter(r=>r.type==='result'))+
  '<h2 style="margin:20px 0 12px">Reports & retests</h2>'+recordCards(rs.filter(r=>['report','retest'].includes(r.type)));
}
function verificationStages(p,records){
  const coverage=p.assessment?.coverage||{}, scoped=!!p.scope, reviewed=!!coverage.planned&&coverage.assessed===coverage.planned&&p.status==='Completed', published=records.some(r=>r.type==='report');
  const stages=[['Define scope',scoped],['Review behavior',reviewed],['Publish report',published]];
  const current=stages.findIndex(([,done])=>!done);
  const next=S.user.role!=='Client'&&current===1?btn(coverage.planned?'Record check':'Set up test plan',coverage.planned?'result':'plan','arrow','ghost',p.id):S.user.role!=='Client'&&current===2?btn('Publish report','report','file','ghost',p.id):'';
  return '<section class="verification-steps" aria-label="Verification progress">'+stages.map(([label,done],i)=>'<div class="verification-step '+(done?'done':i===current?'current':'')+'"><span class="step-number">'+(done?'✓':i+1)+'</span><div><b>'+label+'</b><div class="small muted">'+(done?'Complete':i===current?'Next step':'Pending')+'</div></div></div>').join('')+'</section>'+(next?'<div class="toolbar">'+next+'</div>':'');
}
function catalogPage(){
  const items=S.catalog.filter(c=>!query||JSON.stringify(c).toLowerCase().includes(query.toLowerCase()));
  return heading('Test catalog','Beginner guides explain what to try and what a good result looks like.',S.user.role==='Admin'?btn('Add test','catalog'): '')+toolbar()+
  '<div class="notice">Passed means the observed result matched. Failed means it differed. Not assessed means the check has not been verified.</div><div class="stack">'+items.map(c=>'<article class="panel pad"><div class="heading"><div><span class="eyebrow">'+esc(c.category)+' · '+esc(c.id)+'</span><h2>'+esc(c.title)+'</h2></div>'+pill(c.enabled?'Enabled':'Disabled')+'</div>'+beginnerGuide(c.category)+'<p class="small muted">Check requirement · '+esc(c.expected)+'</p>'+
  (S.user.role==='Admin'?'<button class="link" data-act="catalog" data-id="'+esc(c.id)+'">Edit test</button>':'')+'</article>').join('')+'</div>';
}
function settingsPage(){return heading('Settings','Manage your workspace preferences.')+'<div class="panel pad"><h2>Profile</h2><form id="profile-form"><div class="field-group"><label for="profile-name">Display name</label><input id="profile-name" name="name" value="'+esc(S.user.name)+'" required></div><button class="btn primary">Save profile</button></form></div>'+themeSettings()+'<div class="panel pad" style="margin-top:18px"><h2>Workspace preferences</h2><label class="auto-label"><input id="show-facts" type="checkbox" '+(factsVisible?'checked':'')+'> Show computer facts every two minutes</label><p class="muted">All current features are free.</p><h2>Account</h2><p class="muted">'+esc(S.user.email)+'</p><button class="btn" data-act="account">Account options</button></div>'}
function themeSettings(){
  const c=themePrefs.custom||palettes['Neon Ember'];
  return '<section class="panel pad theme-settings" id="theme-settings"><h2>Appearance</h2><p class="muted">Choose a palette or create your own. Preferences are saved in this browser.</p>'+
  '<div class="theme-grid">'+Object.entries(palettes).map(([name,p])=>'<button class="theme-tile '+(themePrefs.name===name?'chosen':'')+'" data-act="palette" data-id="'+esc(name)+'"><span class="swatches">'+[p.bg,p.panel,p.accent,p.secondary,p.text].map(v=>'<i style="background:'+v+'"></i>').join('')+'</span><b>'+esc(name)+'</b></button>').join('')+
  '<button class="theme-tile '+(themePrefs.name==='Custom'?'chosen':'')+'" data-act="palette" data-id="Custom"><span class="swatches"><i style="background:'+esc(c.bg)+'"></i><i style="background:'+esc(c.panel)+'"></i><i style="background:'+esc(c.accent)+'"></i><i style="background:'+esc(c.secondary)+'"></i></span><b>Custom</b></button></div>'+
  '<label class="auto-label"><input id="auto-theme" type="checkbox" '+(themePrefs.auto?'checked':'')+'> Rotate themes every minute</label><p class="small muted">Rotation pauses while reviewing projects or using dialogs.</p><p class="small muted" id="theme-countdown"></p>'+
  '<h3 style="margin-top:20px">Customize colors</h3><form id="custom-theme"><div class="color-grid">'+[['bg','Background'],['panel','Cards'],['accent','Primary accent'],['secondary','Secondary accent'],['text','Text']].map(([k,l])=>'<label>'+l+'<input type="color" name="'+k+'" value="'+esc(c[k])+'"></label>').join('')+'</div>'+
  '<label class="auto-label"><input type="checkbox" name="light" '+(c.light?'checked':'')+'> Light interface</label><button class="btn primary">Apply custom theme</button></form></section>';
}
function usersPage(){return heading('User management','Manage workspace roles.')+'<div class="panel table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead><tbody>'+S.users.map(u=>'<tr><td>'+esc(u.name)+'</td><td>'+esc(u.email)+'</td><td>'+pill(u.role)+'</td><td>'+(u.id!==S.user.id?'<button class="link" data-act="role" data-id="'+esc(u.id)+'">Change role</button>':'')+'</td></tr>').join('')+'</tbody></table></div>'}
function welcome(){
  return '<section class="hero" style="min-height:240px"><div class="hero-copy"><span class="eyebrow">FlawLens</span><h2>See the flaws before your users do.</h2><p>Document functional issues with structured testing, human review and evidence-based reports.</p><div class="toolbar" style="margin-top:16px"><button class="btn primary" data-act="submit">Submit an app</button><button class="btn" data-act="sample">View sample report</button></div></div>'+heroArt()+'</section>'+
  '<section class="panel pad"><h2>How it works</h2><div class="form-grid" style="margin-top:15px">'+[['01','Submit your project','Describe the app and expected workflows.'],['02','Define the scope','Provide approved test environments and materials.'],['03','Review behavior','Record functional results and manual observations.'],['04','Read the report','Review findings, evidence and coverage limitations.']].map(([n,t,d])=>'<div class="card pad"><span class="eyebrow">'+n+'</span><h3>'+t+'</h3><p class="muted">'+d+'</p></div>').join('')+'</div></section>'+
  '<section class="panel pad" style="margin-top:16px"><h2>Frequently asked questions</h2><details><summary>Can FlawLens find every issue?</summary><p class="muted">No assessment can guarantee complete coverage. Reports describe what was assessed.</p></details><details><summary>Does FlawLens change my application?</summary><p class="muted">Reviews document findings. Developers make changes.</p></details><details><summary>What should I submit?</summary><p class="muted">Provide a staging environment, expected workflows and sample test data.</p></details></section>';
}
function render(){
  syncThemeAccount();
  document.documentElement.classList.toggle('light',theme==='light');
  if(page==='Welcome'){
    $('#app').innerHTML='<header class="topbar"><div class="brand" style="padding:0"><span class="mark">'+ico('shield')+'</span>FlawLens</div><div class="top-actions"><button class="btn" data-act="login">Sign in</button><button class="btn primary" data-act="register">Create account</button></div></header><main class="content" style="max-width:1100px">'+welcome()+'<section class="panel pad" style="margin-top:16px"><h2>Assessment areas</h2><div class="toolbar" style="margin-top:12px">'+S.catalog.filter(c=>c.enabled).map(c=>'<span class="pill info">'+esc(c.category)+'</span>').join('')+'</div></section>'+contactFooter()+'</main>'+factCard();
    return;
  }
  let content;
  switch(page){
    case 'Overview':content=overview();break;
    case 'Projects':content=projectsPage();break;
    case 'Project details':content=projectPage();break;
    case 'Review queue':content=projectsPage(true);break;
    case 'Test catalog':content=catalogPage();break;
    case 'Findings':content=listPage('finding','Findings','Review issues and their observed user impact.');break;
    case 'Reports':content=listPage('report','Reports','Published assessment summaries.');break;
    case 'Performance':content=heading('Performance','Recorded performance observations and controlled test results.')+'<div class="notice">Performance measurements must be collected in an approved test environment. Record observed timings in a project review.</div>'+recordCards(S.records.filter(r=>r.type==='result'&&r.category==='Performance'));break;
    case 'User management':content=usersPage();break;
    case 'Admin settings':content=heading('Admin settings','Workspace activity and configuration.')+'<div class="panel pad"><h2>Activity history</h2>'+activityList(S.activity)+'</div>';break;
    case 'Settings':content=settingsPage();break;
    default:content=welcome();
  }
  $('#app').innerHTML=shell(content);
  if($('#search'))$('#search').addEventListener('input',e=>{const pos=e.target.selectionStart;query=e.target.value;render();$('#search').focus();$('#search').setSelectionRange(pos,pos)});
  if($('#filter'))$('#filter').onchange=e=>{filter=e.target.value;render()};
  if($('#profile-form'))$('#profile-form').onsubmit=e=>{e.preventDefault();action({action:'profile',...Object.fromEntries(new FormData(e.target))})};
  if($('#auto-theme'))$('#auto-theme').onchange=e=>{themePrefs.auto=e.target.checked;themePrefs.changed=Date.now();saveThemes();updateCountdown()};
  if($('#show-facts'))$('#show-facts').onchange=e=>{factsVisible=e.target.checked;localStorage.setItem('factsVisible',factsVisible?'on':'off');document.querySelector('.fact-card')?.remove();if(factsVisible)$('#app').insertAdjacentHTML('beforeend',factCard())};
  if($('#custom-theme'))$('#custom-theme').onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));themePrefs.custom={...d,light:!!d.light};themePrefs.name='Custom';themePrefs.changed=Date.now();saveThemes();applyPalette();render();toast('Custom theme applied')};
  updateCountdown();
}
function updateCountdown(){const el=$('#theme-countdown');if(el)el.textContent=themePrefs.auto?(pauseStarted?'Rotation paused during review · '+themePrefs.name:'Current theme · '+themePrefs.name+' · Next change in '+Math.max(0,Math.ceil((60000-(Date.now()-themePrefs.changed))/1000))+'s'):'Automatic rotation is off · '+themePrefs.name}
setInterval(updateCountdown,1000);
function closeModal(){if($('#bench-progress'))benchmarkStopped=true;modalKind='';$('#modal').innerHTML=''}
function dialog(title,html){$('#modal').innerHTML='<div class="modal-back"><section class="dialog" role="dialog" aria-modal="true" aria-label="'+esc(title)+'"><div class="dialog-head"><h2>'+esc(title)+'</h2><button class="icon-btn" data-act="close" aria-label="Close">'+ico('close')+'</button></div>'+html+'</section></div>';$('#modal input, #modal button')?.focus()}
function field(label,key,value='',type='text',required=false){return '<div class="field-group"><label for="f-'+key+'">'+esc(label)+'</label>'+
  (type==='textarea'?'<textarea id="f-'+key+'" name="'+key+'" '+(required?'required':'')+'>'+esc(value)+'</textarea>':
  type==='select'?'<select id="f-'+key+'" name="'+key+'">'+String(value).split('|').map(v=>'<option>'+esc(v)+'</option>').join('')+'</select>':
  '<input id="f-'+key+'" name="'+key+'" type="'+type+'" value="'+esc(value)+'" '+(required?'required':'')+'>')+'</div>'}
function submitWizard(){
  modalKind='submit';
  const f=(l,k,t='text',r=false)=>field(l,k,draft[k]||'',t,r);
  let fields='';
  if(step===0)fields='<div class="notice"><b>Import a public GitHub repository</b><p class="small">Prefill your project details from its repository.</p>'+
    '<div class="toolbar" style="margin-top:8px"><input id="github-import-url" name="github" type="url" placeholder="https://github.com/owner/repository" aria-label="GitHub repository URL" value="'+esc(draft.github||'')+'"><button type="button" class="btn" data-act="github-import">Import from GitHub</button></div></div>'+
    f('Website URL (optional for GitHub projects)','url','url')+f('Project name','name','text',true)+f('Staging URL (optional)','staging','url')+f('Description','description','textarea',true)+f('Category','category')+f('Target audience','audience')+f('Platform type','platform')+f('Main features','features','textarea')+f('Framework','framework')+f('Known issues','knownIssues','textarea');
  if(step===1)fields=f('Feature documentation and requirements','materials','textarea')+f('Expected workflows','workflows','textarea')+f('API documentation reference','apiDocs')+f('Sample test data description','testData','textarea')+f('Test account availability (do not enter passwords)','accounts')+f('Optional backend materials reference','backend');
  if(step===2)fields=f('Approved environment and features','scope','textarea',true)+f('Roles to review','roles')+f('Performance expectations','performance')+f('Approved workload limits','limits')+f('Schedule and stop conditions','schedule','textarea')+f('Report preferences','preferences')+'<label><input style="width:auto" type="checkbox" name="authority" required '+(draft.authority?'checked':'')+'> I have authority to approve this review.</label>';
  if(step===3)fields='<div class="notice">Confirm the details before submitting.</div>'+Object.entries(draft).filter(([k])=>k!=='authority').map(([k,v])=>'<p><b>'+esc(k)+'</b> · '+esc(v)+'</p>').join('');
  dialog('Submit a project','<div class="steps">'+[0,1,2,3].map(i=>'<span class="'+(i<=step?'on':'')+'"></span>').join('')+'</div><p class="small muted">Step '+(step+1)+' of 4 · '+['Project information','Review materials','Testing scope','Confirmation'][step]+'</p><form id="wizard">'+fields+'<div class="dialog-actions">'+(step?'<button type="button" class="btn" data-act="back">Back</button>':'')+'<button class="btn primary">'+(step===3?'Submit project':'Continue')+'</button></div></form>');
  $('#wizard').onsubmit=async e=>{e.preventDefault();if(step<3){const d=Object.fromEntries(new FormData(e.target));
    if(step===0&&!d.url?.trim()&&!/^https:\/\/github\.com\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+\/?$/.test(d.github||'')){toast('Add a website URL or a GitHub repository URL.');return}
    if(step===2)d.authority=!!d.authority;Object.assign(draft,d);step++;submitWizard()}else if(await action({action:'submit',...draft})){nav('Projects');draft={};step=0}};
}
async function importGitHub(){
  const form=$('#wizard'), input=$('#github-import-url');
  if(!form||!input)return;
  let repo;
  try{
    const url=new URL(input.value.trim());
    const parts=url.pathname.split('/').filter(Boolean);
    if(url.protocol!=='https:'||url.hostname!=='github.com'||parts.length!==2||!parts.every(p=>/^[a-zA-Z0-9_.-]+$/.test(p)))throw Error();
    repo=parts[0]+'/'+parts[1].replace(/\.git$/,'');
  }catch{toast('Enter a public GitHub repository URL.');return}
  const button=form.querySelector('[data-act="github-import"]');button.disabled=true;button.textContent='Importing…';
  try{
    const response=await fetch('https://api.github.com/repos/'+repo,{headers:{Accept:'application/vnd.github+json'}});
    if(!response.ok)throw Error(response.status===404?'Repository not found or private.':'GitHub could not be reached or its request limit was reached.');
    const data=await response.json();
    if(!input.isConnected)return;
    input.value=data.html_url;
    const fill=(name,value)=>{const el=form.elements.namedItem(name);if(el&&!el.value.trim()&&value)el.value=value};
    fill('name',data.name);fill('description',data.description);fill('framework',data.language);
    if(data.homepage&&/^https?:\/\//i.test(data.homepage))fill('url',data.homepage);
    toast('Repository details imported. Add your app URL if needed.');
  }catch(e){toast(e.message||'Could not import repository.')}
  finally{button.disabled=false;button.textContent='Import from GitHub'}
}
function privateReviewDialog(repository=''){
  formDialog('Create a private review draft',field('Public GitHub repository URL','repository',repository,'url',true)+
    '<div class="notice">FlawLens reads public documentation from GitHub and creates a checklist in this browser. It does not run the app. Avoid confidential information on shared devices.</div>',async b=>{
    const button=$('#dialog-form button.primary');button.disabled=true;button.textContent='Reading documentation…';
    try{
      const url=new URL(b.repository.trim()), parts=url.pathname.split('/').filter(Boolean);
      if(url.protocol!=='https:'||url.hostname!=='github.com'||parts.length!==2||!parts.every(p=>/^[a-zA-Z0-9_.-]+$/.test(p)))throw Error('Enter a public GitHub repository URL.');
      const repo=parts[0]+'/'+parts[1].replace(/\.git$/,'');
      const base='https://api.github.com/repos/'+repo;
      const [metaResponse,readmeResponse]=await Promise.all([fetch(base),fetch(base+'/readme',{headers:{Accept:'application/vnd.github.raw+json'}})]);
      if(!metaResponse.ok||!readmeResponse.ok)throw Error('Public repository documentation could not be loaded. GitHub may have reached its request limit.');
      const meta=await metaResponse.json();let docs=await readmeResponse.text();
      if(docs.includes('docs/TWO_PHONE_TEST_PLAN.md')){
        const extra=await fetch(base+'/contents/docs/TWO_PHONE_TEST_PLAN.md',{headers:{Accept:'application/vnd.github.raw+json'}});
        if(extra.ok)docs+='\n'+await extra.text();
      }
      const templates=[
        [/offline/i,'Offline status','In a simulated test environment, view the app while it is offline.','The app clearly shows that it is offline and explains pending actions.','User journeys'],
        [/\bqr\b/i,'QR display','Open the QR display in a simulated flow.','The QR and any countdown are easy to see.','Frontend'],
        [/receipt/i,'Receipt remains visible','Open a sample receipt, then reload the page.','The same receipt remains visible when the app is expected to save it.','Recovery'],
        [/reconnect|sync/i,'Reconnect status','Reconnect a simulated device after an offline session.','The app clearly explains the updated status.','User journeys'],
        [/telugu|hindi|hindi|language|localiz/i,'Language selection','Choose each documented language in the app.','Labels and instructions appear in the selected language.','Accessibility'],
        [/onboarding/i,'Onboarding guide','Open the getting-started guide and move through its steps.','Each step explains the next action.','Frontend']
      ];
      const checks=templates.filter(([pattern])=>pattern.test(docs)).map(([,title,steps,expected,category])=>({title,steps,expected,category}));
      if(!checks.length)checks.push({title:'Main user task',steps:'Read the README and describe one normal task to try.',expected:'The task has a clear, observable result.',category:'User journeys'});
      if(S.user.id==='demo')S=await api('auth',{mode:'workspace'});
      S=await api('action',{action:'private-draft',name:meta.name,github:meta.html_url,checks});
      const p=[...S.projects].reverse().find(p=>p.github===meta.html_url&&p.reviewKind==='Documentation review');
      history.replaceState(null,'',location.pathname);
      nav('Project details',p.id);toast('Private documentation draft created');
    }catch(e){toast(e.message||'Could not create the draft.');button.disabled=false;button.textContent='Create draft'}
  },'Create draft');
}
function formDialog(title,fields,handler,label='Save'){
  dialog(title,'<form id="dialog-form">'+fields+'<div class="dialog-actions"><button type="button" class="btn" data-act="close">Cancel</button><button class="btn primary">'+esc(label)+'</button></div></form>');
  $('#dialog-form').onsubmit=e=>{e.preventDefault();handler(Object.fromEntries(new FormData(e.target)))};
  const linked=$('#dialog-form select[name="testId"]');
  if(linked)linked.onchange=()=>{const p=S.projects.find(p=>p.id===$('#dialog-form [name="projectId"]')?.value), t=p?.plan?.find(t=>t.id===linked.value);if(t){$('#dialog-form [name="title"]').value=t.title;const category=$('#dialog-form [name="category"]');if([...category.options].some(o=>o.value===t.category))category.value=t.category}};
}
function chooseProject(actionName,pid){
  const hidden='<input type="hidden" name="projectId" value="'+esc(pid)+'">';
  const f=field;
  const submit=b=>action({action:actionName,...b});
  if(actionName==='finding')formDialog('Add finding',hidden+f('Finding title','title','','text',true)+f('Category','category','Frontend|Backend|Accessibility|Forms|Responsive|User journeys|Performance|Data accuracy|Recovery|AI quality|Consent|Compatibility','select')+f('Severity','severity','Medium|Critical|High|Low|Informational','select')+f('Expected behavior','expected','','textarea')+f('Observed behavior','actual','','textarea',true)+f('Reproduction steps','steps','','textarea',true)+f('User impact','impact','','textarea')+'<div class="field-group"><label>Evidence image (optional, under 500 KB)<input type="file" name="image" accept="image/png,image/jpeg,image/webp"></label></div>',async b=>{
    const file=b.image;delete b.image;
    if(file?.size){if(file.size>500000){toast('Choose an image under 500 KB');return}b.evidence=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(file)})}
    submit(b);
  },'Add finding');
  const plan=S.projects.find(p=>p.id===pid)?.plan||[];
  const linkPlan='<div class="field-group"><label>Planned check<select name="testId"><option value="">Unlinked observation</option>'+plan.map(t=>'<option value="'+esc(t.id)+'">'+esc(t.title)+'</option>').join('')+'</select></label></div>';
  if(actionName==='result'||actionName==='compare')formDialog(actionName==='compare'?'Compare supplied observations':'Record test result',hidden+linkPlan+f('Test title','title','','text',true)+f('Category','category','Frontend|Backend|Accessibility|Forms|Responsive|User journeys|Performance|Data accuracy|Recovery|AI quality|Consent|Compatibility','select')+f('Expected behavior','expected','','textarea',true)+f('Observed behavior','observed','','textarea',true)+(actionName==='result'?f('Status','status','Not assessed|Passed|Failed|Skipped|Blocked|Pending|Running','select'):'<div class="notice">Compares the supplied text exactly after trimming whitespace. It does not visit the application.</div>'),submit,actionName==='compare'?'Compare':'Record');
  if(actionName==='retest')formDialog('Request retest',hidden+f('What changed?','note','','textarea',true),submit,'Request retest');
  if(actionName==='review'){
    const p=S.projects.find(x=>x.id===pid);
    const options=['In review','Submitted','Completed'].sort((a,b)=>Number(b===p.status)-Number(a===p.status)).join('|');
    formDialog('Manage review',hidden+f('Review status','status',options,'select')+'<div class="notice">Readiness is calculated from the test plan and findings. '+esc(p.assessment?.reason||'')+'</div>'+f('Assessment rationale','rationale',p.rationale||'','textarea')+
      (S.user.role==='Admin'?'<div class="field-group"><label for="reviewer-select">Assign reviewer</label><select id="reviewer-select" name="reviewer"><option value="">Unassigned</option>'+S.users.filter(u=>u.role==='Reviewer').map(u=>'<option value="'+esc(u.id)+'" '+(p.reviewer===u.id?'selected':'')+'>'+esc(u.name)+'</option>').join('')+'</select></div>':''),submit);
  }
  if(actionName==='report')formDialog('Publish assessment',hidden+f('Executive summary','rationale','','textarea',true),submit,'Publish');
}
function reportView(id){
  const r=S.records.find(x=>x.id===id&&x.type==='report');if(!r)return;
  const p=S.projects.find(x=>x.id===r.projectId), fs=(r.snapshot||S.records.filter(x=>x.projectId===p.id)).filter(x=>x.type==='finding'), rs=(r.snapshot||S.records.filter(x=>x.projectId===p.id)).filter(x=>x.type==='result');
  dialog(r.title,'<div class="print-report"><p class="eyebrow">Assessment report</p><p class="muted">'+date(r.date)+(r.demo?' · Demonstration':'')+'</p><h3>Executive summary</h3><p>'+esc(r.rationale)+'</p><h3>Scope</h3><p>'+esc(r.scope||p.scope||p.description)+'</p><h3>Readiness</h3><p>'+esc(r.readiness||p.readiness)+'</p><p>'+esc(r.assessment?.reason||'Legacy report without a calculated assessment.')+'</p><h3>Recorded coverage</h3><p>'+rs.length+' recorded results · '+rs.filter(x=>x.status==='Passed').length+' passed · '+rs.filter(x=>x.status==='Failed').length+' failed</p><p>Planned checks · '+(r.assessment?.coverage.assessed||0)+' / '+(r.assessment?.coverage.planned||0)+' assessed</p>'+
  [...new Set(rs.map(x=>x.category||'Uncategorized'))].map(c=>'<p>'+esc(c)+' · '+rs.filter(x=>(x.category||'Uncategorized')===c).length+' results</p>').join('')+
  '<h3>Findings</h3>'+fs.map(f=>'<div class="activity"><div><b>'+esc(f.title)+' · '+esc(f.severity)+'</b><p>'+esc(f.impact)+'</p><p>Expected · '+esc(f.expected)+'</p><p>Observed · '+esc(f.actual)+'</p><p>Steps · '+esc(f.steps)+'</p>'+
  (f.evidence&&/^data:image\/(png|jpeg|webp);base64,/.test(f.evidence)?'<img alt="Finding evidence" style="max-width:100%" src="'+esc(f.evidence)+'">':'')+'</div></div>').join('')+'<h3>Limitations</h3><p>Only recorded checks are represented. Unassessed behavior remains unknown.</p></div><div class="dialog-actions"><button class="btn primary" data-act="print">Print / save PDF</button></div>');
}
function authDialog(mode='login'){
  formDialog(mode==='register'?'Create account':'Sign in',(mode==='register'?field('Your name','name','','text',true):'')+field('Email','email','','email',true)+field('Password (at least 8 characters)','password','','password',true)+
    '<button type="button" class="link" data-act="'+(mode==='register'?'login':'register')+'">'+(mode==='register'?'Already registered? Sign in':'Create an account')+'</button>',async b=>{
      try{S=await api('auth',{...b,mode});sessionStorage.removeItem('signedOut');nav('Overview');toast('Signed in')}catch(e){toast(e.message)}
    },mode==='register'?'Create account':'Sign in');
}
async function snapshotChecks(pid,html){
  const frame=document.createElement('iframe');
  frame.setAttribute('sandbox','allow-same-origin');
  frame.style.cssText='position:fixed;left:-10000px;top:0;width:375px;height:800px;border:0;pointer-events:none';
  const start=performance.now();
  const loaded=new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Snapshot timed out')),5000);frame.onload=()=>{clearTimeout(timer);resolve()}});
  frame.srcdoc='<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; form-action \'none\'">'+html;
  document.body.append(frame);
  try{
    await loaded;
    const d=frame.contentDocument, root=d.documentElement;
    const named=el=>!!(el.getAttribute('aria-label')?.trim()||el.getAttribute('aria-labelledby')?.split(/\s+/).some(id=>d.getElementById(id)?.textContent.trim()));
    const controls=[...d.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea')];
    const imgs=[...d.querySelectorAll('img')], buttons=[...d.querySelectorAll('button')];
    const unlabeled=controls.filter(el=>!named(el)&&![...(el.labels||[])].some(l=>l.textContent.trim())).length;
    const images=imgs.filter(el=>!el.hasAttribute('alt')).length;
    const unnamed=buttons.filter(el=>!el.textContent.trim()&&!named(el)&&!el.querySelector('img[alt]:not([alt=""])')).length;
    const outcome=(count,fail)=>!count?'Not assessed':fail?'Failed':'Passed';
    const hasContent=!!(d.body?.children.length||d.body?.textContent.trim().length);
    const mobileOverflow=root.scrollWidth>375;
    const wider=[768,1280].map(width=>{frame.style.width=width+'px';const overflow=root.scrollWidth>width;return {title:'Horizontal overflow at '+width+'px',category:'Responsive',expected:'No horizontal overflow',observed:overflow?'Horizontal overflow detected':'No horizontal overflow',status:outcome(hasContent,overflow)}});
    const fragments=[...d.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href')).filter(h=>h&&h!=='#');
    const missing=fragments.filter(h=>{try{return !d.getElementById(decodeURIComponent(h.slice(1)))}catch{return true}}).length;
    return [
      {title:'Mobile horizontal overflow',category:'Responsive',expected:'No horizontal overflow',observed:mobileOverflow?'Horizontal overflow detected':'No horizontal overflow',status:outcome(hasContent,mobileOverflow)},
      ...wider,
      {title:'Form control labels',category:'Accessibility',expected:'0 unlabeled controls',observed:controls.length?unlabeled+' unlabeled controls':'No applicable controls',status:outcome(controls.length,unlabeled)},
      {title:'Image alternative text',category:'Accessibility',expected:'0 images without alt',observed:imgs.length?images+' images without alt':'No images',status:outcome(imgs.length,images)},
      {title:'Button names',category:'Accessibility',expected:'0 unnamed buttons',observed:buttons.length?unnamed+' unnamed buttons':'No buttons',status:outcome(buttons.length,unnamed)},
      {title:'Document language',category:'Accessibility',expected:'Language declared',observed:root.lang||'No language declared',status:outcome(hasContent,!root.lang.trim())},
      {title:'Page title',category:'Frontend',expected:'Descriptive title present',observed:d.title||'No title',status:outcome(hasContent,!d.title.trim())},
      {title:'In-page link targets',category:'Frontend',expected:'All fragment targets exist',observed:fragments.length?missing+' missing targets':'No fragment links',status:outcome(fragments.length,missing)},
      {title:'Local snapshot render',category:'Performance',expected:'Timing observation only',observed:Math.round(performance.now()-start)+' ms in local preview',status:'Not assessed'}
    ];
  }finally{frame.remove()}
}
function snapshotDialog(pid){
  formDialog('Run local HTML snapshot checks','<div class="notice">Paste a client-provided static HTML snapshot. Checks run locally with scripts and external resources disabled. Dynamic behavior and backend functionality remain unassessed.</div>'+field('HTML snapshot','html','', 'textarea',true),async b=>{
    try{
      const results=await snapshotChecks(pid,b.html);
      const res=await api('action',{action:'snapshot',projectId:pid,results});
      S=res;closeModal();render();toast(results.length+' snapshot observations saved');
    }catch(e){toast(e.message)}
  },'Run checks');
}
let benchmarkStopped=false;
function benchmarkDialog(pid){
  formDialog('Local rendering benchmark','<div class="notice">Runs a bounded preview workload on supplied static HTML in this browser. It measures local rendering, not the submitted server’s capacity or endurance.</div>'+field('HTML snapshot','html','','textarea',true),async b=>{
    benchmarkStopped=false;
    dialog('Rendering benchmark','<p id="bench-progress">Preparing local previews…</p><div class="dialog-actions"><button class="btn" data-act="stop-benchmark">Stop</button></div>');
    const observations=[];
    try{
      for(const [phase,concurrency] of [['Baseline',1],['Increased workload',4],['Recovery',1]]){
        if(benchmarkStopped)break;
        $('#bench-progress').textContent=phase+' · '+concurrency+' preview(s)';
        const start=performance.now();
        await Promise.all(Array.from({length:concurrency},()=>snapshotChecks(pid,b.html)));
        observations.push({title:'Local rendering · '+phase,category:'Performance',expected:'Timing observation only',observed:Math.round(performance.now()-start)+' ms for '+concurrency+' local preview(s)',status:'Not assessed'});
      }
      if(observations.length){S=await api('action',{action:'snapshot',projectId:pid,results:observations});render()}
      closeModal();toast(benchmarkStopped?'Benchmark stopped; completed observations saved':'Local benchmark observations saved');
    }catch(e){closeModal();toast(e.message)}
  },'Run benchmark');
}
document.addEventListener('click',async e=>{
  const el=e.target.closest('button');if(!el)return;
  if(el.dataset.nav){nav(el.dataset.nav);return}
  if(el.dataset.project){nav('Project details',el.dataset.project);return}
  const a=el.dataset.act, id=el.dataset.id||'';if(!a)return;
  switch(a){
    case 'menu':mobile=!mobile;render();break;
    case 'github-import':await importGitHub();break;
    case 'private-review':privateReviewDialog();break;
    case 'public-names':{
      const names=[...new Set(['Air-UPI',...S.projects.map(p=>p.name)])];
      dialog('Application names','<p class="muted">Name-only view</p>'+names.map(n=>'<div class="activity"><b>'+esc(n)+'</b></div>').join('')+'<p class="small muted">No links, findings or test details are shown here. Your workspace names are local to this browser.</p>');break
    }
    case 'hide-facts':factsVisible=false;localStorage.setItem('factsVisible','off');document.querySelector('.fact-card')?.remove();break;
    case 'theme':nav('Settings');$('#theme-settings')?.scrollIntoView({behavior:'smooth',block:'start'});break;
    case 'palette':if(palettes[id]||id==='Custom'){themePrefs.name=id;themePrefs.changed=Date.now();saveThemes();applyPalette();render();toast(id+' theme applied')}break;
    case 'motion':{
      const active=motion==='on'||(motion==='auto'&&!matchMedia('(prefers-reduced-motion: reduce)').matches);
      motion=active?'off':'on';localStorage.setItem('motion',motion);applyMotion();toast('Animations '+(motion==='on'?'enabled':'disabled'));break
    }
    case 'close':closeModal();break;
    case 'submit':step=0;draft={};submitWizard();break;
    case 'back':{
      const form=$('#wizard');if(form&&step<3){const d=Object.fromEntries(new FormData(form));if(step===2)d.authority=!!d.authority;Object.assign(draft,d)}
      step=Math.max(0,step-1);submitWizard();break
    }
    case 'account':dialog('Account','<p class="muted">'+esc(S.user.name)+' · '+esc(S.user.email)+'</p><div class="stack" style="margin-top:16px"><button class="btn" data-nav="Settings">Profile settings</button><button class="btn" data-act="login">Sign in to another account</button><button class="btn" data-act="register">Create account</button><button class="btn" data-act="workspace">Open personal workspace</button><button class="btn" data-act="demo">Open local demo workspace</button><button class="btn" data-nav="Welcome">Product landing page</button><button class="btn" data-act="logout">Sign out</button></div>');break;
    case 'logout':try{await api('logout',{});sessionStorage.setItem('signedOut','1');nav('Welcome')}catch(e){toast(e.message)}break;
    case 'login':case 'register':authDialog(a);break;
    case 'demo':try{S=await api('auth',{mode:'demo'});sessionStorage.removeItem('signedOut');nav('Overview');toast('Local demo opened')}catch(e){toast(e.message)}break;
    case 'workspace':try{S=await api('auth',{mode:'workspace'});sessionStorage.removeItem('signedOut');nav('Overview');toast('Personal workspace opened')}catch(e){toast(e.message)}break;
    case 'plan':{
      const p=S.projects.find(x=>x.id===id), plan=p.plan||[];
      const fields='<input type="hidden" name="projectId" value="'+esc(id)+'"><p class="muted">Choose applicable checks and mark essential journeys as critical.</p>'+
        S.catalog.filter(c=>c.enabled).map(c=>'<div class="activity"><div><b>'+esc(c.title)+'</b><label class="auto-label"><input type="checkbox" name="include-'+esc(c.id)+'" '+(plan.some(t=>t.id===c.id)?'checked':'')+'> Include</label><label class="auto-label"><input type="checkbox" name="critical-'+esc(c.id)+'" '+(plan.some(t=>t.id===c.id&&t.critical)?'checked':'')+'> Critical</label></div></div>').join('');
      formDialog('Configure test plan',fields,b=>action({action:'plan',projectId:id,plan:S.catalog.filter(c=>b['include-'+c.id]).map(c=>({id:c.id,critical:!!b['critical-'+c.id]}))}));break
    }
    case 'notifications':dialog('Notifications',activityList(S.activity.filter(x=>!x.read).slice(0,15))+'<div class="dialog-actions"><button class="btn" data-act="read">Mark as read</button></div>');break;
    case 'read':await action({action:'read'});break;
    case 'sample':dialog('Sample assessment report','<div class="print-report"><p class="eyebrow">Fictional example</p><h3>BookNest · Booking application</h3><p>Scope · Appointment selection and confirmation</p><h3>Executive summary</h3><p>Booking completes in the example review. Confirmation wording needs further review.</p><h3>Finding · Low</h3><p>Confirmation message does not clearly name the selected appointment.</p><p>Reproduction · Select a time, submit the booking, and review the confirmation screen.</p><h3>Readiness</h3><p>Conditionally ready within the example scope.</p><h3>Limitations</h3><p>All results are fictional. Internal backend behavior was not assessed in this example.</p></div><div class="dialog-actions"><button class="btn primary" data-act="print">Print / save PDF</button></div>');break;
    case 'report-view':reportView(id);break;
    case 'record-status':{
      const r=S.records.find(x=>x.id===id);if(!r)break;
      const choices=r.type==='finding'?['New','Under review','Confirmed','Client acknowledged','Retest requested','Resolved on retest','Unable to verify']:['Resolved on retest','Still reproducible','Unable to verify'];
      choices.sort((a,b)=>Number(b===r.status)-Number(a===r.status));
      formDialog('Update '+r.type,field('Status','status',choices.join('|'),'select')+field('Observation or note','note','','textarea'),b=>action({action:r.type==='finding'?'finding-status':'retest-result',projectId:r.projectId,recordId:r.id,...b}));break
    }
    case 'snapshot':snapshotDialog(id);break;
    case 'benchmark':benchmarkDialog(id);break;
    case 'stop-benchmark':benchmarkStopped=true;$('#bench-progress').textContent='Stopping after current batch…';break;
    case 'print':window.print();break;
    case 'finding':case 'result':case 'compare':case 'retest':case 'review':case 'report':chooseProject(a,id);break;
    case 'role':formDialog('Change user role',field('Role','role','Client|Reviewer|Admin','select'),b=>action({action:'role',userId:id,...b}));break;
    case 'catalog':{
      const c=S.catalog.find(x=>x.id===id);
      formDialog(c?'Edit test':'Add test',field('Title','title',c?.title||'','text',true)+field('Category','category',c?.category||'','text',true)+field('Expected behavior','expected',c?.expected||'','textarea')+field('Enabled','enabled',c?.enabled===false?'No|Yes':'Yes|No','select'),b=>action({action:'catalog',id:c?.id,...b,enabled:b.enabled==='Yes'}));break
    }
  }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal()});
$('#modal').addEventListener('click',e=>{if(e.target.classList.contains('modal-back'))closeModal()});
try{S=await api('bootstrap');if(location.search.includes('welcome')||sessionStorage.getItem('signedOut'))page='Welcome';render();
  const reviewRepo=new URLSearchParams(location.hash.slice(1)).get('review');
  if(globalThis.APPREVIEW_PREVIEW&&reviewRepo)privateReviewDialog(reviewRepo);
}catch(e){$('#app').innerHTML='<div class="loading">Unable to load workspace. Start the local server and refresh.</div>'}
