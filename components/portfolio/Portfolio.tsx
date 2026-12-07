import Image from "next/image";
import Link from "next/link";
import { RequestLink } from "@/components/Navigation";
import type { ProjectCase } from "@/lib/text";
import styles from "./portfolio.module.css";

export default function Portfolio({ work }: { work: ProjectCase[] }) {
  return (
    <section id="projects" className={`wrap ${styles.portfolio}`} aria-labelledby="portfolio-title">
      <h2 id="portfolio-title">Портфоліо робіт</h2>
      {work.length > 0 ? (
        <ul className={styles.grid}>
          {work.map(({ id, photos, texts }) => (
            <li key={id}>
              <Link className={styles.card} href={`/uk/projects/${id}`}>
                <div className={styles.cover}>
                  {photos[0] ? (
                    <Image src={photos[0]} alt="" fill
                      sizes="(min-width: 1660px) 360px, (min-width: 1100px) 22vw, (min-width: 800px) 30vw, (min-width: 540px) 46vw, 95vw"/>
                  ) : <img className={styles.placeholder} src="/monogram.png" alt=""/>}
                </div>
                <div className={styles.caption}>
                  <span className={styles.arrow} aria-hidden="true">↗</span>
                  <h3>{texts.uk.title}</h3>
                  {texts.uk.place && <p className={styles.place}>{texts.uk.place}</p>}
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className={styles.empty}>
          <p>Готуємо до публікації фото виконаних робіт. Якщо вас цікавить об’єкт, подібний до вашого, опишіть його під час звернення.</p>
          <RequestLink className="text-link">Запитати про схожий об’єкт</RequestLink>
        </div>
      )}
    </section>
  );
}
