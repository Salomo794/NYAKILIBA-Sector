import { AdminFieldError } from "@/components/admin/admin-form";

export function LocalizedInputs({
  nameBase,
  labels,
  values,
  multiline = false,
  rows = 4,
  required = true,
  maxLength,
}: {
  nameBase: string;
  labels: [string, string, string];
  values: { en?: string | null; rw?: string | null; fr?: string | null };
  multiline?: boolean;
  rows?: number;
  required?: boolean;
  maxLength?: number;
}) {
  const suffixes = ["En", "Rw", "Fr"] as const;
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {suffixes.map((suffix, index) => {
        const name = `${nameBase}${suffix}`;
        const key = suffix.toLowerCase() as "en" | "rw" | "fr";
        const id = `field-${name}`;
        return (
          <div key={name}>
            <label htmlFor={id} className="label">
              {labels[index]}
            </label>
            {multiline ? (
              <textarea
                id={id}
                name={name}
                rows={rows}
                required={required}
                maxLength={maxLength}
                defaultValue={values[key] ?? ""}
                className="textarea"
              />
            ) : (
              <input
                id={id}
                name={name}
                required={required}
                maxLength={maxLength}
                defaultValue={values[key] ?? ""}
                className="input"
              />
            )}
            <AdminFieldError name={name} />
          </div>
        );
      })}
    </div>
  );
}

export function FormField({
  id,
  name,
  label,
  type = "text",
  defaultValue,
  required = false,
  help,
  placeholder,
}: {
  id: string;
  name: string;
  label: string;
  type?: string;
  defaultValue?: string | number | null;
  required?: boolean;
  help?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue ?? ""}
        placeholder={placeholder}
        className="input"
      />
      {help ? <p className="field-help">{help}</p> : null}
      <AdminFieldError name={name} />
    </div>
  );
}
