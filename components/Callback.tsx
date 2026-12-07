"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import {labels,type Locale} from "@/lib/text";
import {landingCopy} from "./demolition/copy";
export default function Callback({locale}:{locale:Locale}){
 const t=labels[locale], key=useRef(""), lock=useRef(false);
 const phone=useRef<HTMLInputElement>(null);
 useEffect(()=>{
   if(window.location.hash==="#callback")phone.current?.focus({preventScroll:true});
 },[]);
 const [state,setState]=useState<"idle"|"sending"|"ok"|"invalid"|"fail">("idle");
 async function submit(e:FormEvent<HTMLFormElement>){
   e.preventDefault(); if(lock.current)return;
   const form=e.currentTarget,fields=new FormData(form);
   lock.current=true;setState("sending");
   try{
    key.current ||= crypto.randomUUID();
    const r=await fetch("/api/requests",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...Object.fromEntries(fields),locale,key:key.current})});
    if(r.ok){form.reset();key.current="";setState("ok");}else setState(r.status===400?"invalid":"fail");
   }catch{setState("fail");}finally{lock.current=false;}
 }
 return <form className="callback" id="callback" onSubmit={submit}>
  <h3>{t.lead}</h3><label>{t.phone}<input ref={phone} name="phone" autoComplete="tel" type="tel" required maxLength={40} placeholder="+380" /></label>
  <details><summary>{t.extra}</summary><label>{t.name}<input name="name" autoComplete="name" maxLength={100}/></label>
  <label>{t.desc}<textarea name="description" maxLength={2000} rows={3}/></label></details>
  <button className="button" disabled={state==="sending"}>{state==="sending"?t.sending:landingCopy[locale].callback} <span aria-hidden>↗</span></button>
  <div role="status">{["ok","invalid","fail"].includes(state)?t[state as "ok"|"invalid"|"fail"]:""}</div>
 </form>
}
