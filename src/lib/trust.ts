export const contact = 'twiskadesign@gmail.com';
export const trust = [
  { slug: 'about', title: 'About Find Movies Subtitles', sections: [
    ['What you can do here', 'Search for a film or series, compare releases from multiple subtitle providers and choose a file for your video. Our browser tools can also adjust timing, convert SRT files, fix text encoding and compare filenames.'],
    ['What a listing means', 'A result means a provider reported a matching file. Listings can change. We do not manually watch every release, verify translation accuracy or guarantee synchronization.'],
  ], href: '/how-it-works', link: 'How subtitle search works' },
  { slug: 'contact', title: 'Contact us', subject: 'Website feedback', sections: [
    ['Questions and corrections', 'Email us in your preferred language. Include the page URL and describe what you expected and what happened. For a display issue, include your browser and device.'],
    ['Keep private details out', 'Do not send passwords, account tokens, movies or subtitle archives. Remove personal information from screenshots before sharing them.'],
  ], href: '/report', link: 'Report a subtitle problem' },
  { slug: 'report', title: 'Report a broken subtitle', subject: 'Subtitle issue', sections: [
    ['Identify the release', 'Copy the title page URL, language, release filename and provider. For TV, include the season and episode. Tell us if the file is missing, mislabeled, incomplete or timed for a different cut.'],
    ['Give a useful example', 'For a timing problem, include a timestamp and whether the delay stays constant. For a failed download, include the error text. Send a description without attaching copyrighted media.'],
  ], href: '/copyright', link: 'Copyright and removal requests' },
  { slug: 'copyright', title: 'Copyright and removal requests', subject: 'Copyright review', sections: [
    ['Request a review', 'If you own rights to a work or represent the rights holder, email the work title, the exact page URL, the provider, the release name and the reason for your request. Include a way to reply and explain your relationship to the work.'],
    ['Third-party files', 'Downloads can pass through our server from an external provider. A change to a listing here does not remove a file at its source. You can also contact the original provider.'],
  ], href: '/sources', link: 'View sources' },
  { slug: 'privacy', title: 'Privacy policy', subject: 'Privacy question', sections: [
    ['On your device', 'Recent searches, favorites and download history use browser local storage. The library and search controls let you clear entries. Clearing site data removes local preferences. Session storage helps rotate homepage images and trends.'],
    ['File tools', 'The four tools process selected files in your browser. The video matcher reads the filename. Downloaded copies remain on your device until you remove them.'],
    ['Search and downloads', 'Search text, title IDs, language choices and download identifiers can reach our server and relevant data providers. Downloads may pass through our server. The hosting platform and external image services receive ordinary request information, such as IP addresses and browser details. Server logs may include request paths and lookup details.'],
    ['Email', 'If you email us, your address and message are shared with our mailbox provider. Contact us with questions about your information.'],
  ], href: '/sources', link: 'See the providers' },
  { slug: 'terms', title: 'Terms of use', subject: 'Terms question', sections: [
    ['Using the site', 'Use the service for material you have permission to access and use. Respect the rights of creators and the conditions of each provider. Do not bypass rate limits or interfere with other visitors.'],
    ['Downloads and tools', 'Check the source, language and release before opening a file. Keep an original copy before editing. Third-party files can change or disappear, and automatic matches can be wrong.'],
  ], href: '/privacy', link: 'Privacy policy' },
  { slug: 'how-it-works', title: 'How subtitle search works', sections: [
    ['From title to release', 'Choose the correct year or series first. We look up the title and use identifiers such as TMDB and IMDb IDs when querying providers. Episode pages also check the season and episode tags in the release name. Files without a clear match may be omitted.'],
    ['Comparing results', 'We normalize language labels and group matching releases across sources. A single row can have multiple download options. Provider limits, cached results and outages can affect counts.'],
    ['Choosing a file', 'Match the release group and source to your video. H.I. indicates captions that can include sound cues. Our filename matcher compares names only and cannot check playback.'],
  ], href: '/tools/subtitle-file-matcher', link: 'Compare filenames' },
  { slug: 'sources', title: 'Subtitle sources and credits', sections: [
    ['Movie and series information', 'This product uses the TMDB API but is not endorsed or certified by TMDB. Movie posters, metadata and episode information come from TMDB. Some background images are served by MetaHub.'],
    ['Subtitle listings', 'SubDL, SubSource and OpenSubtitles provide subtitle metadata and download options. Release names and notes come from providers and contributors. Availability varies by title and language.'],
  ], href: '/report', link: 'Report incorrect information' },
];
