export function FieldError({ id, errors }: { id?: string; errors?: string[] }) {
  if (!errors || errors.length === 0) return null;
  return (
    <p id={id} className="field-error">
      {errors[0]}
    </p>
  );
}
