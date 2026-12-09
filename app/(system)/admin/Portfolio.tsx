import { portfolioVisibility, projects } from "@/lib/store";
import { locales, type ProjectCase } from "@/lib/text";
import { saveCase, savePortfolioVisibility } from "./actions";
import styles from "./admin.module.css";

const fields = [["title", "Назва роботи"], ["place", "Місце"], ["task", "Завдання"], ["result", "Результат"]] as const;

function ProjectEditor({ item }: { item?: ProjectCase }) {
  // The browser can toggle the native open attribute before React hydrates.
  return (
    <details className={styles.disclosure} suppressHydrationWarning>
      <summary>
        {item ? <>
          {item.photos[0] && <img className={styles.cover} src={item.photos[0]} alt="" loading="lazy"/>}
          <span className={styles.projectTitle}>{item.texts.uk.title || "Робота " + item.id}</span>
          <span className={styles.badge} data-state={item.published ? "done" : "draft"}>
            {item.published ? "Опубліковано" : "Чернетка"}
          </span>
        </> : "Додати роботу"}
      </summary>
      <form action={saveCase} className={styles.editor}>
        <input type="hidden" name="id" value={item?.id ?? 0}/>
        <input type="hidden" name="revision" value={item?.revision ?? 0}/>
        {locales.map(locale => <div key={locale} className={styles.fields}>
          {fields.map(([key, label]) => <label key={key} className={key === "task" || key === "result" ? styles.full : undefined}>
            {label}<textarea name={locale + "-" + key} rows={key === "task" || key === "result" ? 3 : 1}
              maxLength={3000} defaultValue={item?.texts[locale][key] ?? ""}/>
          </label>)}
        </div>)}
        {!!item?.photos.length && <div className={styles.photos}>{item.photos.map((src, i) => (
          <label key={src}><img src={src} alt={`Фото роботи ${i + 1}`}/><span><input type="checkbox" name="remove" value={src}/> Прибрати</span></label>
        ))}</div>}
        <label>Додати фото<input name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple/>
          <small>Перше фото — обкладинка. До 6 фото у форматі JPEG, PNG або WebP, до 5 МБ кожне й до 10 МБ за одне збереження.</small>
        </label>
        <label className={styles.check}><input type="checkbox" name="published" defaultChecked={!!item?.published}/> Опублікувати на сайті</label>
        <button className={styles.primary}>Зберегти роботу</button>
      </form>
    </details>
  );
}

export default function Portfolio() {
  const work = projects(false);
  const { value: { visible }, revision } = portfolioVisibility();
  return (
    <section>
      <h2 className={styles.heading}>Портфоліо <span>{work.length}</span></h2>
      <div className={styles.list}>
        <form action={savePortfolioVisibility} className={`${styles.panel} ${styles.visibility}`}>
          <span>Розділ на сайті <strong>{visible ? "видимий" : "прихований"}</strong></span>
          <input type="hidden" name="revision" value={revision}/>
          <button className={styles.secondary} name="visible" value={String(!visible)}>
            {visible ? "Приховати портфоліо" : "Показати портфоліо"}
          </button>
        </form>
        <ProjectEditor/>
        {work.map(item => <ProjectEditor item={item} key={item.id}/>)}
      </div>
    </section>
  );
}
