const FONTS = [
  ["Grandstander", "800", "grandstander-latin-800-normal"],
  ["Rubik", "500", "rubik-latin-500-normal"],
  ["Rubik", "700", "rubik-latin-700-normal"],
] as const;

let loaded = false;

/** Load the bundled fonts. @font-face doesn't work inside of a shadow root. */
export function loadFonts(): void {
  if (loaded) return;
  loaded = true;
  for (const [family, weight, file] of FONTS) {
    const url = new URL(`fonts/${file}.woff2`, import.meta.url).href;
    document.fonts.add(
      new FontFace(`Kinderarbeit ${family}`, `url("${url}")`, {
        weight,
        display: "swap",
      }),
    );
  }
}
