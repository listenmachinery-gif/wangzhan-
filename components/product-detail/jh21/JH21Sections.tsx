/* eslint-disable @next/next/no-img-element -- the lightbox sets one original image dynamically. */
import Image from "next/image";
import {
  jh21Name,
  jh21Range,
  jh21Summary,
  jh21PartValue,
  type JH21Content,
  type JH21Spec,
} from "@/lib/product-detail/jh21";
import { JH21Overview, JH21FullSpec } from "./JH21Tables";
import { JH21Icon } from "./JH21Icon";
export function JH21Hero({
  copy,
  media,
  spec,
}: Pick<JH21Content, "copy" | "media"> & { spec: JH21Spec }) {
  return (
    <section id={"overview"}>
      <div className={"wrap"}>
        <nav className={"crumbs"} aria-label={"Breadcrumb"}>
          <a href={"/"}>{"Home"}</a>
          <JH21Icon name="chev" />
          <a href={"/products"}>{"Products"}</a>
          <JH21Icon name="chev" />
          <span aria-current={"page"}>{copy.heading}</span>
        </nav>
        <div className={"stage"}>
          <div className={"intro"}>
            <div className={"tag"}>
              <i />
              {copy.eyebrow}
            </div>
            <h1>
              {copy.heading === "JH21 Pneumatic Power Press" ? (
                <>
                  <span className="vh">JH21 </span>Pneumatic <br />
                  Power Press
                </>
              ) : (
                copy.heading
              )}
            </h1>
            <p>{copy.intro}</p>
          </div>
          <figure className={"product"}>
            <div className={"angles"}>
              <button
                className={"enlarge"}
                data-group={"hero"}
                data-index={"0"}
                aria-label={"Enlarge " + media.hero[0].title}
              >
                <Image
                  unoptimized
                  src={media.hero[0].src}
                  width={media.hero[0].width}
                  height={media.hero[0].height}
                  alt={media.hero[0].alt}
                  sizes="(max-width: 720px) 90vw, 50vw"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </button>
              <button
                className={"enlarge"}
                data-group={"hero"}
                data-index={"1"}
                aria-label={"Enlarge " + media.hero[1].title}
                hidden
              >
                <Image
                  unoptimized
                  src={media.hero[1].src}
                  width={media.hero[1].width}
                  height={media.hero[1].height}
                  alt={media.hero[1].alt}
                  sizes="(max-width: 720px) 90vw, 50vw"
                  loading="lazy"
                  decoding="async"
                />
              </button>
            </div>
            <figcaption>
              <span id={"viewName"}>{media.hero[0].title}</span>
              <div className={"pager"}>
                <button
                  className={"circle"}
                  id={"heroPrev"}
                  aria-label={"Previous press view"}
                >
                  <JH21Icon name="left" />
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
                  <JH21Icon name="right" />
                </button>
              </div>
              <button
                className={"circle"}
                id={"zoomMachine"}
                aria-label={"Enlarge press image"}
              >
                <JH21Icon name="zoom" />
              </button>
            </figcaption>
          </figure>
          <div className={"actions"}>
            <a className={"btn green"} href={"#technical-specifications"}>
              {"Find your model "}
              <JH21Icon name="down" />
            </a>
            <a className={"btn jh21-quote-secondary"} href={"#request-a-quote"}>
              {"Request a quote "}
              <JH21Icon name="ne" />
            </a>
          </div>
        </div>
        <div className={"metrics"}>
          <a href={"#technical-specifications"} data-series={"2"}>
            <span>{"Nominal force"}</span>
            <b>
              {jh21Range(spec, 2)} <em>kN</em>
            </b>
            <JH21Icon name="ne" />
            <JH21Icon name="ne" />
          </a>
          <a href={"#technical-specifications"} data-series={"4"}>
            <span>{"Slide stroke"}</span>
            <b>
              {jh21Range(spec, 4)} <em>mm</em>
            </b>
            <JH21Icon name="ne" />
            <JH21Icon name="ne" />
          </a>
          <a href={"#technical-specifications"} data-series={"5"}>
            <span>{"Fixed stroke rate"}</span>
            <b>
              {jh21Range(spec, 5)} <em>spm</em>
            </b>
            <JH21Icon name="ne" />
            <JH21Icon name="ne" />
          </a>
          <a href={"#technical-specifications"} data-series={"7"}>
            <span>{"Max. die set height"}</span>
            <b>
              {jh21Range(spec, 7)} <em>mm</em>
            </b>
            <JH21Icon name="ne" />
            <JH21Icon name="ne" />
          </a>
        </div>
      </div>
    </section>
  );
}

