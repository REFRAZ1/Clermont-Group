import { database } from "@/lib/db";
import { phoneLink } from "@/lib/text";
import { saveStatus } from "./actions";
import { adminUrl } from "./sections";
import styles from "./admin.module.css";

const statuses: Record<string, string> = { new: "Нова", active: "У роботі", done: "Опрацьована" };
const pageSize = 30;
const dateFormat = new Intl.DateTimeFormat("uk-UA", {
  dateStyle: "short", timeStyle: "short", timeZone: "Europe/Kyiv",
});

export default function Leads({ requestedPage }: { requestedPage: number }) {
  const db = database();
  const count = Number(db.prepare("SELECT COUNT(*) AS n FROM leads").get()?.n ?? 0);
  const pages = Math.max(1, Math.ceil(count / pageSize));
  const page = Math.min(requestedPage, pages);
  const rows = db.prepare("SELECT * FROM leads ORDER BY id DESC LIMIT ? OFFSET ?")
    .all(pageSize, (page - 1) * pageSize);
  return (
    <section>
      <h2 className={styles.heading}>Заявки <span>{count}</span></h2>
      {!count && <p className={styles.empty}>Нові заявки із сайту з’являться тут.</p>}
      <div className={styles.list}>
        {rows.map(row => (
          <article className={styles.panel} key={String(row.id)}>
            <div className={styles.leadHeader}>
              <a href={phoneLink(String(row.phone))}>{String(row.phone)}</a>
              <span className={styles.badge} data-state={row.status}>{statuses[String(row.status)]}</span>
            </div>
            <small>{dateFormat.format(new Date(String(row.created)))} · {String(row.locale).toUpperCase()}</small>
            {!!row.name && <p className={styles.leadName}>{String(row.name)}</p>}
            {!!row.description && <p className={styles.leadText}>{String(row.description)}</p>}
            <form action={saveStatus} className={styles.statusForm}>
              <input type="hidden" name="id" value={Number(row.id)}/>
              <input type="hidden" name="previous" value={String(row.status)}/>
              <input type="hidden" name="page" value={page}/>
              <label>Статус<select name="status" defaultValue={String(row.status)}>
                {Object.entries(statuses).map(([key, label]) => <option value={key} key={key}>{label}</option>)}
              </select></label>
              <button className={styles.secondary}>Оновити статус</button>
            </form>
          </article>
        ))}
      </div>
      {pages > 1 && <nav className={styles.pager} aria-label="Сторінки заявок">
        {page > 1 && <a href={adminUrl("leads", page - 1)}>← Новіші</a>}
        <span>Сторінка {page} з {pages}</span>
        {page < pages && <a href={adminUrl("leads", page + 1)}>Старіші →</a>}
      </nav>}
    </section>
  );
}
