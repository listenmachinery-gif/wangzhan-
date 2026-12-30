import {
  w11bColumns,
  w11bName,
  type W11bModel,
} from "@/lib/product-detail/w11b";

export function W11bSpecRows({ spec }: { spec: W11bModel[] }) {
  return (
    <>
      <thead>
        <tr>
          {w11bColumns.map(([key, label]) => (
            <th key={key} scope="col">
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {spec.map((model) => (
          <tr
            key={model.id}
            data-row={model.id}
            className={model.id === "6x2000" ? "focus" : undefined}
          >
            <th scope="row">
              <button
                type="button"
                data-size={model.id}
                aria-pressed={model.id === "6x2000"}
              >
                {model.model}
              </button>
            </th>
            {w11bColumns.slice(1).map(([key]) => (
              <td key={key}>{model[key]}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </>
  );
}

export function W11bChoice({ model }: { model: W11bModel }) {
  return (
    <>
      <p className="tag">
        <i />
        Selected model
      </p>
      <h3>{w11bName(model)}</h3>
      <dl>
        <div>
          <dt>Min. diameter at full load</dt>
          <dd>{model.minDiameter} mm</dd>
        </div>
        <div>
          <dt>Motor power</dt>
          <dd>{model.power} kW</dd>
        </div>
      </dl>
    </>
  );
}
