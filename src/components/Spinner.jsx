/**
 * Spinner.jsx — Full-page or inline loading spinner
 */
export default function Spinner({ fullPage = false, size = 40 }) {
  const spinner = (
    <div
      className="spinner"
      style={{ width: size, height: size }}
      role="status"
      aria-label="Loading"
    />
  );

  if (fullPage) {
    return <div className="spinner-overlay">{spinner}</div>;
  }
  return spinner;
}
