import { w12Columns, type W12Model } from "@/lib/product-detail/w12";

export function W12SpecRows({ spec }: { spec: W12Model[] }) {
  return spec.map((m, i) => (
    <tr
      key={m.id}
      data-row={m.id}
      data-length={m.length}
      className={
        i === 0
          ? "focus"
          : spec[i - 1].length !== m.length
            ? "group-start"
            : undefined
      }
    >
      <th scope="row">
        <button type="button" data-size={m.id} aria-pressed={i === 0}>
          {m.model}
        </button>
      </th>
      {w12Columns.slice(1).map(([key]) => (
        <td key={key}>{m[key]}</td>
      ))}
    </tr>
  ));
}

export function W12Choice({ model }: { model: W12Model }) {
  return (
    <>
      <p className="tag">
        <i />
        Selected model
      </p>
      <h3>{model.model}</h3>
      <dl>
        <div>
          <dt>Rolling / pre-bending</dt>
          <dd>
            {model.thickness} / {model.prebend} mm
          </dd>
        </div>
        <div>
          <dt>Working length</dt>
          <dd>{model.length.toLocaleString("en-US")} mm</dd>
        </div>
      </dl>
    </>
  );
}
