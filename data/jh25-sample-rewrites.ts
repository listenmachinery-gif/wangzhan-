// The supplied JH25 sample files are byte-for-byte identical to these
// existing originals. Keep the JH25 filenames and ALT without redeploying bytes.
const samples = [
  ["aluminum-enclosure-exterior", "stamped-aluminum-enclosure-exterior"],
  ["aluminum-enclosure-interior", "stamped-aluminum-enclosure-interior"],
  ["phosphor-bronze-contact-detail", "phosphor-bronze-contact-detail"],
  ["phosphor-bronze-contact-strips", "phosphor-bronze-contact-strips"],
  ["phosphor-bronze-pin-contacts", "phosphor-bronze-pin-contacts"],
  ["phosphor-bronze-spring-contacts", "phosphor-bronze-spring-contacts"],
] as const;

export const jh25SampleRewrites = samples.map(([source, destination]) => ({
  source: `/images/products/jh25/samples/zyron-jh25-${source}.webp`,
  destination: `/images/products/jh21/samples/zyron-jh21-${destination}.webp`,
}));
