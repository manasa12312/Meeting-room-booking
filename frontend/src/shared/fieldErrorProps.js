export function getErrorId(fieldId) {
  return `${fieldId}-error`;
}

/** Lets screen readers read the error together with its input. */
export function getErrorProps(fieldId, error) {
  if (!error) return {};
  return { 'aria-invalid': true, 'aria-describedby': getErrorId(fieldId) };
}
