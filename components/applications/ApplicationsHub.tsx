import { ApplicationsShell, ApplicationCardGrid, FaqList, SectionHeading, visibleSections } from "./ApplicationsShell";
import type { ApplicationPublicView } from "@/lib/applications/public-view";
import styles from "./applications.module.css";

export function ApplicationsHub({ view }: { view: ApplicationPublicView }) {
  const sections = visibleSections(view);
  return (
    <ApplicationsShell view={view}>
      {sections.map((section, index) => {
        if (section.type === "STAT_STRIP") {
          return (
            <section className={styles.sectionSoft} key={section.id} aria-label={section.title}>
              <div className={styles.container}>
                <div className={styles.statGrid}>{section.items.map((item) => {
                  const [number, ...label] = item.title.split(" ");
                  return <div className={styles.stat} key={item.id}><strong>{number}</strong><span>{label.join(" ")}</span></div>;
                })}</div>
              </div>
            </section>
          );
        }
        return (
          <section className={`${styles.section} ${index % 2 ? styles.sectionSoft : ""}`} key={section.id}>
            <div className={styles.container}><SectionHeading section={section} /><ApplicationCardGrid items={section.items} /></div>
          </section>
        );
      })}
      <FaqList view={view} />
    </ApplicationsShell>
  );
}
