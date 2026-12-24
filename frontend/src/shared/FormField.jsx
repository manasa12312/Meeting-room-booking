import { getErrorId } from './fieldErrorProps.js';

/** A label, its input, and its error message. */
export default function FormField({ id, label, error, children }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children}
      {error && (
        <p id={getErrorId(id)} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
