import type { ApplicationPublicView } from "@/lib/applications/public-view";

import { ApplicationsSearch } from "./ApplicationsSearch";
import { ApplicationsShell, FaqList, SectionHeading, visibleSections } from "./ApplicationsShell";
import styles from "./applications.module.css";

export function ProcessExplorer({ view }: { view: ApplicationPublicView }) {
  const catalog = visibleSections(view).find((section) => section.type === "CARD_GRID");
  return (
    <ApplicationsShell view={view}>
      {catalog ? <section className={styles.section}><div className={styles.container}><SectionHeading section={catalog} /><ApplicationsSearch items={catalog.items} label="Search manufacturing processes" placeholder="Search cutting, bending, forming or joining..." /></div></section> : null}
      <FaqList view={view} />
    </ApplicationsShell>
  );
}
