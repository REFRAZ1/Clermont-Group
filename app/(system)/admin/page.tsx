import { cookies } from "next/headers";
import { Wordmark } from "@/components/SiteLinks";
import { sessionCookie, sessionOwner } from "@/lib/admin-auth";
import { login, logout } from "./actions";
import { adminUrl, readPage, readSection, sections, type AdminSection } from "./sections";
import Leads from "./Leads";
import Settings from "./Settings";
import Portfolio from "./Portfolio";
import Services from "./Services";
import styles from "./admin.module.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Адмінпанель | Клермон Груп", robots: { index: false, follow: false } };
type Query = { message?: string; page?: string; section?: string };

export default async function Admin({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const section = readSection(query.section);
  const page = readPage(query.page);
  const owner = sessionOwner((await cookies()).get(sessionCookie)?.value);
  const notice = typeof query.message === "string" && query.message && (
    <p role="status" className={styles.notice}>{query.message}</p>
  );

  if (!owner) return (
    <main className={styles.login}>
      <Wordmark/>
      <h1>Вхід власника</h1>
      {notice}
      <form action={login}>
        <input type="hidden" name="section" value={section}/>
        <input type="hidden" name="page" value={page}/>
        <label>Логін<input required autoComplete="username" name="login"/></label>
        <label>Пароль<input required type="password" name="password" autoComplete="current-password"/></label>
        <button className={styles.primary}>Увійти</button>
      </form>
    </main>
  );

  return (
    <div className={styles.admin}>
      <header className={styles.topbar}>
        <div className={styles.barInner}>
          <Wordmark/>
          <a href="/uk">На сайт ↗</a>
          <form action={logout}><button className={styles.exit}>Вийти</button></form>
        </div>
      </header>
      <main className={styles.workspace}>
        <h1>Адмінпанель</h1>
        <nav className={styles.tabs} aria-label="Розділи адмінпанелі">
          {(Object.keys(sections) as AdminSection[]).map(key => (
            <a key={key} href={adminUrl(key)} aria-current={key === section ? "page" : undefined}>
              {sections[key]}
            </a>
          ))}
        </nav>
        {notice}
        {section === "leads" && <Leads requestedPage={page}/>}
        {section === "settings" && <Settings/>}
        {section === "services" && <Services/>}
        {section === "portfolio" && <Portfolio/>}
      </main>
    </div>
  );
}
