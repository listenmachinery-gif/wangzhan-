import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { ProductDetailStructuredData } from "@/components/product-detail/ProductDetailStructuredData";
import { qc11kFaq, qc11kPageData, QC11K_NAME, QC11K_SERIES_PATH, specHeaders, specValues } from "@/lib/product-detail/qc11k";
import { qc12yFaq, qc12yHeaders, qc12yPageData, qc12yValues, QC12Y_NAME, QC12Y_SLUG } from "@/lib/product-detail/qc12y";
import type { ProductDetailPageContent } from "@/lib/product-detail/schema";
import { Qc11kImageView, Qc11kInteractions } from "./Qc11kInteractions";

import "./qc11k.css";

export function Qc11kPage({ content, productName, email }: { content: ProductDetailPageContent; productName: string; email: string }) {
  const swingBeam = content.slug === QC12Y_SLUG;
  const data = swingBeam ? qc12yPageData(content) : qc11kPageData(content);
  const headers = swingBeam ? qc12yHeaders : specHeaders;
  const family = swingBeam ? "QC12Y" : "QC11K";
  const name = swingBeam ? QC12Y_NAME : QC11K_NAME;
  const faqItems = swingBeam ? qc12yFaq(data.models.filter((model) => "strokeRate" in model)) : qc11kFaq(data.models.filter((model) => "stroke" in model));
  const mild = data.materials.find((item) => item.key === "mild-steel")!;
  const stainless = data.materials.find((item) => item.key === "stainless-steel")!;
  const quote = content.sections["request-a-quote"];

  return <div className={swingBeam ? "qc11k qc-swing-beam" : "qc11k"} data-product-detail-page={content.slug}>
    <ProductDetailStructuredData premiumQc11k content={{ ...content, hero: { ...content.hero, image: data.views[0].src } }} pageName={name} />
    <Qc11kInteractions {...data} swingBeam={swingBeam} productId={content.productId} productName={productName} email={email}
      quote={{ ...quote, submitLabel: "Send inquiry", fields: {
        ...quote.fields,
        email: { ...quote.fields.email, label: "Work email" },
        requirement: { ...quote.fields.requirement, label: "What do you need to cut?", placeholder: swingBeam ? "Grade, tensile strength, thickness, cut length, blank depth and quantity per shift" : "Material grade, thickness, cut length, blank width and quantity per day" },
      } }}
      modelTable={<details className="qc-spec-table">
        <summary>All {data.models.length} model specifications</summary>
        <div className="qc-table-scroll" role="region" tabIndex={0} aria-label={`Scrollable ${family} model specifications`}>
          <table>
            <caption>{swingBeam ? "ZYRON QC12Y hydraulic swing beam shear models. Listed thickness and cutting length are a pair. Cuts over 6,000 mm require engineering review. Stroke rates describe machine motion." : "ZYRON QC11K hydraulic guillotine shear models. Listed thickness and cutting length are a pair. Verify the material and tensile strength for each order."}</caption>
            <thead><tr>{headers.map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead>
            <tbody>{data.models.map((model) => { const [name, ...values] = "strokeRate" in model ? qc12yValues(model) : specValues(model); return <tr key={model.key}><th scope="row">{name}</th>{values.map((value, i) => <td key={headers[i + 1]}>{value}</td>)}</tr>; })}</tbody>
          </table>
        </div>
      </details>}
      materials={<section id="material-versatility" className="qc-wrap qc-zone">
        <div className="qc-material">
          <div><p className="qc-overline"><span>03</span>Material capacity</p><h2>{swingBeam ? "Can I cut the same thickness in stainless steel?" : "What can a 6 mm shear cut?"}</h2>
            <p>{swingBeam ? "A mild steel rating alone cannot tell you how thick a stainless sheet you can cut. Send the grade, tensile strength, thickness and cut length for a capacity check." : "At a cutting length of 3,200 mm, the ZYRON QC11K-6×3200 is listed for 6 mm mild steel at 450 MPa tensile strength and 3 mm stainless steel at 650 MPa."}</p>
            <p><small>{swingBeam ? "These tensile strengths are examples from the ZYRON selector. Each QC12Y model requires a separate capacity check." : "These ratings apply to this model and these material strengths only."}</small></p>
            <Link className="qc-inline qc-line-link" href={QC11K_SERIES_PATH}>View the ZYRON selection guide <ArrowUpRight size={17} /></Link>
          </div>
          <div className="qc-material-pair">{[{ asset: mild, strength: "450 MPa", thickness: 6 }, { asset: stainless, strength: "650 MPa", thickness: 3 }].map(({ asset, strength, thickness }) => {
            return <figure key={asset.key}><div className="qc-material-image"><Qc11kImageView item={asset} cover /></div>
              <figcaption>{swingBeam ? <><small>{asset.title}</small><strong>{strength.split(" ")[0]} <em>MPa</em></strong><small>Example tensile strength</small></> : <><small>{asset.title} · {strength}</small><strong>{thickness} <em>mm</em></strong></>}</figcaption>
            </figure>;
          })}</div>
        </div>
        <details className="qc-material-check"><summary>Material checklist for your quotation</summary>
          <div>{data.materials.map((item) => <article key={item.key}>
            {item.key !== mild.key && item.key !== stainless.key ? <div className="qc-material-mini"><Qc11kImageView item={item} cover /></div> : null}
            <h3>{item.title}</h3><p>{item.description}</p>
          </article>)}</div>
        </details>
      </section>}
      faq={<section id="faq" className="qc-wrap qc-zone qc-faq">
        <div><p className="qc-overline"><span>06</span>Technical FAQ</p><h2>Before you order</h2>
          <div id="related-products">{swingBeam ? <h3>Related shearing solutions</h3> : null}<Link className="qc-inline qc-line-link" href={swingBeam ? "/products/hydraulic-guillotine-shear" : "/products/hydraulic-swing-beam-shear"}>{swingBeam ? "Compare with a guillotine shear" : "Compare with a swing beam shear"} <ArrowUpRight size={17} /></Link>
            <Link className="qc-inline qc-line-link" href={QC11K_SERIES_PATH}>All shearing machines <ArrowUpRight size={17} /></Link></div>
        </div>
        <div>{faqItems.map(({ title, description }, index) => <details key={title} open={index === 0}>
          <summary>{swingBeam ? <h3>{title}</h3> : title}</summary><p>{description}</p></details>)}</div>
      </section>}
    >
      <nav aria-label="Breadcrumb" className="qc-breadcrumb"><ol>
        <li><Link href="/">Home</Link></li><li><Link href="/products">Products</Link></li><li><Link href={QC11K_SERIES_PATH}>Shearing Machines</Link></li><li aria-current="page">{name}</li>
      </ol></nav>
    </Qc11kInteractions>
  </div>;
}