export function JH21Nav({ show }: Pick<JH21Content, "show">) {
  return (
    <nav className={"sections"} aria-label={"Product sections"}>
      <div className={"wrap row"}>
        <a href={"#overview"} className={"mini"}>
          {"JH21"}
        </a>
        <button id={"toc"} aria-expanded={"false"} aria-controls={"anchors"}>
          {"Sections "}
          <JH21Icon name="caret" />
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
          <JH21Icon name="ne" />
        </a>
      </div>
    </nav>
  );
}

export function JH21Models({
  copy,
  spec,
}: Pick<JH21Content, "copy"> & { spec: JH21Spec }) {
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
        <p>{copy.modelsIntro}</p>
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
                  placeholder={"e.g. 600"}
                />
                {"kN"}
              </span>
            </label>
            <label>
              {"Bolster width"}
              <span>
                <input
                  type={"number"}
                  min={"0.001"}
                  step={"any"}
                  name={"width"}
                  inputMode={"decimal"}
                  placeholder={"e.g. 930"}
                />
                {"mm"}
              </span>
            </label>
            <label>
              {"Bolster depth"}
              <span>
                <input
                  type={"number"}
                  min={"0.001"}
                  step={"any"}
                  name={"depth"}
                  inputMode={"decimal"}
                  placeholder={"e.g. 520"}
                />
                {"mm"}
              </span>
            </label>
            <button className={"btn black"} type={"submit"}>
              {"Filter models "}
              <JH21Icon name="right" />
            </button>
          </div>
          <p id={"result"} role={"status"}>
            {
              "Width runs left to right. Depth runs front to back. Leave unknown fields empty."
            }
          </p>
        </form>
        <aside className={"selection"}>
          <div id={"selectionCopy"} aria-live={"polite"}>
            <div className={"tag"}>
              <i></i>
              {"Model preview"}
            </div>
            <h3 id={"selectedModel"}>{jh21Name(spec.rows[4])}</h3>
            <div id={"ratings"}>{jh21Summary(spec.rows[4])}</div>
          </div>
          <div className={"row"}>
            <a
              href={"#request-a-quote"}
              className={"btn black"}
              id={"quoteModel"}
            >
              {"Quote this model "}
              <JH21Icon name="ne" />
            </a>
            <button className={"inline"} id={"compareOpen"}>
              <JH21Icon name="compare" />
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
          aria-label={"Specification layout"}
        >
          <button type={"button"} data-filter={"all"} aria-pressed={"true"}>
            {"H / S overview"}
            <small>{"11"}</small>
          </button>
          <button type={"button"} data-filter={"H"} aria-pressed={"false"}>
            {"H details"}
            <small>{"26"}</small>
          </button>
          <button type={"button"} data-filter={"S"} aria-pressed={"false"}>
            {"S details"}
            <small>{"26"}</small>
          </button>
        </div>
        <button className={"inline"} id={"download"}>
          <JH21Icon name="download" />
          {" Download specs (.csv)"}
        </button>
      </div>
      <div className={"tableTips row"}>
        <p id={"tableHint"}>
          {
            "Select a model to compare H and S. Select a value to highlight that variant."
          }
        </p>
        <span>
          {"Scroll across "}
          <JH21Icon name="right" />
        </span>
      </div>
      <div
        className={"scroll"}
        tabIndex={0}
        role={"region"}
        aria-label={"JH21 model comparison"}
      >
        <JH21Overview spec={spec} />
        <JH21FullSpec spec={spec} variant="H" />
        <JH21FullSpec spec={spec} variant="S" />
      </div>
      <div id={"empty"} hidden>
        {"No model meets all the figures entered. "}
        <button className={"inline"} id={"clear"}>
          {"Reset filters "}
          <JH21Icon name="up" />
        </button>
      </div>
      <div className={"notes row"}>
        <div>
          <p>
            {
              "L–R means left to right. F–B means front to back. Stroke rates are in strokes per minute (spm)."
            }
          </p>
          <p>
            {
              "Use the die drawing and load requirements to check the shortlisted models."
            }
          </p>
        </div>
        <button className={"inline compareBtn"}>
          {"Compare models "}
          <JH21Icon name="compare" />
        </button>
      </div>
    </section>
  );
}

