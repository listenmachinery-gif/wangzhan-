import type { ApplicationPublicView } from "@/lib/applications/public-view";

import { ApplicationsShell, ApplicationCardGrid, EngineeringNotice, FaqList, MembershipRoutes, SectionHeading, VerifiedEquipment, visibleSections } from "./ApplicationsShell";
import styles from "./applications.module.css";

export function IndustryDetail({ view }: { view: ApplicationPublicView }) {
  const sections = visibleSections(view);
  const grids = sections.filter((section) => ["CARD_GRID", "PRODUCT_GRID", "MATERIALS", "RELATED_LINKS"].includes(section.type));
  return (
    <ApplicationsShell view={view}>
      <section className={styles.section}>
        <div className={styles.container}>
          <div className={styles.twoColumn}>
            <div><p className={styles.sectionEyebrow}>Industry Overview</p><h2>{view.document.subtitle}</h2><p className={styles.prose}>{view.document.intro}</p></div>
            <EngineeringNotice />
          </div>
        </div>
      </section>
      {grids.map((section, index) => <section className={`${styles.section} ${index % 2 === 0 ? styles.sectionSoft : ""}`} key={section.id}><div className={styles.container}><SectionHeading section={section} /><ApplicationCardGrid items={section.items} /></div></section>)}
      {view.memberships.length > 0 ? <section className={styles.section}><div className={styles.container}><div className={styles.sectionHeading}><div><p className={styles.sectionEyebrow}>Product to Process</p><h2>Manufacturing Routes</h2></div></div><MembershipRoutes memberships={view.memberships} /></div></section> : null}
      {view.verifiedEquipment.length > 0 ? <section className={`${styles.section} ${styles.sectionSoft}`}><div className={styles.container}><div className={styles.sectionHeading}><div><p className={styles.sectionEyebrow}>Catalogue Relationship</p><h2>Verified ZYRON Equipment</h2></div></div><VerifiedEquipment view={view} /></div></section> : null}
      <FaqList view={view} />
    </ApplicationsShell>
  );
}
