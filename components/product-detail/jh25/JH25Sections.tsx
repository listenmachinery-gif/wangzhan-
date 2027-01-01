/* eslint-disable @next/next/no-img-element -- the lightbox sets one original image dynamically. */
import Image from "next/image";
import {
  jh25Name,
  jh25Range,
  jh25Summary,
  jh25PartValue,
  type JH25Content,
  type JH25Spec,
} from "@/lib/product-detail/jh25";
import { JH25Table } from "./JH25Table";
import { JH25Icon } from "./JH25Icon";
export function JH25Hero({
  copy,
  media,
  spec,
}: Pick<JH25Content, "copy" | "media"> & { spec: JH25Spec }) {
  return (
    <section id={"overview"}>
      <div className={"wrap"}>
        <nav className={"crumbs"} aria-label={"Breadcrumb"}>
          <a href={"/"}>{"Home"}</a>
          <JH25Icon name="chev" />
          <a href={"/products"}>{"Products"}</a>
          <JH25Icon name="chev" />
          <span aria-current={"page"}>{copy.heading}</span>
        </nav>
        <div className={"stage"}>
          <div className={"intro"}>
            <div className={"tag"}>
              <i />
              {copy.eyebrow}
            </div>
            <h1>
              <span className="vh">JH25 </span>Two-Point <br />
              Pneumatic <br />
              Power Press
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
                  <JH25Icon name="left" />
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
                  <JH25Icon name="right" />
                </button>
              </div>
              <button
                className={"circle"}
                id={"zoomMachine"}
                aria-label={"Enlarge press image"}
              >
                <JH25Icon name="zoom" />
              </button>
            </figcaption>
          </figure>
          <div className={"actions"}>
            <a className={"btn green"} href={"#technical-specifications"}>
              {"Find your model "}
              <JH25Icon name="down" />
            </a>
            <a className={"btn jh25-quote-secondary"} href={"#request-a-quote"}>
              {"Request a quote "}
              <JH25Icon name="ne" />
            </a>
          </div>
        </div>
        <div className={"metrics"}>
          <a href={"#technical-specifications"} data-series={"0"}>
            <span>{"Nominal capacity"}</span>
            <b>
              {jh25Range(spec, 0)} <em>kN</em>
            </b>
            <JH25Icon name="ne" />
            <JH25Icon name="ne" />
          </a>
          <a href={"#technical-specifications"} data-series={"15"}>
            <span>{"Bolster width"}</span>
            <b>
              {jh25Range(spec, 15)} <em>mm</em>
            </b>
            <JH25Icon name="ne" />
            <JH25Icon name="ne" />
          </a>
          <a href={"#technical-specifications"} data-series={"2"}>
            <span>{"Slide stroke"}</span>
            <b>
              {jh25Range(spec, 2)} <em>mm</em>
            </b>
            <JH25Icon name="ne" />
            <JH25Icon name="ne" />
          </a>
          <a href={"#technical-specifications"} data-series={"4"}>
            <span>{"Fixed speed"}</span>
            <b>
              {jh25Range(spec, 4)} <em>spm</em>
            </b>
            <JH25Icon name="ne" />
            <JH25Icon name="ne" />
          </a>
        </div>
      </div>
    </section>
  );
}

export function JH25Nav({ show }: Pick<JH25Content, "show">) {
  return (
    <nav className={"sections"} aria-label={"Product sections"}>
      <div className={"wrap row"}>
        <a href={"#overview"} className={"mini"}>
          {"JH25"}
        </a>
        <button id={"toc"} aria-expanded={"false"} aria-controls={"anchors"}>
          {"Sections "}
          <JH25Icon name="caret" />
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
          <JH25Icon name="ne" />
        </a>
      </div>
    </nav>
  );
}

