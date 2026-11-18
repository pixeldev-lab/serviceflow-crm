export const InvoicesDrawing = () => {
  return (
    <>
      <circle data-paint="backdrop" cx="80" cy="58" r="46" />
      <path data-paint="paper" d="M56 22h44v72l-5.5-4-5.5 4-5.5-4-5.5 4-5.5-4-5.5 4-5.5-4-5.5 4z" />
      <path data-paint="muted-line" d="M64 36h18M64 48h28M64 57h28M64 66h16" />
      <path d="M64 78h28" />
      <circle data-paint="accent" cx="108" cy="82" r="12" />
      <path
        data-paint="accent-line"
        d="M111 78.6c-.8-1.2-2-1.8-3.3-1.8-2 0-3.4 1-3.4 2.6 0 3.6 7.2 1.8 7.2 5.4 0 1.7-1.6 2.8-3.6 2.8-1.5 0-2.8-.6-3.6-1.8M108 74.6v2.2M108 87.4v2"
      />
    </>
  );
};
