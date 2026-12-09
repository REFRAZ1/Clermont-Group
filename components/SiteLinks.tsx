export const sections = [
  ["main", "Головна"], ["about", "Про нас"], ["services", "Послуги"],
  ["projects", "Портфоліо"], ["contacts", "Контакти"],
] as const;

export function Wordmark(){
  return <a className="wordmark" href="/uk#main" aria-label="Клермон Груп — головна"><b>КЛЕРМОН</b><span>ГРУП</span></a>;
}

export function SectionLinks({ showPortfolio }: { showPortfolio: boolean }){
  return sections.filter(([id]) => id !== "projects" || showPortfolio)
    .map(([id,label]) => <a key={id} href={"/uk#"+id}>{label}</a>);
}

export function MessengerLinks({links}:{links:string[][]}){
  return <div className="channel-links">{links.map(([name,href])=><a key={name} href={href}>{name}</a>)}</div>;
}

export function SiteFooter({phone, tel, email, showPortfolio, messengers = []}:{
  phone:string; tel:string; email:string; showPortfolio:boolean; messengers?:string[][];
}){
  return <footer className="site-foot"><div className="wrap">
    <div className="footer-grid">
      <div className="foot-brand"><Wordmark/><p>Демонтажні роботи спецтехнікою по всій Україні.</p></div>
      <nav aria-label="Навігація у футері"><h3>Розділи сайту</h3><SectionLinks showPortfolio={showPortfolio}/></nav>
      <div className="foot-contact"><h3>Зв’язатися з нами</h3><a href={tel}>{phone}</a><a href={"mailto:"+email}>{email}</a><MessengerLinks links={messengers}/></div>
    </div>
    <div className="foot-base"><span>© {new Date().getFullYear()} Клермон Груп</span><a href="#main">На початок ↑</a></div>
  </div></footer>;
}
