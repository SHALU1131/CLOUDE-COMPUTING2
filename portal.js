/* Cloud Computing portal pages. Loaded after app.js. */
const STORES=["official","notes","hackathons","projects"],C={official:[],notes:[],hackathons:[],projects:[]};
let DB,URLS=[];
const req=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function openDB(){const r=indexedDB.open("mbu_portal",1);r.onupgradeneeded=()=>STORES.forEach(s=>r.result.createObjectStore(s,{keyPath:"id"}));DB=await req(r);for(const s of STORES)C[s]=await req(DB.transaction(s).objectStore(s).getAll())}
function write(store,fn){return new Promise((ok,no)=>{const t=DB.transaction(store,"readwrite");fn(t.objectStore(store));t.oncomplete=ok;t.onabort=t.onerror=()=>no(t.error)})}
async function put(s,rec){await write(s,o=>o.put(rec));C[s]=[...C[s].filter(x=>x.id!==rec.id),rec]}
async function del(s,id){await write(s,o=>o.delete(id));C[s]=C[s].filter(x=>x.id!==id)}
const url=b=>{const u=URL.createObjectURL(b);URLS.push(u);return u};
const web=u=>/^https?:\/\//i.test(u||"")?esc(u):"";
const ext=(u,t)=>web(u)?`<a class="btn" href="${web(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`:"";
const btn=(a,id,t)=>`<button class="btn" data-a="${a}" data-id="${id}">${t}</button>`;
const acts=(map)=>$$("[data-a]",app).forEach(b=>b.onclick=()=>map[b.dataset.a](b.dataset.id));
const page=h=>app.innerHTML=`<main class="wrap">${h}</main>`;
const head=(t,x="")=>`<div class="phead"><h1>${t}</h1>${x}</div>`;

async function checkFile(f,kind){
  if(!f.size)return"The file is empty.";
  if(kind==="pdf")return f.size>25*1048576?"PDF must be 25 MB or smaller.":(await f.slice(0,4).text())!=="%PDF"?"Please choose a valid PDF file.":"";
  return f.size>5*1048576?"Image must be 5 MB or smaller.":/^image\/(png|jpe?g|webp|gif)$/.test(f.type)?"":"Use a PNG, JPG, WEBP or GIF image."}
/* fields: [key,label,type,required] */
function form(title,fields,val,save){
  modal(title,fields.map(([k,l,t="text"])=>`<label class="f"><span>${l}</span>${t==="area"?`<textarea class="inp" id="f_${k}" rows="3">${esc(val[k])}</textarea>`:`<input class="inp" id="f_${k}" type="${t==="pdf"||t==="image"?"file":t}" ${t==="pdf"?'accept=".pdf,application/pdf"':t==="image"?'accept="image/*"':`value="${esc(val[k])}"`}/>`}</label>`).join("")+`<p class="err" id="er" role="alert"></p><div class="ft"><button class="btn" data-close>Cancel</button><button class="btn p" id="sv">Save</button></div>`,true);
  $("#sv").onclick=async()=>{const d={...val,id:val.id||crypto.randomUUID()},fail=m=>{$("#er").textContent=m;$("#sv").disabled=false};$("#sv").disabled=true;
    for(const [k,l,t,need] of fields){const el=$("#f_"+k);
      if(t==="pdf"||t==="image"){const f=el.files[0];if(f){const m=await checkFile(f,t);if(m)return fail(m);d[k]=f;if(t==="pdf")d.fileName=f.name}}
      else{d[k]=el.value.trim();if(t==="url"&&d[k]&&!web(d[k]))return fail(l+" must start with http:// or https://")}
      if(need&&!d[k])return fail(l+" is required.")}
    try{await save(d);closeModal();toast("Saved");route()}catch{fail("Could not save. Browser storage may be full or blocked.")}}}
const remove=(s,x,name)=>confirmDel("DELETE?",name,"Delete",()=>del(s,x.id).then(()=>{toast("Deleted");location.hash.split("/").length>2&&(s==="projects"||s==="hackathons")?location.hash="#/"+s:route()}).catch(()=>toast("Delete failed","err")));

