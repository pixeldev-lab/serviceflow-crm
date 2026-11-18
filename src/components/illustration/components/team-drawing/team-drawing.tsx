export const TeamDrawing = () => {
  return (
    <>
      <circle data-paint="backdrop" cx="80" cy="58" r="46" />
      <circle data-paint="accent" cx="42" cy="30" r="8" />
      <path data-paint="earth" d="M88 86a19 19 0 0 1 38 0z" />
      <rect data-paint="earth" x="82" y="84" width="50" height="6" rx="3" />
      <path d="M107 67v8" />
      <path data-paint="leaf" d="M40 84a25 25 0 0 1 50 0z" />
      <rect data-paint="leaf" x="32" y="82" width="66" height="8" rx="4" />
      <path d="M65 59v10M52 76h26" />
      <path data-paint="ground" d="M28 98h104" />
    </>
  );
};
