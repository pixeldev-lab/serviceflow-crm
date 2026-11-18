export const ServicesDrawing = () => {
  return (
    <>
      <circle data-paint="backdrop" cx="80" cy="58" r="46" />
      <path d="M64 62c0-14 24-14 24 0" />
      <path data-paint="leaf" d="M56 62h40v30a6 6 0 0 1-6 6H62a6 6 0 0 1-6-6z" />
      <path data-paint="handle" d="M96 74l20-16" />
      <path data-paint="earth" d="M112 52l8-5 6 9-8 5z" />
      <path data-paint="accent-line" d="M126 66v4M120 72v4M130 76v4" />
      <path data-paint="ground" d="M36 98h88" />
    </>
  );
};
