import { Fragment } from "react";
import {
  JH21_DEFAULT_INDEX,
  jh21Name,
  type JH21Spec,
} from "@/lib/product-detail/jh21";
import { JH21Icon } from "./JH21Icon";

const paired = [
  [4, "Slide stroke", "mm"],
  [5, "Fixed rate", "spm"],
  [6, "Variable rate", "spm"],
  [7, "Max. die set height", "mm"],
] as const;

export function JH21Overview({ spec }: { spec: JH21Spec }) {
  return (
    <table id="overviewTable" aria-label="JH21 H and S specifications overview">
      <thead>
        <tr>
          <th scope="col" rowSpan={2}>
            Model
          </th>
          <th scope="col" rowSpan={2}>
            Nominal force<small>kN</small>
          </th>
          <th scope="col" rowSpan={2}>
            Bolster L–R × F–B<small>mm</small>
          </th>
          {paired.map(([i, label, unit]) => (
            <th key={i} colSpan={2} scope="colgroup">
              {label}
              <small>{unit}</small>
            </th>
          ))}
        </tr>
        <tr>
          {paired.map(([i]) => (
            <Fragment key={i}>
              <th scope="col">H</th>
              <th scope="col">S</th>
            </Fragment>
          ))}
        </tr>
      </thead>
      <tbody>
        {spec.rows.map(
          (row, i) =>
            i % 2 === 0 && (
              <tr
                key={row[0]}
                data-id={i / 2}
                className={i === JH21_DEFAULT_INDEX ? "focusrow" : undefined}
              >
                <th scope="row">
                  <button
                    type="button"
                    data-pair={i}
                    aria-label={`Compare ${row[0]} H and S`}
                  >
                    {row[0]} <JH21Icon name="ne" />
                  </button>
                </th>
                <td>{row[2]}</td>
                <td>
                  {row[15]} × {row[16]}
                </td>
                {paired.flatMap(([key]) =>
                  [i, i + 1].map((index) => {
                    const current = spec.rows[index];
                    const selected = index === JH21_DEFAULT_INDEX;
                    return (
                      <td
                        key={`${index}-${key}`}
                        data-idcell={index}
                        className={selected ? "chosen" : undefined}
                      >
                        <button
                          type="button"
                          data-row={index}
                          aria-pressed={selected}
                          aria-label={`${jh21Name(current)} · ${spec.headers[key]} · ${current[key]}`}
                        >
                          {current[key]}
                        </button>
                      </td>
                    );
                  }),
                )}
              </tr>
            ),
        )}
      </tbody>
    </table>
  );
}

export function JH21FullSpec({
  spec,
  variant,
}: {
  spec: JH21Spec;
  variant: "H" | "S";
}) {
  const columns = spec.rows.flatMap((row, index) =>
    row[1] === variant ? [{ row, index }] : [],
  );
  return (
    <table
      id={`spec${variant}`}
      className="fullspec"
      aria-label={`JH21 variant ${variant} specifications`}
      hidden
    >
      <thead>
        <tr>
          <th scope="col">Specification · {variant}</th>
          {columns.map(({ row, index }) => (
            <th
              key={row[0]}
              scope="col"
              data-c={index}
              className={index === JH21_DEFAULT_INDEX ? "chosen" : undefined}
            >
              <button
                type="button"
                data-row={index}
                aria-pressed={index === JH21_DEFAULT_INDEX}
              >
                {row[0]} <small>{variant}</small>
              </button>
            </th>
          ))}
        </tr>
      </thead>
      {spec.groups.map(({ name, indices }) => (
        <tbody key={name}>
          <tr className="family">
            <th colSpan={columns.length + 1} scope="rowgroup">
              <span>{name}</span>
            </th>
          </tr>
          {indices.map((key) => (
            <tr key={key} data-parameter={key}>
              <th scope="row">{spec.headers[key]}</th>
              {columns.map(({ row, index }) => (
                <td
                  key={index}
                  data-c={index}
                  className={
                    index === JH21_DEFAULT_INDEX ? "chosen" : undefined
                  }
                >
                  {row[key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
}
