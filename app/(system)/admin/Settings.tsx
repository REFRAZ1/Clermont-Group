import { pageContent, settings } from "@/lib/store";
import { contentKeys, locales } from "@/lib/text";
import { saveSettings, saveText } from "./actions";
import styles from "./admin.module.css";

const fieldGroups = [
  { title: "Техніка", fields: [["model", "Модель"], ["boom", "Довжина основної стріли, м"]] },
  { title: "Контакти", fields: [["phone", "Телефон"], ["email", "Пошта"], ["telegram", "Telegram"], ["viber", "Viber"], ["whatsapp", "WhatsApp"]] },
  { title: "Карта", fields: [["lat", "Широта"], ["lon", "Довгота"]] },
] as const;

const labels = {
  intro: "Короткий опис на першому екрані", about: "Про компанію", extraBooms: "Додаткові стріли",
  attachments: "Навісне обладнання й техніка", mapCaption: "Орієнтир під контактами", heroAlt: "Опис головного фото",
  group1: "Перша група", items1: "Послуги першої групи", group2: "Друга група", items2: "Послуги другої групи",
  group3: "Третя група", items3: "Послуги третьої групи",
};

export default function Settings() {
  const shared = settings();
  return (
    <section>
      <h2 className={styles.heading}>Налаштування сайту</h2>
      <div className={styles.list}>
        <details className={styles.disclosure}>
          <summary>Техніка, фото й контакти</summary>
          <form action={saveSettings} className={styles.editor}>
            <input type="hidden" name="revision" value={shared.revision}/>
            {fieldGroups.map(group => (
              <fieldset key={group.title}>
                <legend>{group.title}</legend>
                <div className={styles.fields}>{group.fields.map(([key, label]) => (
                  <label key={key}>{label}<input name={key} defaultValue={shared.value[key]}/></label>
                ))}</div>
              </fieldset>
            ))}
            <label>Нове головне фото (до 5 МБ)<input type="file" name="image" accept="image/png,image/jpeg,image/webp"/></label>
            <button className={styles.primary}>Зберегти налаштування</button>
          </form>
        </details>
        {locales.map(locale => {
          const content = pageContent(locale);
          return (
            <details className={styles.disclosure} key={locale}>
              <summary>Тексти й послуги</summary>
              <form action={saveText} className={styles.editor}>
                <input type="hidden" name="revision" value={content.revision}/>
                <input type="hidden" name="locale" value={locale}/>
                {contentKeys.map(key => <label key={key}>
                  {labels[key]} {key.startsWith("items") && "(кожна з нового рядка)"}
                  <textarea name={key} rows={key.startsWith("items") ? 5 : 2} defaultValue={content.value[key]} required maxLength={3000}/>
                </label>)}
                <button className={styles.primary}>Зберегти тексти</button>
              </form>
            </details>
          );
        })}
      </div>
    </section>
  );
}
