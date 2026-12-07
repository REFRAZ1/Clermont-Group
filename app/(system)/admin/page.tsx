import {cookies} from "next/headers";
import {sessionCookie,sessionOwner} from "@/lib/admin-auth";
import {database} from "@/lib/db";
import {pageContent,settings,projects} from "@/lib/store";
import {contentKeys,locales,type ProjectCase} from "@/lib/text";
import {login,logout,saveCase,saveSettings,saveStatus,saveText} from "./actions";
export const dynamic="force-dynamic";
export const metadata={title:"Адмінпанель | Клермон Груп",robots:{index:false,follow:false}};
const contentLabels=["Короткий опис на першому екрані","Про компанію","Додаткові стріли","Навісне обладнання й техніка","Орієнтир під контактами","Опис головного фото","Перша група","Послуги першої групи","Друга група","Послуги другої групи","Третя група","Послуги третьої групи"];
const statuses:Record<string,string>={new:"Нова",active:"У роботі",done:"Опрацьована"};
const sharedFields={model:"Модель",boom:"Довжина основної стріли, м",phone:"Телефон",email:"Пошта",lat:"Широта карти",lon:"Довгота карти",telegram:"Telegram",viber:"Viber",whatsapp:"WhatsApp"};
function CaseForm({item}:{item?:ProjectCase}){
 return <details><summary>{item?(item.texts.uk.title||"Кейс "+item.id)+(item.published?" · опубліковано":" · чернетка"):"Додати кейс"}</summary>
 <form action={saveCase}><input type="hidden" name="id" value={item?.id??0}/><input type="hidden" name="revision" value={item?.revision??0}/>
 {locales.map(l=><fieldset key={l}><legend>{l.toUpperCase()}</legend>{(["title","place","task","result"] as const).map((k,i)=><label key={k}>{["Назва","Місце","Завдання","Результат"][i]}<textarea name={l+"-"+k} defaultValue={item?.texts[l][k]??""}/></label>)}</fieldset>)}
 {item?.photos.map(src=><label key={src}><img width="90" src={src} alt="Фото кейсу"/><span><input type="checkbox" name="remove" value={src}/> Прибрати фото</span></label>)}
 <label>Додати фото (JPEG, PNG, WebP, до 5 МБ кожне, до 10 МБ за одне збереження)<input name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple/></label>
 <label><span><input type="checkbox" name="published" defaultChecked={!!item?.published}/> Опублікувати</span></label><button>Зберегти кейс</button></form></details>
}
export default async function Admin({searchParams}:{searchParams:Promise<{message?:string;page?:string}>}){
 const q=await searchParams;const owner=sessionOwner((await cookies()).get(sessionCookie)?.value);
 if(!owner)return <main className="owner login"><a href="/uk">Клермон Груп</a><h1>Вхід власника</h1>
 {q.message&&<p role="status">{q.message}</p>}<form action={login}><label>Логін<input required autoComplete="username" name="login"/></label><label>Пароль<input type="password" required name="password" autoComplete="current-password"/></label><button>Увійти</button></form></main>;
 const s=settings(),db=database(),count=Number(db.prepare("SELECT COUNT(*) AS n FROM leads").get()?.n??0);
 const page=Math.min(Math.max(1,Math.floor(Number(q.page)||1)),Math.max(1,Math.ceil(count/30)));
 const leads=db.prepare("SELECT * FROM leads ORDER BY id DESC LIMIT 30 OFFSET ?").all((page-1)*30);
 return <main className="owner"><div className="owner-head"><a href="/uk">Перейти на сайт ↗</a><form action={logout}><button>Вийти</button></form></div><h1>Адмінпанель</h1>
 {q.message&&<p className="notice" role="status">{q.message}</p>}
 <section><h2>Заявки ({count})</h2>{!count&&<p>Нові заявки із сайту з’являться тут.</p>}
 {leads.map(r=><article key={String(r.id)}><strong>{String(r.phone)}</strong><small>{new Date(String(r.created)).toLocaleString("uk-UA",{timeZone:"Europe/Kyiv"})} · {String(r.locale).toUpperCase()}</small><p>{String(r.name)} {String(r.description)}</p>
 <form action={saveStatus}><input type="hidden" name="id" value={Number(r.id)}/><input type="hidden" name="previous" value={String(r.status)}/><label>Статус<select name="status" defaultValue={String(r.status)}>{Object.entries(statuses).map(([k,v])=><option value={k} key={k}>{v}</option>)}</select></label><button>Оновити статус</button></form></article>)}
 {page>1&&<a href={"/admin?page="+(page-1)}>Новіші заявки </a>}{page*30<count&&<a href={"/admin?page="+(page+1)}> Старіші заявки</a>}</section>
 <section><h2>Налаштування сайту</h2><details><summary>Техніка, фото й контакти</summary><form action={saveSettings}><input type="hidden" name="revision" value={s.revision}/>
 {Object.entries(sharedFields).map(([k,v])=><label key={k}>{v}<input name={k} defaultValue={s.value[k as keyof typeof sharedFields]}/></label>)}
 <label>Нове головне фото (до 5 МБ)<input type="file" name="image" accept="image/png,image/jpeg,image/webp"/></label><button>Зберегти налаштування</button></form></details>
 {locales.map(l=>{const p=pageContent(l);return <details key={l}><summary>Тексти й послуги</summary><form action={saveText}><input type="hidden" name="revision" value={p.revision}/><input type="hidden" name="locale" value={l}/>
 {contentKeys.map((k,i)=><label key={k}>{contentLabels[i]} {k.startsWith("items")&&"(кожна з нового рядка)"}<textarea name={k} rows={k.startsWith("items")?5:2} defaultValue={p.value[k]} required maxLength={3000}/></label>)}<button>Зберегти тексти</button></form></details>})}</section>
 <section><h2>Кейси</h2>{projects(false).map(item=><CaseForm key={item.id} item={item}/>)}<CaseForm/></section></main>
}