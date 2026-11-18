export const NotFoundDrawing = () => {
  return (
    <>
      <circle data-paint="backdrop" cx="80" cy="58" r="46" />
      <circle data-paint="accent" cx="122" cy="28" r="8" />
      <rect data-paint="earth" x="77" y="34" width="6" height="64" rx="2" />
      <path data-paint="paper" d="M84 40h28l8 8-8 8H84z" />
      <path data-paint="leaf" d="M76 62H48l-8 8 8 8h28z" />
      <path data-paint="muted-line" d="M90 48h14M52 70h16" />
      <path d="M68 98c0-5 1-8 3-10M92 98c0-5-1-8-3-10" />
      <path data-paint="ground" d="M30 98h100" />
    </>
  );
};
