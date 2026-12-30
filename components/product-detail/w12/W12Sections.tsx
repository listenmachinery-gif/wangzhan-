// Section markup ported from the supplied W12 prototype.
import Image from "next/image";
import { seriesMetrics, type W12Content } from "@/lib/product-detail/w12";
import { W12Choice, W12SpecRows } from "./W12Tables";
const paths = {
  left: "M20 12H4m7-7-7 7 7 7",
  right: "M4 12h16M13 5l7 7-7 7",
  zoom: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  down: "M12 4v16m-7-7 7 7 7-7",
  ne: "M5 19 19 5M6 5h13v13",
  caret: "m6 9 6 6 6-6",
  compare: "M3 4h7v16H3zm11 0h7v16h-7z",
  download: "M12 3v12m5-5-5 5-5-5M4 16v4h16v-4",
  up: "M5 12l7-7 7 7M12 5v14",
  plus: "M12 4v16M4 12h16",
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

export function W12Hero({
  copy,
  media,
  spec,
}: Pick<W12Content, "copy" | "media" | "spec">) {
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
              {copy.heading === "Hydraulic Four-Roll Plate Rolling Machine" ? (
                <>
                  Hydraulic
                  <br /> Four-Roll Plate
                  <br /> Rolling Machine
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
                  <Image
                    unoptimized
                    src={item.src}
                    width={item.width}
                    height={item.height}
                    alt={item.alt}
                    loading={index ? "lazy" : "eager"}
                    fetchPriority={index ? "auto" : "high"}
                    decoding="async"
                  />
                </button>
              ))}
            </div>
            <figcaption>
              <span id={"viewName"} aria-live={"polite"}>
                {"Right front view"}
              </span>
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
          <div className={"rating"}>
            <span>
              {"Capacity at 245 "}
              <em>{"MPa"}</em>
            </span>
            <b>{"Max. rolling / pre-bending"}</b>
          </div>
          <a href={"#technical-specifications"} data-show={"2050"}>
            <small>
              {"2,050 mm "}
              <span>{"working length"}</span>
            </small>
            <strong>
              {seriesMetrics(spec, 2050).thickness} <i>/</i>{" "}
              {seriesMetrics(spec, 2050).prebend} <em>mm</em>
            </strong>
            <Icon name="ne" />
          </a>
          <a href={"#technical-specifications"} data-show={"2550"}>
            <small>
              {"2,550 mm "}
              <span>{"working length"}</span>
            </small>
            <strong>
              {seriesMetrics(spec, 2550).thickness} <i>/</i>{" "}
              {seriesMetrics(spec, 2550).prebend} <em>mm</em>
            </strong>
            <Icon name="ne" />
          </a>
          <a href={"#technical-specifications"} data-show={"3100"}>
            <small>
              {"3,100 mm "}
              <span>{"working length"}</span>
            </small>
            <strong>
              {seriesMetrics(spec, 3100).thickness} <i>/</i>{" "}
              {seriesMetrics(spec, 3100).prebend} <em>mm</em>
            </strong>
            <Icon name="ne" />
          </a>
        </div>
      </div>
    </section>
  );
}

