import { assessReadiness } from './assessment.js';
globalThis.APPREVIEW_PREVIEW = true;
const key = 'appreview-public-preview-v1';
const catalog = ['Frontend','Backend','Accessibility','Forms','Responsive','User journeys','Performance','Data accuracy','Recovery','AI quality','Consent','Compatibility'].map((category,i)=>({
  id:'T-'+(i+1), category, title:['Navigation and button behavior','Documented workflow results','Keyboard access and labels','Required fields and feedback','Layout at supported widths','End-to-end task completion','Response and page timings','Totals and displayed values','Interrupted workflow recovery','Answer quality against references','Clarity of user choices','Supported browser behavior'][i], enabled:true, expected:'Behavior matches the documented requirements.'
}));
const fresh = () => ({ mode:'workspace', workspace:{projects:[],records:[],activity:[]}, demo:{
  projects:[{id:'sample',name:'BookNest',category:'Booking',description:'Fictional appointment application',scope:'Booking confirmation',status:'In review',date:new Date().toISOString(),demo:true}],
  records:[{id:'sample-finding',projectId:'sample',type:'finding',title:'Confirmation wording is unclear',severity:'Low',status:'Confirmed',impact:'Users may be unsure which appointment was booked.',demo:true,date:new Date().toISOString()}],activity:[]
},catalog });
const uid=()=>crypto.randomUUID();
export async function previewApi(path,b={}) {
  let store;try{store=JSON.parse(localStorage.getItem(key)||'null')}catch{}
  store ||= fresh();
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(store))}catch{throw Error('Browser storage is full. Remove large attachments or clear preview data.')}};
  const view=()=>{
    const w=store[store.mode];
    const projects=w.projects.map(p=>{const rs=w.records.filter(r=>r.projectId===p.id);const assessment=assessReadiness(p.plan||[],rs.filter(r=>r.type==='result'),rs.filter(r=>r.type==='finding'));return {...p,assessment,readiness:assessment.readiness}});
  return {...w,projects,catalog:store.catalog,users:[],user:{id:store.mode,name:store.name||'Preview admin',email:'Browser-only workspace',role:'Admin'}};
  };
  if(path==='bootstrap')return view();
  if(path==='logout'){store.mode='workspace';save();return {ok:true}}
  if(path==='auth'){
    if(!['demo','workspace'].includes(b.mode))throw Error('Accounts are unavailable in this browser-only preview.');
    store.mode=b.mode;save();return view();
  }
  if(path!=='action')throw Error('Unknown action');
  const w=store[store.mode], date=new Date().toISOString();
  const log=message=>w.activity.unshift({id:uid(),message,date,read:false});
  const add=(projectId,type,body)=>w.records.push({...body,id:uid(),projectId,type,date,demo:store.mode==='demo'});
  if(b.action==='private-draft'){
    if(!b.name?.trim()||!/^https:\/\/github\.com\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+\/?$/.test(b.github||'')||!Array.isArray(b.checks)||b.checks.length>20)throw Error('Invalid documentation draft.');
    const pid=uid();
    w.projects.push({id:pid,name:b.name,github:b.github,category:'Documentation review',description:'Private documentation-based review draft. The application has not been run.',scope:'Suggested checks from public documentation.',status:'Draft',reviewKind:'Documentation review',date});
    b.checks.forEach(c=>add(pid,'result',{title:c.title,category:c.category,steps:c.steps,expected:c.expected,observed:'Not run yet.',status:'Not assessed'}));
    log('Private documentation draft created');
  }else if(b.action==='submit'){
    const website=/^https?:\/\//i.test(b.url||''), repository=/^https:\/\/github\.com\/[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+\/?$/.test(b.github||'');
    if(!b.name?.trim()||!b.description?.trim()||!b.scope?.trim()||!b.authority||(!website&&!repository))throw Error('Add a website or GitHub repository, project details and scope.');
    w.projects.push({...b,id:uid(),status:'Submitted',date,demo:store.mode==='demo'});log(b.name+' submitted');
  }else if(b.action==='profile'){store.name=b.name?.trim()||'Preview admin';log('Profile updated')}
  else if(b.action==='read'){w.activity.forEach(a=>a.read=true)}
  else if(b.action==='catalog'){
    const item={id:b.id||uid(),title:b.title,category:b.category,expected:b.expected,enabled:b.enabled};
    store.catalog=store.catalog.filter(c=>c.id!==item.id).concat(item);
  }else{
    const p=w.projects.find(p=>p.id===b.projectId);if(!p)throw Error('Project unavailable.');
    if(b.action==='plan')p.plan=store.catalog.filter(c=>b.plan.some(t=>t.id===c.id)).map(c=>({...c,critical:!!b.plan.find(t=>t.id===c.id)?.critical}));
    else if(b.action==='review'){p.status=b.status;p.rationale=b.rationale}
    else if(b.action==='finding')add(p.id,'finding',{...b,status:'New'});
    else if(b.action==='result')add(p.id,'result',b);
    else if(b.action==='compare')add(p.id,'result',{...b,status:b.expected.trim()===b.observed.trim()?'Passed':'Failed'});
    else if(b.action==='snapshot')b.results.forEach(r=>add(p.id,'result',r));
    else if(b.action==='retest')add(p.id,'retest',{title:b.note,status:'Pending'});
    else if(['finding-status','retest-result'].includes(b.action)){
      const r=w.records.find(r=>r.id===b.recordId&&r.projectId===p.id);if(!r)throw Error('Record unavailable.');r.status=b.status;r.statusNote=b.note;
    }else if(b.action==='report'){
      const snapshot=w.records.filter(r=>r.projectId===p.id&&['finding','result'].includes(r.type));
      const assessment=assessReadiness(p.plan||[],snapshot.filter(r=>r.type==='result'),snapshot.filter(r=>r.type==='finding'));
      add(p.id,'report',{title:p.name+' assessment',rationale:b.rationale,readiness:assessment.readiness,assessment,scope:p.scope,snapshot});
    }else throw Error('This action is unavailable in the preview.');
    log(p.name+' · '+b.action);
  }
  save();return view();
}
