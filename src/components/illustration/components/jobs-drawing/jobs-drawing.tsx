export const JobsDrawing = () => {
  return (
    <>
      <circle data-paint="backdrop" cx="80" cy="58" r="46" />
      <circle data-paint="accent" cx="122" cy="28" r="9" />
      <path d="M80 70V48" />
      <path data-paint="leaf" d="M80 58c-12 0-18-8-18-16 10 0 18 6 18 16z" />
      <path data-paint="leaf" d="M80 52c0-10 8-16 18-16 0 8-6 16-18 16z" />
      <path data-paint="earth" d="M65 76h30l-4 22H69z" />
      <rect data-paint="earth" x="61" y="68" width="38" height="8" rx="2" />
      <path data-paint="ground" d="M30 98h100" />
    </>
  );
};
