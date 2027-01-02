import Link from "next/link";
import { SMALL_ELECTRIC_PRODUCT_DATA_SLUG, SMALL_ELECTRIC_PRODUCT_PUBLIC_SLUG } from "@/lib/products/public-product-url";
import { ArrowUpRight } from "lucide-react";

import { ProductDetailStructuredData } from "@/components/product-detail/ProductDetailStructuredData";
import { energyShearModels, energySpecHeaders, energyValues, ENERGY_SHEAR_SLUG, isElectricModel } from "@/lib/product-detail/q11g-energy";
import { FOOT_SHEAR_NAME, FOOT_SHEAR_SLUG, footHeaders, footShearModels, footValues, isFootModel } from "@/lib/product-detail/q11-foot";
import { WC67K_SLUG, WC67Y_SLUG, WC67Y_NAME, isWorktableBrakeModel, worktableHeaders, worktableModels, worktableValues } from "@/lib/product-detail/worktable-brake-specs";
import { wsApplicationMedia, wsApplicationTab } from "@/lib/product-detail/ws-content";
import { WS_NAME, WS_SLUG, wsModels, wsHeaders } from "@/lib/product-detail/ws-specs";
import { qwsApplicationTab } from "@/lib/product-detail/qws-content";
import { QWS_NAME, QWS_SLUG, qwsHeaders, qwsModels, isRangedFolderModel } from "@/lib/product-detail/qws-specs";
import { DWS_NAME, DWS_SLUG, dwsHeaders, dwsModels, dwsValues, isDwsModel } from "@/lib/product-detail/dws-specs";
import { HWS_NAME, HWS_SLUG, hwsHeaders, hwsModels, hwsValues, isHwsModel } from "@/lib/product-detail/hws-specs";
import { hwsPublishedImage } from "@/lib/product-detail/hws-content";
import { BENDING_SERIES, isWE67KModel, WE67K_SLUG, we67kHeaders, we67kModels, we67kValues } from "@/lib/product-detail/we67k";
import { smallShearModels, SMALL_SHEAR_NAME } from "@/lib/product-detail/q11g-small";
import { materializePremiumShear } from "@/lib/product-detail/premium-shear-content";
import { qc11kHeaders } from "@/lib/product-detail/qc11k-ui";
import { QC11K_SLUG, qc11kModels, QC11K_SERIES_PATH, specHeaders, specValues } from "@/lib/product-detail/qc11k";
import { qc12yHeaders, qc12yModels, qc12yValues, QC12Y_SLUG } from "@/lib/product-detail/qc12y";
import type { ProductDetailPageContent } from "@/lib/product-detail/schema";
import { Qc11kImageView, Qc11kZoomableImage, Qc11kInteractions } from "./Qc11kInteractions";

import "./qc11k.css";

type WorkpieceMedia = ProductDetailPageContent["sections"]["material-versatility"]["items"][number];

