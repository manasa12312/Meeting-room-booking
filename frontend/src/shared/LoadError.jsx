export default function LoadError({ message, onRetry }) {
  return (
    <div role="alert" className="message">
      <p>{message} Please try again.</p>
      <button type="button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
