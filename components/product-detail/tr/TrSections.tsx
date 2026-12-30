// Section markup ported from the supplied V3 prototype.
/* eslint-disable @next/next/no-img-element -- Serve the supplied WebP files byte-for-byte; the lightbox reuses the same sources. */
import type { TrContent } from "@/lib/product-detail/tr";
import {
  TrChoice,
  TrDutyRows,
  TrInstallationRows,
  TrModelMatrix,
} from "./TrTables";
const paths = {
  left: "M20 12H4m7-7-7 7 7 7",
  right: "M4 12h16M13 5l7 7-7 7",
  zoom: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  down: "M12 4v16m-7-7 7 7 7-7",
  ne: "M5 19 19 5M6 5h13v13",
  caret: "m6 9 6 6 6-6",
  compare: "M3 4h7v16H3zm11 0h7v16h-7z",
  download: "M12 3v12m5-5-5 5-5-5M4 16v4h16v-4",
  plus: "M12 4v16M4 12h16",
  up: "M5 12l7-7 7 7M12 5v14",
  close: "m5 5 14 14M5 19 19 5",
} as const;
function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      className={"ico " + name}
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
const number = (n: number) => String(n).padStart(2, "0");

export function TrHero({ copy, media }: Pick<TrContent, "copy" | "media">) {
  return (
    <section className={"hero"} id={"overview"}>
      <div className={"wrap"}>
        <nav className={"crumbs"} aria-label={"Breadcrumb"}>
          <a href={"/"}>{"Home"}</a>
          <a href={"/products"}>{"Products"}</a>
          <a href={"/products/series/plate-rolling-machines"}>
            {"Plate Rolling Machines"}
          </a>
          <span aria-current={"page"}>{copy.heading}</span>
        </nav>
        <div className={"stage"}>
          <div className={"intro"}>
            <p className={"tag"}>
              <i />
              {copy.eyebrow}
            </p>
            <h1>
              {copy.heading === "Two-Roll Plate Rolling Machine" ? (
                <>
                  Two-Roll
                  <br /> Plate Rolling
                  <br /> Machine
                </>
              ) : (
                copy.heading
              )}
            </h1>
            <p>{copy.intro}</p>
          </div>
          <figure className={"product"}>
            <div className={"angles"}>
              {media.hero.map((item, index) => (
                <button
                  key={index}
                  className="enlarge"
                  data-set="hero"
                  data-no={index}
                  hidden={index !== 0}
                  aria-label={"Enlarge " + item.title}
                >
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading={index ? "lazy" : "eager"}
                    fetchPriority={index ? "auto" : "high"}
                    decoding="async"
                  />
                </button>
              ))}
            </div>
            <figcaption>
              <div className={"pager"}>
                <button
                  type={"button"}
                  className={"circle"}
                  aria-label={"Previous machine view"}
                  id={"heroPrev"}
                >
                  <Icon name="left" />
                </button>
                <span aria-live={"polite"} id={"heroCount"}>
                  {"01 / 02"}
                </span>
                <button
                  type={"button"}
                  className={"circle"}
                  aria-label={"Next machine view"}
                  id={"heroNext"}
                >
                  <Icon name="right" />
                </button>
              </div>
              <button
                className={"circle"}
                id={"zoomMachine"}
                aria-label={"Enlarge machine photo"}
              >
                <Icon name="zoom" />
              </button>
            </figcaption>
          </figure>
          <div className={"actions"}>
            <a href={"#technical-specifications"} className={"btn lime"}>
              {"Find your model "}
              <Icon name="down" />
            </a>
            <a href={"#request-a-quote"} className={"btn ghost"}>
              {"Request a quote "}
              <Icon name="ne" />
            </a>
          </div>
        </div>
        <div className={"metrics"}>
          <a href={"#technical-specifications"}>
            <small>{"Sheet thickness"}</small>
            <strong>
              {"0.8–3.5 "}
              <em>{"mm"}</em>
            </strong>
            <Icon name="ne" />
          </a>
          <a href={"#technical-specifications"}>
            <small>{"Cylinder diameter"}</small>
            <strong>
              {"90–600 "}
              <em>{"mm"}</em>
            </strong>
            <Icon name="ne" />
          </a>
          <a href={"#technical-specifications"}>
            <small>{"Axial length"}</small>
            <strong>
              {"50–1,500 "}
              <em>{"mm"}</em>
            </strong>
            <Icon name="ne" />
          </a>
          <p>
            {
              "Ranges cover the full series. Check all three dimensions for the same model."
            }
          </p>
        </div>
      </div>
    </section>
  );
}

