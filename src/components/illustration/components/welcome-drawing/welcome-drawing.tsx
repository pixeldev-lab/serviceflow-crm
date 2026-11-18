export const WelcomeDrawing = () => {
  return (
    <>
      <rect data-paint="backdrop" x="0" y="0" width="320" height="150" rx="16" />
      <circle data-paint="accent" cx="262" cy="38" r="15" />
      <rect data-paint="earth" x="140" y="54" width="9" height="18" />
      <rect data-paint="paper" x="92" y="78" width="64" height="50" />
      <path data-paint="earth" d="M84 82l40-32 40 32z" />
      <rect data-paint="leaf" x="114" y="100" width="14" height="28" rx="1" />
      <rect data-paint="accent" x="99" y="92" width="10" height="10" rx="1" />
      <rect data-paint="accent" x="138" y="92" width="10" height="10" rx="1" />
      <path d="M196 128v-24" />
      <circle data-paint="leaf" cx="196" cy="88" r="20" />
      <path data-paint="leaf" d="M44 128c0-10 7-16 15-16s15 6 15 16z" />
      <path data-paint="earth" d="M228 104h40l-7 14h-28z" />
      <circle data-paint="paper" cx="242" cy="124" r="6" />
      <path d="M268 104l12-6M258 118v8" />
      <path d="M232 104c2-8 8-12 14-12s10 4 12 12" />
      <path data-paint="ground" d="M24 128h272" />
    </>
  );
};