export function JH21Engineering({
  copy,
  media,
  spec,
}: Pick<JH21Content, "copy" | "media"> & { spec: JH21Spec }) {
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
          <p>{copy.engineeringIntro}</p>
        </div>
        <div className={"engineering"}>
          <div className={"locate"}>
            <div className={"map"}>
              <Image
                unoptimized
                src={media.hero[1].src}
                width={media.hero[1].width}
                height={media.hero[1].height}
                alt={media.hero[1].alt}
                sizes="(max-width: 720px) 90vw, 50vw"
                loading="lazy"
                decoding="async"
              />
              <button
                data-locate={"0"}
                aria-pressed={"true"}
                aria-label={media.detail[0].title}
                style={{ left: "64%", top: "68%" }}
              >
                {"01"}
              </button>
              <button
                data-locate={"1"}
                aria-pressed={"false"}
                aria-label={media.detail[1].title}
                style={{ left: "52%", top: "62%" }}
              >
                {"02"}
              </button>
              <button
                data-locate={"2"}
                aria-pressed={"false"}
                aria-label={media.detail[2].title}
                style={{ left: "44%", top: "53%" }}
              >
                {"03"}
              </button>
              <button
                data-locate={"3"}
                aria-pressed={"false"}
                aria-label={media.detail[3].title}
                style={{ left: "19%", top: "62%" }}
              >
                {"04"}
              </button>
              <button
                data-locate={"4"}
                aria-pressed={"false"}
                aria-label={media.detail[4].title}
                style={{ left: "33%", top: "43%" }}
              >
                {"05"}
              </button>
            </div>
          </div>
          <div className={"partPic"}>
            <button
              data-group={"detail"}
              data-index={"0"}
              className={"enlarge"}
              aria-label={"Enlarge " + media.detail[0].title}
            >
              <Image
                unoptimized
                src={media.detail[0].src}
                width={media.detail[0].width}
                height={media.detail[0].height}
                alt={media.detail[0].alt}
                sizes="(max-width: 720px) 90vw, 36vw"
                loading="lazy"
                decoding="async"
              />
              <span className={"zoommark"}>
                <JH21Icon name="zoom" />
              </span>
            </button>
            <button
              data-group={"detail"}
              data-index={"1"}
              className={"enlarge"}
              aria-label={"Enlarge " + media.detail[1].title}
              hidden
            >
              <Image
                unoptimized
                src={media.detail[1].src}
                width={media.detail[1].width}
                height={media.detail[1].height}
                alt={media.detail[1].alt}
                sizes="(max-width: 720px) 90vw, 36vw"
                loading="lazy"
                decoding="async"
              />
              <span className={"zoommark"}>
                <JH21Icon name="zoom" />
              </span>
            </button>
            <button
              data-group={"detail"}
              data-index={"2"}
              className={"enlarge"}
              aria-label={"Enlarge " + media.detail[2].title}
              hidden
            >
              <Image
                unoptimized
                src={media.detail[2].src}
                width={media.detail[2].width}
                height={media.detail[2].height}
                alt={media.detail[2].alt}
                sizes="(max-width: 720px) 90vw, 36vw"
                loading="lazy"
                decoding="async"
              />
              <span className={"zoommark"}>
                <JH21Icon name="zoom" />
              </span>
            </button>
            <button
              data-group={"detail"}
              data-index={"5"}
              className={"enlarge"}
              aria-label={"Enlarge " + media.detail[5].title}
              hidden
            >
              <Image
                unoptimized
                src={media.detail[5].src}
                width={media.detail[5].width}
                height={media.detail[5].height}
                alt={media.detail[5].alt}
                sizes="(max-width: 720px) 90vw, 36vw"
                loading="lazy"
                decoding="async"
              />
              <span className={"zoommark"}>
                <JH21Icon name="zoom" />
              </span>
            </button>
            <button
              data-group={"detail"}
              data-index={"4"}
              className={"enlarge"}
              aria-label={"Enlarge " + media.detail[4].title}
              hidden
            >
              <Image
                unoptimized
                src={media.detail[4].src}
                width={media.detail[4].width}
                height={media.detail[4].height}
                alt={media.detail[4].alt}
                sizes="(max-width: 720px) 90vw, 36vw"
                loading="lazy"
                decoding="async"
              />
              <span className={"zoommark"}>
                <JH21Icon name="zoom" />
              </span>
            </button>
            <button
              className={"enlarge"}
              data-group={"detail"}
              data-index={"3"}
              hidden
            >
              <Image
                unoptimized
                src={media.detail[3].src}
                width={media.detail[3].width}
                height={media.detail[3].height}
                alt={media.detail[3].alt}
                sizes="(max-width: 720px) 90vw, 36vw"
                loading="lazy"
                decoding="async"
              />
            </button>
          </div>
          <div className={"partInfo"}>
            <div id={"partCopy"}>
              <article>
                <div className={"tag"}>
                  <i></i>
                  {"Tool support"}
                </div>
                <h3>{media.detail[0].title}</h3>
                <p>{media.detail[0].body}</p>
                <div className={"ref"} data-ref={"0"}>
                  <b>{jh21Name(spec.rows[4])}</b>
                  {jh21PartValue(spec.rows[4], 0)}
                </div>
              </article>
              <article hidden>
                <div className={"tag"}>
                  <i></i>
                  {"Die clearance"}
                </div>
                <h3>{media.detail[1].title}</h3>
                <p>{media.detail[1].body}</p>
                <div className={"ref"} data-ref={"1"}>
                  <b>{jh21Name(spec.rows[4])}</b>
                  {jh21PartValue(spec.rows[4], 1)}
                </div>
              </article>
              <article hidden>
                <div className={"tag"}>
                  <i></i>
                  {"Tool mounting"}
                </div>
                <h3>{media.detail[2].title}</h3>
                <p>{media.detail[2].body}</p>
                <div className={"ref"} data-ref={"2"}>
                  <b>{jh21Name(spec.rows[4])}</b>
                  {jh21PartValue(spec.rows[4], 2)}
                </div>
              </article>
              <article hidden>
                <div className={"tag"}>
                  <i></i>
                  {"Maintenance"}
                </div>
                <h3>{media.detail[3].title}</h3>
                <p>{media.detail[5].body}</p>
                <div className={"ref"} data-ref={"3"} hidden></div>
                <button className={"inline"} id={"otherView"}>
                  {"View alternate photo "}
                  <JH21Icon name="ne" />
                </button>
              </article>
              <article hidden>
                <div className={"tag"}>
                  <i></i>
                  {"Setup controls"}
                </div>
                <h3>{media.detail[4].title}</h3>
                <p>{media.detail[4].body}</p>
                <div className={"ref"} data-ref={"4"} hidden></div>
              </article>
            </div>
            <div className={"pager"}>
              <button
                className={"circle"}
                id={"partPrev"}
                aria-label={"Previous component"}
              >
                <JH21Icon name="left" />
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
                <JH21Icon name="right" />
              </button>
            </div>
          </div>
        </div>
        <div className={"rail"} id={"partNav"}>
          <button aria-label={media.detail[0].title} aria-pressed={"true"}>
            <Image
              unoptimized
              src={media.detail[0].src}
              width={media.detail[0].width}
              height={media.detail[0].height}
              alt={""}
              sizes="90px"
              loading="lazy"
              decoding="async"
            />
            <span>
              <small>{"01"}</small>
              {media.detail[0].title}
            </span>
          </button>
          <button aria-label={media.detail[1].title} aria-pressed={"false"}>
            <Image
              unoptimized
              src={media.detail[1].src}
              width={media.detail[1].width}
              height={media.detail[1].height}
              alt={""}
              sizes="90px"
              loading="lazy"
              decoding="async"
            />
            <span>
              <small>{"02"}</small>
              {media.detail[1].title}
            </span>
          </button>
          <button aria-label={media.detail[2].title} aria-pressed={"false"}>
            <Image
              unoptimized
              src={media.detail[2].src}
              width={media.detail[2].width}
              height={media.detail[2].height}
              alt={""}
              sizes="90px"
              loading="lazy"
              decoding="async"
            />
            <span>
              <small>{"03"}</small>
              {media.detail[2].title}
            </span>
          </button>
          <button aria-label={media.detail[3].title} aria-pressed={"false"}>
            <Image
              unoptimized
              src={media.detail[5].src}
              width={media.detail[5].width}
              height={media.detail[5].height}
              alt={""}
              sizes="90px"
              loading="lazy"
              decoding="async"
            />
            <span>
              <small>{"04"}</small>
              {media.detail[3].title}
            </span>
          </button>
          <button aria-label={media.detail[4].title} aria-pressed={"false"}>
            <Image
              unoptimized
              src={media.detail[4].src}
              width={media.detail[4].width}
              height={media.detail[4].height}
              alt={""}
              sizes="90px"
              loading="lazy"
              decoding="async"
            />
            <span>
              <small>{"05"}</small>
              {media.detail[4].title}
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}

