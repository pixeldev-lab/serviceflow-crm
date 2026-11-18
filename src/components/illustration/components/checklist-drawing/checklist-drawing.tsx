export const ChecklistDrawing = () => {
  return (
    <>
      <circle data-paint="backdrop" cx="80" cy="58" r="46" />
      <rect data-paint="earth" x="52" y="28" width="56" height="70" rx="6" />
      <rect data-paint="paper" x="58" y="36" width="44" height="56" rx="3" />
      <rect data-paint="leaf" x="70" y="24" width="20" height="10" rx="3" />
      <path d="M64 51l3 3 5-6M64 65l3 3 5-6" />
      <rect data-paint="accent" x="63" y="76" width="9" height="9" rx="2" />
      <path data-paint="muted-line" d="M78 51h18M78 65h18M78 80h12" />
    </>
  );
};
