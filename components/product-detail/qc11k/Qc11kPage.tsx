import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { ProductDetailStructuredData } from "@/components/product-detail/ProductDetailStructuredData";
import { qc11kFaq, qc11kPageData, QC11K_NAME, QC11K_SERIES_PATH, specHeaders, specValues } from "@/lib/product-detail/qc11k";
import type { ProductDetailPageContent } from "@/lib/product-detail/schema";
import { Qc11kImageView, Qc11kInteractions } from "./Qc11kInteractions";

import "./qc11k.css";

export function Qc11kPage({ content, productName, email }: { content: ProductDetailPageContent; productName: string; email: string }) {
  const data = qc11kPageData(content);
  const mild = data.materials.find((item) => item.key === "mild-steel")!;
  const stainless = data.materials.find((item) => item.key === "stainless-steel")!;
  const quote = content.sections["request-a-quote"];

  return <div className="qc11k" data-product-detail-page={content.slug}>
    <ProductDetailStructuredData premiumQc11k content={{ ...content, hero: { ...content.hero, image: data.views[0].src } }} pageName={QC11K_NAME} />
    <Qc11kInteractions {...data} productId={content.productId} productName={productName} email={email}
      quote={{ ...quote, submitLabel: "Send inquiry", fields: {
        ...quote.fields,
        email: { ...quote.fields.email, label: "Work email" },
        requirement: { ...quote.fields.requirement, label: "What do you need to cut?", placeholder: "Material grade, thickness, cut length, blank width and quantity per day" },
      } }}
      modelTable={<details className="qc-spec-table">
        <summary>All {data.models.length} model specifications</summary>
        <div className="qc-table-scroll" role="region" tabIndex={0} aria-label="Scrollable QC11K model specifications">
          <table>
            <caption>ZYRON QC11K hydraulic guillotine shear models. Listed thickness and cutting length are a pair. Verify the material and tensile strength for each order.</caption>
            <thead><tr>{specHeaders.map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead>
            <tbody>{data.models.map((model) => { const [name, ...values] = specValues(model); return <tr key={model.key}><th scope="row">{name}</th>{values.map((value, i) => <td key={specHeaders[i + 1]}>{value}</td>)}</tr>; })}</tbody>
          </table>
        </div>
      </details>}
      materials={<section id="material-versatility" className="qc-wrap qc-zone">
        <div className="qc-material">
          <div><p className="qc-overline"><span>03</span>Material capacity</p><h2>What can a 6 mm shear cut?</h2>
            <p>At a cutting length of 3,200 mm, the ZYRON QC11K-6×3200 is listed for 6 mm mild steel at 450 MPa tensile strength and 3 mm stainless steel at 650 MPa.</p>
            <p><small>These ratings apply to this model and these material strengths only.</small></p>
            <Link className="qc-inline qc-line-link" href={QC11K_SERIES_PATH}>View the ZYRON selection guide <ArrowUpRight size={17} /></Link>
          </div>
          <div className="qc-material-pair">{[{ asset: mild, strength: "450 MPa", thickness: 6 }, { asset: stainless, strength: "650 MPa", thickness: 3 }].map(({ asset, strength, thickness }) => {
            return <figure key={asset.key}><div className="qc-material-image"><Qc11kImageView item={asset} cover /></div>
              <figcaption><small>{asset.title} · {strength}</small><strong>{thickness} <em>mm</em></strong></figcaption>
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
          <div id="related-products"><Link className="qc-inline qc-line-link" href="/products/hydraulic-swing-beam-shear">Compare with a swing beam shear <ArrowUpRight size={17} /></Link>
            <Link className="qc-inline qc-line-link" href={QC11K_SERIES_PATH}>All shearing machines <ArrowUpRight size={17} /></Link></div>
        </div>
        <div>{qc11kFaq(data.models).map(({ title, description }, index) => <details key={title} open={index === 0}>
          <summary>{title}</summary><p>{description}</p></details>)}</div>
      </section>}
    >
      <nav aria-label="Breadcrumb" className="qc-breadcrumb"><ol>
        <li><Link href="/">Home</Link></li><li><Link href="/products">Products</Link></li><li><Link href={QC11K_SERIES_PATH}>Shearing Machines</Link></li><li aria-current="page">{QC11K_NAME}</li>
      </ol></nav>
    </Qc11kInteractions>
  </div>;
}
