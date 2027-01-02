import { initializeQc11kEditorial } from "./qc11k-editorial";
import { materializeWs } from "./ws-content";
import { WS_SLUG } from "./ws-specs";
import { materializeQws } from "./qws-content";
import { QWS_SLUG } from "./qws-specs";
import { materializeDws } from "./dws-content";
import { DWS_SLUG } from "./dws-specs";
import { materializeHws } from "./hws-content";
import { HWS_SLUG } from "./hws-specs";
import { ENERGY_SHEAR_NAME, ENERGY_SHEAR_SLUG, ENERGY_SHEAR_TITLE, energyCopy, energyDescription, energyShearModels } from "./q11g-energy";
import { capacityNote, qc11kDescription, qc11kFaq, qc11kPageData, QC11K_NAME, QC11K_SLUG, QC11K_TITLE } from "./qc11k";
import { qc12yDescription, qc12yFaq, qc12yPageData, QC12Y_NAME, QC12Y_SLUG, QC12Y_TITLE } from "./qc12y";
import { WC67K_SLUG, WC67Y_SLUG } from "./worktable-brake-specs";
import { materializeWC67Y } from "./wc67y-content";
import { materializeWC67K } from "./wc67k-content";
import { WE67K_SLUG, materializeWE67K } from "./we67k";
import { FOOT_SHEAR_SLUG, materializeFootShear } from "./q11-foot";
import { materializeSmallShear } from "./q11g-small";
import { SMALL_ELECTRIC_PRODUCT_DATA_SLUG } from "@/lib/products/public-product-url";
import type { PageDocument } from "@/lib/page-builder/schema";
import { productDetailPageContentSchema, type ProductDetailPageContent } from "./schema";

export function isPremiumShear(slug: string) {
  return slug === WS_SLUG || slug === QWS_SLUG || slug === DWS_SLUG || slug === HWS_SLUG || slug === WC67Y_SLUG || slug === WC67K_SLUG || slug === WE67K_SLUG || slug === QC11K_SLUG || slug === QC12Y_SLUG || slug === ENERGY_SHEAR_SLUG || slug === SMALL_ELECTRIC_PRODUCT_DATA_SLUG || slug === FOOT_SHEAR_SLUG;
}

export function materializePremiumShearDocument(document: PageDocument): PageDocument {
  return { ...document, nodes: document.nodes.map((node) => {
    if (node.type !== "PRODUCT_DETAIL_PAGE") return node;
    const parsed = productDetailPageContentSchema.safeParse(node.content);
    return parsed.success && isPremiumShear(parsed.data.slug)
      ? { ...node, content: materializePremiumShear(parsed.data) }
      : node;
  }) };
}

export function materializePremiumShear(content: ProductDetailPageContent): ProductDetailPageContent {
  const page = materializeBaseShear(content);
  return page.slug === QC11K_SLUG ? initializeQc11kEditorial(page) : page;
}

