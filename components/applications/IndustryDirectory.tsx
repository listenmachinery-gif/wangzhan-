import type { ApplicationPublicView } from "@/lib/applications/public-view";

import { ApplicationsSearch } from "./ApplicationsSearch";
import { ApplicationsShell, FaqList, SectionHeading, visibleSections } from "./ApplicationsShell";
import styles from "./applications.module.css";

export function IndustryDirectory({ view }: { view: ApplicationPublicView }) {
  const directory = visibleSections(view).find((section) => section.type === "CARD_GRID");
  return (
    <ApplicationsShell view={view}>
      {directory ? (
        <section className={styles.section}>
          <div className={styles.container}>
            <SectionHeading section={directory} />
            <ApplicationsSearch items={directory.items} label="Search industries" placeholder="Search industries or finished products..." />
          </div>
        </section>
      ) : null}
      <FaqList view={view} />
    </ApplicationsShell>
  );
}
