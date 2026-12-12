import DocsNav from "./DocsNav";
import DocsPager from "./DocsPager";
import styles from "./DocsNav.module.css";

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DocsNav />
      <div className={styles.shell}>{children}</div>
      <DocsPager />
    </>
  );
}
