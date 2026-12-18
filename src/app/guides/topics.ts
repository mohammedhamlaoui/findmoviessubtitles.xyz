export const guides = [
  {
    slug: 'add-subtitles-vlc', title: 'How to add SRT subtitles in VLC',
    intro: 'Start with one video and one extracted subtitle file. A ZIP archive can hold several versions of the same subtitles.',
    steps: [
      ['Pick the right file', 'Extract the archive into a new folder. For a series, choose the SRT whose season and episode match your video. S01E03 means season one, episode three.'],
      ['Load it during playback', 'Play the video in desktop VLC. Drag the SRT onto the playing video. If two tracks appear, select the external subtitle track and check the first spoken line.'],
      ['Make the match reusable', 'Keep the files together with the same base name, such as Harbor.S01E03.mkv and Harbor.S01E03.srt. Reopen the video and check which track loads.'],
    ], href: '/subtitles', link: 'Browse subtitle languages',
  },
  {
    slug: 'fix-subtitle-delay', title: 'How to fix subtitle delay',
    intro: 'Check the same file near the beginning and again near the end. The change in timing tells you which fix to try.',
    steps: [
      ['Measure the gap', 'Pause at a clear phrase. If the subtitle appears at 00:42 and the voice starts at 00:44, the text is two seconds early. Delay the subtitle track by two seconds.'],
      ['Check for drift', 'If the gap grows to six seconds later on, undo the offset. Compare the runtime and frame rate of your video with the release notes and try a closer match.'],
      ['Check for a different cut', 'A sudden jump after a scene often means one version has extra footage. Look for an extended, theatrical or broadcast version matching your video.'],
    ], href: '/guides/web-dl-vs-bluray', link: 'Compare video release types',
  },
  {
    slug: 'web-dl-vs-bluray', title: 'WEB-DL vs BluRay subtitles',
    intro: 'A release label describes where the video came from. Two 1080p files can start at different times or contain different cuts.',
    steps: [
      ['Read the filename', 'For Harbor.2025.1080p.WEB-DL.GroupA.mkv, search for Harbor, confirm 2025 and enter GroupA in the release filter. Use WEB to narrow the matches.'],
      ['Compare the cut', 'A BluRay edition may include a studio intro or extra footage. Check runtime, edition and release group before using resolution as a tie breaker.'],
      ['Test two scenes', 'Check one line near the opening and one after a scene change halfway through. A matching source label alone cannot guarantee synchronization.'],
    ], href: '/title/movie/157336', link: 'Compare Interstellar releases',
  },
  {
    slug: 'english-subtitles', title: 'How to find English movie subtitles',
    intro: 'Choose between dialogue, captions and forced subtitles before downloading. Each track covers a different part of the soundtrack.',
    steps: [
      ['Confirm the movie', 'Open the English collection and check the year. For a remake, compare the plot and runtime with the video you have.'],
      ['Choose the track', 'H.I. or SDH captions can include speaker names and sounds such as [phone rings]. A forced track may contain only translated signs or selected dialogue.'],
      ['Choose a release', 'Match the release group and source. Download the file from an available provider, extract any ZIP archive and test a conversation with two speakers.'],
    ], href: '/subtitles/english', link: 'Find English subtitles',
  },
  {
    slug: 'arabic-subtitle-encoding', title: 'How to fix Arabic subtitles showing strange characters',
    intro: 'Open a copy of the SRT in a text editor. If the text already looks correct there, check the player before converting the file.',
    steps: [
      ['Check the encoding', 'If you see strings such as Ø or Ù instead of Arabic words, reopen the original using UTF-8. For older files, try Windows-1256. Save a separate UTF-8 copy only after the words look right.'],
      ['Check the font', 'Empty boxes often indicate missing glyphs. Select an Arabic-capable font. Disconnected letters may require a player with Arabic shaping support.'],
      ['Check the direction', 'Preview a line containing punctuation and numbers. Enable right-to-left layout if available. Avoid reversing the text by hand, which can break playback in other players.'],
    ], href: '/subtitles/arabic', link: 'Find Arabic subtitles',
  },
];
