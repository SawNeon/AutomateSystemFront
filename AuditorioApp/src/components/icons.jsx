/** Icones da interface. Extraidos de App.jsx para deixar a tela legivel. */

const base = {
  width: 22,
  height: 22,
  viewBox: "0 0 24 24",
  fill: "none",
  "aria-hidden": true,
  focusable: "false",
};

const traco = {
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export function BulbIcon() {
  return (
    <svg {...base}>
      <path
        d="M9 21h6M10 17h4M8.5 14.5c-1.6-1.3-2.5-3-2.5-5
           a6 6 0 1 1 12 0c0 2-1 3.7-2.5 5
           -.7.6-1.2 1.2-1.5 2H10c-.3-.8-.8-1.4-1.5-2Z"
        {...traco}
      />
    </svg>
  );
}

export function PresentationIcon() {
  return (
    <svg {...base}>
      <path d="M4 4h16v10H4V4Zm8 10v6m-4 0h8" {...traco} />
    </svg>
  );
}

export function SpeakerMuteIcon() {
  return (
    <svg {...base}>
      <path d="M11 5 7 9H4v6h3l4 4V5Zm7 4 2 2m0-2-2 2" {...traco} />
    </svg>
  );
}

export function SpeakerIcon() {
  return (
    <svg {...base}>
      <path d="M11 5 7 9H4v6h3l4 4V5Zm5 2a5 5 0 0 1 0 10" {...traco} />
    </svg>
  );
}

export function PlusIcon() {
  return (
    <svg {...base}>
      <path d="M12 5v14M5 12h14" {...traco} strokeWidth={1.8} />
    </svg>
  );
}

export function MinusIcon() {
  return (
    <svg {...base}>
      <path d="M5 12h14" {...traco} strokeWidth={1.8} />
    </svg>
  );
}
