/**
 * Botao de icone.
 *
 * `disabled` e `pending` sao o que faltava: sem eles a tela nao consegue
 * distinguir "desligado" de "nao da para usar" nem de "enviado, esperando a
 * controladora".
 */
export default function IconButton({
  active = false,
  disabled = false,
  pending = false,
  children,
  onClick,
  ariaLabel,
  title,
}) {
  const classes = [
    "iconBtn",
    active ? "is-active" : "",
    pending ? "is-pending" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={classes}
      onClick={onClick}
      disabled={disabled || pending}
      aria-label={ariaLabel}
      aria-pressed={active}
      aria-busy={pending}
      title={title ?? ariaLabel}
    >
      {children}
    </button>
  );
}
