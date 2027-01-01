const paths = {
  chev: "M9 5l7 7-7 7",
  left: "M21 12H3m8 8-8-8 8-8",
  right: "M3 12h18M13 4l8 8-8 8",
  zoom: "M3 9V3h6M3 15v6h6m6-18h6v6m0 6v6h-6",
  down: "M12 3v18m-8-8 8 8 8-8",
  ne: "M5 19 19 5 M6 5h13v13",
  caret: "M5 9l7 7 7-7",
  compare: "M3 4h7v16H3zm11 0h7v16h-7z",
  download: "M12 2v13M6 9l6 6 6-6M3 16v5h18v-5",
  up: "M12 21V3m-8 8 8-8 8 8",
  plus: "M12 4v16M4 12h16",
  close: "M5 5l14 14M5 19 19 5",
} as const;
export function JH21Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      className={"ico " + name}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
