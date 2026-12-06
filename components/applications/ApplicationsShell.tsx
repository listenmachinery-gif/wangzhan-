import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ChevronRight } from "lucide-react";

import type { ApplicationContentSection } from "@/lib/applications/content-schema";
import type { ApplicationPublicMembership, ApplicationPublicView } from "@/lib/applications/public-view";

import { ApplicationHero } from "./ApplicationHero";
import styles from "./applications.module.css";

export function visibleSections(view: ApplicationPublicView) {
  const source = view.sections.length > 0 ? view.sections : view.document.sections;
  return source.filter((section) => section.visible).sort((a, b) => a.order - b.order);
}

export function ApplicationsShell({ view, children }: { view: ApplicationPublicView; children: ReactNode }) {
  return (
    <main className={styles.root}>
      <div className={styles.container}>
        <nav aria-label="Breadcrumb" className={styles.breadcrumbs}>
          {view.breadcrumbs.map((item, index) => (
            <span key={`${item.href}-${index}`}>
              {index > 0 ? <span className={styles.breadcrumbSeparator} aria-hidden="true">/</span> : null}{" "}
              {index === view.breadcrumbs.length - 1 ? <span aria-current="page">{item.name}</span> : <Link href={item.href}>{item.name}</Link>}
            </span>
          ))}
        </nav>
      </div>
      <ApplicationHero view={view} />
      {children}
      <section className={styles.cta} aria-labelledby="applications-cta-title">
        <div className={`${styles.container} ${styles.ctaInner}`}>
          <div>
            <h2 id="applications-cta-title">{view.document.cta.title}</h2>
            <p>{view.document.cta.description}</p>
          </div>
          <Link className={styles.primaryButton} href={view.document.cta.primary.href}>
            {view.document.cta.primary.label}<ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}

export function SectionHeading({ section }: { section: ApplicationContentSection }) {
  return (
    <div className={styles.sectionHeading}>
      <div>
        {section.eyebrow ? <p className={styles.sectionEyebrow}>{section.eyebrow}</p> : null}
        <h2>{section.title}</h2>
      </div>
      {section.description ? <p>{section.description}</p> : null}
    </div>
  );
}

export function ApplicationCardGrid({ items }: { items: ApplicationContentSection["items"] }) {
  return (
    <div className={styles.cardGrid}>
      {items.map((item) => {
        const body = (
          <>
            {item.imageSrc ? (
              <div className={styles.cardImage}>
                <Image src={item.imageSrc} alt={item.imageAlt || item.title} fill sizes="(max-width: 680px) 100vw, (max-width: 1024px) 50vw, 33vw" />
              </div>
            ) : null}
            <div className={styles.cardBody}>
              <h3>{item.title}</h3>
              {item.description ? <p>{item.description}</p> : null}
              {item.href ? <span className={styles.cardLink}>{item.label || "Explore"}<ArrowRight aria-hidden="true" size={16} /></span> : null}
            </div>
          </>
        );
        return item.href ? <Link className={styles.card} href={item.href} key={item.id}>{body}</Link> : <article className={styles.card} key={item.id}>{body}</article>;
      })}
    </div>
  );
}

export function MembershipRoutes({ memberships }: { memberships: ApplicationPublicMembership[] }) {
  return (
    <div>
      {memberships.map((membership) => (
        <article className={styles.membership} key={membership.id}>
          <h3>{membership.sourceNameEn}</h3>
          <p className={styles.membershipMeta}>{membership.industry.nameEn}{membership.material ? ` · ${membership.material}` : ""}</p>
          <ol className={styles.routeList} aria-label={`Manufacturing route for ${membership.sourceNameEn}`}>
            {[...membership.steps].sort((a, b) => a.stageOrder - b.stageOrder || a.alternativeOption - b.alternativeOption).map((step) => (
              <li className={styles.routeStep} key={step.id}>
                <span className={styles.routeNumber}>{String(step.stageOrder).padStart(2, "0")}</span>
                <div><h3>{step.name}</h3>{step.description ? <p>{step.description}</p> : null}</div>
              </li>
            ))}
          </ol>
        </article>
      ))}
    </div>
  );
}

export function VerifiedEquipment({ view }: { view: ApplicationPublicView }) {
  return (
    <div>
      <div className={styles.equipmentGrid}>
        {view.verifiedEquipment.map((machine) => (
          <Link className={styles.equipmentCard} href={machine.catalogHref!} key={machine.id}>
            <span className={styles.verifiedDot}><Check aria-hidden="true" size={18} /></span>
            <span>
              <strong>{machine.catalogProductName}</strong>
              <span>{machine.catalogModelName ? `${machine.catalogModelName} · ` : ""}{machine.name}</span>
            </span>
            <ChevronRight aria-hidden="true" size={18} />
          </Link>
        ))}
      </div>
      <EngineeringNotice />
    </div>
  );
}

export function EngineeringNotice({ solution = false }: { solution?: boolean }) {
  return (
    <p className={styles.notice}>
      {solution ? "This solution is illustrative and requires engineering review before equipment selection or production planning. " : "Equipment relationships require engineering review. "}
      Unverified candidates are not presented as ZYRON sold models.
    </p>
  );
}

export function FaqList({ view }: { view: ApplicationPublicView }) {
  if (view.faqs.length === 0) return null;
  return (
    <section className={`${styles.section} ${styles.sectionSoft}`} aria-labelledby="applications-faq-title">
      <div className={styles.container}>
        <div className={styles.sectionHeading}><div><p className={styles.sectionEyebrow}>Knowledge</p><h2 id="applications-faq-title">Frequently Asked Questions</h2></div></div>
        <div className={styles.faqList}>
          {view.faqs.map((faq, index) => <details key={faq.id} open={index === 0}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}
        </div>
      </div>
    </section>
  );
}
