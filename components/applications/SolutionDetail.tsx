import type { ApplicationContentSection } from "@/lib/applications/content-schema";
import type { ApplicationPublicView } from "@/lib/applications/public-view";

import { ApplicationsShell, EngineeringNotice, FaqList, SectionHeading, VerifiedEquipment, visibleSections } from "./ApplicationsShell";
import styles from "./applications.module.css";

function Stations({ section }: { section: ApplicationContentSection }) {
  return (
    <ol className={styles.stationGrid} aria-label="Process flow stations">
      {section.items.map((item, index) => <li className={styles.station} key={item.id}><span className={styles.stationNumber}>{String(index + 1).padStart(2, "0")}</span><h3>{item.title}</h3><p>{item.description}</p></li>)}
    </ol>
  );
}

export function SolutionDetail({ view }: { view: ApplicationPublicView }) {
  const sections = visibleSections(view);
  return (
    <ApplicationsShell view={view}>
      <section className={styles.section}><div className={styles.container}><div className={styles.sectionHeading}><div><p className={styles.sectionEyebrow}>Solution Overview</p><h2>{view.document.subtitle}</h2></div></div><p className={styles.prose}>{view.document.intro}</p><EngineeringNotice solution /></div></section>
      {sections.map((section, index) => <section className={`${styles.section} ${index % 2 === 0 ? styles.sectionSoft : ""}`} key={section.id}><div className={styles.container}><SectionHeading section={section} />{section.type === "PROCESS_ROUTE" ? <Stations section={section} /> : <p className={styles.prose}>{section.description}</p>}</div></section>)}
      <section className={styles.section}><div className={styles.container}><div className={styles.sectionHeading}><div><p className={styles.sectionEyebrow}>Catalogue Relationship</p><h2>Verified Machine Families</h2></div></div><VerifiedEquipment view={view} /></div></section>
      <FaqList view={view} />
    </ApplicationsShell>
  );
}