/* ---------- layout ---------- */
const NAV=[["HOME","#/"],["CLOUD COMPUTING","#/cloud"],["SUBJECTS","#/subjects"],["HACKATHON","#/hackathons"],["PROJECTS","#/projects"],["SKILLS","#/skills"],["CAREER","#/career"]];
const logo=()=>`<img class="logo-img" src="assets/logo.png" alt="Mohan Babu University logo" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'logo',textContent:'MBU'}))"/>`;
const face=()=>{const p=localStorage.getItem("mbu_photo");return p?`<img src="${p}" alt="${student.name}"/>`:AVATAR};
function drawHeader(){const h=location.hash||"#/";
  const links=NAV.map(([l,t])=>`<a href="${t}" class="${(t==="#/"?h===t:h.startsWith(t)||(t==="#/cloud"&&h.startsWith("#/experiments")))?"on":""}">${l}</a>`).join("");
  $("#header").innerHTML=`<header class="glass"><div class="in"><a href="#/" class="brand">${logo()}<span class="sm">MBU CLOUD COMPUTING</span></a><nav class="m" aria-label="Main">${links}</nav><div class="tools"><button class="ib" id="th" aria-label="Switch to ${S.theme==="dark"?"light":"dark"} theme">${S.theme==="dark"?I.sun:I.moon}</button><a href="#/profile" class="navph" aria-label="Student profile">${face()}</a><button class="ib" id="menu" aria-label="Menu" aria-expanded="false">${I.menu}</button></div></div><nav id="mnav">${links}</nav></header>`;
  $("#th").onclick=()=>{S.theme=S.theme==="dark"?"light":"dark";applyTheme();drawHeader()};
  $("#menu").onclick=()=>$("#menu").setAttribute("aria-expanded",$("#mnav").classList.toggle("open"))}
$("#footer").innerHTML=`<footer><div><b>MOHAN BABU UNIVERSITY</b></div><p class="mute sm">Cloud Computing Learning Portal · ${student.name}</p><div class="l">${NAV.map(([l,t])=>`<a href="${t}">${l}</a>`).join("")}</div><div class="mute xs">© 2026 Mohan Babu University</div></footer>`;