export function JH25Models({
  copy,
  spec,
}: Pick<JH25Content, "copy"> & { spec: JH25Spec }) {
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
              {"Nominal capacity"}
              <span>
                <input
                  type={"number"}
                  min={"0.001"}
                  step={"any"}
                  name={"force"}
                  inputMode={"decimal"}
                  placeholder={"e.g. 2000"}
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
                  placeholder={"e.g. 2420"}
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
                  placeholder={"e.g. 840"}
                />
                {"mm"}
              </span>
            </label>
            <button className={"btn black"} type={"submit"}>
              {"Filter models "}
              <JH25Icon name="right" />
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
            <div className={"row"}>
              <h3 id={"selectedModel"}>{jh25Name(spec, 4)}</h3>
              <div id={"hs"} role={"group"} aria-label={"Select variant"}>
                <button aria-pressed={"true"}>{"H"}</button>
                <button aria-pressed={"false"}>{"S"}</button>
              </div>
            </div>
            <div id={"ratings"}>{jh25Summary(spec, 4)}</div>
          </div>
          <div className={"row"}>
            <a
              href={"#request-a-quote"}
              className={"btn black"}
              id={"quoteModel"}
            >
              {"Quote this model "}
              <JH25Icon name="ne" />
            </a>
            <button className={"inline"} id={"compareOpen"}>
              <JH25Icon name="compare" />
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
            {"Model overview"}
            <small>{"5"}</small>
          </button>
          <button
            type={"button"}
            data-filter={"complete"}
            aria-pressed={"false"}
          >
            {"Full specifications"}
            <small>{"22"}</small>
          </button>
        </div>
        <button className={"inline"} id={"download"}>
          <JH25Icon name="download" />
          {" Download specs (.csv)"}
        </button>
      </div>
      <div className={"tableTips row"}>
        <p id={"tableHint"}>
          {
            "Select a model name to compare H and S, or a value to preview a variant."
          }
        </p>
        <div id={"colArrows"} hidden>
          <button
            aria-label={"Show previous model"}
            className={"circle"}
            id={"colLeft"}
          >
            <JH25Icon name="left" />
          </button>
          <button
            aria-label={"Show next model"}
            className={"circle"}
            id={"colRight"}
          >
            <JH25Icon name="right" />
          </button>
        </div>
      </div>
      <div
        className={"scroll"}
        tabIndex={0}
        role={"region"}
        aria-label={"Compare JH25 models"}
      >
        <JH25Table spec={spec} />
        <JH25Table spec={spec} full />
      </div>
      <div id={"empty"} hidden>
        {"No model meets all the figures entered. "}
        <button className={"inline"} id={"clear"}>
          {"Reset filters "}
          <JH25Icon name="up" />
        </button>
      </div>
      <div className={"notes row"}>
        <div>
          <p>{spec.notes[0]}</p>
          <p className={"moreNote"} hidden>
            {spec.notes[1]}
          </p>
        </div>
        <button className={"inline compareBtn"}>
          {"Compare models "}
          <JH25Icon name="compare" />
        </button>
      </div>
    </section>
  );
}

