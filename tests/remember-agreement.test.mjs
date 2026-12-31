import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../js/app.js",import.meta.url),"utf8");
function open(storage,terms="Rules"){
 const elements={};
 const document=new EventTarget();
 document.getElementById=id=>elements[id]??=Object.assign(new EventTarget(),{
   textContent:id==="photoTerms"?terms:id,parentElement:{textContent:id},complete:true,classList:{contains:()=>false,add(){}}
 });
 document.querySelectorAll=()=>[];
 const window={location:{href:"https://example.test/"},scrollTo(){}};
 const api={canHost:()=>false,checkInstall:async()=>{}};
 vm.runInNewContext(source,{document,window,localStorage:storage,FindItAPI:api,
  FindItSession:{get:()=>null},setTimeout:()=>{}});
 document.dispatchEvent(new Event("DOMContentLoaded"));
 return {elements,change(value){
  elements.photoTermsAccepted.checked=value;
  elements.photoTermsAccepted.dispatchEvent(new Event("change"));
 }};
}
test("agreement survives game changes, expires with changed rules and can be forgotten",()=>{
 const data=new Map([["game","existing"]]);
 const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const first=open(storage);
 assert.equal(first.elements.joinButton.disabled,true);
 first.change(true);
 assert.equal(first.elements.hostButton.disabled,false);
 data.delete("game");
 assert.equal(data.size,1);
 const again=open(storage);
 assert.equal(again.elements.photoTermsAccepted.checked,true);
 assert.equal(again.elements.joinButton.disabled,false);
 assert.equal(open(storage,"New terms").elements.joinButton.disabled,true);
 again.change(false);
 assert.equal(data.size,0);
 assert.equal(open(storage).elements.photoTermsAccepted.checked,false);
});
test("storage failures leave the agreement available for this visit",()=>{
 const fail=()=>{throw Error("unavailable");};
 const storage={getItem:fail,setItem:fail,removeItem:fail};
 const visit=open(storage);
 visit.change(true);
 assert.equal(visit.elements.joinButton.disabled,false);
 assert.match(visit.elements.termsMessage.textContent,/visit only/);
 assert.equal(open(storage).elements.joinButton.disabled,true);
});
