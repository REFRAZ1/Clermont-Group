import {database} from "./db";
import {defaultContent,defaultSettings,type Locale,type Settings,type ProjectCase} from "./text";
function read<T>(id:string,defaults:T){
  const row=database().prepare("SELECT revision,value FROM content WHERE id=?").get(id);
  return {value:row?{...defaults,...JSON.parse(String(row.value))} as T:defaults,revision:Number(row?.revision || 0)};
}
export const settings=()=>read<Settings>("shared", defaultSettings);
export const pageContent=(l:Locale)=>read(l, defaultContent(l));
export function write(id:string,revision:number,value:unknown){
  const db=database();
  const result=revision===0?db.prepare("INSERT OR IGNORE INTO content VALUES(?,1,?)").run(id,JSON.stringify(value)):
    db.prepare("UPDATE content SET value=?,revision=revision+1 WHERE id=? AND revision=?").run(JSON.stringify(value),id,revision);
  if(!result.changes) throw Error("Дані вже змінено в іншій вкладці. Оновіть сторінку.");
}
export function projects(publishedOnly=true):ProjectCase[]{
  return database().prepare("SELECT * FROM projects "+(publishedOnly?"WHERE published=1 ":"")+"ORDER BY id DESC").all().map(r=>({
    id:Number(r.id),revision:Number(r.revision),published:Number(r.published),texts:JSON.parse(String(r.texts)),photos:JSON.parse(String(r.photos))
  }));
}
