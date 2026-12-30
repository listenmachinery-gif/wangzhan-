import {
  autoRollColumns,
  type AutoRollModel,
} from "@/lib/product-detail/auto-roll";

export function AutoRollSpecRows({ spec }: { spec: AutoRollModel[] }) {
  return spec.map((m) => {
    const [size, type] = m.model.split(" ");
    const active = m.id === "8x2500-hollow";
    return (
      <tr key={m.id} data-row={m.id} className={active ? "focus" : undefined}>
        <th scope="row">
          <button type="button" data-size={m.id} aria-pressed={active}>
            <span>{size}</span> <em>{type}</em>
          </button>
        </th>
        {autoRollColumns.slice(1).map(([key]) => (
          <td key={key}>{m[key]}</td>
        ))}
      </tr>
    );
  });
}

export function AutoRollChoice({ model }: { model: AutoRollModel }) {
  return (
    <>
      <p className="tag">
        <i />
        Selected model
      </p>
      <h3>{model.model}</h3>
      <dl>
        <div>
          <dt>Min. rolling diameter</dt>
          <dd>{model.minDiameter} mm</dd>
        </div>
        <div>
          <dt>Main / auxiliary motors</dt>
          <dd>
            {model.mainPower} / {model.auxPower} kW
          </dd>
        </div>
      </dl>
    </>
  );
}
