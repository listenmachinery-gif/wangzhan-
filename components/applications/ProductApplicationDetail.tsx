import type { ApplicationPublicView } from "@/lib/applications/public-view";

import { ApplicationsShell, ApplicationCardGrid, FaqList, MembershipRoutes, SectionHeading, VerifiedEquipment, visibleSections } from "./ApplicationsShell";
import styles from "./applications.module.css";

export function ProductApplicationDetail({ view }: { view: ApplicationPublicView }) {
  const sections = visibleSections(view);
  const supporting = sections.filter((section) => section.type !== "PROCESS_ROUTE");
  return (
    <ApplicationsShell view={view}>
      {supporting.map((section, index) => (
        <section className={`${styles.section} ${index % 2 ? styles.sectionSoft : ""}`} key={section.id}>
          <div className={styles.container}>
            <SectionHeading section={section} />
            {section.items.length > 0 ? <ApplicationCardGrid items={section.items} /> : <p className={styles.prose}>{section.description || view.document.intro}</p>}
          </div>
        </section>
      ))}
      <section className={`${styles.section} ${styles.sectionSoft}`} aria-labelledby="product-route-title">
        <div className={styles.container}>
          <div className={styles.sectionHeading}><div><p className={styles.sectionEyebrow}>Part to Process</p><h2 id="product-route-title">Ordered Manufacturing Route</h2></div></div>
          <MembershipRoutes memberships={view.memberships} />
        </div>
      </section>
      <section className={styles.section} aria-labelledby="verified-machines-title">
        <div className={styles.container}>
          <div className={styles.sectionHeading}><div><p className={styles.sectionEyebrow}>Machine Relationship</p><h2 id="verified-machines-title">Verified Catalogue Equipment</h2></div></div>
          <VerifiedEquipment view={view} />
        </div>
      </section>
      <FaqList view={view} />
    </ApplicationsShell>
  );
}
