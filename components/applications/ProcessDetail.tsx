import type { ApplicationPublicView } from "@/lib/applications/public-view";

import { ApplicationsShell, ApplicationCardGrid, FaqList, MembershipRoutes, SectionHeading, VerifiedEquipment, visibleSections } from "./ApplicationsShell";
import styles from "./applications.module.css";

export function ProcessDetail({ view }: { view: ApplicationPublicView }) {
  const sections = visibleSections(view);
  return (
    <ApplicationsShell view={view}>
      {sections.map((section, index) => <section className={`${styles.section} ${index % 2 ? styles.sectionSoft : ""}`} key={section.id}><div className={styles.container}><SectionHeading section={section} />{section.items.length > 0 ? <ApplicationCardGrid items={section.items} /> : <p className={styles.prose}>{section.description}</p>}</div></section>)}
      {view.memberships.length > 0 ? <section className={`${styles.section} ${styles.sectionSoft}`}><div className={styles.container}><div className={styles.sectionHeading}><div><p className={styles.sectionEyebrow}>Related Applications</p><h2>Finished Products & Routes</h2></div></div><MembershipRoutes memberships={view.memberships} /></div></section> : null}
      <section className={styles.section}><div className={styles.container}><div className={styles.sectionHeading}><div><p className={styles.sectionEyebrow}>Catalogue Relationship</p><h2>Verified Recommended Machines</h2></div></div><VerifiedEquipment view={view} /></div></section>
      <FaqList view={view} />
    </ApplicationsShell>
  );
}
