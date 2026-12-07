import {database} from "@/lib/db";
import {isLocale} from "@/lib/text";
export async function POST(request:Request){
  if(!request.headers.get("content-type")?.includes("application/json"))return new Response(null,{status:415});
  const body=await request.json().catch(()=>null);
  const {phone,name="",description="",locale,key}=body??{};
  if(typeof phone!=="string" || phone.length>40 || !/^[+\d\s().-]+$/.test(phone) || !/^\d{7,15}$/.test(phone.replace(/\D/g,"")) ||
     typeof name!=="string" || name.length>100 || typeof description!=="string" || description.length>2000 ||
     !isLocale(locale) || typeof key!=="string" || !/^[a-f0-9-]{36}$/.test(key))return new Response(null,{status:400});
  database().prepare("INSERT INTO leads(request_key,created,locale,phone,name,description) VALUES(?,?,?,?,?,?) ON CONFLICT(request_key) DO NOTHING")
    .run(key,new Date().toISOString(),locale,phone.trim(),name.trim(),description.trim());
  return Response.json({ok:true});
}