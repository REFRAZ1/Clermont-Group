import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import Navigation, { RequestLink } from "@/components/Navigation";
import { SiteFooter } from "@/components/SiteLinks";
import { servicePath, servicePhoto } from "@/lib/services";
import { siteOrigin } from "@/lib/site-url";
import { portfolioVisibility, publicServiceGroups, settings } from "@/lib/store";
import { demolitionRequestLabel, isLocale, phoneLink } from "@/lib/text";
import styles from "./service.module.css";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ locale: string; slug: string }> };

const findService = cache((locale: string, slug: string) => {
  if (!isLocale(locale)) notFound();
  for (const group of publicServiceGroups()) {
    const item = group.items.find(service => service.slug === slug);
    if (item) return { group, item };
  }
  notFound();
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const { item, group } = findService(locale, slug);
  const url = new URL(servicePath(slug), await siteOrigin());
  const photo = servicePhoto(group.id, item);
  const title = `${item.title} | Клермон Груп`;
  return {
    title, description: item.summary, alternates: { canonical: url }, icons: { icon: "/monogram.png" },
    openGraph: {
      title, description: item.summary, url, locale: "uk_UA", siteName: "Клермон Груп",
      images: [{ url: new URL(photo.src, url), alt: photo.alt }],
    },
  };
}

export default async function ServicePage({ params }: Props) {
  const { locale, slug } = await params;
  const { item, group } = findService(locale, slug);
  const { phone, email } = settings().value;
  const tel = phoneLink(phone);
  const showPortfolio = portfolioVisibility().value.visible;
  const photo = servicePhoto(group.id, item);
  return (
    <>
      <a className="skip" href="#main">До вмісту</a>
      <Navigation phone={phone} tel={tel} requestLabel={demolitionRequestLabel} showPortfolio={showPortfolio}/>
      <main id="main" className={`wrap ${styles.page}`}>
        <a className={styles.back} href="/uk#services"><span aria-hidden="true">←</span> Усі послуги</a>
        <article>
          <header className={styles.hero}>
            <div className={styles.intro}>
              <p className={styles.group}>{group.name}</p>
              <h1>{item.title}</h1>
              <p className={styles.summary}>{item.summary}</p>
            </div>
            <img src={photo.src} width={640} height={430} alt={photo.alt}/>
          </header>
          <div className={styles.details}>
            <section><h2>Що входить у роботи</h2><p>{item.scope}</p></section>
            <section className={styles.brief}>
              <h2>Що підготувати для оцінки</h2><p>{item.brief}</p>
              <RequestLink>Обговорити вартість</RequestLink>
            </section>
          </div>
        </article>
      </main>
      <SiteFooter phone={phone} tel={tel} email={email} showPortfolio={showPortfolio}/>
    </>
  );
}
