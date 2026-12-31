// Section markup adapted from the supplied press prototype.
import Image from "next/image";
import {
  pressRange,
  pressSummary,
  type PressContent,
} from "@/lib/product-detail/press";
const rowClasses = [
  "",
  "",
  "",
  "",
  "boundary",
  "",
  "",
  "boundary",
  "",
  "",
  "",
  "",
  "boundary",
  "",
  "",
  "",
  "boundary",
  "",
  "",
  "",
  "boundary",
  "",
  "boundary",
  "",
  "",
];
const paths = {
  chev: "M9 5l7 7-7 7",
  left: "M21 12H3m8 8-8-8 8-8",
  right: "M3 12h18M13 4l8 8-8 8",
  zoom: "M3 9V3h6M3 15v6h6m6-18h6v6m0 6v6h-6",
  down: "M12 3v18m-8-8 8 8 8-8",
  ne: "M5 19 19 5 M6 5h13v13",
  caret: "M5 9l7 7 7-7",
  compare: "M3 4h7v16H3zm11 0h7v16h-7z",
  download: "M12 2v13M6 9l6 6 6-6M3 16v5h18v-5",
  up: "M12 21V3m-8 8 8-8 8 8",
  plus: "M12 4v16M4 12h16",
  close: "M5 5l14 14M5 19 19 5",
} as const;
function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      className={"ico " + name}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
export function PressHero({
  copy,
  media,
  spec,
}: Pick<PressContent, "copy" | "media" | "spec">) {
  return (
    <section id={"overview"}>
      <div className={"wrap"}>
        <nav className={"crumbs"} aria-label={"Breadcrumb"}>
          <a href={"/"}>{"Home"}</a>
          <Icon name="chev" />
          <a href={"/products"}>{"Products"}</a>
          <Icon name="chev" />
          <span aria-current={"page"}>{copy.heading}</span>
        </nav>
        <div className={"stage"}>
          <div className={"intro"}>
            <div className={"tag"}>
              <i />
              {copy.eyebrow}
            </div>
            <h1>
              {copy.heading === "Mechanical Power Press" ? (
                <>
                  Mechanical
                  <br /> Power Press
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
                  type="button"
                  key={index}
                  className="enlarge"
                  data-group="hero"
                  data-index={index}
                  hidden={index !== 0}
                  aria-label={"Enlarge " + item.title}
                >
                  <Image
                    unoptimized
                    src={item.src}
                    width={item.width}
                    height={item.height}
                    alt={item.alt}
                    sizes="(max-width: 760px) 88vw, 50vw"
                    loading={index === 0 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : "auto"}
                    decoding="async"
                  />
                </button>
              ))}
            </div>
            <figcaption>
              <span id={"viewName"}>{media.hero[0].title}</span>
              <div className={"pager"}>
                <button
                  className={"circle"}
                  id={"heroPrev"}
                  aria-label={"Previous press view"}
                >
                  <Icon name="left" />
                </button>
                <span id={"heroCount"} aria-live={"polite"}>
                  {"01 "}
                  <i>{"/"}</i>
                  {" 02"}
                </span>
                <button
                  className={"circle"}
                  id={"heroNext"}
                  aria-label={"Next press view"}
                >
                  <Icon name="right" />
                </button>
              </div>
              <button
                className={"circle"}
                id={"zoomMachine"}
                aria-label={"Enlarge press image"}
              >
                <Icon name="zoom" />
              </button>
            </figcaption>
          </figure>
          <div className={"actions"}>
            <a className={"btn green"} href={"#technical-specifications"}>
              {"Find your press "}
              <Icon name="down" />
            </a>
            <a className={"btn press-quote-secondary"} href={"#request-a-quote"}>
              {"Request a quote "}
              <Icon name="ne" />
            </a>
          </div>
        </div>
        <div className={"metrics"}>
          <a href={"#technical-specifications"} data-series={"J23"}>
            <span>{"J23 nominal force"}</span>
            <b>
              {pressRange(spec, 0)} <em>kN</em>
            </b>
            <Icon name="ne" />
          </a>
          <a href={"#technical-specifications"} data-series={"J21"}>
            <span>{"J21 nominal force"}</span>
            <b>
              {pressRange(spec, 1)} <em>kN</em>
            </b>
            <Icon name="ne" />
          </a>
          <a href={"#technical-specifications"} data-series={"all"}>
            <span>{"Slide stroke"}</span>
            <b>
              {pressRange(spec, 2)} <em>mm</em>
            </b>
            <Icon name="ne" />
          </a>
          <a href={"#technical-specifications"} data-series={"all"}>
            <span>{"Stroke rate"}</span>
            <b>
              {pressRange(spec, 3)} <em>strokes/min</em>
            </b>
            <Icon name="ne" />
          </a>
        </div>
      </div>
    </section>
  );
}