function materializeBaseShear(content: ProductDetailPageContent): ProductDetailPageContent {
  if (content.slug === WS_SLUG) return materializeWs(content);
  if (!isPremiumShear(content.slug) || content.premiumShear) return content;
  if (content.slug === QWS_SLUG) return materializeQws(content);
  if (content.slug === DWS_SLUG) return materializeDws(content);
  if (content.slug === HWS_SLUG) return materializeHws(content);
  if (content.slug === WC67Y_SLUG) return materializeWC67Y(content);
  if (content.slug === WC67K_SLUG) return materializeWC67K(content);
  if (content.slug === WE67K_SLUG) return materializeWE67K(content);
  if (content.slug === FOOT_SHEAR_SLUG) return materializeFootShear(content);
  if (content.slug === SMALL_ELECTRIC_PRODUCT_DATA_SLUG) return materializeSmallShear(content);
  const sections = content.sections;
  const electric = content.slug === ENERGY_SHEAR_SLUG;
  const swing = content.slug === QC12Y_SLUG;
  const data = electric ? {
    ...energyCopy, models: energyShearModels(sections["technical-specifications"]),
    views: [
      content.hero.image === energyCopy.hero[0].src ? energyCopy.hero[0] : { ...energyCopy.hero[0], src: content.hero.image, alt: content.hero.imageAlt },
      sections.overview.image.src === energyCopy.hero[1].src ? energyCopy.hero[1] : { ...energyCopy.hero[1], src: sections.overview.image.src, alt: sections.overview.image.alt },
    ],
  } : swing ? qc12yPageData(content) : qc11kPageData(content);
  const count = data.models.length;
  const name = electric ? ENERGY_SHEAR_NAME : swing ? QC12Y_NAME : QC11K_NAME;
  const family = electric ? "Q11G" : swing ? "QC12Y" : "QC11K";
  const faq = electric ? energyCopy.faq : swing ? qc12yFaq(data.models.filter((row) => "strokeRate" in row)) : qc11kFaq(data.models.filter((row) => "stroke" in row));
  const head = (eyebrow: string, title: string, description = "") => ({ eyebrow, title, description });
  const copyPhoto = (item: { src: string; alt: string }) => ({ image: item.src, imageAlt: item.alt });
  const matchedOptions = data.options.map((item) => {
    const existing = sections["optional-configurations"].items.find((entry) => entry.image === item.src);
    return { id: item.key, ...copyPhoto(item), title: item.title, description: item.description, compatibleModels: existing?.compatibleModels ?? [], availability: existing?.availability ?? "optional" as const };
  });
  const remainingOptions = sections["optional-configurations"].items
    .filter((entry) => !matchedOptions.some((item) => item.image === entry.image || item.id === entry.id))
    .map((entry) => ({ ...entry, premiumHidden: true }));

  return {
    ...content, premiumShear: true,
    hero: { ...content.hero, ...copyPhoto(data.views[0]), title: name, eyebrow: `${family} SERIES`,
      tagline: electric ? "Select thickness and width together. Check capacity for your sheet grade and tensile strength." : swing ? "Confirm the material grade and tensile strength. Cuts over 6 m require review." : capacityNote,
      paragraphs: [electric ? `An electric motor and gearbox drive each cut. Compare ${count} models for straight cuts in sheet metal, from short runs to repeat orders.`
        : swing ? `A pivoting upper blade cuts sheet metal to size. Compare ${count} models by cutting length, stroke rate and backgauge range.`
        : `Cut sheet and plate with a vertically guided blade. Match your material and cutting length to one of ${count} ZYRON models.`],
      primaryCta: { label: "Find your model", href: "#technical-specifications" },
      secondaryCta: { label: "Request a quote", href: "#request-a-quote" },
    },
    seo: { ...content.seo, ...(electric ? { targetKeyword: "Energy Saving Electric Shearing Machine" } : {}), title: electric ? ENERGY_SHEAR_TITLE : swing ? QC12Y_TITLE : QC11K_TITLE,
      description: electric ? energyDescription(count) : swing ? qc12yDescription(count) : qc11kDescription(count),
      openGraphImage: data.views[0].src, openGraphImageAlt: data.views[0].alt, canonical: `/products/${content.slug}`,
    },
    sections: {
      ...sections,
      overview: { ...sections.overview, image: { src: data.views[1].src, alt: data.views[1].alt, caption: sections.overview.image.caption } },
      "technical-specifications": { ...sections["technical-specifications"], ...head("Technical specifications", "Find your model",
        electric ? "Match sheet thickness to cutting width. Check the motor rating and backgauge travel for your job." : `Select a thickness and cutting length. Confirm the ${swing ? "sheet" : "plate"} grade and tensile strength before you order.`),
        note: electric ? "Cutting width is the length of the cut across the sheet. Backgauge travel sets the distance from the blade to the rear stop." : sections["technical-specifications"].note,
      },
      "product-details": { ...sections["product-details"], ...head("Machine engineering", `Inside the ${electric ? "electric" : swing ? "swing beam" : "guillotine"} shear`),
        items: data.engineering.map((item) => {
          const [label, title] = item.title.split(" · ");
          return { id: item.key, componentName: title ?? label, caption: title ? label : "", technicalDescription: item.description, image: item.src, alt: item.alt };
        }),
      },
      "material-versatility": { ...head("Material capacity", electric ? "What changes with coated sheet?" : swing ? "Can I cut the same thickness in stainless steel?" : "What can a 6 mm shear cut?",
        electric ? "For galvanized or prepainted sheet, specify the base steel, total thickness and cutting width. The steel grade and tensile strength determine which model to review."
          : swing ? "A mild steel rating alone cannot tell you how thick a stainless sheet you can cut. Send the grade, tensile strength, thickness and cut length for a capacity check."
          : "At a cutting length of 3,200 mm, the ZYRON QC11K-6×3200 is listed for 6 mm mild steel at 450 MPa tensile strength and 3 mm stainless steel at 650 MPa."),
        note: electric ? "If one face stays visible after forming, identify it on the drawing and agree on acceptable surface marks for a trial cut."
          : swing ? "These tensile strengths are examples from the ZYRON selector. Each QC12Y model requires a separate capacity check."
          : "These ratings apply to this model and these material strengths only.",
        items: data.materials.map((item) => ({ id: item.key, material: item.title, capability: item.description, limitations: item.description, verified: false, ...copyPhoto(item) })),
      },
      "optional-configurations": { ...head("Optional equipment", "Configure your shear",
        electric ? "Add options for a compatibility check. If you select both backgauge drives, we’ll compare the manual and servo versions in your quotation."
          : "Add options to your inquiry for a compatibility review. The final quotation identifies the equipment included with your model."), items: [...matchedOptions, ...remainingOptions] },
      "industry-applications": { ...head(electric || swing ? "Sheet metal applications" : "Plate cutting applications", electric || swing ? "Sheet metal applications" : "Plate cutting applications"),
        items: data.applications.map((item) => ({ ...sections["industry-applications"].items.find((entry) => entry.image === item.src),
          id: item.key, title: item.title, description: item.description, productOrPart: item.title, href: "", ...copyPhoto(item) })),
      },
      faq: { ...head("Technical FAQ", "Before you order"), items: faq.map(({ title, description }, index) => ({ id: `faq-${index + 1}`, question: title, answer: description })) },
      "request-a-quote": { ...sections["request-a-quote"], ...head(`ZYRON · ${family}`, "Request a quote",
        electric ? "Share the grade, thickness, cutting width and blanks per shift. Add your typical batch size and time between cuts for an energy comparison."
          : swing ? "Tell us the sheet grade, maximum thickness and longest cut. Include the blank depth and target output per shift so we can check the backgauge and feeding options."
          : "Share the grade, thickness and longest cut. We’ll check the shear, backgauge travel and options against your production needs."),
        submitLabel: "Send inquiry",
        fields: { ...sections["request-a-quote"].fields, email: { ...sections["request-a-quote"].fields.email, label: "Work email" },
          requirement: { ...sections["request-a-quote"].fields.requirement, label: "What do you need to cut?",
            placeholder: electric ? "Sheet grade, thickness, cut width, blank depth, batch size and feeding method"
              : swing ? "Grade, tensile strength, thickness, cut length, blank depth and quantity per shift"
              : "Material grade, thickness, cut length, blank width and quantity per day",
          },
        },
      },
    },
  };
}
