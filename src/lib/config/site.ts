const canonicalOrigin = "https://www.findmoviesubtitles.com";
const configuredUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL || canonicalOrigin);
// Older deployments may still supply the retired domain at build time.
const useCanonicalOrigin = ["findmoviessubtitles.xyz", "findmoviesubtitles.com"].includes(
  configuredUrl.hostname.replace(/^www\./, "")
);

export const SITE_CONFIG = {
  name: "Find Movies Subtitles",
  shortName: "FindMoviesSubtitles",
  domain: "findmoviesubtitles.com",
  url: useCanonicalOrigin ? canonicalOrigin : configuredUrl.origin,
  description: "Search and download subtitles for movies and TV shows in English, Arabic, French, Spanish, Farsi and more.",
};