export function PressNav({ show }: Pick<PressContent, "show">) {
  return (
    <nav className={"sections"} aria-label={"Product sections"}>
      <div className={"wrap row"}>
        <a href={"#overview"} className={"mini"}>
          {"J23 "}
          <i>{"/"}</i>
          {" J21"}
        </a>
        <button id={"toc"} aria-expanded={"false"} aria-controls={"anchors"}>
          {"Sections "}
          <Icon name="caret" />
        </button>
        <div id={"anchors"}>
          <a href={"#technical-specifications"} aria-current={"location"}>
            {"Models"}
          </a>
          {show.detail && <a href={"#product-details"}>{"Engineering"}</a>}
          {show.work && <a href={"#stamped-parts"}>{"Stamped parts"}</a>}
          {show.industry && (
            <a href={"#industry-applications"}>{"Applications"}</a>
          )}
          {show.faq && <a href={"#faq"}>{"FAQ"}</a>}
        </div>
        <a href={"#request-a-quote"} className={"inline"}>
          {"Request a quote "}
          <Icon name="ne" />
        </a>
      </div>
    </nav>
  );
}

export function PressModels({
  spec,
  copy,
}: Pick<PressContent, "spec" | "copy">) {
  return (
    <section id={"technical-specifications"} className={"wrap space"}>
      <div className={"head"}>
        <div>
          <div className={"tag"}>
            <span>{"01"}</span>
            <i></i>
            {"Technical specifications"}
          </div>
          <h2>{copy.models}</h2>
        </div>
        <p>
          {
            "Start with the nominal force and bed dimensions your die requires. Then compare the rating point, shut height and slide face."
          }
        </p>
      </div>
      <div className={"picker"}>
        <form id={"finder"}>
          <div className={"row"}>
            <h3>{"Minimum requirements"}</h3>
            <button type={"reset"} className={"reset"}>
              {"Reset"}
            </button>
          </div>
          <div className={"dims"}>
            <label>
              {"Nominal force"}
              <span>
                <input
                  type={"number"}
                  min={"0.001"}
                  step={"any"}
                  name={"force"}
                  inputMode={"decimal"}
                  placeholder={"e.g. 630"}
                />
                {"kN"}
              </span>
            </label>
            <label>
              {"Bed width"}
              <span>
                <input
                  type={"number"}
                  min={"0.001"}
                  step={"any"}
                  name={"width"}
                  inputMode={"decimal"}
                  placeholder={"e.g. 710"}
                />
                {"mm"}
              </span>
            </label>
            <label>
              {"Bed depth"}
              <span>
                <input
                  type={"number"}
                  min={"0.001"}
                  step={"any"}
                  name={"depth"}
                  inputMode={"decimal"}
                  placeholder={"e.g. 450"}
                />
                {"mm"}
              </span>
            </label>
            <button className={"btn black"} type={"submit"}>
              {"Filter models "}
              <Icon name="right" />
            </button>
          </div>
          <p id={"result"} role={"status"}>
            {
              "Bed width runs left to right. Depth runs front to back. Leave unknown fields empty."
            }
          </p>
        </form>
        <aside className={"selection"}>
          <div id={"selectionCopy"} aria-live={"polite"}>
            <div className={"tag"}>
              <i></i>
              {"Selected model"}
            </div>
            <h3 id={"selectedModel"}>{spec.models[0]}</h3>
            <div id={"ratings"}>{pressSummary(spec, 0)}</div>
          </div>
          <div className={"row"}>
            <a
              href={"#request-a-quote"}
              className={"btn black"}
              id={"quoteModel"}
            >
              {"Quote this press "}
              <Icon name="ne" />
            </a>
            <button className={"inline"} id={"compareOpen"}>
              <Icon name="compare" />
              {" Compare"}
            </button>
          </div>
        </aside>
      </div>
      <div className={"tableNav row"}>
        <div
          className={"tabs"}
          id={"series"}
          role={"group"}
          aria-label={"Filter by series"}
        >
          <button type={"button"} data-filter={"all"} aria-pressed={"true"}>
            {"All models"}
            <small>{"7"}</small>
          </button>
          <button type={"button"} data-filter={"J23"} aria-pressed={"false"}>
            {"J23"}
            <small>{"5"}</small>
          </button>
          <button type={"button"} data-filter={"J21"} aria-pressed={"false"}>
            {"J21"}
            <small>{"2"}</small>
          </button>
        </div>
        <button className={"inline"} id={"download"}>
          <Icon name="download" />
          {" Download specs (.csv)"}
        </button>
      </div>
      <div className={"tableTips row"}>
        <p>{"Select a model to highlight its specifications."}</p>
        <span>
          {"Scroll across "}
          <Icon name="right" />
        </span>
      </div>
      <div
        className={"scroll"}
        tabIndex={0}
        role={"region"}
        aria-label={"Full specifications for J23 and J21"}
      >
        <table id={"specTable"}>
          <thead>
            <tr>
              <th scope="col">Parameter</th>
              <th scope="col">Unit</th>
              {spec.models.map((name, i) => (
                <th
                  key={name}
                  className={i === 0 ? "chosen" : undefined}
                  scope="col"
                  data-col={i}
                >
                  <button type="button" data-model={i} aria-pressed={i === 0}>
                    {name}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {spec.rows.map(({ name, unit, values }, r) => (
              <tr key={name} className={rowClasses[r]}>
                <th className="name" scope="row">
                  {name}
                </th>
                <td>{unit}</td>
                {values.map((value, i) => (
                  <td
                    key={spec.models[i]}
                    className={i === 0 ? "chosen" : undefined}
                    data-col={i}
                  >
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div id={"empty"} hidden>
        {"No model meets all the figures entered. "}
        <button className={"inline"} id={"clear"}>
          {"Reset filters "}
          <Icon name="up" />
        </button>
      </div>
      <div className={"notes row"}>
        <div>
          {spec.notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>
        <button className={"inline compareBtn"}>
          {"Compare models "}
          <Icon name="compare" />
        </button>
      </div>
    </section>
  );
}

export function PressEngineering({
  media,
  spec,
  copy,
}: Pick<PressContent, "media" | "spec" | "copy">) {
  return (
    <section id={"product-details"} className={"silver"}>
      <div className={"wrap space"}>
        <div className={"head"}>
          <div>
            <div className={"tag"}>
              <span>{"02"}</span>
              <i></i>
              {"Machine engineering"}
            </div>
            <h2>{copy.engineering}</h2>
          </div>
        </div>
        <div className={"engineering"}>
          <div className={"partPic"}>
            {media.detail.map((item, index) => (
              <button
                type="button"
                key={index}
                className="enlarge"
                data-group="detail"
                data-index={index}
                hidden={index !== 0}
                aria-label={"Enlarge " + item.title}
              >
                <Image
                  unoptimized
                  src={item.src}
                  width={item.width}
                  height={item.height}
                  alt={item.alt}
                  sizes="(max-width: 760px) 88vw, 52vw"
                  loading="lazy"
                  decoding="async"
                />
                <span className="zoommark">
                  <Icon name="zoom" />
                </span>
              </button>
            ))}
          </div>
          <div className={"partInfo"}>
            <div id={"partCopy"}>
              {media.detail.map((item, index) => (
                <article key={index} hidden={index !== 0}>
                  <div className="tag">
                    <i />
                    {item.eyebrow}
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                  {item.motor && (
                    <div id="motorRef">
                      {spec.models[0]} / {spec.rows[20].values[0]} kW ·{" "}
                      {spec.rows[21].values[0]} rpm
                    </div>
                  )}
                </article>
              ))}
            </div>
            <div className={"pager"}>
              <button
                className={"circle"}
                id={"partPrev"}
                aria-label={"Previous component"}
              >
                <Icon name="left" />
              </button>
              <span id={"partCount"} aria-live={"polite"}>
                {"01 "}
                <i>{"/"}</i>
                {" 05"}
              </span>
              <button
                className={"circle"}
                id={"partNext"}
                aria-label={"Next component"}
              >
                <Icon name="right" />
              </button>
            </div>
          </div>
        </div>
        <div className={"rail"} id={"partNav"}>
          {media.detail.map((item, index) => (
            <button
              key={index}
              aria-label={item.title}
              aria-pressed={index === 0}
            >
              <Image
                unoptimized
                src={item.src}
                width={item.width}
                height={item.height}
                alt=""
                sizes="100px"
                loading="lazy"
                decoding="async"
              />
              <span>{item.title}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PressSamples({
  media,
  copy,
}: Pick<PressContent, "media" | "copy">) {
  return (
    <section id={"stamped-parts"} className={"wrap space"}>
      <div className={"head"}>
        <div>
          <div className={"tag"}>
            <span>{"03"}</span>
            <i></i>
            {"Part gallery"}
          </div>
          <h2>{copy.samples}</h2>
        </div>
        <p>
          {
            "Choose a shape close to your component. Open a part to see which details to mark on your drawing."
          }
        </p>
      </div>
      <div className={"tableNav row"}>
        <div
          className={"tabs"}
          id={"categories"}
          role={"group"}
          aria-label={"Filter part geometries"}
        >
          <button type={"button"} data-filter={"all"} aria-pressed={"true"}>
            {"All parts"}
            <small>{"10"}</small>
          </button>
          <button type={"button"} data-filter={"0"} aria-pressed={"false"}>
            {"Clips & brackets"}
            <small>
              {media.work.filter((item) => item.category === 0).length}
            </small>
          </button>
          <button type={"button"} data-filter={"1"} aria-pressed={"false"}>
            {"Sleeves & rings"}
            <small>
              {media.work.filter((item) => item.category === 1).length}
            </small>
          </button>
          <button type={"button"} data-filter={"2"} aria-pressed={"false"}>
            {"Formed parts"}
            <small>
              {media.work.filter((item) => item.category === 2).length}
            </small>
          </button>
        </div>
        <button
          className={"inline"}
          id={"allWork"}
          aria-controls={"gallery"}
          aria-expanded={"false"}
        >
          <span>{"View all 10 parts"}</span>
          <Icon name="plus" />
        </button>
      </div>
      <div id={"gallery"}>
        {media.work.map((item, index) => (
          <button
            key={index}
            className="sample enlarge"
            data-group="work"
            data-index={index}
            data-kind={item.category}
            hidden={index >= 4}
          >
            <span className="piece">
              <Image
                unoptimized
                src={item.src}
                width={item.width}
                height={item.height}
                alt={item.alt}
                sizes="(max-width: 760px) 45vw, 24vw"
                loading="lazy"
                decoding="async"
              />
              <span className="zoommark">
                <Icon name="zoom" />
              </span>
            </span>
            <strong>{item.title}</strong>
          </button>
        ))}
      </div>
      <p className={"sampleNote"}>
        {
          "Part shapes are shown for reference. Include your material grade, stock thickness and die layout with your drawing."
        }
      </p>
    </section>
  );
}

export function PressApplications({ media }: Pick<PressContent, "media">) {
  return (
    <section id={"industry-applications"}>
      <div id={"scene"}>
        {media.industry.map((item, index) => (
          <div key={index} hidden={index !== 0}>
            <Image
              unoptimized
              src={item.src}
              width={item.width}
              height={item.height}
              alt={item.alt}
              sizes="100vw"
              loading="lazy"
              decoding="async"
            />
          </div>
        ))}
      </div>
      <div className={"wrap space"}>
        <div className={"tag"}>
          <span>{"04"}</span>
          <i></i>
          {"Industry applications"}
        </div>
        <div id={"sceneText"}>
          {media.industry.map((item, index) => (
            <article key={index} hidden={index !== 0}>
              <h2>{item.title}</h2>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
        <div className={"pager"}>
          <button
            className={"circle"}
            id={"industryPrev"}
            aria-label={"Previous industry"}
          >
            <Icon name="left" />
          </button>
          <span id={"industryCount"} aria-live={"polite"}>
            {"01 "}
            <i>{"/"}</i>
            {" 06"}
          </span>
          <button
            className={"circle"}
            id={"industryNext"}
            aria-label={"Next industry"}
          >
            <Icon name="right" />
          </button>
        </div>
        <div id={"industryNav"}>
          {media.industry.map((item, index) => (
            <button key={index} aria-pressed={index === 0}>
              <small>{String(index + 1).padStart(2, "0")}</small>
              {item.title}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PressFaq({ faq }: Pick<PressContent, "faq">) {
  return (
    <section id={"faq"} className={"wrap space duo"}>
      <div>
        <div className={"tag"}>
          <span>{"05"}</span>
          <i></i>
          {"Technical FAQ"}
        </div>
        <h2>{"Before you order"}</h2>
        <div className={"links"}>
          <button className={"inline compareBtn"}>
            {"Compare models "}
            <Icon name="ne" />
          </button>
          <a href={"#request-a-quote"} className={"inline"}>
            {"Discuss your tooling "}
            <Icon name="ne" />
          </a>
        </div>
      </div>
      <div>
        {faq.map(([q, a], index) => (
          <details className="" open={index === 0} key={index}>
            <summary>
              {q} <Icon name="plus" />
            </summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function PressQuote({
  copy,
  liveInquiry,
}: Pick<PressContent, "copy"> & { liveInquiry: boolean }) {
  return (
    <section id={"request-a-quote"}>
      <div className={"wrap space duo"}>
        <div>
          <div className={"tag"}>
            <i></i>
            {"ZYRON · Mechanical presses"}
          </div>
          <h2>{copy.quote}</h2>
          <p>{copy.quoteIntro}</p>
          <div className={"recap"}>
            <span>{"Model selection"}</span>
            <h3 id={"rqModel"}>{"Help me choose"}</h3>
            <a className={"inline"} href={"#technical-specifications"}>
              {"Change model "}
              <Icon name="up" />
            </a>
            <button className={"inline"} id={"forget"} hidden>
              {"Clear selection"}
            </button>
          </div>
        </div>
        <form id={"rfq"}>
          <div className={"formGrid"}>
            <label>
              {"Name"}
              <input
                type={"text"}
                name={"name"}
                placeholder={"Your name"}
                maxLength={150}
              />
            </label>
            <label>
              {"Company"}
              <input
                type={"text"}
                name={"company"}
                placeholder={"Company name"}
                maxLength={150}
              />
            </label>
            <label>
              {"Work email *"}
              <input
                type={"email"}
                name={"email"}
                placeholder={"name@company.com"}
                required
                maxLength={150}
              />
            </label>
            <label>
              {"Material grade *"}
              <input
                type={"text"}
                name={"material"}
                placeholder={"e.g. SPCC"}
                required
                maxLength={150}
              />
            </label>
            <label>
              {"Stock thickness (mm)"}
              <input
                type={"number"}
                name={"thickness"}
                placeholder={"e.g. 1.2"}
                min={"0.001"}
                step={"any"}
              />
            </label>
            <label>
              {"Parts per batch"}
              <input
                type={"number"}
                name={"batch"}
                placeholder={"e.g. 5000"}
                min={"1"}
                step={"1"}
              />
            </label>
            <label>
              {"Required force (kN)"}
              <input
                type={"number"}
                name={"force"}
                placeholder={"e.g. 630"}
                min={"0.001"}
                step={"any"}
              />
            </label>
            <label>
              {"Die closed height (mm)"}
              <input
                type={"number"}
                name={"shut"}
                placeholder={"e.g. 300"}
                min={"0.001"}
                step={"any"}
              />
            </label>
            <label>
              {"Min. bed width (mm)"}
              <input
                type={"number"}
                name={"width"}
                placeholder={"Left to right"}
                min={"0.001"}
                step={"any"}
              />
            </label>
            <label>
              {"Min. bed depth (mm)"}
              <input
                type={"number"}
                name={"depth"}
                placeholder={"Front to back"}
                min={"0.001"}
                step={"any"}
              />
            </label>
            <label className={"full"}>
              {"Part and tooling requirements"}
              <textarea
                name={"notes"}
                rows={3}
                maxLength={3000}
                placeholder={
                  "Die layout, feed direction, mounting details and drawing reference"
                }
              ></textarea>
            </label>
          </div>
          <p id={"warn"} role={"status"} hidden></p>
          <div className="press-inquiry-actions">
            <button className="btn green" type="submit" disabled data-draft>
              Download inquiry <Icon name="download" />
            </button>
            {liveInquiry && (
              <button className="btn green" type="submit" disabled data-send>
                Send inquiry <Icon name="ne" />
              </button>
            )}
          </div>
          {liveInquiry && (
            <input name="website" hidden tabIndex={-1} autoComplete="off" />
          )}
          <p className={"fine"} id={"local"} role={"status"}>
            {liveInquiry
              ? "Send your inquiry online or download a draft to email with your drawing."
              : "This preview saves a draft on your device. No information is sent."}
          </p>
        </form>
      </div>
    </section>
  );
}

export function PressViewer() {
  return (
    <dialog id={"viewer"} aria-labelledby={"zoomTitle"}>
      <div className={"row"}>
        <h3 id={"zoomTitle"}></h3>
        <button className={"close circle"} aria-label={"Close"}>
          <Icon name="close" />
        </button>
      </div>
      <div className={"zoomBox"}>
        {/* The viewer assigns one source at a time, using the original full-size file. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img id="large" alt="" />
      </div>
      <div className={"row zoomBottom"}>
        <p id={"caption"}></p>
        <div className={"pager"}>
          <button
            className={"circle"}
            id={"zoomPrev"}
            aria-label={"Previous photo"}
          >
            <Icon name="left" />
          </button>
          <span id={"zoomCount"} aria-live={"polite"}>
            {"01 "}
            <i>{"/"}</i>
            {" 02"}
          </span>
          <button
            className={"circle"}
            id={"zoomNext"}
            aria-label={"Next photo"}
          >
            <Icon name="right" />
          </button>
        </div>
      </div>
      <button id={"useSample"} className={"inline"}>
        {"Include this reference in my inquiry "}
        <Icon name="ne" />
      </button>
    </dialog>
  );
}

export function PressCompare({ spec }: Pick<PressContent, "spec">) {
  return (
    <dialog id={"compare"} aria-labelledby={"compareLabel"}>
      <div className={"row"}>
        <h3 id={"compareLabel"}>{"Compare models"}</h3>
        <button className={"circle close"} aria-label={"Close"}>
          <Icon name="close" />
        </button>
      </div>
      <p className={"explain"}>
        {
          "Differences are highlighted in green. Scroll for all 25 specifications."
        }
      </p>
      <div className={"pair"}>
        <label>
          {"Model 1"}
          <select>
            {spec.models.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label>
          {"Model 2"}
          <select>
            {spec.models.map((name, i) => (
              <option key={name} value={i}>
                {name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div
        className={"compScroll"}
        tabIndex={0}
        role={"region"}
        aria-label={"Comparison table"}
      >
        <table id={"compTable"}></table>
      </div>
      <div className={"pair pairFooter"}>
        <button className={"btn black"} data-quote={"0"}>
          {"Quote model 1"}
        </button>
        <button className={"btn black"} data-quote={"1"}>
          {"Quote model 2"}
        </button>
      </div>
    </dialog>
  );
}