export function JH25Engineering({
  copy,
  media,
  spec,
}: Pick<JH25Content, "copy" | "media"> & { spec: JH25Spec }) {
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
        <div className={"engine"}>
          <div className={"photoPanel"}>
            <button
              data-group={"detail"}
              data-index={"1"}
              className={"enlarge"}
              aria-label={"Enlarge " + media.detail[1].title}
            >
              <Image
                unoptimized
                src={media.detail[1].src}
                width={media.detail[1].width}
                height={media.detail[1].height}
                alt={media.detail[1].alt}
                sizes="(max-width: 720px) 90vw, 46vw"
                loading="lazy"
                decoding="async"
              />
              <span className={"zoommark"}>
                <JH25Icon name="zoom" />
              </span>
            </button>
            <button
              data-group={"detail"}
              data-index={"0"}
              className={"enlarge"}
              aria-label={"Enlarge " + media.detail[0].title}
              hidden
            >
              <Image
                unoptimized
                src={media.detail[0].src}
                width={media.detail[0].width}
                height={media.detail[0].height}
                alt={media.detail[0].alt}
                sizes="(max-width: 720px) 90vw, 46vw"
                loading="lazy"
                decoding="async"
              />
              <span className={"zoommark"}>
                <JH25Icon name="zoom" />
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
                sizes="(max-width: 720px) 90vw, 46vw"
                loading="lazy"
                decoding="async"
              />
              <span className={"zoommark"}>
                <JH25Icon name="zoom" />
              </span>
            </button>
            <button
              data-group={"detail"}
              data-index={"3"}
              className={"enlarge"}
              aria-label={"Enlarge " + media.detail[3].title}
              hidden
            >
              <Image
                unoptimized
                src={media.detail[3].src}
                width={media.detail[3].width}
                height={media.detail[3].height}
                alt={media.detail[3].alt}
                sizes="(max-width: 720px) 90vw, 46vw"
                loading="lazy"
                decoding="async"
              />
              <span className={"zoommark"}>
                <JH25Icon name="zoom" />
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
                sizes="(max-width: 720px) 90vw, 46vw"
                loading="lazy"
                decoding="async"
              />
              <span className={"zoommark"}>
                <JH25Icon name="zoom" />
              </span>
            </button>
          </div>
          <div id={"partNav"}>
            <div className={"feature"}>
              <h3>
                <button
                  type={"button"}
                  data-part={"0"}
                  id={"pkey0"}
                  aria-expanded={"true"}
                  aria-controls={"panel0"}
                >
                  <small>{"01"}</small>
                  {media.detail[1].title}
                  <JH25Icon name="plus" />
                </button>
              </h3>
              <div id={"panel0"} aria-labelledby={"pkey0"}>
                <p>{media.detail[1].body}</p>
                <div className={"ref"} data-ref={"0"}>
                  <b>{jh25Name(spec, 4)}</b>
                  {jh25PartValue(spec, 4, 0)}
                </div>
              </div>
            </div>
            <div className={"feature"}>
              <h3>
                <button
                  type={"button"}
                  data-part={"1"}
                  id={"pkey1"}
                  aria-expanded={"false"}
                  aria-controls={"panel1"}
                >
                  <small>{"02"}</small>
                  {media.detail[0].title}
                  <JH25Icon name="plus" />
                </button>
              </h3>
              <div id={"panel1"} aria-labelledby={"pkey1"} hidden>
                <p>{media.detail[0].body}</p>
                <div className={"ref"} data-ref={"1"}>
                  <b>{jh25Name(spec, 4)}</b>
                  {jh25PartValue(spec, 4, 1)}
                </div>
              </div>
            </div>
            <div className={"feature"}>
              <h3>
                <button
                  type={"button"}
                  data-part={"2"}
                  id={"pkey2"}
                  aria-expanded={"false"}
                  aria-controls={"panel2"}
                >
                  <small>{"03"}</small>
                  {media.detail[2].title}
                  <JH25Icon name="plus" />
                </button>
              </h3>
              <div id={"panel2"} aria-labelledby={"pkey2"} hidden>
                <p>{media.detail[2].body}</p>
                <div className={"ref"} data-ref={"2"} hidden></div>
              </div>
            </div>
            <div className={"feature"}>
              <h3>
                <button
                  type={"button"}
                  data-part={"3"}
                  id={"pkey3"}
                  aria-expanded={"false"}
                  aria-controls={"panel3"}
                >
                  <small>{"04"}</small>
                  {media.detail[3].title}
                  <JH25Icon name="plus" />
                </button>
              </h3>
              <div id={"panel3"} aria-labelledby={"pkey3"} hidden>
                <p>{media.detail[3].body}</p>
                <div className={"ref"} data-ref={"3"} hidden></div>
              </div>
            </div>
            <div className={"feature"}>
              <h3>
                <button
                  type={"button"}
                  data-part={"4"}
                  id={"pkey4"}
                  aria-expanded={"false"}
                  aria-controls={"panel4"}
                >
                  <small>{"05"}</small>
                  {media.detail[4].title}
                  <JH25Icon name="plus" />
                </button>
              </h3>
              <div id={"panel4"} aria-labelledby={"pkey4"} hidden>
                <p>{media.detail[4].body}</p>
                <div className={"ref"} data-ref={"4"}>
                  <b>{jh25Name(spec, 4)}</b>
                  {jh25PartValue(spec, 4, 4)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function JH25Samples({
  copy,
  media,
}: Pick<JH25Content, "copy" | "media">) {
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
      <div className={"families"}>
        <article className={"family"}>
          <div className={"images"}>
            <button
              data-group={"work0"}
              data-index={"0"}
              className={"sample enlarge"}
              aria-label={"Enlarge " + media.work[0].title}
            >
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
              <span className={"zoommark"}>
                <JH25Icon name="zoom" />
              </span>
            </button>
            <button
              data-group={"work0"}
              data-index={"1"}
              className={"sample enlarge"}
              aria-label={"Enlarge " + media.work[1].title}
              hidden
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
              <span className={"zoommark"}>
                <JH25Icon name="zoom" />
              </span>
            </button>
          </div>
          <div className={"familyInfo"}>
            <div>
              <div className={"tag"}>
                <i></i>
                {"01 / 02"}
              </div>
              <h3>{"Formed enclosure"}</h3>
              <p>
                {"Outside and inside views of the same sheet metal housing."}
              </p>
            </div>
            <div
              className={"slideThumbs"}
              role={"group"}
              aria-label={"Formed enclosure views"}
            >
              <button
                aria-pressed={"true"}
                aria-label={"Show " + media.work[0].title}
              >
                <Image
                  unoptimized
                  src={media.work[0].src}
                  width={media.work[0].width}
                  height={media.work[0].height}
                  alt={""}
                  sizes="90px"
                  loading="lazy"
                  decoding="async"
                />
              </button>
              <button
                aria-pressed={"false"}
                aria-label={"Show " + media.work[1].title}
              >
                <Image
                  unoptimized
                  src={media.work[1].src}
                  width={media.work[1].width}
                  height={media.work[1].height}
                  alt={""}
                  sizes="90px"
                  loading="lazy"
                  decoding="async"
                />
              </button>
            </div>
          </div>
        </article>
        <article className={"family"}>
          <div className={"images"}>
            <button
              data-group={"work1"}
              data-index={"2"}
              className={"sample enlarge"}
              aria-label={"Enlarge " + media.work[2].title}
            >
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
              <span className={"zoommark"}>
                <JH25Icon name="zoom" />
              </span>
            </button>
            <button
              data-group={"work1"}
              data-index={"3"}
              className={"sample enlarge"}
              aria-label={"Enlarge " + media.work[3].title}
              hidden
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
              <span className={"zoommark"}>
                <JH25Icon name="zoom" />
              </span>
            </button>
            <button
              data-group={"work1"}
              data-index={"4"}
              className={"sample enlarge"}
              aria-label={"Enlarge " + media.work[4].title}
              hidden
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
              <span className={"zoommark"}>
                <JH25Icon name="zoom" />
              </span>
            </button>
            <button
              data-group={"work1"}
              data-index={"5"}
              className={"sample enlarge"}
              aria-label={"Enlarge " + media.work[5].title}
              hidden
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
              <span className={"zoommark"}>
                <JH25Icon name="zoom" />
              </span>
            </button>
          </div>
          <div className={"familyInfo"}>
            <div>
              <div className={"tag"}>
                <i></i>
                {"02 / 02"}
              </div>
              <h3>{"Strip contacts"}</h3>
              <p>
                {"Compare pin spacing, formed spring fingers and tab geometry."}
              </p>
            </div>
            <div
              className={"slideThumbs"}
              role={"group"}
              aria-label={"Strip contacts views"}
            >
              <button
                aria-pressed={"true"}
                aria-label={"Show " + media.work[2].title}
              >
                <Image
                  unoptimized
                  src={media.work[2].src}
                  width={media.work[2].width}
                  height={media.work[2].height}
                  alt={""}
                  sizes="90px"
                  loading="lazy"
                  decoding="async"
                />
              </button>
              <button
                aria-pressed={"false"}
                aria-label={"Show " + media.work[3].title}
              >
                <Image
                  unoptimized
                  src={media.work[3].src}
                  width={media.work[3].width}
                  height={media.work[3].height}
                  alt={""}
                  sizes="90px"
                  loading="lazy"
                  decoding="async"
                />
              </button>
              <button
                aria-pressed={"false"}
                aria-label={"Show " + media.work[4].title}
              >
                <Image
                  unoptimized
                  src={media.work[4].src}
                  width={media.work[4].width}
                  height={media.work[4].height}
                  alt={""}
                  sizes="90px"
                  loading="lazy"
                  decoding="async"
                />
              </button>
              <button
                aria-pressed={"false"}
                aria-label={"Show " + media.work[5].title}
              >
                <Image
                  unoptimized
                  src={media.work[5].src}
                  width={media.work[5].width}
                  height={media.work[5].height}
                  alt={""}
                  sizes="90px"
                  loading="lazy"
                  decoding="async"
                />
              </button>
            </div>
          </div>
        </article>
      </div>
      <p className={"sampleNote"}>
        {
          "Part shapes are shown for reference. Include your material grade, stock thickness and die layout with your drawing."
        }
      </p>
    </section>
  );
}

export function JH25Applications({ media }: Pick<JH25Content, "media">) {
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
            <JH25Icon name="left" />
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
            <JH25Icon name="right" />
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

export function JH25Faq({ faq }: Pick<JH25Content, "faq">) {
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
            <JH25Icon name="ne" />
          </button>
          <a href={"#request-a-quote"} className={"inline"}>
            {"Discuss your tooling "}
            <JH25Icon name="ne" />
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

export function JH25Quote({
  copy,
  liveInquiry,
}: Pick<JH25Content, "copy"> & { liveInquiry: boolean }) {
  return (
    <section id={"request-a-quote"}>
      <div className={"wrap space duo"}>
        <div>
          <div className={"tag"}>
            <i></i>
            {"JH25 · Two-point pneumatic power press"}
          </div>
          <h2>{copy.quote}</h2>
          <p>{copy.quoteIntro}</p>
          <div className={"recap"}>
            <span>{"Model selection"}</span>
            <h3 id={"rqModel"}>{"Help me choose"}</h3>
            <a className={"inline"} href={"#technical-specifications"}>
              {"Change model "}
              <JH25Icon name="up" />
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
                placeholder={"e.g. 2000"}
                min={"0.001"}
                step={"any"}
              />
            </label>
            <label>
              {"Die closed height (mm)"}
              <input
                type={"number"}
                name={"shut"}
                placeholder={"e.g. 450"}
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
                  "Upper and lower die dimensions, slide travel, feed direction and drawing reference"
                }
              ></textarea>
            </label>
          </div>
          <p id={"warn"} role={"status"} hidden></p>
          <div className="jh25-inquiry-actions">
            <button className="btn green" type="submit" disabled data-draft>
              Download inquiry <JH25Icon name="download" />
            </button>
            {liveInquiry && (
              <button className="btn green" type="submit" disabled data-send>
                Send inquiry <JH25Icon name="ne" />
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

export function JH25Viewer() {
  return (
    <dialog id={"viewer"} aria-labelledby={"zoomTitle"}>
      <div className={"row"}>
        <h3 id={"zoomTitle"}></h3>
        <button className={"close circle"} aria-label={"Close"}>
          <JH25Icon name="close" />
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
            <JH25Icon name="left" />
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
            <JH25Icon name="right" />
          </button>
        </div>
      </div>
      <button id={"useSample"} className={"inline"}>
        {"Include this reference in my inquiry "}
        <JH25Icon name="ne" />
      </button>
    </dialog>
  );
}

export function JH25Compare({ spec }: { spec: JH25Spec }) {
  return (
    <dialog id={"compare"} aria-labelledby={"compareLabel"}>
      <div className={"row"}>
        <h3 id={"compareLabel"}>{"Compare models"}</h3>
        <button className={"circle close"} aria-label={"Close"}>
          <JH25Icon name="close" />
        </button>
      </div>
      <p className={"explain"}>
        {
          "Differences are highlighted in green. Compare all 18 specifications or focus on the differences."
        }
      </p>
      <div className={"pair"}>
        <label>
          {"Model 1"}
          <select>
            {spec.models.flatMap((model, i) =>
              ["H", "S"].map((variant, j) => (
                <option key={model + variant} value={2 * i + j}>
                  {jh25Name(spec, 2 * i + j)}
                </option>
              )),
            )}
          </select>
        </label>
        <label>
          {"Model 2"}
          <select>
            {spec.models.flatMap((model, i) =>
              ["H", "S"].map((variant, j) => (
                <option key={model + variant} value={2 * i + j}>
                  {jh25Name(spec, 2 * i + j)}
                </option>
              )),
            )}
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