export function TrNav() {
  return (
    <nav className={"bar"} aria-label={"Product sections"}>
      <div className={"wrap"}>
        <a className={"short"} href={"#overview"}>
          {"Two-Roll"}
        </a>
        <button id={"toc"} aria-expanded={"false"} aria-controls={"anchor"}>
          {"Sections "}
          <Icon name="caret" />
        </button>
        <div id={"anchor"}>
          <a aria-current={"location"} href={"#technical-specifications"}>
            {"Models"}
          </a>
          <a href={"#product-details"}>{"Engineering"}</a>
          <a href={"#material-versatility"}>{"Samples"}</a>
          <a href={"#industry-applications"}>{"Applications"}</a>
          <a href={"#faq"}>{"FAQ"}</a>
        </div>
        <a className={"inline"} href={"#request-a-quote"}>
          {"Request a quote "}
          <Icon name="ne" />
        </a>
      </div>
    </nav>
  );
}

export function TrModels({ spec }: Pick<TrContent, "spec">) {
  return (
    <section id={"technical-specifications"} className={"wrap zone"}>
      <div className={"head"}>
        <div>
          <p className={"tag"}>
            <b>{"01"}</b>
            <i></i>
            {"Technical specifications"}
          </p>
          <h2>{"Find your model"}</h2>
        </div>
        <p>
          {
            "Select a diameter range in the table, or enter your part dimensions to find all matching models."
          }
        </p>
      </div>
      <div className={"picker"}>
        <div className={"matrixcol"}>
          <div className={"axes"}>
            <span>
              {"Duty & thickness "}
              <Icon name="down" />
            </span>
            <span>
              {"Maximum axial length (mm) "}
              <Icon name="right" />
            </span>
          </div>
          <table
            className={"matrix"}
            aria-label={
              "Cylinder diameter ranges by duty and maximum axial length"
            }
          >
            <TrModelMatrix spec={spec} />
          </table>
          <div className={"legend"}>
            <span>{"Diameter range (mm)"}</span>
            <span>{"Selected"}</span>
            <span id={"legendOut"} hidden>
              {"Outside range"}
            </span>
          </div>
          <form id={"rangeFilter"}>
            <div className={"flex"}>
              <strong>{"Check your part"}</strong>
              <button type={"reset"} className={"reset"}>
                {"Reset"}
              </button>
            </div>
            <div className={"fields"}>
              <label>
                {"Thickness"}
                <span>
                  <input
                    name={"thickness"}
                    type={"number"}
                    step={"any"}
                    min={"0.001"}
                    required
                    inputMode={"decimal"}
                    placeholder={"e.g. 1.5"}
                  />
                  {"mm"}
                </span>
              </label>
              <label>
                {"Diameter"}
                <span>
                  <input
                    name={"diameter"}
                    type={"number"}
                    step={"any"}
                    min={"0.001"}
                    required
                    inputMode={"decimal"}
                    placeholder={"e.g. 250"}
                  />
                  {"mm"}
                </span>
              </label>
              <label>
                {"Axial length"}
                <span>
                  <input
                    name={"length"}
                    type={"number"}
                    step={"any"}
                    min={"0.001"}
                    required
                    inputMode={"decimal"}
                    placeholder={"e.g. 800"}
                  />
                  {"mm"}
                </span>
              </label>
              <button type={"submit"} className={"btn black"}>
                {"Check sizes "}
                <Icon name="right" />
              </button>
            </div>
            <p id={"fit"} role={"status"}>
              {
                "Measure length along the cylinder axis. Confirm the material grade and tooling before ordering."
              }
            </p>
          </form>
        </div>
        <aside className={"panel"}>
          <div aria-live={"polite"} id={"selected"}>
            <TrChoice model={spec[2]} />
          </div>
          <div className={"panel-actions"}>
            <a
              id={"quoteModel"}
              className={"btn black"}
              href={"#request-a-quote"}
            >
              {"Quote this model "}
              <Icon name="ne" />
            </a>
            <button id={"compareOpen"} className={"inline"}>
              <Icon name="compare" />
              {" Compare"}
            </button>
          </div>
        </aside>
      </div>
      <button id={"csv"} className={"inline"}>
        <Icon name="download" />
        {" Download specs (.csv)"}
      </button>
      <div id={"list"}>
        <details className={"fold spec-block"} open id={"light-specs"}>
          <summary>
            {"Light-duty hydraulic two-roll machine "}
            <Icon name="plus" />
          </summary>
          <div
            className={"scroll"}
            tabIndex={0}
            role={"region"}
            aria-label={"Light-duty hydraulic two-roll machine"}
          >
            <table className={"spec-table"} id={"light-table"}>
              <TrDutyRows spec={spec.slice(0, 4)} />
            </table>
          </div>
        </details>
        <details className={"fold spec-block"} open id={"heavy-specs"}>
          <summary>
            {"Heavy-duty hydraulic two-roll machine "}
            <Icon name="plus" />
          </summary>
          <div
            className={"scroll"}
            tabIndex={0}
            role={"region"}
            aria-label={"Heavy-duty hydraulic two-roll machine"}
          >
            <table className={"spec-table"} id={"heavy-table"}>
              <TrDutyRows spec={spec.slice(4)} />
            </table>
          </div>
        </details>
        <details className={"fold spec-block"} id={"installation"} open>
          <summary>
            {"Control, motor power & dimensions "}
            <Icon name="plus" />
          </summary>
          <span className={"scrollhint"}>
            {"Scroll horizontally for all columns "}
            <Icon name="right" />
          </span>
          <div
            className={"scroll"}
            tabIndex={0}
            role={"region"}
            aria-label={"Control, motor power and dimensions"}
          >
            <table id={"installation-table"}>
              <thead>
                <tr>
                  <th scope={"col"}>{"Model & duty"}</th>
                  <th scope={"col"}>{"Standard control mode"}</th>
                  <th scope={"col"}>{"Control voltage (V)"}</th>
                  <th scope={"col"}>{"Total motor power (kW)"}</th>
                  <th scope={"col"}>{"Overall dimensions"}</th>
                  <th scope={"col"}>{"Approx. weight (t)"}</th>
                </tr>
              </thead>
              <tbody>
                <TrInstallationRows spec={spec} />
              </tbody>
            </table>
          </div>
          <p>
            {
              "Rated power and total motor power are listed separately. Installation data is not listed for the light-duty TR-1500 or heavy-duty TR-500. The specification sheet gives overall dimensions without a unit."
            }
          </p>
        </details>
      </div>
    </section>
  );
}

