(function(root,factory){const api=factory();if(typeof module!=="undefined")module.exports=api;else root.PAULogic=api})(typeof globalThis!=="undefined"?globalThis:this,function(){
 const M1="Matemáticas II",M2="Matemáticas Aplicadas a las Ciencias Sociales II";
 const round=(n)=>Math.round((n+Number.EPSILON)*1000)/1000;
 function valid(n,max=10){return typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=max}
 function access(mode,base,notes){
   if(!valid(base))return {ready:false,passed:false,mean:null,access:null};
   if(mode==="fp")return {ready:true,passed:base>=5,mean:null,access:round(base),basePart:round(base),examPart:0};
   if(notes.length!==4||!notes.every(n=>valid(n)))return {ready:false,passed:false,mean:null,access:null};
   const mean=round(notes.reduce((a,b)=>a+b,0)/4),accessScore=round(base*.6+mean*.4);
   return {ready:true,passed:mean>=4&&accessScore>=5,mean,access:accessScore,basePart:round(base*.6),examPart:round(mean*.4)};
 }
 function choose(candidates,mathRule){
   const validCandidates=candidates.filter(c=>valid(c.grade)&&c.grade>=5&&[.1,.2].includes(c.weight)).map(c=>({...c,points:round(c.grade*c.weight)})).sort((a,b)=>b.points-a.points||b.grade-a.grade);
   const chosen=[];for(const c of validCandidates){if(chosen.some(x=>x.subject===c.subject))continue;if(mathRule&&[M1,M2].includes(c.subject)&&chosen.some(x=>[M1,M2].includes(x.subject)))continue;chosen.push(c);if(chosen.length===2)break;}
   return {chosen,extra:round(chosen.reduce((s,c)=>s+c.points,0))};
 }
 function cutoffReference(offer,mode,priority){
   if(!offer)return {score:null,explanation:"Selecciona un centro."};
   const flag=offer.flag,score=offer.cutoff;
   if(!flag)return {score,explanation:"Nota definitiva del cupo general en el buscador."};
   if(mode==="bach"){
      if(flag==="N.P.")return {score:5,explanation:"El buscador indica "+score.toLocaleString("es-ES",{minimumFractionDigits:3})+" para CFGS no preferentes; para Bachillerato y CFGS preferentes, la referencia es 5,000."};
      return {score,explanation:"Referencia para Bachillerato y CFGS preferentes."};
   }
   if(!priority)return {score:null,explanation:"Indica si tu CFGS es preferente o no preferente para esta titulación."};
   if(flag==="PREF"){
      if(priority==="pref")return {score,explanation:"Referencia para CFGS preferentes."};
      return {score:null,explanation:"El buscador solo recoge la nota para el cupo preferente. No hay cifra comparable para tu CFGS no preferente."};
   }
   if(flag==="N.P.")return priority==="pref"?{score:5,explanation:"Para CFGS preferentes, la referencia indicada es 5,000."}:{score,explanation:"Nota definitiva para CFGS no preferentes."};
   return {score:null,explanation:"No hay nota comparable."};
 }
 return {access,choose,valid,round,M1,M2,cutoffReference};
});
