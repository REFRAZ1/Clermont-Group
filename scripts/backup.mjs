import path from "node:path";
import {database,dataDir} from "../lib/db.ts";
const dest=path.resolve(process.argv[2] || path.join(dataDir,"backup-"+Date.now()+".sqlite"));
database().prepare("VACUUM INTO ?").run(dest);
console.log(dest);