export function JH21Samples({
  copy,
  media,
}: Pick<JH21Content, "copy" | "media">) {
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
        <p>{copy.samplesIntro}</p>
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
            {"Enclosures"}
            <small>{"4"}</small>
          </button>
          <button type={"button"} data-filter={"1"} aria-pressed={"false"}>
            {"Contacts"}
            <small>{"2"}</small>
          </button>
          <button type={"button"} data-filter={"2"} aria-pressed={"false"}>
            {"Clips & hardware"}
            <small>{"4"}</small>
          </button>
        </div>
        <button
          className={"inline"}
          id={"allWork"}
          aria-controls={"gallery"}
          aria-expanded={"false"}
        >
          <span>{"View all 10 parts"}</span>
          <JH21Icon name="plus" />
        </button>
      </div>
      <div id={"gallery"}>
        <button
          className={"sample enlarge"}
          data-group={"work"}
          data-index={"6"}
          data-kind={"0"}
          data-work-set={"6"}
        >
          <span className={"piece"}>
            <Image
              unoptimized
              src={media.work[6].src}
              width={media.work[6].width}
              height={media.work[6].height}
              alt={media.work[6].alt}
              sizes="(max-width: 720px) 45vw, 25vw"
              loading="lazy"
              decoding="async"
            />
            <span className={"zoommark"}>
              <JH21Icon name="zoom" />
            </span>
          </span>
          <strong>{media.work[6].title}</strong>
        </button>
        <button
          className={"sample enlarge"}
          data-group={"work"}
          data-index={"2"}
          data-kind={"1"}
          data-work-set={"contact"}
        >
          <span className={"piece"}>
            <Image
              unoptimized
              src={media.work[2].src}
              width={media.work[2].width}
              height={media.work[2].height}
              alt={media.work[2].alt}
              sizes="(max-width: 720px) 45vw, 25vw"
              loading="lazy"
              decoding="async"
            />
            <span className={"views"}>{"4 views"}</span>
            <span className={"zoommark"}>
              <JH21Icon name="zoom" />
            </span>
          </span>
          <strong>{media.work[2].title}</strong>
        </button>
        <button
          className={"enlarge"}
          data-group={"work"}
          data-index={"3"}
          data-kind={"1"}
          hidden
          data-work-set={"contact"}
        >
          <Image
            unoptimized
            src={media.work[3].src}
            width={media.work[3].width}
            height={media.work[3].height}
            alt={media.work[3].alt}
            sizes="(max-width: 720px) 45vw, 25vw"
            loading="lazy"
            decoding="async"
          />
        </button>
        <button
          className={"enlarge"}
          data-group={"work"}
          data-index={"4"}
          data-kind={"1"}
          hidden
          data-work-set={"contact"}
        >
          <Image
            unoptimized
            src={media.work[4].src}
            width={media.work[4].width}
            height={media.work[4].height}
            alt={media.work[4].alt}
            sizes="(max-width: 720px) 45vw, 25vw"
            loading="lazy"
            decoding="async"
          />
        </button>
        <button
          className={"enlarge"}
          data-group={"work"}
          data-index={"5"}
          data-kind={"1"}
          hidden
          data-work-set={"contact"}
        >
          <Image
            unoptimized
            src={media.work[5].src}
            width={media.work[5].width}
            height={media.work[5].height}
            alt={media.work[5].alt}
            sizes="(max-width: 720px) 45vw, 25vw"
            loading="lazy"
            decoding="async"
          />
        </button>
        <button
          className={"sample enlarge"}
          data-group={"work"}
          data-index={"9"}
          data-kind={"2"}
          data-work-set={"9"}
        >
          <span className={"piece"}>
            <Image
              unoptimized
              src={media.work[9].src}
              width={media.work[9].width}
              height={media.work[9].height}
              alt={media.work[9].alt}
              sizes="(max-width: 720px) 45vw, 25vw"
              loading="lazy"
              decoding="async"
            />
            <span className={"zoommark"}>
              <JH21Icon name="zoom" />
            </span>
          </span>
          <strong>{media.work[9].title}</strong>
        </button>
        <button
          className={"sample enlarge"}
          data-group={"work"}
          data-index={"11"}
          data-kind={"2"}
          data-work-set={"11"}
        >
          <span className={"piece"}>
            <Image
              unoptimized
              src={media.work[11].src}
              width={media.work[11].width}
              height={media.work[11].height}
              alt={media.work[11].alt}
              sizes="(max-width: 720px) 45vw, 25vw"
              loading="lazy"
              decoding="async"
            />
            <span className={"zoommark"}>
              <JH21Icon name="zoom" />
            </span>
          </span>
          <strong>{media.work[11].title}</strong>
        </button>
        <button
          className={"sample enlarge"}
          data-group={"work"}
          data-index={"0"}
          data-kind={"0"}
          hidden
          data-work-set={"enclosure"}
        >
          <span className={"piece"}>
            <Image
              unoptimized
              src={media.work[0].src}
              width={media.work[0].width}
              height={media.work[0].height}
              alt={media.work[0].alt}
              sizes="(max-width: 720px) 45vw, 25vw"
              loading="lazy"
              decoding="async"
            />
            <span className={"views"}>{"2 views"}</span>
            <span className={"zoommark"}>
              <JH21Icon name="zoom" />
            </span>
          </span>
          <strong>{media.work[0].title}</strong>
        </button>
        <button
          className={"enlarge"}
          data-group={"work"}
          data-index={"1"}
          data-kind={"0"}
          hidden
          data-work-set={"enclosure"}
        >
          <Image
            unoptimized
            src={media.work[1].src}
            width={media.work[1].width}
            height={media.work[1].height}
            alt={media.work[1].alt}
            sizes="(max-width: 720px) 45vw, 25vw"
            loading="lazy"
            decoding="async"
          />
        </button>
        <button
          className={"sample enlarge"}
          data-group={"work"}
          data-index={"7"}
          data-kind={"0"}
          hidden
          data-work-set={"7"}
        >
          <span className={"piece"}>
            <Image
              unoptimized
              src={media.work[7].src}
              width={media.work[7].width}
              height={media.work[7].height}
              alt={media.work[7].alt}
              sizes="(max-width: 720px) 45vw, 25vw"
              loading="lazy"
              decoding="async"
            />
            <span className={"zoommark"}>
              <JH21Icon name="zoom" />
            </span>
          </span>
          <strong>{media.work[7].title}</strong>
        </button>
        <button
          className={"sample enlarge"}
          data-group={"work"}
          data-index={"8"}
          data-kind={"1"}
          hidden
          data-work-set={"8"}
        >
          <span className={"piece"}>
            <Image
              unoptimized
              src={media.work[8].src}
              width={media.work[8].width}
              height={media.work[8].height}
              alt={media.work[8].alt}
              sizes="(max-width: 720px) 45vw, 25vw"
              loading="lazy"
              decoding="async"
            />
            <span className={"zoommark"}>
              <JH21Icon name="zoom" />
            </span>
          </span>
          <strong>{media.work[8].title}</strong>
        </button>
        <button
          className={"sample enlarge"}
          data-group={"work"}
          data-index={"10"}
          data-kind={"2"}
          hidden
          data-work-set={"10"}
        >
          <span className={"piece"}>
            <Image
              unoptimized
              src={media.work[10].src}
              width={media.work[10].width}
              height={media.work[10].height}
              alt={media.work[10].alt}
              sizes="(max-width: 720px) 45vw, 25vw"
              loading="lazy"
              decoding="async"
            />
            <span className={"zoommark"}>
              <JH21Icon name="zoom" />
            </span>
          </span>
          <strong>{media.work[10].title}</strong>
        </button>
        <button
          className={"sample enlarge"}
          data-group={"work"}
          data-index={"12"}
          data-kind={"2"}
          hidden
          data-work-set={"12"}
        >
          <span className={"piece"}>
            <Image
              unoptimized
              src={media.work[12].src}
              width={media.work[12].width}
              height={media.work[12].height}
              alt={media.work[12].alt}
              sizes="(max-width: 720px) 45vw, 25vw"
              loading="lazy"
              decoding="async"
            />
            <span className={"zoommark"}>
              <JH21Icon name="zoom" />
            </span>
          </span>
          <strong>{media.work[12].title}</strong>
        </button>
        <button
          className={"sample enlarge"}
          data-group={"work"}
          data-index={"13"}
          data-kind={"0"}
          hidden
          data-work-set={"13"}
        >
          <span className={"piece"}>
            <Image
              unoptimized
              src={media.work[13].src}
              width={media.work[13].width}
              height={media.work[13].height}
              alt={media.work[13].alt}
              sizes="(max-width: 720px) 45vw, 25vw"
              loading="lazy"
              decoding="async"
            />
            <span className={"zoommark"}>
              <JH21Icon name="zoom" />
            </span>
          </span>
          <strong>{media.work[13].title}</strong>
        </button>
      </div>
      <p className={"sampleNote"}>
        {
          "Part shapes are shown for reference. Include your material grade, stock thickness and die layout with your drawing."
        }
      </p>
    </section>
  );
}

