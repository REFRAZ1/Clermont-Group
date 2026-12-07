import {database} from "@/lib/db";
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 if(!/^[a-f0-9-]{36}$/.test(id)) return new Response(null,{status:404});
 const row=database().prepare("SELECT mime,bytes FROM media WHERE id=?").get(id);
 if(!row)return new Response(null,{status:404});
 return new Response(Buffer.from(row.bytes as Uint8Array),{headers:{"Content-Type":String(row.mime),"Cache-Control":"public,max-age=31536000,immutable","X-Content-Type-Options":"nosniff"}});
}