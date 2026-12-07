const CFI_ID = "1ayQVmiIaTvjThYLTQrNR6DZVu-gfshaoEavCiFZ4hOA";
const CFI_TABS = ["Parcours","Activites","Ressources","Themes","Competences","Revisions","Fiches"];
function doGet(){return HtmlService.createHtmlOutputFromFile("Index").setTitle("CFI U14-U19").addMetaTag("viewport","width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no");}
function cfiApi(path,method,body){
  const ss=SpreadsheetApp.openById(CFI_ID);
  function values(range){return ss.getRange(range).getDisplayValues().map(row=>{while(row.length&&row[row.length-1]==="")row.pop();return row;});}
  if(method==="GET"&&path.indexOf("/values:batchGet?")===0)return {valueRanges:CFI_TABS.map(n=>({values:values(n+"!A1:"+(n==="Fiches"?"G":"K")+Math.max(1,ss.getSheetByName(n).getLastRow()))}))};
  if(method==="GET"&&path==="/sjt/summary"){
    const sh=ss.getSheetByName("Resultats_SJT");
    if(!sh||sh.getLastRow()<2)return {count:0,latest:null};
    const data=sh.getRange(2,1,sh.getLastRow()-1,7).getDisplayValues().filter(r=>r[0]&&r[3]==="T02"&&Number(r[5])===22);
    const last=data[data.length-1];
    return {count:data.length,latest:last?{date:last[1],score:Number(last[4]),total:Number(last[5])}:null};
  }
  if(method==="GET"&&/^\/sjt\/results\/[a-zA-Z0-9-]{16,80}$/.test(path)){
    const id=path.split("/").pop(),sh=ss.getSheetByName("Resultats_SJT");
    if(!sh||sh.getLastRow()<2)return {saved:false,id:id};
    const cell=sh.getRange(2,1,sh.getLastRow()-1,1).createTextFinder(id).matchEntireCell(true).findNext();
    if(!cell)return {saved:false,id:id};
    const row=sh.getRange(cell.getRow(),1,1,7).getDisplayValues()[0];
    return {saved:true,id:row[0],score:Number(row[4]),total:Number(row[5]),decisions:JSON.parse(row[6])};
  }
  if(method==="POST"&&path==="/sjt/results"){
    const p=JSON.parse(body);
    if(!p||typeof p.id!=="string"||! /^[a-zA-Z0-9-]{16,80}$/.test(p.id)||!Array.isArray(p.decisions)||p.decisions.length!==22||p.decisions.some(d=>!d||!Number.isInteger(d.caseId)||d.caseId<0||d.caseId>10||![0,1].includes(d.stage)||![0,1,2].includes(d.choice))||new Set(p.decisions.map(d=>d.caseId+":"+d.stage)).size!==22)throw Error("Résultat SJT invalide");
    const lock=LockService.getScriptLock();lock.waitLock(10000);
    try{
      let sh=ss.getSheetByName("Resultats_SJT");
      if(!sh){sh=ss.insertSheet("Resultats_SJT");sh.appendRow(["Session","Date","Version","Thème","Décisions privilégiées","Total","Détail JSON"]);sh.setFrozenRows(1);}
      if(sh.getLastRow()>1&&sh.getRange(2,1,sh.getLastRow()-1,1).createTextFinder(p.id).matchEntireCell(true).findNext())return {saved:true,id:p.id};
      sh.appendRow([p.id,new Date(),"4.2","T02",p.decisions.filter(d=>d.choice===0).length,22,JSON.stringify(p.decisions.map(d=>({caseId:d.caseId,stage:d.stage,choice:d.choice})))]);
      SpreadsheetApp.flush();return {saved:true,id:p.id};
    }finally{lock.releaseLock();}
  }
  if(method==="POST"&&path==="/reviews/record"){
    const p=JSON.parse(body);
    if(!p||!Number.isInteger(p.row)||p.row<2||typeof p.id!=="string"||typeof p.ok!=="boolean"||!/^\d{4}-\d{2}-\d{2}$/.test(p.date))throw Error("Révision invalide");
    const lock=LockService.getScriptLock();lock.waitLock(10000);
    try{
      const sh=ss.getSheetByName("Revisions");
      if(p.row>sh.getLastRow())throw Error("Ligne invalide");
      const v=sh.getRange(p.row,1,1,8).getDisplayValues()[0];
      if(v[0]!==p.id)throw Error("La banque a changé. Recharge avant de continuer.");
      const previous=Number(String(v[7]||"").split(":")[1])||0;
      const level=p.ok?Math.min(5,Math.max(0,previous)+1):0;
      const d=new Date(p.date+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+[1,2,4,7,14,30][level]);
      const result=[p.date,d.toISOString().slice(0,10),(p.ok?"Acquis":"À revoir")+":"+level];
      sh.getRange(p.row,6,1,3).setValues([result]);SpreadsheetApp.flush();
      return {saved:true,values:result};
    }finally{lock.releaseLock();}
  }
  const range=decodeURIComponent(path.split("?")[0].replace(/^\/values\//,""));
  if(method==="GET"&&/^Revisions!A(\d+):H\1$/.test(range))return {values:values(range)};
  if(method!=="PUT"||! /^(Activites!F(\d+):G\2|Competences!D\d+|Revisions!F(\d+):H\3)$/.test(range))throw Error("Opération interdite");
  const target=ss.getRange(range);if(target.getRow()<2||target.getRow()>target.getSheet().getLastRow())throw Error("Ligne invalide");
  const v=JSON.parse(body).values;if(!Array.isArray(v)||v.length!==1||!Array.isArray(v[0])||v[0].length!==target.getNumColumns()||v[0].some(x=>typeof x!=="string"||x.startsWith("=")))throw Error("Valeurs invalides");
  const lock=LockService.getScriptLock();lock.waitLock(10000);try{target.setValues(v);SpreadsheetApp.flush();return {updatedRange:range};}finally{lock.releaseLock();}
}