export function W12Nav({ showSupports }: { showSupports: boolean }) {
  return (
    <nav className={"bar"} aria-label={"Product sections"}>
      <div className={"wrap"}>
        <a className={"short"} href={"#overview"}>
          {"W12"}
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
          {showSupports && <a href="#plate-supports">Supports</a>}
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

export function W12Models({ spec }: Pick<W12Content, "spec">) {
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
            "Choose pre-bending if you need to curve the plate edges. Both thickness ratings are based on a plate yield strength of 245 MPa."
          }
        </p>
      </div>
      <div className={"picker"}>
        <form id={"rangeFilter"}>
          <div className={"flex"}>
            <strong>{"Match your plate to a W12"}</strong>
            <button type={"reset"} className={"reset"}>
              {"Reset"}
            </button>
          </div>
          <div className={"fields"}>
            <label>
              {"Plate thickness"}
              <span>
                <input
                  name={"thickness"}
                  type={"number"}
                  step={"any"}
                  min={"0.001"}
                  required
                  inputMode={"decimal"}
                  placeholder={"e.g. 10"}
                />
                {"mm"}
              </span>
            </label>
            <label>
              {"Plate width"}
              <span>
                <input
                  name={"width"}
                  type={"number"}
                  step={"any"}
                  min={"0.001"}
                  required
                  inputMode={"decimal"}
                  placeholder={"e.g. 2500"}
                />
                {"mm"}
              </span>
            </label>
            <label>
              {"Process"}
              <span>
                <select name={"process"}>
                  <option value={"thickness"}>{"Rolling"}</option>
                  <option value={"prebend"}>{"Pre-bending"}</option>
                </select>
              </span>
            </label>
            <button type={"submit"} className={"btn black"}>
              {"Check sizes "}
              <Icon name="right" />
            </button>
          </div>
          <p id={"fit"} role={"status"}>
            {"Measure plate width along the roll axis."}
          </p>
        </form>
        <aside className={"panel"}>
          <div aria-live={"polite"} id={"selected"}>
            <W12Choice model={spec[0]} />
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
      <div className={"flex tabletitle"}>
        <div
          role={"group"}
          aria-label={"Maximum roll working length"}
          id={"rollTypes"}
        >
          <button type={"button"} data-roll={"all"} aria-pressed={"true"}>
            {"All models "}
            <span>{"29"}</span>
          </button>
          <button type={"button"} data-roll={"2050"} aria-pressed={"false"}>
            {"2,050 mm "}
            <span>{"13"}</span>
          </button>
          <button type={"button"} data-roll={"2550"} aria-pressed={"false"}>
            {"2,550 mm "}
            <span>{"12"}</span>
          </button>
          <button type={"button"} data-roll={"3100"} aria-pressed={"false"}>
            {"3,100 mm "}
            <span>{"4"}</span>
          </button>
        </div>
        <button id={"csv"} className={"inline"}>
          <Icon name="download" />
          {" Download specs (.csv)"}
        </button>
      </div>
      <p className={"swipeNote"}>
        {"Swipe across the table for all specifications "}
        <Icon name="right" />
      </p>
      <div
        className={"scroll"}
        role={"region"}
        aria-label={"Machine specifications"}
        tabIndex={0}
      >
        <table id={"specTable"}>
          <thead>
            <tr>
              <th scope={"col"} title={"Model"} aria-label={"Model"}>
                {"Model"}
                <small></small>
              </th>
              <th
                scope={"col"}
                title={"Max. rolling thickness (mm)"}
                aria-label={"Max. rolling thickness (mm)"}
              >
                {"Max. rolling"}
                <br />
                {"thickness"}
                <small>{"(mm)"}</small>
              </th>
              <th
                scope={"col"}
                title={"Pre-bending thickness (mm)"}
                aria-label={"Pre-bending thickness (mm)"}
              >
                {"Pre-bending"}
                <br />
                {"thickness"}
                <small>{"(mm)"}</small>
              </th>
              <th
                scope={"col"}
                title={"Max. roll working length (mm)"}
                aria-label={"Max. roll working length (mm)"}
              >
                {"Max. roll"}
                <br />
                {"working length"}
                <small>{"(mm)"}</small>
              </th>
              <th
                scope={"col"}
                title={"Plate yield strength (MPa)"}
                aria-label={"Plate yield strength (MPa)"}
              >
                {"Plate yield"}
                <br />
                {"strength"}
                <small>{"(MPa)"}</small>
              </th>
              <th
                scope={"col"}
                title={"Top roll diameter (mm)"}
                aria-label={"Top roll diameter (mm)"}
              >
                {"Top roll"}
                <br />
                {"diameter"}
                <small>{"(mm)"}</small>
              </th>
              <th
                scope={"col"}
                title={"Bottom roll diameter (mm)"}
                aria-label={"Bottom roll diameter (mm)"}
              >
                {"Bottom roll"}
                <br />
                {"diameter"}
                <small>{"(mm)"}</small>
              </th>
              <th
                scope={"col"}
                title={"Side roll diameter (mm)"}
                aria-label={"Side roll diameter (mm)"}
              >
                {"Side roll"}
                <br />
                {"diameter"}
                <small>{"(mm)"}</small>
              </th>
              <th
                scope={"col"}
                title={"Main motor power (kW)"}
                aria-label={"Main motor power (kW)"}
              >
                {"Main motor"}
                <br />
                {"power"}
                <small>{"(kW)"}</small>
              </th>
            </tr>
          </thead>
          <tbody>
            <W12SpecRows spec={spec} />
          </tbody>
        </table>
      </div>
      <div id={"empty"} hidden>
        <p>
          {
            "No matching models. Try another working length or change the plate dimensions."
          }
        </p>
        <button className={"inline"} id={"clearFilters"}>
          {"Reset filters "}
          <Icon name="up" />
        </button>
      </div>
      <button
        className={"inline expand-spec"}
        type={"button"}
        aria-expanded={"false"}
        aria-controls={"specTable"}
      >
        {"Show full table"}
      </button>
      <div className={"flex footnote"}>
        <p className={"fine"}>
          {
            "Select a model to view its ratings or compare two sizes. For other yield strengths, include the material grade in your inquiry."
          }
        </p>
        <button className={"inline"} id={"reviewModel"}>
          {"Compare models "}
          <Icon name="compare" />
        </button>
      </div>
    </section>
  );
}

