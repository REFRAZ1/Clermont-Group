import type { Metadata } from "next";
import {notFound} from "next/navigation";
import {pageContent,projects,settings} from "@/lib/store";
import {siteOrigin} from "@/lib/site-url";
import {demolitionRequestLabel,phoneLink} from "@/lib/text";
import Navigation,{RequestLink} from "@/components/Navigation";
import DemolitionSections from "@/components/demolition/DemolitionSections";
import {SiteFooter} from "@/components/SiteLinks";
import Portfolio from "@/components/portfolio/Portfolio";
import Callback from "@/components/Callback";

export const dynamic="force-dynamic";
type Params={params:Promise<{locale:string}>};
const title = "Демонтаж бетону й будівель по Україні | Клермон Груп";
const description = "Демонтуємо фундаменти, будівлі й металоконструкції. Оренда Caterpillar 345 C з оператором і стрілою 27 м по Україні.";

export async function generateMetadata(): Promise<Metadata> {
  const base = await siteOrigin();
  const page = new URL("/uk", base);
  const image = new URL("/klermon-demontazh.jpg", base);
  const alt = "Екскаватор на демонтажі будівлі та логотип Клермон Груп";
  return {
    title, description, metadataBase: base, icons: {icon: "/monogram.png"},
    alternates: {canonical: page},
    openGraph: {
      type: "website", locale: "uk_UA", siteName: "Клермон Груп", url: page, title, description,
      images: [{url: image, width: 1200, height: 630, type: "image/jpeg", alt}]
    },
    twitter: {card: "summary_large_image", title, description, images: [{url: image, alt}]}
  };
}

const questions=[
  ["Що підготувати для оцінки вартості?","Вкажіть місто або село, що саме потрібно демонтувати та приблизні розміри об’єкта. Якщо є фото, надішліть їх у зручний месенджер. Цього достатньо, щоб почати розмову про обсяг і умови робіт."],
  ["Чи можна орендувати екскаватор з оператором?","Так. Напишіть, для якого об’єкта потрібна машина й на які дати ви плануєте роботи. Ми уточнимо наявність техніки та умови її доставки."],
  ["Чи можна замовити демонтаж лише частини об’єкта?","У заявці зазначте, що потрібно прибрати, а що має залишитися: наприклад, фундамент, окреме перекриття або частину будівлі. Можливість і межі робіт обговоримо після ознайомлення з об’єктом."],
  ["Як дізнатися, чи можливий виїзд у мою громаду?","Повідомте населений пункт і бажану дату. Ми обговоримо маршрут, під’їзд до ділянки та доступність техніки на цей період."]
];
export default async function Home({params}:Params){
  if((await params).locale!=="uk")notFound();
  const s=settings().value,p=pageContent("uk").value,work=projects();
  const tel=phoneLink(s.phone),digits=tel.slice(5);
  const messengers:[string,string][]=[
    ["Telegram",s.telegram||"https://t.me/+"+digits],
    ["Viber",s.viber||"viber://chat?number=%2B"+digits],
    ["WhatsApp",s.whatsapp||"https://wa.me/"+digits]
  ];
  const map="https://www.google.com/maps?q="+encodeURIComponent(s.lat+","+s.lon);
  const schema={"@context":"https://schema.org","@type":"Service",name:"Демонтажні роботи спецтехнікою",areaServed:{"@type":"Country",name:"Україна"},
    provider:{"@type":"Organization",name:"Клермон Груп",telephone:tel.slice(4),email:s.email},serviceType:["Демонтаж бетону","Демонтаж будівель","Демонтаж споруд"]};
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,"\\u003c")}}/>
    <a className="skip" href="#main">До вмісту</a><Navigation phone={s.phone} tel={tel} requestLabel={demolitionRequestLabel}/>
    <main id="main">
      <section className="front"><div className="front-visual"><img src={s.hero} alt={s.hero==="/excavator.webp"?"Ілюстрація. "+p.heroAlt:p.heroAlt} fetchPriority="high"/></div>
        <div className="wrap front-inner"><div className="front-copy"><h1>Демонтажні <br/>роботи <em>по Україні</em></h1>
          <p>Демонтаж бетону, будівель і металоконструкцій. {p.intro}</p>
          <div className="front-actions">
            <RequestLink className="request front-request">Обговорити об’єкт</RequestLink>
            <a className="equipment-link" href="#equipment">Переглянути техніку <span aria-hidden="true">↓</span></a>
          </div>
        </div></div>
      </section>
      <section id="about" className="about-band">
        <div className="wrap">
          <div className="about-intro">
            <div className="editorial-body">
              <h2>Про нас</h2>
              <p className="lead">{p.about}</p>
              <p>До нас звертаються, коли потрібно демонтувати фундамент після розбирання будинку, звільнити промислову ділянку або розібрати склад. Починаємо з опису завдання: що прибрати, що зберегти та який доступ до об’єкта має екскаватор.</p>
            </div>
            <div className="brand-plate">
              <img src="/company.webp" width="760" height="507" loading="lazy" alt="Клермон Груп — демонтажні роботи по всій Україні"/>
            </div>
          </div>
          <div id="equipment" className="about-equipment">
            <div className="equipment-copy">
              <h3>Техніка для вашого об’єкта</h3>
              <dl className="equipment-specs">
                <div><dt>Основна машина</dt><dd>{s.model}</dd></div>
                <div><dt>Довжина стріли</dt><dd>{s.boom}&nbsp;м</dd></div>
              </dl>
              <p>{p.extraBooms} {p.attachments}</p>
              <p>Склад техніки й умови оренди узгоджуємо для конкретної ділянки.</p>
            </div>
            <img className="equipment-photo" src="/excavator-at-work.webp" width="1200" height="800" loading="lazy" alt="Ілюстрація. Гусеничний екскаватор довгою стрілою з гідроножицями розбирає бетонну стіну."/>
          </div>
        </div>
      </section>
      <DemolitionSections content={p}/>
      <Portfolio work={work}/>
      <section className="coverage"><div className="wrap coverage-grid"><div><h2>Виїжджаємо на об’єкти <em>по всій Україні</em></h2><p>У місті, селищі чи за його межами — почнімо з точки на карті. Повідомте, де розташований об’єкт, і ми обговоримо доставку екскаватора та дату виїзду.</p></div>
        <div className="route-panel"><h3>Як узгодити виїзд</h3><ol><li><strong>Населений пункт</strong><span>Назва громади або точка на карті.</span></li><li><strong>Під’їзд до майданчика</strong><span>Як дістатися до місця робіт.</span></li><li><strong>Бажана дата</strong><span>Коли техніка потрібна на об’єкті.</span></li></ol></div>
      </div></section>
      <section className="wrap editorial faq"><h2>Питання про демонтаж</h2><div>{questions.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
      <section id="contacts" className="contact-band"><div className="wrap contact-grid"><div><h2>Контакти</h2>
        <a className="contact-phone" href={tel}>{s.phone}</a><a className="email" href={"mailto:"+s.email}>{s.email}</a>
        <div className="messengers">{messengers.map(([name,href])=><a key={name} href={href}>{name} <span aria-hidden="true">↗</span></a>)}</div>
        <p>{p.mapCaption}</p><a href={map} target="_blank" rel="noreferrer">Відкрити карту ↗</a>
      </div><Callback locale="uk"/></div><div className="wrap"><iframe className="map" title={p.mapCaption} src={map+"&z=12&output=embed"} loading="lazy" referrerPolicy="no-referrer-when-downgrade"/></div></section>
    </main><SiteFooter phone={s.phone} tel={tel} email={s.email}/></>;
}
