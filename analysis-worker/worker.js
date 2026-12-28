// BortChess Analysis host for analysis.bortmc.de.
// Serves the bundled local WintrChess build (../wintr) as static assets:
// "/" and "/analysis" render the analysis shell, everything else (bundles,
// engines, locales, images) is served straight from the assets binding.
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
