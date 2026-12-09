import { groupPhotos, servicePath } from "@/lib/services";
import { publicServiceGroups } from "@/lib/store";
import { RequestLink } from "@/components/Navigation";

export default function DemolitionSections() {
  const groups = publicServiceGroups();
  return (
    <section id="services" className="service-band"><div className="wrap">
      <h2>Послуги з демонтажу</h2>
      {groups.length ? <div className="service-grid">
        {groups.map(group => <article className="service-card" key={group.id}>
          <img loading="lazy" src={`/services/${group.id}.webp`} alt={groupPhotos[group.id]} width="640" height="430"/>
          <div>
            <h3>{group.name}</h3><p>{group.description}</p>
            <ul>{group.items.map(item => <li key={item.slug}>
              <a href={servicePath(item.slug)}>{item.name}<span aria-hidden="true">→</span></a>
            </li>)}</ul>
          </div>
        </article>)}
      </div> : <RequestLink className="text-link">Обговорити потрібні роботи</RequestLink>}
    </div></section>
  );
}
