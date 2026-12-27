const $=id=>document.getElementById(id);
const {access,choose,valid,round,M1,M2,cutoffReference}=PAULogic;
const SUBJECTS=["Análisis Musical II","Artes Escénicas II","Biología","Ciencias Generales","Coro y Técnica Vocal II","Dibujo Artístico II","Dibujo Técnico Aplicado a las Artes Plásticas y al Diseño II","Dibujo Técnico II","Diseño","Empresa y Diseño de Modelos de Negocio","Física","Fundamentos Artísticos","Geografía","Geología y Ciencias Ambientales","Griego II","Historia de la Música y de la Danza","Historia del Arte","Latín II","Literatura Dramática",M2,M1,"Movimientos Culturales y Artísticos","Química","Técnicas de Expresión Gráfico-Plástica","Tecnología e Ingeniería II"];
const MODS=[M1,M2,"Latín II","Ciencias Generales","Dibujo Artístico II","Análisis Musical II","Artes Escénicas II","Historia de España (supuesto especial)","Historia de la Filosofía (supuesto especial)"];
const LANGS=["Inglés","Francés","Alemán","Italiano","Portugués"];
const LANGKEY="Segunda Lengua Extranjera II";
const UNIVERSITIES={"ALMERÍA":"Universidad de Almería","CÁDIZ":"Universidad de Cádiz","CÓRDOBA":"Universidad de Córdoba","GRANADA":"Universidad de Granada","HUELVA":"Universidad de Huelva","JAÉN":"Universidad de Jaén","MÁLAGA":"Universidad de Málaga","PABLO DE OLAVIDE":"Universidad Pablo de Olavide","SEVILLA":"Universidad de Sevilla"};
const PROVINCES=["Almería","Cádiz","Córdoba","Granada","Huelva","Jaén","Málaga","Sevilla","Ceuta","Melilla"];
const sortedOffers=OFFERS.slice().sort((a,b)=>a.name.localeCompare(b.name,"es")||a.university.localeCompare(b.university,"es")||a.center.localeCompare(b.center,"es"));
let mode="bach",rows=[],nextId=1,manualModWeight="";
const fmt=(n,d=3)=>Number.isFinite(n)?n.toLocaleString("es-ES",{minimumFractionDigits:d,maximumFractionDigits:d}):"—";
const read=(id,max=10)=>{const a=$(id);if(!a||a.value.trim()==="")return null;const n=Number(a.value);return valid(n,max)?n:null;};
const hasBad=id=>$(id).value!==""&&read(id)===null;
const normalize=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
const selectedOffer=()=>sortedOffers.find(o=>o.id===$("offer").value);
const offersInProvince=()=>sortedOffers.filter(o=>$("province").value==="all"||!$("province").value||o.province===$("province").value);
const selectedDegree=()=>{const o=selectedOffer();if(!o||isManual())return undefined;return {...o,...WEIGHT_TABLE[o.weightIndex],name:o.name}};
const offerLabel=o=>[UNIVERSITIES[o.university]||o.university,o.city||o.province,o.center,o.ownership==="A"?"Adscrito":null].filter(Boolean).join(" · ");
const isManual=()=>$("degree").value==="manual";
const option=(text,val=text)=>{const o=document.createElement("option");o.value=val;o.textContent=text;return o};
const el=(tag,cls,content)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e};
function selectOptions(node,choices,value,placeholder){
 node.replaceChildren();if(placeholder!==undefined)node.append(option(placeholder,""));
 for(const c of choices){const [label,val]=Array.isArray(c)?c:[c,c];node.append(option(label,val))}
 if(choices.some(c=>(Array.isArray(c)?c[1]:c)===value))node.value=value;
}
function populateDegrees(){
 const old=$("degree").value,search=normalize($("degreeSearch").value.trim());const offers=offersInProvince();
 const names=[...new Set(offers.filter(d=>normalize(d.name).includes(search)).map(d=>d.name))];
 const choices=names.map(n=>[n,n]);choices.push(["Otra titulación · introducir ponderaciones manualmente","manual"]);
 const wanted=choices.some(c=>c[1]===old)?old:(search&&names.length===1?names[0]:"");
 selectOptions($("degree"),choices,wanted,"Selecciona un grado");
 $("catalogHint").textContent=names.length+" titulaciones · "+offers.filter(x=>names.includes(x.name)).length+" ofertas de centro"+($("province").value==="all"?" en el buscador":" en la ubicación elegida")+".";
 populateOffers();
}
function populateOffers(){
 const name=$("degree").value,old=$("offer").value;
 const offers=name&&name!=="manual"?offersInProvince().filter(o=>o.name===name):[];
 $("offerField").hidden=!offers.length;
 const choices=offers.map(o=>[offerLabel(o),o.id]);const selected=offers.some(o=>o.id===old)?old:(offers.length===1?offers[0].id:"");
 selectOptions($("offer"),choices,selected,offers.length>1?"Selecciona una universidad y centro":"Selecciona centro");
 $("offerHint").textContent=offers.length>1?"Hay "+offers.length+" centros para esta titulación en la ubicación elegida. Selecciona uno para ver su nota de corte.":"Este grado tiene un centro en la ubicación elegida.";
}
function refreshSecondLanguage(){
 const old=$("secondLang").value,choices=LANGS.filter(l=>mode==="fp"||l!==$("idioma").value);
 selectOptions($("secondLang"),choices,old,"Selecciona idioma");
}
function setMode(m){
 mode=m;$("bachMode").classList.toggle("active",m==="bach");$("fpMode").classList.toggle("active",m==="fp");$("bachMode").setAttribute("aria-pressed",m==="bach");$("fpMode").setAttribute("aria-pressed",m==="fp");
 $("bachFields").hidden=m==="fp";$("baseLabel").textContent=m==="fp"?"Nota media del ciclo de Grado Superior":"Nota media de Bachillerato";$("baseHelp").textContent=m==="fp"?"Es tu nota de acceso a la universidad, sobre 10.":"Cuenta el 60 % de tu nota de acceso.";
 if(m==="bach"){rows.forEach(r=>{if(r.subject===$("modalidad").value){r.subject="";r.grade="";r.weight=""}})}
 refreshSecondLanguage();renderRows();updateDegree();calculate();
}
function updateDegree(){
 const d=selectedDegree(),manual=isManual();$("manualDegree").hidden=!manual;$("degreeInfo").hidden=!d;$("manualCutoffCard").hidden=!manual;
 $("secondWeight").closest(".manual-only").hidden=!manual;
 $("fpPriorityField").hidden=!(d&&mode==="fp"&&d.flag);
 if(d){
  $("cutoffCenter").textContent=offerLabel(d)+" · Código DUA "+d.id;
  const entries=Object.entries(d.weights).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"es"));$("weightList").replaceChildren(...entries.map(([s,w])=>{const e=el("div","weight-line");e.append(el("span","",s),el("b","",fmt(w,1)));return e}));
  $("mathInfo").hidden=!(d.weights[M1]===.2&&d.weights[M2]===.2);
  $("weightWarning").hidden=!d.renamed;
  if(d.renamed){$("weightWarning").textContent="Cambio de denominación: la ponderación es una referencia del buscador, pendiente de confirmación por el DUA."}
 }
 renderMod();renderRows();calculate();
}
function makeWeightSelect(val){const s=el("select");selectOptions(s,[["No pondera","0"],["0,1",".1"],["0,2",".2"]],val,"Elegir");return s}
function renderMod(){
 const d=selectedDegree(),manual=isManual(),subject=$("modalidad").value;
 const node=$("modContribution");node.hidden=mode!=="bach"||!subject||!SUBJECTS.includes(subject)||(!d&&!manual);if(node.hidden)return;
 node.replaceChildren();
 const b=el("b","","Materia de la fase de acceso: "+subject);node.append(b);
 if(manual){const r=el("div","row-field");const f=el("div","field");const l=el("label","","Ponderación de la materia (según tabla oficial)");const s=makeWeightSelect(manualModWeight);s.id="manualModWeight";l.htmlFor=s.id;s.addEventListener("change",()=>{manualModWeight=s.value;calculate()});f.append(l,s);r.append(f);node.append(r)}
 else node.append(el("div","wbadge","Ponderación: "+fmt(d.weights[subject]||0,1)+" · Se considera si la nota es al menos 5."));
}
function addRow(s="",grade="",weight=""){if(rows.length>=3)return;rows.push({id:nextId++,subject:s,grade:String(grade),weight});renderRows();calculate()}
function renderRows(){
 const d=selectedDegree(),manual=isManual(),box=$("subjectList");box.replaceChildren();
 rows.forEach(r=>{
  const wrap=el("div","subject-row"+(manual?" manual":""));
  const f=el("div","field");const lab=el("label","","Materia");lab.htmlFor="subject"+r.id;
  const s=el("select");s.id="subject"+r.id;const choices=SUBJECTS.filter(v=>(mode==="fp"||v!==$("modalidad").value)&&!rows.some(x=>x.id!==r.id&&x.subject===v)).map(v=>[v+(d?" · "+fmt(d.weights[v]||0,1):""),v]);
  selectOptions(s,choices,r.subject,"Selecciona materia");
  s.addEventListener("change",()=>{r.subject=s.value;r.weight="";renderRows();calculate()});f.append(lab,s);
  const g=el("div","field");const gl=el("label","","Nota");gl.htmlFor="grade"+r.id;const inp=el("input");inp.id="grade"+r.id;inp.type="number";inp.inputMode="decimal";inp.min=0;inp.max=10;inp.step=".001";inp.placeholder="0–10";inp.value=r.grade;inp.addEventListener("input",()=>{r.grade=inp.value;calculate()});g.append(gl,inp);
  wrap.append(f,g);
  if(manual){const wf=el("div","field weight-field");const wl=el("label","","Pondera");const w=makeWeightSelect(r.weight);w.id="weight"+r.id;wl.htmlFor=w.id;w.addEventListener("change",()=>{r.weight=w.value;calculate()});wf.append(wl,w);wrap.append(wf)}
  const del=el("button","remove","×");del.type="button";del.setAttribute("aria-label","Eliminar materia "+(r.subject||"adicional"));del.addEventListener("click",()=>{rows=rows.filter(x=>x.id!==r.id);renderRows();calculate()});wrap.append(del);box.append(wrap)
 });
 $("addSubject").disabled=rows.length>=3;
}
function breakdownRow(parent,label,value){let r=el("div","calc-row");r.append(el("span","",label),el("b","",value));parent.append(r)}
function contribution(parent,c,chosen,mathRule){
 const included=chosen.some(x=>x.subject===c.subject);
 const e=el("div","contribution"+(included?"":" off"));const label=el("div");label.append(el("b","",c.subject===LANGKEY?c.label:c.subject));
 let why=fmt(c.grade,2)+" × "+fmt(c.weight,1);
 if(c.grade<5)why+=" · no superada";else if(c.weight===0)why+=" · no pondera";else if(!included&&mathRule&&[M1,M2].includes(c.subject)&&chosen.some(x=>[M1,M2].includes(x.subject)))why+=" · se aplica regla de Matemáticas";else if(!included)why+=" · no está entre las dos más favorables";else why+=" · computa";
 label.append(el("small","",why));e.append(label,el("strong","",included?"+"+fmt(round(c.grade*c.weight)):"—"));parent.append(e)
}
function calculate(){
 const base=read("base"),d=selectedDegree(),manual=isManual(),degreeReady=Boolean(d||manual),mod=$("modalidad").value;
 const r=access(mode,base,[read("lengua"),read("historia"),read("extranjera"),read("modalidadNota")]);
 const entries=[];let invalid=false,missing=false;
 if(mode==="bach"&&SUBJECTS.includes(mod)&&read("modalidadNota")!==null&&degreeReady){
  const n=read("modalidadNota"),w=manual?(manualModWeight===""?null:Number(manualModWeight)):(d.weights[mod]||0);
  if(w===null&&n>=5)missing=true;else entries.push({subject:mod,grade:n,weight:w??0,label:mod})
 }
 rows.forEach(x=>{
  if(x.grade!==""&&!valid(Number(x.grade)))invalid=true;
  if((x.grade!==""&&!x.subject)||(x.subject&&x.grade===""))missing=true;
  if(x.subject&&x.grade!==""){
   const w=manual?(x.weight===""?null:Number(x.weight)):(d?.weights[x.subject]||0),n=Number(x.grade);
   if(w===null&&n>=5)missing=true;else if(valid(n))entries.push({subject:x.subject,grade:n,weight:w??0,label:x.subject});
  }
 });
 if($("secondLanguage").checked){
  const n=read("secondNote");if(hasBad("secondNote"))invalid=true;if(n===null||!$("secondLang").value)missing=true;
  if(n!==null){if(!$("secondLang").value)missing=true;else{const w=manual?($("secondWeight").value===""?null:Number($("secondWeight").value)):(d?.weights[LANGKEY]||0);if(w===null&&n>=5)missing=true;else entries.push({subject:LANGKEY,label:"Segunda lengua: "+$("secondLang").value,grade:n,weight:w??0})}}
 }
 const both=d?d.weights[M1]===.2&&d.weights[M2]===.2:entries.some(c=>c.subject===M1&&c.weight===.2)&&entries.some(c=>c.subject===M2&&c.weight===.2);
 const {chosen,extra}=choose(entries,both);
 const displayAdmission=degreeReady&&r.ready&&r.passed&&!invalid&&!missing;
 $("accessScore").textContent=r.ready&&r.passed?fmt(r.access):"—";$("extraScore").textContent=displayAdmission?"+"+fmt(extra):"—";$("admissionScore").textContent=displayAdmission?fmt(round(r.access+extra)):"—";$("mobileScore").textContent=(displayAdmission?fmt(round(r.access+extra)):"—")+" / 14";
 $("accessBar").style.width=r.ready&&r.passed?(r.access/14*100)+"%":"0";
 $("extraBar").style.width=displayAdmission?(extra/14*100)+"%":"0";
 $("degreeCaption").textContent=d?d.name+" · "+(UNIVERSITIES[d.university]||d.university)+" · "+(d.city||d.province):manual?($("customName").value.trim()||"Titulación con ponderaciones manuales"):$("degree").value?"Selecciona el centro para simular la admisión.":"Selecciona una provincia y un grado para simular la admisión.";
 const state=$("passState");state.className="pass-state";
 if(!r.ready){state.textContent="Completa todas las calificaciones de acceso con valores entre 0 y 10."}
 else if(!r.passed){state.textContent=mode==="bach"?(r.mean<4?"PAU no superada: la media de exámenes debe ser de al menos 4.":"Acceso no superado: necesitas una nota de acceso de al menos 5."):"La nota media debe ser de al menos 5.";state.classList.add("bad")}
 else if(!degreeReady){state.textContent="Cumples los requisitos de acceso. Selecciona grado y centro.";state.classList.add("ok")}
 else if(invalid||missing){state.textContent="Revisa las materias, notas y ponderaciones adicionales.";state.classList.add("bad")}
 else {state.textContent="Cumples los requisitos de acceso. Cálculo de admisión completado.";state.classList.add("ok")}
 $("formula").textContent=mode==="bach"?"60 % Bachillerato + 40 % PAU":"100 % nota media del Grado Superior";
 const br=$("breakdownRows");br.replaceChildren();
 if(mode==="bach"){breakdownRow(br,"Media de los 4 exámenes",r.mean===null?"—":fmt(r.mean));breakdownRow(br,"Bachillerato × 0,60",base===null?"—":fmt(base*.6));breakdownRow(br,"PAU × 0,40",r.mean===null?"—":fmt(r.mean*.4))}
 else breakdownRow(br,"Media del ciclo",base===null?"—":fmt(base));
 breakdownRow(br,"Resultado de la fórmula de acceso",r.access===null?"—":fmt(r.access));
 const cs=$("contributions");cs.replaceChildren();
 if(degreeReady&&entries.length){cs.append(el("h3","","Materias ponderadas"));if(displayAdmission)entries.forEach(c=>contribution(cs,c,chosen,both));else cs.append(el("p","fine","El desglose se mostrará cuando estén completos los requisitos de acceso y datos de admisión."))}
 const ref=manual?{score:read("cutoff",14),explanation:"Referencia manual."}:cutoffReference(d,mode,$("fpPriority").value);
 const cut=ref.score,cmp=$("compareResult");
 const compareReady=displayAdmission&&cut!==null;
 cmp.hidden=!compareReady;
 if(d){
  $("officialCutoff").textContent=cut===null?"—":fmt(cut);
  $("cutoffExplanation").textContent=ref.explanation;
  $("cutoffBadge").className="cutoff-badge";
  $("cutoffBadge").textContent=cut===null?"Por determinar":"Referencia histórica";
  $("inlineCompare").hidden=!compareReady;
 }
 if(compareReady){
  const diff=round(r.access+extra-cut),reaches=diff>=0;cmp.replaceChildren();cmp.className="compare"+(reaches?"":" below");
  cmp.append(el("span","cut-ref",manual?"Nota de referencia: "+fmt(cut):"Nota de corte 2026/27: "+fmt(cut)),
    el("b","",reaches?(diff===0?"Alcanzas la referencia exacta":"Superas la referencia por "+fmt(diff)+" puntos"):"Te faltan "+fmt(Math.abs(diff))+" puntos"),
    el("span","",reaches?"La nota simulada alcanza el corte histórico. No garantiza plaza.":"La nota simulada no alcanza el corte histórico."));
  if(manual&&$("targetUniversity").value.trim())cmp.append(el("div","fine","Referencia: "+$("targetUniversity").value.trim()));
  if(d){$("cutoffBadge").className="cutoff-badge "+(reaches?"ok":"bad");$("cutoffBadge").textContent=reaches?"Alcanza":"No alcanza";$("inlineCompare").className="inline-compare"+(reaches?"":" bad");$("inlineCompare").textContent="Tu nota: "+fmt(round(r.access+extra))+" · "+ (reaches?(diff===0?"Igualas la referencia.":"La superas en "+fmt(diff)+" puntos."):"Te faltan "+fmt(Math.abs(diff))+" puntos.");}
 }
 let needed="Selecciona un grado y un centro para estimar la distancia hasta tu objetivo.";
 if(d&&cut===null)needed=ref.explanation;
 if(manual&&cut===null)needed="Introduce una nota de referencia manual.";
 if(r.passed&&cut!==null){const want=round(cut-r.access);if(want<=0)needed="La nota de acceso ya alcanza el objetivo de referencia.";else if(want>4)needed="Con esta nota de acceso necesitarías "+fmt(want)+" puntos adicionales. La admisión solo permite sumar hasta 4; tendrías que mejorar el acceso.";else needed="Necesitas sumar al menos "+fmt(want)+" puntos mediante las materias de admisión. Con dos materias que ponderen 0,2, equivaldría a una media de "+fmt(Math.max(5,want/.4),2)+" entre ambas (si las dos están aprobadas)."}
 $("needed").textContent=needed;
}
function clearAll(){
 ["base","lengua","historia","extranjera","modalidadNota","cutoff","targetUniversity","customName","degreeSearch","secondNote"].forEach(x=>$(x).value="");$("idioma").value="Inglés";$("historiaTipo").value="Historia de España";$("modalidad").value=M1;$("secondLanguage").checked=false;$("secondLangFields").hidden=true;$("secondWeight").value="";$("province").value="all";$("degree").value="";$("offer").value="";$("fpPriority").value="";manualModWeight="";rows=[];populateDegrees();setMode("bach");refreshSecondLanguage();addRow();updateDegree();
}
$("example").addEventListener("click",()=>{clearAll();$("base").value="8.7";$("lengua").value="8";$("historia").value="8.5";$("extranjera").value="9";$("modalidad").value=M1;$("modalidadNota").value="9";$("province").value="Málaga";populateDegrees();$("degree").value="Medicina";populateOffers();rows=[];addRow("Biología","9.2");addRow("Química","8.8");updateDegree()});
$("reset").addEventListener("click",clearAll);$("print").addEventListener("click",()=>window.print());$("bachMode").addEventListener("click",()=>setMode("bach"));$("fpMode").addEventListener("click",()=>setMode("fp"));
$("province").addEventListener("change",()=>{populateDegrees();$("fpPriority").value="";updateDegree()});
$("degreeSearch").addEventListener("input",()=>{populateDegrees();updateDegree()});
$("degree").addEventListener("change",()=>{$("fpPriority").value="";populateOffers();updateDegree()});
$("offer").addEventListener("change",()=>{$("fpPriority").value="";updateDegree()});
$("fpPriority").addEventListener("change",calculate);
$("modalidad").addEventListener("change",()=>{if($("modalidad").value.startsWith("Historia de España"))$("historiaTipo").value="Historia de la Filosofía";if($("modalidad").value.startsWith("Historia de la Filosofía"))$("historiaTipo").value="Historia de España";manualModWeight="";rows.forEach(r=>{if(r.subject===$("modalidad").value){r.subject="";r.grade="";r.weight=""}});renderRows();renderMod();calculate()});
$("historiaTipo").addEventListener("change",()=>{if($("modalidad").value.startsWith($("historiaTipo").value))$("modalidad").value=$("historiaTipo").value==="Historia de España"?"Historia de la Filosofía (supuesto especial)":"Historia de España (supuesto especial)";renderMod();calculate()});$("idioma").addEventListener("change",()=>{refreshSecondLanguage();calculate()});$("secondLanguage").addEventListener("change",()=>{$("secondLangFields").hidden=!$("secondLanguage").checked;calculate()});
$("addSubject").addEventListener("click",()=>addRow());
["base","lengua","historia","extranjera","modalidadNota","cutoff","targetUniversity","customName","secondNote","secondLang","secondWeight"].forEach(x=>$(x).addEventListener("input",calculate));
selectOptions($("modalidad"),MODS,M1);selectOptions($("province"),[["Todas las provincias y campus","all"],...PROVINCES],"all");populateDegrees();refreshSecondLanguage();addRow();calculate();
