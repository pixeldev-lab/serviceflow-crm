export const ChartDrawing = () => {
  return (
    <>
      <circle data-paint="backdrop" cx="80" cy="58" r="46" />
      <rect data-paint="paper" x="50" y="76" width="14" height="22" rx="2" />
      <rect data-paint="paper" x="70" y="64" width="14" height="34" rx="2" />
      <rect data-paint="leaf" x="90" y="54" width="14" height="44" rx="2" />
      <path d="M97 54V42" />
      <path data-paint="leaf" d="M97 47c-7 0-10-4-10-9 6 0 10 4 10 9z" />
      <path data-paint="leaf" d="M97 44c0-5 4-9 10-9 0 5-4 9-10 9z" />
      <path data-paint="accent-dash" d="M46 68l24-14 18-14" />
      <path data-paint="ground" d="M38 98h84" />
    </>
  );
};