export function Qc11kPage({ content: source, productName, email, workpieceMedia }: {
  content: ProductDetailPageContent;
  productName: string;
  email: string;
  workpieceMedia?: WorkpieceMedia[];
}) {
  const content = materializePremiumShear(source);
  const ui = content.slug === QC11K_SLUG ? content.qc11kUi : undefined;
  const sections = content.sections;
  const hws = content.slug === HWS_SLUG;
  const dws = content.slug === DWS_SLUG;
  const qws = content.slug === QWS_SLUG;
  const ws = content.slug === WS_SLUG;
  const rangeFolder = qws || ws;
  const folder = hws || dws || rangeFolder;
  const swingBeam = content.slug === QC12Y_SLUG;
  const torsion = content.slug === WC67K_SLUG;
  const nc = content.slug === WC67Y_SLUG;
  const brake = nc || torsion || content.slug === WE67K_SLUG;
  const foot = content.slug === FOOT_SHEAR_SLUG;
  const small = content.slug === SMALL_ELECTRIC_PRODUCT_DATA_SLUG;
  const electric = small || content.slug === ENERGY_SHEAR_SLUG;
  const specs = sections["technical-specifications"];
  const models = ws ? wsModels(specs) : qws ? qwsModels(specs) : dws ? dwsModels(specs) : hws ? hwsModels(specs) : brake ? (torsion || nc ? worktableModels(specs, nc) : we67kModels(specs)).map((model) => ({ ...model, thickness: model.force, length: model.bendingWidth })) : foot ? footShearModels(specs) : small ? smallShearModels(specs) : electric ? energyShearModels(specs) : swingBeam ? qc12yModels(specs) : qc11kModels(specs);
  const headers = ws ? wsHeaders(specs) : qws ? qwsHeaders(specs) : dws ? dwsHeaders(specs) : hws ? hwsHeaders : torsion || nc ? worktableHeaders(nc) : brake ? we67kHeaders : foot ? footHeaders : electric ? energySpecHeaders : swingBeam ? qc12yHeaders : ui ? qc11kHeaders(ui) : specHeaders;
  const family = ws ? "WS" : qws ? "QWS" : dws ? "DWS" : hws ? "HWS" : nc ? "WC67Y" : torsion ? "WC67K" : brake ? "WE67K" : foot ? "Q11" : electric ? "Q11G" : swingBeam ? "QC12Y" : "QC11K";
  const materials = sections["material-versatility"];
  const workpieces: WorkpieceMedia[] = workpieceMedia ?? materials.items;
  const machine = sections["product-details"];
  const quote = sections["request-a-quote"];
  const options = sections["optional-configurations"];
  const applications = sections["industry-applications"];
  const featured: { id: string; value: string; unit?: string; detail: string }[] = nc ? [
    { id: "u-shaped-metal-channel", value: "Leg height", detail: "Check clearance on the second bend." },
    { id: "formed-metal-chassis", value: "Bend order", detail: "Leave space for the final wall." },
  ] : torsion ? [
    { id: "long-u-channels", value: "Leg height", detail: "Check clearance on the second bend." },
    { id: "long-bent-sections", value: "Bend order", detail: "Plan the sequence for each section." },
  ] : brake ? [
    { id: "offset-bracket", value: "Step height", detail: "Check the spacing between bends." },
    { id: "multi-bend-channel", value: "Tool clearance", detail: "Check the return flange at the final bend." },
  ] : foot ? [
    { id: "galvanized-steel", value: "Base grade", detail: "For duct fittings and access panels" },
    { id: "prepainted-steel", value: "Coating", detail: "For covers and roof trim" },
  ] : small ? [
    { id: "aluminum", value: "Alloy & temper", detail: "For sign panels and display backs" },
    { id: "prepainted-steel", value: "Visible face", detail: "For covers and trim" },
  ] : electric ? [
    { id: "galvanized-steel", value: "Base grade", detail: "Include zinc coating details" },
    { id: "prepainted-steel", value: "Visible face", detail: "Identify the finished side" },
  ] : [
    { id: "mild-steel", value: swingBeam ? "450" : ui?.mildValue ?? "6", unit: swingBeam ? "MPa" : "mm", detail: swingBeam ? "Example tensile strength" : "450 MPa" },
    { id: "stainless-steel", value: swingBeam ? "650" : ui?.stainlessValue ?? "3", unit: swingBeam ? "MPa" : "mm", detail: swingBeam ? "Example tensile strength" : "650 MPa" },
  ];
  const materialImages = materials.items.flatMap((item) => item.image ? [{ key: item.id, src: item.image, alt: item.imageAlt }] : []);
  const card = (item: { id: string; title: string; description: string; image: string; imageAlt: string; href?: string; linkLabel?: string }) =>
    ({ key: item.id, title: item.title, description: item.description, src: item.image, alt: item.imageAlt, ...(brake || folder ? { href: item.href, linkLabel: item.linkLabel } : {}) });

  const views = [
    { key: rangeFolder ? "front-right" : "front-left", src: content.hero.image, alt: content.hero.imageAlt },
    { key: rangeFolder ? "front-left" : "front-right", src: sections.overview.image.src, alt: sections.overview.image.alt },
  ];
  if (rangeFolder && (content.hero.hideSecondaryView || views[1].src === views[0].src)) views.pop();

  return <div className={`qc11k${swingBeam || electric || foot || brake || folder ? " qc-swing-beam" : ""}`} data-product-detail-page={small ? SMALL_ELECTRIC_PRODUCT_PUBLIC_SLUG : content.slug}>
    <ProductDetailStructuredData premiumQc11k content={content} pageName={content.hero.title} />
    <Qc11kInteractions ws={ws} qws={qws} dws={dws} rawCsvHeaders={dws || rangeFolder ? headers : undefined} hws={hws} brake={brake} torsion={torsion} nc={nc} workshop={foot ? sections["workshop-fit"] : undefined} foot={foot} small={small} electric={electric} swingBeam={swingBeam} models={models} productId={content.productId} productName={ws ? WS_NAME : qws ? QWS_NAME : dws ? DWS_NAME : hws ? HWS_NAME : nc ? WC67Y_NAME : foot ? FOOT_SHEAR_NAME : small ? SMALL_SHEAR_NAME : productName} email={email}
      editorial={{ ui, hero: content.hero, specs: { eyebrow: specs.eyebrow, title: specs.title, description: specs.description, note: specs.note },
        engineering: { eyebrow: machine.eyebrow, title: machine.title, description: machine.description },
        options: { eyebrow: options.eyebrow, title: options.title, description: options.description },
        applications: { eyebrow: applications.eyebrow, title: applications.title, description: applications.description } }}
      views={views}
      engineering={machine.items.map((item) => ({ key: item.id, title: item.caption ? `${item.caption} · ${item.componentName}` : item.componentName, description: item.technicalDescription, src: item.image, alt: item.alt,
        thumbnailSrc: ws && item.image.startsWith("/products/ws-components/")
          ? item.image.replace("/products/ws-components/", "/products/ws-components/thumb/")
          : undefined,
      }))}
      options={foot ? [] : options.items.filter((item) => !item.premiumHidden).map(card)}
      applications={applications.items.map((item) => {
        if (ws) {
          const media = wsApplicationMedia(item);
          return { ...card(media), shortTitle: wsApplicationTab(item.title) };
        }
        const image = !folder ? item.image : (dws || qws) ? item.approvedImage === item.image ? item.image : "" : hwsPublishedImage(item);
        return { ...card({ ...item, image }), shortTitle: qws ? qwsApplicationTab(item.title) : undefined };
      })}
      advantages={nc || folder ? <details className="qc-material-check qc-nc-advantages">
        <summary>{sections["core-advantages"].title}</summary>
        {sections["core-advantages"].description ? <p>{sections["core-advantages"].description}</p> : null}
        <div className="qc-checklist-grid">{sections["core-advantages"].items.map((item) =>
          <article key={item.id}><h3>{item.title}</h3><p>{item.description}</p></article>)}</div>
      </details> : undefined}
      quote={quote}
      modelTable={<details className="qc-spec-table" id={brake || folder ? "models" : undefined}>
        <summary>{ui ? ui.allModels.replaceAll("{count}", String(models.length)) : <>All {models.length} model specifications</>}</summary>
        <div className="qc-table-scroll" role="region" tabIndex={0} aria-label={`Scrollable ${family} model specifications`}>
          <table>
            <caption>{ui ? ui.tableCaption : ws ? "WS manual sheet metal folder specifications. Measure the longest continuous fold and allow space for the blank and lever travel." : qws ? "QWS pneumatic sheet metal folder specifications. Confirm available pressure and airflow for your planned cycle rate." : dws ? "ZYRON DWS electric folding machines. Match the listed sheet thickness and folding width to the same model." : hws ? "ZYRON HWS hydraulic folding machine specifications. HWS-2 x 2500 lists 2 mm at 2,500 mm. HWS-4 x 1600 lists 4 mm at 1,600 mm. Confirm material grade and clearance." : nc ? "ZYRON WC67Y NC hydraulic press brake specifications. Confirm final dimensions and equipment in your quotation." : torsion ? "ZYRON WC67K torsion bar CNC press brake specifications. Confirm final dimensions and equipment in your quotation." : brake ? "ZYRON WE67K CNC press brakes. Confirm final dimensions and equipment in your quotation. Maximum bending width and the distance between uprights are separate specifications." : foot ? "ZYRON Q11 manual foot shears. Each row lists the rated sheet thickness, cutting width and machine dimensions for one model. Confirm capacity for your material grade." : small ? "ZYRON Q11G small electric shears. Each row lists the maximum thickness and cutting width for one model. Confirm capacity for your material grade." : electric ? "ZYRON Q11G energy-saving electric shear models. Match the sheet thickness to the cutting width in the same row. Confirm the grade and tensile strength before ordering."
              : swingBeam ? "ZYRON QC12Y hydraulic swing beam shear models. Listed thickness and cutting length are a pair. Cuts over 6,000 mm require engineering review. Stroke rates describe machine motion."
              : "ZYRON QC11K hydraulic guillotine shear models. Listed thickness and cutting length are a pair. Verify the material and tensile strength for each order."}</caption>
            <thead><tr>{headers.map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead>
            <tbody>{models.map((model) => {
              const [name, ...values] = isRangedFolderModel(model) ? model.values : isDwsModel(model) ? dwsValues(model) : isHwsModel(model) ? hwsValues(model) : isWorktableBrakeModel(model) ? worktableValues(model) : isWE67KModel(model) ? we67kValues(model) : isFootModel(model) ? footValues(model, true, true) : isElectricModel(model) ? energyValues(model, true, true) : "strokeRate" in model ? qc12yValues(model) : specValues(model);
              return <tr key={model.key}><th scope="row">{nc || folder ? <a href="#qc-model-result" data-model-key={model.key}>{name}</a> : name}</th>{values.map((value, i) => <td key={headers[i + 1]}>{value}</td>)}</tr>;
            })}</tbody>
          </table>
        </div>
      </details>}
      materials={folder ? <section id="material-versatility" className="qc-wrap qc-zone qc-hws-profiles">
        <div className="qc-head">
          <div><p className="qc-overline"><span>03</span>{materials.eyebrow}</p><h2>{materials.title}</h2></div>
          <p>{materials.description}</p>
        </div>
        <div className="qc-options">{workpieces.map((item) => {
          const src = ws ? item.approvedImage === "" ? "" : item.image : qws ? item.image : dws ? item.approvedImage === item.image ? item.image : "" : hwsPublishedImage(item);
          return <article key={item.id}>
            {src ? <div className="qc-material-image"><Qc11kZoomableImage title={item.material} description={rangeFolder ? item.capability : undefined} item={{ key: item.id, src, alt: item.imageAlt }} /></div> : null}
            <h3>{item.material}</h3><p>{item.capability}</p>
            {item.limitations !== item.capability ? <p>{item.limitations}</p> : null}
          </article>;
        })}</div>
        <div className="qc-options-foot"><p>{materials.note}</p>
          <div>{materials.links?.map((link) => <Link key={link.href} className="qc-inline qc-line-link" href={link.href}>{link.label} <ArrowUpRight size={17} /></Link>)}
            <a className="qc-inline qc-line-link" href="#drawing-review">Review your drawing ↓</a>
          </div>
        </div>
      </section> : <section id="material-versatility" className="qc-wrap qc-zone">
        <div className="qc-material">
          <div><p className="qc-overline"><span>03</span>{materials.eyebrow}</p><h2>{materials.title}</h2>
            {materials.description ? <p>{materials.description}</p> : null}
            {materials.note ? <p><small>{materials.note}</small></p> : null}
            {brake ? <div className="qc-we67k-copy-links">{materials.links?.map((link) => <Link key={link.href} className="qc-inline qc-line-link" href={link.href}>{link.label} <ArrowUpRight size={17} /></Link>)}</div> : <Link className="qc-inline qc-line-link" href={QC11K_SERIES_PATH}>{ui?.guideText ?? "View the ZYRON selection guide"} <ArrowUpRight size={17} /></Link>}
          </div>
          <div className="qc-material-pair">{featured.map((feature) => {
            const item = materials.items.find(({ id }) => id === feature.id);
            const asset = materialImages.find(({ key }) => key === feature.id);
            if (!item || !asset) return null;
            return <figure key={asset.key}><div className="qc-material-image">{torsion || nc ? <Qc11kZoomableImage item={asset} cover /> : <Qc11kImageView item={asset} cover />}</div>
              <figcaption><small>{ui ? (feature.id === "mild-steel" ? ui.mildText : ui.stainlessText) : <>{item.material}{!brake && !foot && !electric && !swingBeam ? ` · ${feature.detail}` : ""}</>}</small>
                <strong>{feature.value}{feature.unit ? <> <em>{feature.unit}</em></> : null}</strong>
                {brake || foot || electric || swingBeam ? <small>{feature.detail}</small> : null}
              </figcaption>
            </figure>;
          })}</div>
        </div>
        <details className="qc-material-check"><summary>{brake ? "Explore all six workpiece types" : ui?.checklist ?? "Material checklist for your quotation"}</summary>
          <div className="qc-checklist-grid">{materials.items.map((item) => {
            const asset = materialImages.find(({ key }) => key === item.id);
            return <article key={item.id}>
              {asset ? <div className="qc-material-mini">{torsion || nc ? <Qc11kZoomableImage item={asset} /> : <Qc11kImageView item={asset} />}</div> : null}
              <h3>{item.material}</h3><p>{item.capability}</p>
              {item.limitations !== item.capability ? <p>{item.limitations}</p> : null}
            </article>;
          })}</div>
        </details>
      </section>}
      faq={<section id="faq" className="qc-wrap qc-zone qc-faq">
        <div><p className="qc-overline"><span>06</span>{sections.faq?.eyebrow}</p><h2>{sections.faq?.title}</h2>
          {sections.faq?.description ? <p>{sections.faq.description}</p> : null}
          <div id="related-products">
            {folder ? <>
              {sections["related-products"]?.items.map((item) => <Link key={item.id} className="qc-inline qc-line-link" href={item.href}>{item.title} <ArrowUpRight size={17} /></Link>)}
              <Link className="qc-inline qc-line-link" href={BENDING_SERIES}>All bending machines <ArrowUpRight size={17} /></Link>
            </> : brake ? <>
              <Link className="qc-inline qc-line-link" href={`/products/${torsion ? WE67K_SLUG : WC67K_SLUG}`}>{torsion ? "Electro-hydraulic servo CNC press brake" : "Torsion bar CNC press brake"} <ArrowUpRight size={17} /></Link>
              <Link className="qc-inline qc-line-link" href={nc ? `/products/${WE67K_SLUG}` : "/products/nc-hydraulic-press-brake"}>{nc ? "Electro-hydraulic servo CNC press brake" : "NC hydraulic press brake"} <ArrowUpRight size={17} /></Link>
              <Link className="qc-inline qc-line-link" href={BENDING_SERIES}>All press brakes <ArrowUpRight size={17} /></Link>
            </> : <>
            {swingBeam ? <h3>Related shearing solutions</h3> : null}
            {electric || foot ? <Link className="qc-inline qc-line-link" href={small ? "/products/foot-shear" : "/products/small-electric-shearing-machine"}>{small ? "View the foot shear" : "View the small electric shear"} <ArrowUpRight size={17} /></Link> : null}
            <Link className="qc-inline qc-line-link" href={small || foot ? `/products/${ENERGY_SHEAR_SLUG}` : swingBeam ? "/products/hydraulic-guillotine-shear" : "/products/hydraulic-swing-beam-shear"}>{small || foot ? "View the energy-saving shear" : electric ? "View the swing beam shear" : swingBeam ? "Compare with a guillotine shear" : ui?.compareSwing ?? "Compare with a swing beam shear"} <ArrowUpRight size={17} /></Link>
            <Link className="qc-inline qc-line-link" href={QC11K_SERIES_PATH}>{ui?.allShears ?? "All shearing machines"} <ArrowUpRight size={17} /></Link>
            </>}
          </div>
        </div>
        <div>{sections.faq?.items.map(({ id, question, answer }, index) => <details key={id} open={index === 0}>
          <summary>{swingBeam || electric || foot || brake || folder ? <h3>{question}</h3> : question}</summary><p>{answer}</p></details>)}</div>
      </section>}
    >
      <nav aria-label="Breadcrumb" className="qc-breadcrumb"><ol>
        <li><Link href="/">{ui?.homeCrumb ?? "Home"}</Link></li><li><Link href="/products">{ui?.productsCrumb ?? "Products"}</Link></li><li><Link href={brake || folder ? BENDING_SERIES : QC11K_SERIES_PATH}>{brake || folder ? "Bending Machines" : ui?.seriesCrumb ?? "Shearing Machines"}</Link></li><li aria-current="page">{content.hero.title}</li>
      </ol></nav>
    </Qc11kInteractions>
  </div>;
}
