export const ScheduleDrawing = () => {
  return (
    <>
      <circle data-paint="backdrop" cx="80" cy="58" r="46" />
      <circle data-paint="accent" cx="118" cy="30" r="10" />
      <rect data-paint="paper" x="46" y="36" width="64" height="58" rx="6" />
      <path data-paint="leaf" d="M46 42a6 6 0 0 1 6-6h52a6 6 0 0 1 6 6v8H46z" />
      <path d="M60 30v10M96 30v10" />
      <path
        data-paint="muted"
        d="M56 58h6v6h-6zM68 58h6v6h-6zM80 58h6v6h-6zM92 58h6v6h-6zM56 72h6v6h-6zM68 72h6v6h-6zM92 72h6v6h-6zM56 84h6v4h-6zM68 84h6v4h-6z"
      />
      <rect data-paint="accent" x="79" y="71" width="8" height="8" rx="2" />
    </>
  );
};
