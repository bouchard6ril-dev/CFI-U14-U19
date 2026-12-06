const CFI_ID = "1ayQVmiIaTvjThYLTQrNR6DZVu-gfshaoEavCiFZ4hOA";
const CFI_TABS = ["Parcours","Activites","Ressources","Themes","Competences","Revisions","Fiches"];
function doGet(){return HtmlService.createHtmlOutputFromFile("Index").setTitle("CFI U14-U19").addMetaTag("viewport","width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no");}
function cfiApi(path,method,body){
  const ss=SpreadsheetApp.openById(CFI_ID);
  function values(range){return ss.getRange(range).getDisplayValues().map(row=>{while(row.length&&row[row.length-1]==="")row.pop();return row;});}
  if(method==="GET"&&path.indexOf("/values:batchGet?")===0)return {valueRanges:CFI_TABS.map(n=>({values:values(n+"!A1:"+(n==="Fiches"?"G":"K")+Math.max(1,ss.getSheetByName(n).getLastRow()))}))};
  const range=decodeURIComponent(path.split("?")[0].replace(/^\/values\//,""));
  if(method==="GET"&&/^Revisions!A(\d+):H\1$/.test(range))return {values:values(range)};
  if(method!=="PUT"||! /^(Activites!F(\d+):G\2|Competences!D\d+|Revisions!F(\d+):H\3)$/.test(range))throw Error("Opération interdite");
  const target=ss.getRange(range);if(target.getRow()<2||target.getRow()>target.getSheet().getLastRow())throw Error("Ligne invalide");
  const v=JSON.parse(body).values;if(!Array.isArray(v)||v.length!==1||!Array.isArray(v[0])||v[0].length!==target.getNumColumns()||v[0].some(x=>typeof x!=="string"||x.startsWith("=")))throw Error("Valeurs invalides");
  const lock=LockService.getScriptLock();lock.waitLock(10000);try{target.setValues(v);SpreadsheetApp.flush();return {updatedRange:range};}finally{lock.releaseLock();}
}