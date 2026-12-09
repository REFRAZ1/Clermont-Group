import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import Navigation, { RequestLink } from "@/components/Navigation";
import { SiteFooter } from "@/components/SiteLinks";
import ProjectPhotos from "@/components/portfolio/ProjectPhotos";
import styles from "@/components/portfolio/portfolio.module.css";
import { siteOrigin } from "@/lib/site-url";
import { portfolioVisibility, publishedProject, settings } from "@/lib/store";
import { demolitionRequestLabel, isLocale, phoneLink } from "@/lib/text";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ locale: string; id: string }> };

const getProject = cache((locale: string, id: string) => {
  if (!isLocale(locale) || !/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(Number(id))) notFound();
  if (!portfolioVisibility().value.visible) notFound();
  return publishedProject(Number(id)) ?? notFound();
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, id } = await params;
  const project = getProject(locale, id);
  const { title, result } = project.texts.uk;
  const url = new URL(`/uk/projects/${id}`, await siteOrigin());
  return {
    title: `${title} | Клермон Груп`,
    description: result,
    alternates: { canonical: url },
    icons: { icon: "/monogram.png" },
    openGraph: {
      title, description: result, url, locale: "uk_UA", siteName: "Клермон Груп",
      images: project.photos.slice(0, 1).map(src => ({ url: new URL(src, url), alt: title }))
    }
  };
}

export default async function ProjectPage({ params }: Props) {
  const { locale, id } = await params;
  const project = getProject(locale, id);
  const { title, place, task, result } = project.texts.uk;
  const { phone, email } = settings().value;
  const tel = phoneLink(phone);
  return (
    <>
      <a className="skip" href="#main">До вмісту</a>
      <Navigation phone={phone} tel={tel} requestLabel={demolitionRequestLabel} showPortfolio/>
      <main id="main" className={`wrap ${styles.detail}`}>
        <a className={styles.back} href="/uk#projects"><span aria-hidden="true">←</span> До портфоліо</a>
        <article className={styles.project}>
          <header className={styles.title}>
            {place && <p className={styles.place}>{place}</p>}
            <h1>{title}</h1>
          </header>
          <div className={styles.description}>
            <section><h2>Завдання</h2><p>{task}</p></section>
            <section><h2>Результат робіт</h2><p>{result}</p></section>
            <RequestLink className={`request ${styles.order}`}>Замовити подібні роботи</RequestLink>
          </div>
          <ProjectPhotos photos={project.photos} title={title}/>
        </article>
      </main>
      <SiteFooter phone={phone} tel={tel} email={email} showPortfolio/>
    </>
  );
}
