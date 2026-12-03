import Image from "next/image";
import Link from "next/link";
import styles from "./HomeHeroSection.module.css";

export type HomeHeroContent = {
  eyebrow: string;
  title: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  image: string;
  alt: string;
};

export function HomeHeroSection({ content }: { content: HomeHeroContent }) {
  return (
    <section className={styles.hero}>
      <div className={styles.copy}>
        <p data-page-text="eyebrow" className={styles.eyebrow}>{content.eyebrow}</p>
        <h1 data-page-text="title" className={styles.title}>{content.title}</h1>
        <p data-page-text="description" className={styles.description}>{content.description}</p>
      </div>
      <div className={styles.media}>
        <Image
          src={content.image}
          alt={content.alt}
          fill
          priority
          sizes="100vw"
          className={styles.image}
        />
      </div>
      <div className={styles.action}>
        <Link
          data-page-text="primaryLabel"
          href={content.primaryHref}
          className={styles.button}
        >
          {content.primaryLabel}
        </Link>
      </div>
    </section>
  );
}
