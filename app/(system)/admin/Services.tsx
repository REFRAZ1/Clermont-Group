import { servicePath, servicePhoto, type Service, type ServiceGroup } from "@/lib/services";
import { serviceCatalog } from "@/lib/store";
import { saveService, saveServiceGroup } from "./actions";
import styles from "./admin.module.css";

type EditorProps = {
  item?: Service;
  group: ServiceGroup;
  groups: ServiceGroup[];
  position: number;
  revision: number;
};

function ServiceEditor({ item, group, groups, position, revision }: EditorProps) {
  const photo = servicePhoto(group.id, item);
  return (
    <details className={styles.disclosure}>
      <summary>
        {item?.name ?? "Додати послугу"}
        {item && <span className={styles.badge} data-state={item.published ? "done" : "draft"}>
          {item.published ? "Опубліковано" : "Приховано"}
        </span>}
      </summary>
      <form action={saveService} className={styles.editor}>
        <input type="hidden" name="revision" value={revision}/>
        <input type="hidden" name="slug" value={item?.slug ?? ""}/>
        <div className={styles.fields}>
          <label>Назва у списку<input name="name" defaultValue={item?.name} required maxLength={3000}/></label>
          <label>Заголовок сторінки<input name="title" defaultValue={item?.title} required maxLength={3000}/></label>
          <label>Група<select name="group" defaultValue={group.id}>
            {groups.map(option => <option value={option.id} key={option.id}>{option.name}</option>)}
          </select></label>
          <label>Позиція у групі<input type="number" name="position" min={1} defaultValue={position} required/></label>
        </div>
        <label>Короткий опис<textarea name="summary" defaultValue={item?.summary} rows={3} maxLength={3000} required/></label>
        <label>Що входить у роботи<textarea name="scope" defaultValue={item?.scope} rows={4} maxLength={8000} required/></label>
        <label>Що підготувати для оцінки<textarea name="brief" defaultValue={item?.brief} rows={4} maxLength={8000} required/></label>
        <div className={styles.photos}>
          <img src={photo.src} alt={photo.alt} loading="lazy" width={102} height={72}/>
          <label>Фото сторінки послуги
            <input type="file" name="image" accept="image/jpeg,image/png,image/webp"/>
            <small>{item?.image ? "Зараз показується власне фото." : "Зараз показується фото групи."} JPEG, PNG або WebP до 5 МБ.</small>
          </label>
        </div>
        {item?.image && <label className={styles.check}>
          <input type="checkbox" name="useGroupPhoto"/> Повернути фото групи
        </label>}
        <label className={styles.check}><input type="checkbox" name="published" defaultChecked={item?.published}/> Показувати на сайті</label>
        {item?.published && <a href={servicePath(item.slug)}>Переглянути сторінку послуги ↗</a>}
        <button className={styles.primary}>Зберегти послугу</button>
      </form>
    </details>
  );
}

export default function Services() {
  const { value: { groups }, revision } = serviceCatalog();
  return (
    <section>
      <h2 className={styles.heading}>Послуги з демонтажу</h2>
      {groups.map(group => <section key={group.id} className={styles.serviceGroup}>
        <h3>{group.name}</h3>
        <div className={styles.list}>
          <details className={styles.disclosure}>
            <summary>Редагувати групу</summary>
            <form action={saveServiceGroup} className={styles.editor}>
              <input type="hidden" name="revision" value={revision}/>
              <input type="hidden" name="group" value={group.id}/>
              <label>Назва групи<input name="name" defaultValue={group.name} required maxLength={3000}/></label>
              <label>Опис на головній<textarea name="description" defaultValue={group.description} rows={3} required maxLength={3000}/></label>
              <button className={styles.primary}>Зберегти групу</button>
            </form>
          </details>
          {group.items.map((item, i) => <ServiceEditor key={item.slug} item={item} group={group}
            groups={groups} position={i+1} revision={revision}/>)}
          <ServiceEditor groups={groups} group={group} position={group.items.length+1} revision={revision}/>
        </div>
      </section>)}
    </section>
  );
}