export function W12Engineering({ media }: Pick<W12Content, "media">) {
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
            <h2>{"Inside the W12"}</h2>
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
                <Image
                  unoptimized
                  src={item.src}
                  width={item.width}
                  height={item.height}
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
                  {index === 0 && (
                    <button type="button" className="inline wholeDrive">
                      View on machine <Icon name="zoom" />
                    </button>
                  )}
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
                <Image
                  unoptimized
                  src={item.src}
                  width={item.width}
                  height={item.height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              </span>
              {item.title}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function W12Samples({ media }: Pick<W12Content, "media">) {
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
              <Image
                unoptimized
                src={item.src}
                width={item.width}
                height={item.height}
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

export function W12Applications({ media }: Pick<W12Content, "media">) {
  return (
    <section id={"industry-applications"} className={"industry"}>
      <div id={"caseBack"}>
        {media.industry.map((item, index) => (
          <div key={index} hidden={index !== 0}>
            {item.src && (
              <Image
                unoptimized
                src={item.src}
                width={item.width}
                height={item.height}
                alt={item.alt}
                loading="lazy"
                decoding="async"
              />
            )}
          </div>
        ))}
      </div>
      <div className={"wrap zone"}>
        <p className={"tag"}>
          <b>{"05"}</b>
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

export function W12Faq({ faq }: Pick<W12Content, "faq">) {
  return (
    <section id={"faq"} className={"zone wrap duo"}>
      <div>
        <p className={"tag"}>
          <b>{"06"}</b>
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

export function W12Quote({
  email,
  liveInquiry,
}: {
  email: string;
  liveInquiry: boolean;
}) {
  return (
    <section id={"request-a-quote"} className={"quote"}>
      <div className={"wrap zone duo"}>
        <div>
          <p className={"tag"}>
            <i></i>
            {"ZYRON · Plate rolling"}
          </p>
          <h2>{"Request a quote"}</h2>
          <p>
            {
              "Share your material grade, plate size and target diameter. Tell us whether you need both ends pre-bent and how many parts you plan to make."
            }
          </p>
          <a className={"inline"} href={"mailto:" + email}>
            {email} <Icon name="ne" />
          </a>
          <div className={"summary"}>
            <p>{"Model selection"}</p>
            <h3 id={"rqName"}>{"Help me choose"}</h3>
            <p id={"rqSupport"} hidden></p>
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
              {liveInquiry ? "Name *" : "Name"}
              <span>
                <input
                  type={"text"}
                  name={"name"}
                  required={liveInquiry}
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
              {"Work email *"}
              <span>
                <input
                  type={"email"}
                  name={"email"}
                  placeholder={"name@company.com"}
                  required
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
              {"Plate thickness (mm) *"}
              <span>
                <input
                  type={"number"}
                  name={"thickness"}
                  placeholder={"12"}
                  required
                  min={"0.001"}
                  step={"any"}
                />
              </span>
            </label>
            <label>
              {"Plate width (mm) *"}
              <span>
                <input
                  type={"number"}
                  name={"width"}
                  placeholder={"2500"}
                  required
                  min={"0.001"}
                  step={"any"}
                />
              </span>
            </label>
            <label>
              {"Target diameter (mm)"}
              <span>
                <input
                  type={"number"}
                  name={"diameter"}
                  placeholder={"900"}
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
            <label className={"wide"} id={"processField"}>
              {"Process"}
              <select name={"process"}>
                <option value={"thickness"}>{"Rolling"}</option>
                <option value={"prebend"}>{"Pre-bending and rolling"}</option>
              </select>
            </label>
            <label className={"wide"}>
              {"Part requirements"}
              <textarea
                name={"notes"}
                rows={3}
                maxLength={3000}
                placeholder={
                  "For an arc, include the radius and angle. For a cylinder, include the seam gap and tolerances."
                }
              ></textarea>
            </label>
          </div>
          <p id={"rqWarning"} hidden role={"status"}></p>
          <div className="w12-inquiry-actions">
            <button type="submit" className="btn lime" disabled data-draft>
              Download inquiry <Icon name="download" />
            </button>
            {liveInquiry && (
              <button
                type="submit"
                className="btn lime"
                disabled
                data-submit-inquiry
              >
                Send inquiry <Icon name="ne" />
              </button>
            )}
          </div>
          {liveInquiry && (
            <input
              className="sr-only"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
            />
          )}
          <p className={"fine"} role={"status"} id={"local"}>
            {liveInquiry
              ? "Download a draft to email with your drawing, or send your inquiry online."
              : "Save a draft to send with your drawing. This preview does not submit your information."}
          </p>
        </form>
      </div>
    </section>
  );
}

export function W12Viewer() {
  return (
    <dialog id={"viewer"} aria-labelledby={"zoomTitle"}>
      <div className={"flex"}>
        <h3 id={"zoomTitle"}></h3>
        <button className={"circle close"} aria-label={"Close"}>
          <Icon name="close" />
        </button>
      </div>
      <div id={"zoomPic"}>
        {/* The gallery assigns the active source and corresponding ALT on open. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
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

export function W12Compare({ spec }: Pick<W12Content, "spec">) {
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
            {spec.map(model => <option key={model.id} value={model.id}>{model.model}</option>)}
          </select>
        </label>
        <label>
          {"Model 2"}
          <select>
            {spec.map(model => <option key={model.id} value={model.id}>{model.model}</option>)}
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
