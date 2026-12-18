export const tools = [
  { slug: 'subtitle-sync', name: 'Subtitle Sync Tool', short: 'Sync', icon: '±', description: 'Move SRT captions earlier or later by milliseconds or seconds.', guide: 'fix-subtitle-delay',
    tip: 'Text appears before the speaker talks? Choose Later. If the delay grows throughout the film, try a different release. This tool applies one constant shift.' },
  { slug: 'srt-to-vtt', name: 'SRT to VTT Converter', short: 'Convert', icon: '↦', description: 'Convert SRT captions into a UTF-8 WebVTT track for web video.', guide: 'add-subtitles-vlc',
    tip: 'The converter adds the WEBVTT header, changes the timestamp separator and keeps multiline captions. Use the resulting .vtt file as your video’s captions track.' },
  { slug: 'subtitle-encoding-fixer', name: 'Subtitle Encoding Fixer', short: 'Encoding', icon: 'أ', description: 'Recover unreadable Arabic and other subtitle text by choosing its original encoding.', guide: 'arabic-subtitle-encoding',
    tip: 'Start with automatic decoding. For older Arabic files try Windows-1256. Check a full sentence before saving. Already lost characters such as question marks cannot be reconstructed.' },
  { slug: 'subtitle-file-matcher', name: 'Subtitle File Matcher', short: 'Match', icon: '≋', description: 'Compare video and subtitle filenames by title, episode, year and release.', guide: 'web-dl-vs-bluray',
    tip: 'Choose a video or paste its filename, then select several subtitle files. The matcher compares names only. Check playback to confirm timing. Save a copy with the video’s base name for automatic loading.' },
] as const;
export type Tool = typeof tools[number];