export function TrEngineering({ media }: Pick<TrContent, "media">) {
  return (
    <section className={"silver"} id={"product-details"}>
      <div className={"wrap zone"}>
        <div className={"head"}>
          <div>
            <p className={"tag"}>
              <b>{"02"}</b>
              <i></i>
              {"Machine engineering"}
            </p>
            <h2>{"Inside the two-roll machine"}</h2>
          </div>
        </div>
        <div className={"engineering"}>
          <div className={"detailPic"}>
            {media.detail.map((item, index) => (
              <button
                key={index}
                className="enlarge"
                data-set="detail"
                data-no={index}
                hidden={index !== 0}
                aria-label={"Enlarge " + item.title}
              >
                <img
                  src={item.src}
                  alt={item.alt}
                  loading="lazy"
                  decoding="async"
                />
                <span className="circle">
                  <Icon name="zoom" />
                </span>
              </button>
            ))}
          </div>
          <div>
            <div id={"machineCopy"}>
              {media.detail.map((item, index) => (
                <article key={index} hidden={index !== 0}>
                  <p className="tag">
                    <i />
                    {number(index + 1)} / 05 · {item.title}
                  </p>
                  <h3>{item.heading}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
            <div className={"pager"}>
              <button
                type={"button"}
                className={"circle"}
                aria-label={"Previous component"}
                id={"partPrev"}
              >
                <Icon name="left" />
              </button>
              <span aria-live={"polite"} id={"partCount"}>
                {"01 / 05"}
              </span>
              <button
                type={"button"}
                className={"circle"}
                aria-label={"Next component"}
                id={"partNext"}
              >
                <Icon name="right" />
              </button>
            </div>
          </div>
        </div>
        <div id={"parts"} className={"rail"} aria-label={"Machine components"}>
          {media.detail.map((item, index) => (
            <button key={index} aria-pressed={index === 0}>
              <span>
                <img src={item.src} alt="" loading="lazy" decoding="async" />
              </span>
              {item.title}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TrSamples({ media }: Pick<TrContent, "media">) {
  return (
    <section id={"material-versatility"} className={"zone wrap"}>
      <div className={"head"}>
        <div>
          <p className={"tag"}>
            <b>{"03"}</b>
            <i></i>
            {"Formed parts"}
          </p>
          <h2>{"Rolled samples"}</h2>
        </div>
        <p>
          {
            "Choose a shape close to your part. Open a sample to see which dimensions and features to include on the drawing."
          }
        </p>
      </div>
      <div className={"sampleTop"}>
        <div
          className={"tabs"}
          aria-label={"Filter rolled samples"}
          role={"group"}
        >
          <button aria-pressed={"true"}>{"All samples"}</button>
          <button aria-pressed={"false"}>{"Shells"}</button>
          <button aria-pressed={"false"}>{"Sleeves"}</button>
          <button aria-pressed={"false"}>{"Perforated"}</button>
          <button aria-pressed={"false"}>{"Seams"}</button>
        </div>
        <button
          id={"allWork"}
          aria-expanded={"false"}
          aria-controls={"gallery"}
          className={"inline"}
        >
          <span>{"View all 10 samples"}</span>
          <Icon name="plus" />
        </button>
      </div>
      <div id={"gallery"}>
        {media.work.map((item, index) => (
          <button
            key={index}
            className="work enlarge"
            data-set="work"
            data-no={index}
            data-cat={item.category}
            hidden={index >= 4}
          >
            <span className="specimen">
              <img
                src={item.src}
                alt={item.alt}
                loading="lazy"
                decoding="async"
              />
              <span className="circle">
                <Icon name="zoom" />
              </span>
            </span>
            <b>{item.title}</b>
          </button>
        ))}
      </div>
      <p className={"fine"}>
        {
          "These samples illustrate part shapes. Perforated sleeves require pre-punched blanks. Seam welding is a separate operation."
        }
      </p>
    </section>
  );
}

export function TrApplications({ media }: Pick<TrContent, "media">) {
  return (
    <section id={"industry-applications"} className={"industry"}>
      <div id={"caseBack"}>
        {media.industry.map((item, index) => (
          <div key={index} hidden={index !== 0}>
            <img
              src={item.src}
              alt={item.alt}
              loading="lazy"
              decoding="async"
            />
          </div>
        ))}
      </div>
      <div className={"wrap zone"}>
        <p className={"tag"}>
          <b>{"04"}</b>
          <i></i>
          {"Industry applications"}
        </p>
        <div id={"caseText"}>
          {media.industry.map((item, index) => (
            <article key={index} hidden={index !== 0}>
              <h2>{item.title}</h2>
              <p>
                <strong>{item.caption}</strong>
                {item.body}
              </p>
            </article>
          ))}
        </div>
        <div className={"pager"}>
          <button
            type={"button"}
            className={"circle"}
            aria-label={"Previous industry"}
            id={"casePrev"}
          >
            <Icon name="left" />
          </button>
          <span aria-live={"polite"} id={"caseCount"}>
            {"01 / 06"}
          </span>
          <button
            type={"button"}
            className={"circle"}
            aria-label={"Next industry"}
            id={"caseNext"}
          >
            <Icon name="right" />
          </button>
        </div>
        <div id={"caseNav"}>
          {media.industry.map((item, index) => (
            <button key={index} aria-pressed={index === 0}>
              <small>{number(index + 1)}</small>
              {item.title}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TrFaq({ faq }: Pick<TrContent, "faq">) {
  return (
    <section id={"faq"} className={"zone wrap duo"}>
      <div>
        <p className={"tag"}>
          <b>{"05"}</b>
          <i></i>
          {"Technical FAQ"}
        </p>
        <h2>{"Before you order"}</h2>
        <div className={"links"}>
          <button id={"compareFAQ"} className={"inline"}>
            {"Compare models "}
            <Icon name="ne" />
          </button>
          <a className={"inline"} href={"#request-a-quote"}>
            {"Discuss your part "}
            <Icon name="ne" />
          </a>
        </div>
      </div>
      <div>
        {faq.map(([question, answer], index) => (
          <details key={index} className="fold" open={index === 0}>
            <summary>
              {question} <Icon name="plus" />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function TrQuote({ email }: { email: string }) {
  return (
    <section id={"request-a-quote"} className={"quote"}>
      <div className={"wrap zone duo"}>
        <div>
          <p className={"tag"}>
            <i></i>
            {"ZYRON · Two-Roll"}
          </p>
          <h2>{"Request a quote"}</h2>
          <p>
            {
              "Share the sheet grade, thickness and cylinder dimensions. We’ll check the machine size and tooling for your part."
            }
          </p>
          <a className={"inline"} href={"mailto:" + email}>
            {email} <Icon name="ne" />
          </a>
          <div className={"summary"}>
            <p>{"Model for review"}</p>
            <h3 id={"rqName"}>{"Help me choose"}</h3>
            <div>
              <a href={"#technical-specifications"} className={"inline"}>
                {"Change model "}
                <Icon name="up" />
              </a>
              <button id={"clearModel"} hidden className={"inline"}>
                {"Clear selection"}
              </button>
            </div>
          </div>
        </div>
        <form id={"request"} method={"post"}>
          <div className={"formgrid"}>
            <label>
              {"Name"}
              <span>
                <input
                  type={"text"}
                  name={"name"}
                  placeholder={"Your name"}
                  maxLength={120}
                />
              </span>
            </label>
            <label>
              {"Company"}
              <span>
                <input
                  type={"text"}
                  name={"company"}
                  placeholder={"Company name"}
                  maxLength={120}
                />
              </span>
            </label>
            <label>
              {"Work email"}
              <span>
                <input
                  type={"email"}
                  name={"email"}
                  placeholder={"name@company.com"}
                  maxLength={120}
                />
              </span>
            </label>
            <label>
              {"Material & grade *"}
              <span>
                <input
                  type={"text"}
                  name={"grade"}
                  placeholder={"e.g. AISI 304"}
                  required
                  maxLength={120}
                />
              </span>
            </label>
            <label>
              {"Sheet thickness (mm) *"}
              <span>
                <input
                  type={"number"}
                  name={"thickness"}
                  placeholder={"1.5"}
                  required
                  min={"0.001"}
                  step={"any"}
                />
              </span>
            </label>
            <label>
              {"Axial length (mm) *"}
              <span>
                <input
                  type={"number"}
                  name={"length"}
                  placeholder={"800"}
                  required
                  min={"0.001"}
                  step={"any"}
                />
              </span>
            </label>
            <label>
              {"Target diameter (mm) *"}
              <span>
                <input
                  type={"number"}
                  name={"diameter"}
                  placeholder={"250"}
                  required
                  min={"0.001"}
                  step={"any"}
                />
                <select name={"basis"} aria-label={"Diameter basis"}>
                  <option>{"OD"}</option>
                  <option>{"ID"}</option>
                </select>
              </span>
            </label>
            <label>
              {"Quantity per batch *"}
              <span>
                <input
                  type={"number"}
                  name={"batch"}
                  placeholder={"500"}
                  required
                  min={"1"}
                  step={"1"}
                />
              </span>
            </label>
            <label className={"wide"}>
              {"Part requirements"}
              <textarea
                name={"notes"}
                rows={3}
                maxLength={3000}
                placeholder={
                  "Seam gap, tolerances, other diameters or drawing reference"
                }
              ></textarea>
            </label>
          </div>
          <p id={"rqWarning"} hidden role={"status"}></p>
          <button type={"submit"} className={"btn lime"} disabled>
            {"Download inquiry "}
            <Icon name="download" />
          </button>
          <p className={"fine"} role={"status"} id={"local"}>
            {
              "Save a draft to send with your drawing. This preview does not submit your information."
            }
          </p>
        </form>
      </div>
    </section>
  );
}

export function TrViewer() {
  return (
    <dialog id={"viewer"} aria-labelledby={"zoomTitle"}>
      <div className={"flex"}>
        <h3 id={"zoomTitle"}></h3>
        <button className={"circle close"} aria-label={"Close"}>
          <Icon name="close" />
        </button>
      </div>
      <div id={"zoomPic"}>
        <img id={"bigPicture"} alt={""} />
      </div>
      <div className={"flex"}>
        <p id={"zoomText"}></p>
        <div className={"pager"}>
          <button
            type={"button"}
            className={"circle"}
            aria-label={"Previous image"}
            id={"zoomPrev"}
          >
            <Icon name="left" />
          </button>
          <span aria-live={"polite"} id={"zoomCount"}>
            {"01 / 02"}
          </span>
          <button
            type={"button"}
            className={"circle"}
            aria-label={"Next image"}
            id={"zoomNext"}
          >
            <Icon name="right" />
          </button>
        </div>
      </div>
    </dialog>
  );
}

export function TrCompare({ spec }: Pick<TrContent, "spec">) {
  return (
    <dialog id={"compare"} aria-labelledby={"compareTitle"}>
      <div className={"flex"}>
        <h2 id={"compareTitle"}>{"Compare models"}</h2>
        <button className={"circle close"} aria-label={"Close"}>
          <Icon name="close" />
        </button>
      </div>
      <div className={"selects"}>
        <label>
          {"Model 1"}
          <select>
            {spec.map((m) => (
              <option key={m.id} value={m.id}>
                {m.duty} · {m.model}
              </option>
            ))}
          </select>
        </label>
        <label>
          {"Model 2"}
          <select>
            {spec.map((m) => (
              <option key={m.id} value={m.id}>
                {m.duty} · {m.model}
              </option>
            ))}
          </select>
        </label>
      </div>
      <table id={"compared"}></table>
      <div id={"usePair"}>
        <button className={"btn black"} data-use={"0"}>
          {"Quote first model"}
        </button>
        <button className={"btn black"} data-use={"1"}>
          {"Quote second model"}
        </button>
      </div>
    </dialog>
  );
}
