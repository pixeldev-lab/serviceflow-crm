export const ClientsDrawing = () => {
  return (
    <>
      <circle data-paint="backdrop" cx="80" cy="58" r="46" />
      <rect data-paint="paper" x="52" y="58" width="48" height="40" />
      <path data-paint="earth" d="M46 60l30-26 30 26z" />
      <rect data-paint="leaf" x="64" y="74" width="12" height="24" rx="1" />
      <rect data-paint="accent" x="84" y="68" width="9" height="9" rx="1" />
      <path d="M118 98V80" />
      <circle data-paint="leaf" cx="118" cy="68" r="13" />
      <path data-paint="leaf" d="M30 98c0-7 5-11 10-11s10 4 10 11z" />
      <path data-paint="ground" d="M24 98h112" />
    </>
  );
};
