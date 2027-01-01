/** Drawn, because phones show characters such as ▶ as colourful emoji. */
const PATHS = {
  play: "M7 4.5v15l12-7.5z",
  star: "m12 3 2.8 5.8 6.2.9-4.5 4.4 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.7l6.2-.9z",
  close: "M6 6l12 12M18 6 6 18",
  back: "M11 5l-7 7 7 7M4 12h16",
};

interface Props {
  name: keyof typeof PATHS;
  filled?: boolean;
}

export function Icon({ name, filled = false }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1.2em"
      height="1.2em"
      fill={filled ? "currentcolor" : "none"}
      stroke="currentcolor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
