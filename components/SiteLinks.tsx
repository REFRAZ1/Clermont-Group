export const sections = [
  ["main", "Головна"], ["about", "Про нас"], ["services", "Послуги"],
  ["projects", "Портфоліо"], ["contacts", "Контакти"],
] as const;

export function Wordmark(){
  return <a className="wordmark" href="#main" aria-label="Клермон Груп — головна"><b>КЛЕРМОН</b><span>ГРУП</span></a>;
}

export function SectionLinks(){
  return sections.map(([id,label]) => <a key={id} href={"#"+id}>{label}</a>);
}

export function MessengerLinks({links}:{links:string[][]}){
  return <div className="channel-links">{links.map(([name,href])=><a key={name} href={href}>{name}</a>)}</div>;
}
