import {
  JH25_DEFAULT_INDEX,
  JH25_QUICK_ROWS,
  type JH25Spec,
} from "@/lib/product-detail/jh25";
import { JH25Icon } from "./JH25Icon";

export function JH25Table({
  spec,
  full = false,
}: {
  spec: JH25Spec;
  full?: boolean;
}) {
  const column = JH25_DEFAULT_INDEX / 2;
  const indices = full ? spec.rows.map((_, i) => i) : JH25_QUICK_ROWS;
  return (
    <table
      id={full ? "allTable" : "quickTable"}
      className="sheet"
      hidden={full}
      aria-label={full ? "Full JH25 specifications" : "JH25 model overview"}
    >
      <thead>
        <tr>
          <th scope="col">Specification</th>
          <th scope="col">Unit</th>
          <th scope="col">Variant</th>
          {spec.models.map((model, i) => (
            <th
              key={model}
              scope="col"
              data-col={i}
              className={i === column ? "current" : undefined}
            >
              <button
                type="button"
                data-pair={2 * i}
                aria-label={`Compare ${model} H and S`}
              >
                {model} <JH25Icon name="ne" />
              </button>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {indices.map((j) => {
          const row = spec.rows[j];
          return (
            <tr
              key={j}
              data-j={j}
            className={row.variant === "H" ? "boundary" : row.variant === "S" ? "second" : undefined}
            >
              <th scope="row" data-meta={`${row.variant}  ·  ${row.unit}`}>
                {row.name}
              </th>
              <td>{row.unit}</td>
              <td>{row.variant}</td>
              {row.values.map((value, i) => {
                const current = i === column;
                const selected = current && row.variant !== "S";
                return (
                  <td
                    key={i}
                    data-col={i}
                    className={
                      selected
                        ? "current chosen"
                        : current
                          ? "current"
                          : undefined
                    }
                  >
                    <button
                      type="button"
                      data-cell={i}
                      data-v={row.variant}
                      aria-pressed={selected}
                      aria-label={`${spec.models[i]} ${row.variant} · ${row.name} · ${value} ${row.unit}`}
                    >
                      {value}
                    </button>
                  </td>
                );
              })}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
