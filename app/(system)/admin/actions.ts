"use server";
import {cookies} from "next/headers";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {randomUUID} from "node:crypto";
import {loginOwner,revokeSession,sessionCookie,sessionOwner,sessionSeconds} from "@/lib/admin-auth";
import {database} from "@/lib/db";
import {imageType} from "@/lib/image-type";
import {contentKeys,locales,isLocale,type CaseText,type Locale,type PageContent} from "@/lib/text";
import {serviceCatalog, settings, write, writeServiceCatalog} from "@/lib/store";
import {newServiceSlug} from "@/lib/services";
import {adminUrl,readPage,readSection,type AdminSection} from "./sections";
function field(f:FormData,k:string){return String(f.get(k)??"").trim()}
function invalid(msg="Перевірте введені дані."):never{throw Error(msg)}
function checked(v:string,max:number){if(!v||v.length>max)invalid();return v}
async function commit(section:AdminSection,fn:()=>Promise<void>|void,page=1){
 if(!sessionOwner((await cookies()).get(sessionCookie)?.value))redirect(adminUrl(section,page));
 try{await fn()}catch(err){
   const message=err instanceof Error && /^[А-ЯҐЄІЇ]/u.test(err.message)?err.message:"Не вдалося зберегти зміни.";
   redirect(adminUrl(section,page,message));
 }
 revalidatePath("/admin");
 if(section!=="leads")revalidatePath("/[locale]","page");
 if(section==="services"){
   revalidatePath("/[locale]/services/[slug]", "page");
   revalidatePath("/sitemap.xml");
 }
 redirect(adminUrl(section,page,"Збережено."));
}
export async function login(f:FormData){
 const password=fieldRaw(f,"password"),name=field(f,"login");
 const section=readSection(f.get("section")),page=readPage(f.get("page"));
 if(!name || name.length>80 || !password || password.length>256)redirect(adminUrl(section,page,"Перевірте логін і пароль."));
 const r=await loginOwner(name,password);
 if(r.status!==200)redirect(adminUrl(section,page,r.status===429?"Спробуйте пізніше.":"Перевірте логін і пароль."));
 (await cookies()).set(sessionCookie,r.token,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/",maxAge:sessionSeconds});
 redirect(adminUrl(section,page));
}
function fieldRaw(f:FormData,k:string){return String(f.get(k)??"")}
export async function logout(){const jar=await cookies();revokeSession(jar.get(sessionCookie)?.value);jar.delete(sessionCookie);redirect("/admin")}
export async function saveText(f:FormData){
 await commit("settings",()=>{const l=field(f,"locale");if(!isLocale(l))invalid();const text={} as PageContent;
 for(const k of contentKeys)text[k]=checked(field(f,k),3000);
 serviceCatalog(); // Import legacy service lists before replacing the old landing-page document.
 write(l,Number(f.get("revision")),text)});
}
export async function saveServiceGroup(f: FormData) {
  await commit("services", () => {
    const { groups } = serviceCatalog().value;
    const group = groups.find(item => item.id === field(f, "group"));
    if (!group) invalid();
    group.name = checked(field(f, "name"), 3000);
    group.description = checked(field(f, "description"), 3000);
    writeServiceCatalog(Number(f.get("revision")), groups);
  });
}
export async function saveService(f: FormData) {
  await commit("services", async () => {
    const { groups } = serviceCatalog().value;
    const group = groups.find(item => item.id === field(f, "group"));
    if (!group) invalid();
    const slug = field(f, "slug");
    const allItems = groups.flatMap(item => item.items);
    const existing = allItems.find(item => item.slug === slug);
    if (slug && !existing) invalid();
    const name = checked(field(f, "name"), 3000);
    const position = Number(f.get("position"));
    if (!Number.isSafeInteger(position) || position < 1) invalid();
    const item = {
      slug: slug || newServiceSlug(name, new Set(allItems.map(item => item.slug))), name,
      title: checked(field(f, "title"), 3000), summary: checked(field(f, "summary"), 3000),
      scope: checked(field(f, "scope"), 8000), brief: checked(field(f, "brief"), 8000),
      published: f.has("published"),
      image: f.has("useGroupPhoto") ? undefined : existing?.image,
    };
    const file = f.get("image");
    const upload = file instanceof File && file.size ? await photo(file) : null;
    for (const section of groups) section.items = section.items.filter(entry => entry.slug !== slug);
    transaction(() => {
      if (upload) item.image = storePhoto(upload);
      group.items.splice(Math.min(position - 1, group.items.length), 0, item);
      writeServiceCatalog(Number(f.get("revision")), groups);
    });
  });
}
async function photo(file:File){
 if(file.size>5*1024*1024)invalid("Зображення має бути до 5 МБ.");
 const bytes=Buffer.from(await file.arrayBuffer()),mime=imageType(bytes);if(!mime)invalid("Оберіть PNG, JPEG або WebP.");
 return {id:randomUUID(),bytes,mime};
}
type Photo=Awaited<ReturnType<typeof photo>>;
function storePhoto(p:Photo){database().prepare("INSERT INTO media VALUES(?,?,?)").run(p.id,p.mime,p.bytes);return "/media/"+p.id}
function transaction(work:()=>void){const db=database();db.exec("BEGIN IMMEDIATE");try{work();db.exec("COMMIT")}catch(err){db.exec("ROLLBACK");throw err}}
export async function saveSettings(f:FormData){
 await commit("settings",async()=>{const s={...settings().value};
 for(const key of ["model","boom","phone","email","telegram","viber","whatsapp"] as const)s[key]=field(f,key);
 checked(s.model,100);
 if(!/^\d{1,3}([.,]\d{1,2})?$/.test(s.boom)||!/^\+?[\d ()-]{7,32}$/.test(s.phone)||!/^\d{7,15}$/.test(s.phone.replace(/\D/g,""))||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email))invalid();
 for(const key of ["telegram","viber","whatsapp"] as const){
 if(s[key] && !(s[key].startsWith("https://") || (key==="viber"&&s[key].startsWith("viber://chat?"))))invalid("Перевірте посилання на месенджер.");
 }
 const file=f.get("image"),p=file instanceof File&&file.size?await photo(file):null;
 transaction(()=>{if(p)s.hero=storePhoto(p);write("shared",Number(f.get("revision")),s)});
 });
}
export async function saveStatus(f:FormData){
 await commit("leads",()=>{const status=field(f,"status");if(!["new","active","done"].includes(status))invalid();
 const res=database().prepare("UPDATE leads SET status=? WHERE id=? AND status=?").run(status,Number(f.get("id")),field(f,"previous"));
 if(!res.changes)invalid("Заявку вже оновлено. Перевірте її поточний статус.");},readPage(f.get("page")));
}
export async function savePortfolioVisibility(f: FormData) {
  await commit("portfolio", () => {
    const visible = f.get("visible");
    if (visible !== "true" && visible !== "false") invalid();
    write("portfolio", Number(f.get("revision")), { visible: visible === "true" });
    revalidatePath("/[locale]/projects/[id]", "page");
    revalidatePath("/sitemap.xml");
  });
}
export async function saveCase(f:FormData){
 await commit("portfolio",async()=>{const id=Number(f.get("id")),rev=Number(f.get("revision")),published=f.has("published")?1:0;
 const texts={} as Record<Locale,CaseText>;
 for(const l of locales){const entry={} as CaseText;for(const k of ["title","place","task","result"] as const){
 const v=field(f,l+"-"+k);if(v.length>3000 || (published && (k==="title"||k==="task"||k==="result")&&!v))invalid("Для публікації заповніть назву, завдання й результат українською.");
 entry[k]=v;}texts[l]=entry;}
 if(!Object.values(texts).some(o=>o.title))invalid("Додайте назву кейсу.");
 const files=f.getAll("images").filter((v):v is File=>v instanceof File&&v.size>0);if(files.length>6)invalid("До кейсу можна додати до шести фото.");
 const added=await Promise.all(files.map(photo));
 transaction(()=>{const db=database();const row=id?db.prepare("SELECT photos,revision,texts FROM projects WHERE id=?").get(id):null;
 if(id&&(!row||Number(row.revision)!==rev))invalid("Кейс уже змінено в іншій вкладці.");
 const remove=new Set(f.getAll("remove").map(String));
 const photos=(JSON.parse(String(row?.photos??"[]")) as string[]).filter(src=>!remove.has(src)).concat(added.map(storePhoto));
 if(photos.length>6 || (published&&!photos.length))invalid("Для публікації оберіть від одного до шести фото.");
 const storedTexts={...(row?JSON.parse(String(row.texts)):{}),...texts};
 if(id)db.prepare("UPDATE projects SET revision=revision+1,texts=?,photos=?,published=? WHERE id=?").run(JSON.stringify(storedTexts),JSON.stringify(photos),published,id);
 else db.prepare("INSERT INTO projects(revision,texts,photos,published) VALUES(1,?,?,?)").run(JSON.stringify(texts),JSON.stringify(photos),published);
 });
 });
}