export function JH21Applications({ media }: Pick<JH21Content, "media">) {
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
            <JH21Icon name="left" />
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
            <JH21Icon name="right" />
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

export function JH21Faq({ faq }: Pick<JH21Content, "faq">) {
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
            <JH21Icon name="ne" />
          </button>
          <a href={"#request-a-quote"} className={"inline"}>
            {"Discuss your tooling "}
            <JH21Icon name="ne" />
          </a>
        </div>
      </div>
      <div>
        {faq.map(([question, answer], index) => (
          <details key={index} open={index === 0}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function JH21Quote({
  copy,
  liveInquiry,
}: Pick<JH21Content, "copy"> & { liveInquiry: boolean }) {
  return (
    <section id={"request-a-quote"}>
      <div className={"wrap space duo"}>
        <div>
          <div className={"tag"}>
            <i></i>
            {"JH21 · Pneumatic power press"}
          </div>
          <h2>{copy.quote}</h2>
          <p>{copy.quoteIntro}</p>
          <div className={"recap"}>
            <span>{"Model selection"}</span>
            <h3 id={"rqModel"}>{"Help me choose"}</h3>
            <a className={"inline"} href={"#technical-specifications"}>
              {"Change model "}
              <JH21Icon name="up" />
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
                placeholder={"e.g. 600"}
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
              {"Bolster width (mm)"}
              <input
                type={"number"}
                name={"width"}
                placeholder={"Left to right"}
                min={"0.001"}
                step={"any"}
              />
            </label>
            <label>
              {"Bolster depth (mm)"}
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
          <div className="jh21-inquiry-actions">
            <button className="btn green" type="submit" disabled data-draft>
              Download inquiry <JH21Icon name="download" />
            </button>
            {liveInquiry && (
              <button className="btn green" type="submit" disabled data-send>
                Send inquiry <JH21Icon name="ne" />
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

export function JH21Viewer() {
  return (
    <dialog id={"viewer"} aria-labelledby={"zoomTitle"}>
      <div className={"row"}>
        <h3 id={"zoomTitle"}></h3>
        <button className={"close circle"} aria-label={"Close"}>
          <JH21Icon name="close" />
        </button>
      </div>
      <div className={"zoomBox"}>
        <img id={"large"} alt={""} />
      </div>
      <div className={"row zoomBottom"}>
        <p id={"caption"}></p>
        <div className={"pager"}>
          <button
            className={"circle"}
            id={"zoomPrev"}
            aria-label={"Previous photo"}
          >
            <JH21Icon name="left" />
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
            <JH21Icon name="right" />
          </button>
        </div>
      </div>
      <button id={"useSample"} className={"inline"}>
        {"Include this reference in my inquiry "}
        <JH21Icon name="ne" />
      </button>
    </dialog>
  );
}

export function JH21Compare({ spec }: { spec: JH21Spec }) {
  return (
    <dialog id={"compare"} aria-labelledby={"compareLabel"}>
      <div className={"row"}>
        <h3 id={"compareLabel"}>{"Compare models"}</h3>
        <button className={"circle close"} aria-label={"Close"}>
          <JH21Icon name="close" />
        </button>
      </div>
      <p className={"explain"}>
        {
          "Differences are highlighted in green. Compare all 26 specifications or focus on the differences."
        }
      </p>
      <div className={"pair"}>
        <label>
          {"Model 1"}
          <select>
            {spec.rows.map((row, index) => (
              <option key={index} value={index}>
                {jh21Name(row)}
              </option>
            ))}
          </select>
        </label>
        <label>
          {"Model 2"}
          <select>
            {spec.rows.map((row, index) => (
              <option key={index} value={index}>
                {jh21Name(row)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className={"only"}>
        <input type={"checkbox"} id={"diffOnly"} />
        {" Show differences only"}
      </label>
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
