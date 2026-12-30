import {
  trLabels,
  trRange,
  trValues,
  type TrModel,
} from "@/lib/product-detail/tr";

export function TrModelMatrix({ spec }: { spec: TrModel[] }) {
  return (
    <>
      <thead>
        <tr>
          <th scope="col">mm</th>
          {spec.slice(0, 4).map((m, index) => (
            <th
              key={m.id}
              scope="col"
              className={index === 2 ? "on" : undefined}
            >
              {m.maxLengthMm.toLocaleString("en-US")}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {[spec.slice(0, 4), spec.slice(4)].map(([first, ...rest], index) => (
          <tr key={first.duty}>
            <th scope="row" className={!index ? "on" : undefined}>
              {first.duty}
              <small>{trRange(first.thicknessMm)} mm</small>
            </th>
            {[first, ...rest].map((m) => (
              <td
                key={m.id}
                className={m.id === spec[2].id ? "current" : undefined}
              >
                <button
                  data-size={m.id}
                  aria-pressed={m.id === spec[2].id}
                  aria-label={
                    m.duty +
                    " · " +
                    m.model +
                    ", diameter " +
                    trRange(m.diameterMm) +
                    " mm"
                  }
                >
                  <span>{trRange(m.diameterMm)}</span>
                </button>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </>
  );
}

export function TrChoice({ model }: { model: TrModel }) {
  const values = trValues(model);
  return (
    <>
      <p className="tag">
        <i />
        Two-roll · {model.duty}
      </p>
      <h3>{model.model}</h3>
      <dl>
        {trLabels.map((label, index) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{values[index]}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

const dutyRows = [
  ["Rated power (kW)", (m: TrModel) => m.ratedKW],
  [
    "Hydraulic pressure range (MPa)",
    (m: TrModel) => trRange(m.hydraulicMPa, false),
  ],
  ["Workpiece thickness (mm)", (m: TrModel) => trRange(m.thicknessMm, false)],
  ["Workpiece diameter (mm)", (m: TrModel) => trRange(m.diameterMm, false)],
  ["Workpiece length (mm)", (m: TrModel) => trRange(m.axialLengthMm, false)],
] as const;

export function TrDutyRows({ spec }: { spec: TrModel[] }) {
  return (
    <>
      <thead>
        <tr>
          <th scope="col">Model</th>
          {spec.map((m) => (
            <th
              scope="col"
              key={m.id}
              data-col={m.id}
              className={m.id === "light-1000" ? "focus" : undefined}
            >
              {m.model}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {dutyRows.map(([label, get]) => (
          <tr key={label}>
            <th scope="row">{label}</th>
            {spec.map((m) => (
              <td
                key={m.id}
                data-col={m.id}
                className={m.id === "light-1000" ? "focus" : undefined}
              >
                {get(m)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </>
  );
}

export function TrInstallationRows({ spec }: { spec: TrModel[] }) {
  return [...spec]
    .sort((a, b) => a.maxLengthMm - b.maxLengthMm)
    .map(
      (m) =>
        m.installation && (
          <tr
            key={m.id}
            data-row={m.id}
            className={m.id === "light-1000" ? "focus" : undefined}
          >
            <th scope="row">
              {m.model} <small>{m.duty}</small>
            </th>
            <td>{m.installation.mode}</td>
            <td>{m.installation.controlVoltageLabelV}</td>
            <td>{m.installation.totalMotorKW}</td>
            <td>{m.installation.overall.join(" × ")}</td>
            <td>{m.installation.approxTonnes}</td>
          </tr>
        ),
    );
}
