export default function IconButton({ active = false, children, onClick, ariaLabel }) {
  return (
    <button
      type="button"
      className={`iconBtn ${active ? "is-active" : ""}`}
      onClick={onClick}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}
