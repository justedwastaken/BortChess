// BortChess Analysis host for analysis.bortmc.de.
// Serves the prepared public/ assets (the bundled WintrChess build from
// ../wintr plus ../boards and ../pieces for the hosted theme settings):
// "/" and "/analysis" render the analysis shell, everything else (bundles,
// engines, locales, images, theme assets) is served from the assets binding.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/analysis") {
      const assetUrl = new URL("/apps/features/analysis.html", url.origin);
      return env.ASSETS.fetch(new Request(assetUrl, request));
    }
    return env.ASSETS.fetch(request);
  },
};
