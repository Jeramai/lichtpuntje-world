export const PAPER = "#FBF7EE";

export const manifest = (startUrl = "/") => ({
  id: "/",
  name: "Lichtpuntje",
  short_name: "Lichtpuntje",
  lang: "nl",
  start_url: startUrl,
  display: "standalone" as const,
  background_color: PAPER,
  theme_color: PAPER,
  icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
});