/* ---------- ID card, home, profile ---------- */
function idCard(){const s=student,row=(l,v)=>`<div><dt>${l}</dt><dd>${v}</dd></div>`;
  return `<article class="sid" id="idc"><div class="sid-top">${logo()}<b>MOHAN BABU UNIVERSITY</b><span>DIGITAL STUDENT ID</span></div>
  <label class="sid-photo" tabindex="0" title="Change photo"><input type="file" id="ph" accept="image/*" hidden/>${face()}<span>Change photo</span></label>
  <h2>SAJEED SHAIK</h2><p class="sid-roll">${s.rollNumber}</p>
  <dl>${row("Branch",s.branch)}${row("Year",s.year)}${row("Section",s.section)}${row("Faculty",s.faculty.name)}${row("Designation",s.faculty.designation)}</dl>
  <div class="sid-soc">${["github","linkedin","youtube","instagram"].map(k=>`<a class="soc" data-soc="${k}" href="${web(s[k])||"#"}" target="_blank" rel="noopener noreferrer" aria-label="${k}">${ICONS[k]}</a>`).join("")}</div></article>`}
function bindCard(){$$("[data-soc]").forEach(a=>a.onclick=e=>{if(a.getAttribute("href")==="#"){e.preventDefault();toast("Add your "+a.dataset.soc+" link in app.js","err")}});
  $(".sid-photo").onkeydown=e=>{if(e.key==="Enter")$("#ph").click()};
  $("#ph").onchange=async e=>{const f=e.target.files[0];if(!f)return;const m=await checkFile(f,"image");if(m)return toast(m,"err");if(f.size>1.5*1048576)return toast("Profile photo must be under 1.5 MB.","err");
    try{localStorage.setItem("mbu_photo",await readFile(f))}catch{return toast("Could not save the photo.","err")}toast("Photo updated");route()}}
function home(){const st=[[5,"MODULES"],[S.E.length,"EXPERIMENTS"],[S.E.reduce((n,e)=>n+e.subExperiments.length,0),"SUB-EXPERIMENTS"],[C.projects.length,"PROJECTS"],[C.hackathons.length,"HACKATHONS"]];
  page(`<section class="hero"><div><p class="ac">MOHAN BABU UNIVERSITY</p><h1 class="big">CLOUD<br/>COMPUTING<br/>LEARNING PORTAL</h1><p class="mute">Study modules, run experiments and keep your projects and hackathons in one place.</p><p><a class="btn p" href="#/cloud">CLOUD COMPUTING</a> <a class="btn" href="#/subjects">SUBJECTS</a></p></div>${idCard()}</section>
  <div class="sec"><div class="search glass"><span>🔍</span><input id="sq" aria-label="Search" placeholder="Search modules, experiments, projects..." autocomplete="off"/><button id="sx" class="mute xs" aria-label="Clear search">ESC</button></div><div id="sr"></div></div>
  ${sec("LEARNING OVERVIEW",`<div class="stats">${st.map(([n,l])=>`<div><b>${n}</b><span class="mute xs">${l}</span></div>`).join("")}</div>`)}`);bindCard();initSearch()}
function profile(){page(`${head("STUDENT PROFILE")}${idCard()}`);bindCard()}
function index(){const r=(type,title,sub,to,more="")=>({type,title,sub,to,text:`${title} ${sub} ${more}`});
  return[...S.E.map(e=>r("Experiment",e.title,`Experiment ${e.number}`,`#/experiments/${e.id}/overview`,e.tools.join(" "))),...S.E.flatMap(e=>e.subExperiments.map(s=>r("Sub-experiment",s.title,e.title,`#/experiments/${e.id}/${s.id}`))),
  ...modules.map(m=>r("Module",modInfo(m).title,`Module ${m.number}`,`#/cloud/${m.id}`)),...C.notes.map(n=>r("Notes",n.title,n.fileName,`#/cloud/${n.moduleId}`)),
  ...C.projects.map(p=>r("Project",p.name,p.category,`#/projects/${p.id}`,p.tech)),...C.hackathons.map(h=>r("Hackathon",h.name,h.org,`#/hackathons/${h.id}`))]}

/* ---------- cloud computing ---------- */
const modInfo=m=>({title:m.title,description:"Add a short description of this module.",...LS.get("mbu_modules",{})[m.id]});
function cloud(){page(`${head("CLOUD COMPUTING")}${sec("MODULES",modules.map(m=>`<a class="row" href="#/cloud/${m.id}"><span class="n">${m.number}</span><span class="grow"><b>${esc(modInfo(m).title)}</b><span class="mute xs"> · ${C.notes.filter(n=>n.moduleId===m.id).length} notes</span></span>${I.next}</a>`).join(""))}<section class="sec" id="expbox"></section>`);experiments()}
function moduleDetails(id){const m=modules.find(x=>x.id===id);if(!m)return notFound();
  const info=modInfo(m),off=C.official.find(x=>x.id===id),notes=C.notes.filter(n=>n.moduleId===id);
  const links=x=>{const u=url(x.file);return `<a class="btn" href="${u}" target="_blank">Open PDF</a><a class="btn" href="${u}" download="${esc(x.fileName)}">Download</a>`};
  page(`${crumbs([["Cloud Computing","#/cloud"],[`Module ${m.number}`]])}${head(esc(info.title),btn("info",id,"Edit details"))}<p class="mute">${esc(info.description)}</p>
  ${sec("OFFICIAL MODULE PDF",off?`<div class="bar">${links(off)}${btn("off",id,"Replace PDF")}${btn("offdel",id,"Delete PDF")}</div><iframe class="pdf" title="Official module PDF" src="${url(off.file)}"></iframe>`:`<p>No PDF added yet. Upload your module PDF to get started.</p>${btn("off",id,"Add PDF")}`)}
  ${sec("CLASS NOTES",notes.length?notes.map(n=>`<div class="row wrapr"><div class="grow"><b>${esc(n.title)}</b><div class="mute sm">${esc(n.description)} ${esc(n.fileName)}</div></div>${btn("view",n.id,"View")}${links(n)}${btn("edit",n.id,"Edit / Replace")}${btn("del",n.id,"Delete")}</div>`).join("")+`<div id="nv"></div>`:`<p class="mute">No class notes yet.</p>`,btn("add",id,"+ Add Notes PDF"))}`);
  const note=x=>form(x.title?"EDIT NOTES":"ADD NOTES PDF",[["title","Title","text",1],["description","Short description"],["file",x.file?"Replace PDF (optional)":"PDF file","pdf",1]],x,d=>put("notes",d));
  acts({info:()=>form("MODULE DETAILS",[["title","Title","text",1],["description","Description","area"]],info,d=>{if(!LS.set("mbu_modules",{...LS.get("mbu_modules",{}),[id]:{title:d.title,description:d.description}}))throw 0}),
    off:()=>form("OFFICIAL MODULE PDF",[["file","PDF file","pdf",1]],{id},d=>put("official",d)),offdel:()=>remove("official",off,off.fileName),
    add:()=>note({moduleId:id}),edit:i=>note(notes.find(n=>n.id===i)),del:i=>{const n=notes.find(x=>x.id===i);remove("notes",n,n.title)},
    view:i=>$("#nv").innerHTML=`<iframe class="pdf" title="Class notes" src="${url(notes.find(n=>n.id===i).file)}"></iframe>`})}

/* ---------- hackathons and projects ---------- */
const KIND={hackathons:{title:"HACKATHONS",one:"HACKATHON",sub:x=>`${x.org} · ${x.date} · ${x.place}`,
  fields:[["name","Hackathon name","text",1],["org","Organising organisation","text",1],["date","Date","date",1],["place","Location","text",1],["short","Short description","area",1],["detail","Detailed summary","area",1],["image","Image","image"],["link","Event website (optional)","url"]],links:x=>ext(x.link,"Event website")},
 projects:{title:"MY PROJECTS",one:"PROJECT",sub:x=>x.category,
  fields:[["name","Project title","text",1],["category","Category","text",1],["short","Short description","area",1],["detail","Detailed description","area",1],["tech","Technologies (comma separated)","text",1],["image","Image","image"],["github","GitHub link (optional)","url"],["live","Live project link (optional)","url"]],links:x=>ext(x.github,"GitHub")+ext(x.live,"Live Demo")}};
function portfolio(s,id){const k=KIND[s],edit=x=>form((x.id?"EDIT ":"ADD ")+k.one,k.fields,x,d=>put(s,d));
  const item=(x,full)=>`<article class="entry">${x.image?`<img src="${url(x.image)}" alt="${esc(x.name)}"/>`:""}<div><h2>${esc(x.name)}</h2><p class="mute sm">${esc(k.sub(x))}</p><p>${esc(full?x.detail:x.short)}</p>${x.tech?`<p>${x.tech.split(",").map(t=>`<span class="tag">${esc(t.trim())}</span>`).join("")}</p>`:""}<div class="bar">${full?"":`<a class="btn p" href="#/${s}/${x.id}">View Details</a>`}${k.links(x)}${btn("edit",x.id,"Edit")}${btn("del",x.id,"Delete")}</div></div></article>`;
  const one=C[s].find(x=>x.id===id);if(id&&!one)return notFound();
  page(one?crumbs([[k.title,"#/"+s],[esc(one.name)]])+item(one,true):head(k.title,btn("add","",`+ ADD ${k.one}`))+(C[s].length?C[s].map(x=>item(x)).join(""):empty(`No ${s} yet`,`Use “+ ADD ${k.one}” to create your first entry.`)));
  const get=i=>C[s].find(x=>x.id===i);acts({add:()=>edit({}),edit:i=>edit(get(i)),del:i=>remove(s,get(i),get(i).name)})}

/* ---------- subjects, skills, career ---------- */
const tile=(ic,t,d,href,label,out)=>`<a class="row wrapr" href="${href}" ${out?'target="_blank" rel="noopener noreferrer"':""}><span class="emo" aria-hidden="true">${ic}</span><span class="grow"><b>${t}</b><span class="mute sm blk">${d}</span></span><span class="ac">${label}</span></a>`;
const subjects=()=>page(head("SUBJECTS")+tile("☁️","Subject 01: Cloud Computing","Modules, class notes and experiments.","#/cloud","Open")+tile("📊","Subject 02: Data Science","Opens the Data Science website in a new tab.","https://sajeed.github.io/DS-Digital/","Visit ↗",1));
const skills=()=>page(head("SKILLS")+[["☕","Java","Object-oriented language for backend and enterprise applications.","https://www.java.com/"],["🧪","Flask","Lightweight Python framework for web apps and APIs.","https://flask.palletsprojects.com/"],["☁️","AWS","Cloud platform for compute, storage and managed services.","https://aws.amazon.com/"],["🤖","Machine Learning","Building models that learn patterns from data.","https://www.ibm.com/think/topics/machine-learning"]].map(([i,t,d,u])=>tile(i,t,d,u,"Learn More ↗",1)).join(""));
const CF=[["role","Job role","text",1],["short","Short description","area",1],["skills","Required skills","area"],["roadmap","Learning roadmap (one step per line)","area"],["info","Career information","area"]];
const CAREER=[{role:"Machine Learning Engineer",short:"A career focused on developing, training, testing and deploying machine learning models and intelligent applications.",skills:"Python, statistics, scikit-learn, deep learning, model deployment, cloud basics",roadmap:"Learn Python and mathematics\nPractise classical machine learning\nStudy deep learning\nDeploy a model on the cloud\nBuild a project portfolio",info:"Works with data and software teams to take models from experiment to production."},
 {role:"Data Analyst",short:"A career focused on collecting, processing, analysing and visualising data to generate useful business insights.",skills:"SQL, Excel, Python, statistics, data visualisation, communication",roadmap:"Learn Excel and SQL\nStudy statistics\nAnalyse data with Python\nBuild dashboards\nPublish case studies",info:"Turns raw data into reports and recommendations that guide decisions."}];
function career(){const list=LS.get("mbu_career",CAREER);
  page(head("CAREER")+list.map((c,i)=>sec(esc(c.role),`<p>${esc(c.short)}</p><h3>Required skills</h3><p>${esc(c.skills)}</p><h3>Learning roadmap</h3><ol>${c.roadmap.split("\n").map(x=>`<li>${esc(x)}</li>`).join("")}</ol><h3>Career information</h3><p>${esc(c.info)}</p>`,btn("edit",i,"Edit"))).join(""));
  acts({edit:i=>form("EDIT CAREER",CF,{...list[i],id:i},d=>{list[i]=d;if(!LS.set("mbu_career",list))throw 0})})}

/* ---------- router ---------- */
const notFound=()=>page(empty("Page not found","It may have been deleted.",`<a class="btn p" href="#/">Return Home</a>`));
function route(){URLS.forEach(URL.revokeObjectURL);URLS=[];const [a,b,c]=(location.hash||"#/").slice(2).split("/");drawHeader();
  if(!a)home();else if(a==="cloud")b?moduleDetails(b):cloud();else if(a==="experiments")b?(c&&c!=="overview"?subexp(b,c):overview(b)):cloud();
  else if(a==="subjects")subjects();else if(a==="hackathons"||a==="projects")portfolio(a,b);else if(a==="skills")skills();else if(a==="career")career();else if(a==="profile")profile();else notFound()}
document.addEventListener("click",e=>{const b=e.target.closest("[data-copy]");if(b){navigator.clipboard?.writeText(b.dataset.copy);b.textContent="Copied"}});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
(async()=>{applyTheme();
  try{await openDB();
    /* copy PDFs saved by the old portal into class notes, once */
    if(!localStorage.getItem("mbu_migrated")){for(const m of S.M)if(m.fileData)await put("notes",{...m,fileData:undefined,file:await(await fetch(m.fileData)).blob()});localStorage.setItem("mbu_migrated","1")}
  }catch{toast("File storage is unavailable in this browser, so uploads will not save.","err")}
  addEventListener("hashchange",()=>{closeModal();route();scrollTo(0,0)});route()})();
