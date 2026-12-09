import Image from "next/image";
import Link from "next/link";

export type HomeHeroContent = {
  eyebrow: string;
  title: string;
  description: string;
  primaryLabel: string;
  primaryHref: string;
  image: string;
  alt: string;
};

const roboticBendingHeroImage = "/_optimized/images/home/zyron-cnc-press-brake-robotic-bending-system.webp";
const previousDefaultHeroImages = new Set([
  "/_optimized/images/products/press-brake.webp",
  "/_optimized/images/products/press-brake.webp",
  "/api/media/cmx7ca0bi000008jtp644v4mn",
]);

export function HomeHeroSection({ content }: { content: HomeHeroContent }) {
  const image = previousDefaultHeroImages.has(content.image) ? roboticBendingHeroImage : content.image;

  return (
    <section className="relative isolate overflow-hidden bg-[#050607] text-white">
      <div
        data-home-hero-stage
        className="relative mx-auto aspect-[4/3] min-h-[760px] w-full max-w-[1920px] overflow-hidden bg-[#050607] sm:min-h-[820px] lg:min-h-0"
      >
        <div
          data-home-hero-title-zone
          className="absolute inset-x-0 top-0 z-10 flex flex-col items-center px-5 pt-8 text-center sm:px-8 sm:pt-10 lg:pt-[clamp(3rem,4.6vw,5.5rem)]"
        >
          <p data-page-text="eyebrow" className="text-xs font-semibold uppercase tracking-[0.2em] text-[#80C900] sm:text-sm">
            {content.eyebrow}
          </p>
          <h1 data-page-text="title" className="mt-3 max-w-5xl text-4xl font-semibold leading-[1.02] tracking-[-0.03em] sm:mt-4 sm:text-6xl lg:text-7xl">
            {content.title}
          </h1>
          <p data-page-text="description" className="mt-4 max-w-3xl text-sm leading-6 text-white/80 sm:text-base sm:leading-7 lg:mt-5 lg:text-lg lg:leading-8">
            {content.description}
          </p>
        </div>

        <div data-home-hero-media-zone className="absolute inset-0">
          <Image
            src={image}
            alt={content.alt}
            fill
            priority
            sizes="100vw"
            className="object-contain object-center"
          />
        </div>

        <div
          data-home-hero-action-zone
          className="absolute inset-x-0 bottom-0 z-10 flex justify-center px-5 pb-9 sm:px-8 sm:pb-12 lg:pb-[clamp(3rem,5.2vw,6.25rem)]"
        >
          <Link
            data-page-text="primaryLabel"
            href={content.primaryHref}
            className="inline-flex min-h-12 items-center justify-center rounded-sm bg-[#80C900] px-7 py-3 text-sm font-semibold text-[#11160C] transition-colors hover:bg-[#92DC14] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#80C900]"
          >
            {content.primaryLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
