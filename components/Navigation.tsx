"use client";
import {useEffect,useRef,useState} from "react";
import {Wordmark,SectionLinks} from "./SiteLinks";

export function RequestLink({children,className="request"}:{
  children:React.ReactNode; className?:string
}){
  return <a className={className} href="/uk#callback" onClick={event=>{
    if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const form=document.getElementById("callback");
    if(!form)return;
    event.preventDefault();
    if(window.location.hash!=="#callback")window.history.pushState(null,"","#callback");
    form.scrollIntoView({block:"start"});
    form.querySelector<HTMLInputElement>("input[name=phone]")?.focus({preventScroll:true});
  }}>{children}<span aria-hidden="true">↗</span></a>;
}

export default function Navigation({phone,tel,requestLabel,showPortfolio}:{phone:string;tel:string;requestLabel:string;showPortfolio:boolean}){
  const menu=useRef<HTMLDetailsElement>(null);
  const [compact,setCompact]=useState(false);
  useEffect(()=>{
    const update=()=>setCompact(window.scrollY>=80);
    const close=()=>{if(menu.current)menu.current.open=false};
    const outside=(event:PointerEvent)=>{
      if(menu.current?.open&&!menu.current.contains(event.target as Node))close();
    };
    const escape=(event:KeyboardEvent)=>{
      if(event.key==="Escape"&&menu.current?.open){close();menu.current.querySelector("summary")?.focus()}
    };
    const desktop=window.matchMedia("(min-width:901px)");
    update();
    window.addEventListener("scroll",update,{passive:true});
    document.addEventListener("pointerdown",outside);
    document.addEventListener("keydown",escape);
    desktop.addEventListener("change",close);
    return ()=>{
      window.removeEventListener("scroll",update);
      document.removeEventListener("pointerdown",outside);
      document.removeEventListener("keydown",escape);
      desktop.removeEventListener("change",close);
    };
  },[]);
  return <header className={"site-head"+(compact?" compact":"")}>
    <div className="wrap head-contacts">
      <Wordmark/>
      <a className="head-phone" href={tel}>{phone}</a>
      <RequestLink>{requestLabel}</RequestLink>
    </div>
    <div className="head-bottom"><div className="wrap head-row">
      <div className="compact-brand"><Wordmark/></div>
      <nav className="desktop-nav" aria-label="Головна навігація"><SectionLinks showPortfolio={showPortfolio}/></nav>
      <div className="compact-action"><RequestLink>{requestLabel}</RequestLink></div>
      {compact && <details className="burger" ref={menu}>
        <summary aria-label="Меню" aria-controls="mobile-menu"><i/><i/><i/></summary>
        <nav id="mobile-menu" aria-label="Мобільна навігація" onClick={event=>{
          if((event.target as Element).closest("a")&&menu.current)menu.current.open=false;
        }}><SectionLinks showPortfolio={showPortfolio}/><a href={tel}>{phone}</a></nav>
      </details>}
    </div></div>
  </header>;
}
