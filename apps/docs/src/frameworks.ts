// Para añadir un adaptador: nueva entrada aquí + carpeta src/content/docs/<idioma>/<id>/
// (con al menos quick-start) + entrada en el sidebar de astro.config.mjs.
export interface Framework {
  id: string;
  name: string;
  logo: string;
  pages: string[];
}

export const frameworks: Framework[] = [
  {
    id: "react",
    name: "React",
    pages: ["quick-start", "controls", "styling", "reference"],
    logo: `<svg viewBox="-11.5 -10.23 23 20.46" xmlns="http://www.w3.org/2000/svg"><circle r="2.05" fill="#61dafb"/><g fill="none" stroke="#61dafb" stroke-width="1"><ellipse rx="11" ry="4.2"/><ellipse rx="11" ry="4.2" transform="rotate(60)"/><ellipse rx="11" ry="4.2" transform="rotate(120)"/></g></svg>`,
  },
  {
    id: "vanilla",
    name: "Vanilla JS",
    pages: ["quick-start", "controls", "styling", "reference"],
    logo: `<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg"><rect width="32" height="32" rx="3" fill="#f7df1e"/><text x="29" y="29" text-anchor="end" font-family="sans-serif" font-weight="700" font-size="17" fill="#000">JS</text></svg>`,
  },
];
