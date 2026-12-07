import {type PageContent} from "@/lib/text";

const services = [
  {image:"concrete",alt:"Уламки залізобетонної плити з відкритою арматурою",
   description:"Демонтуємо окремі бетонні елементи й монолітні конструкції. Для попередньої оцінки корисно знати товщину, приблизні розміри та чи зможе техніка під’їхати до місця робіт."},
  {image:"buildings",alt:"Екскаватор поруч із промисловою будівлею на майданчику",
   description:"Виконуємо демонтаж житлових і промислових будівель. Під час першої розмови уточнюємо поверховість, матеріал стін та які частини об’єкта потрібно зберегти."},
  {image:"steel",alt:"Сталеві колони й ферми промислового ангара",
   description:"Розглядаємо об’єкти зі сталевим каркасом та інженерні споруди. Щоб обговорити обсяг робіт, назвіть тип споруди, її габарити й розташування на ділянці."}
];
export default function DemolitionSections({content}:{content:PageContent}){
  const groups=[[content.group1,content.items1],[content.group2,content.items2],[content.group3,content.items3]];
  return <section id="services" className="service-band"><div className="wrap">
    <h2>Послуги з демонтажу</h2>
    <div className="service-grid">{services.map((service,i)=><article className="service-card" key={service.image}>
      <img loading="lazy" src={"/services/"+service.image+".webp"} alt={service.alt} width="640" height="430"/>
      <div><h3>{groups[i][0]}</h3><p>{service.description}</p>
      <ul>{groups[i][1].split("\n").filter(Boolean).map((item,j)=><li key={j}>{item}</li>)}</ul></div>
    </article>)}</div>
  </div></section>;
}