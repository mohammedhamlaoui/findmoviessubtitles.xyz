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
  {
    slug: 'sdh-vs-forced-subtitles', title: 'SDH, forced or dialogue subtitles?',
    intro: 'A track can have the right language and still skip most of the dialogue. First decide what you need to read.',
    steps: [
      ['Listen for sound cues', 'A hearing-impaired or SDH track may include [doorbell rings] and identify who speaks offscreen. Look for H.I. in the results.'],
      ['Check selected lines', 'A forced track might translate only a sign or a brief exchange in another language. Long gaps can be intentional. For every conversation, choose a full dialogue track.'],
      ['Compare three scenes', 'Check a conversation, a quiet scene with background sounds and a scene with on-screen text. Pick the track that covers what you need.'],
    ], href: '/subtitles/english', link: 'Browse English captions',
  },
  {
    slug: 'subtitle-files-smart-tv', title: 'How to load external subtitles on a smart TV',
    intro: 'If a TV plays the video but offers no subtitle track, test the filename and file format separately.',
    steps: [
      ['Start with a simple pair', 'Put Harbor.mp4 and Harbor.srt in one folder on a USB drive. Extract archives first and check that the subtitle was not saved as Harbor.srt.txt.'],
      ['Test the TV player', 'Open the movie from the TV media player and look for the subtitle menu. Restart playback after renaming files so the player can discover the track.'],
      ['Isolate the problem', 'Try the same pair on a computer. If it works there, check the TV model’s supported subtitle formats and character sets. Try a UTF-8 copy if the text looks wrong.'],
    ], href: '/tools/subtitle-encoding-fixer', link: 'Make a UTF-8 copy',
  },
  {
    slug: 'season-pack-episode-files', title: 'Match a subtitle season pack to TV episodes',
    intro: 'A season archive may contain several versions of each episode. Sort by episode number before comparing release names.',
    steps: [
      ['Organize the files', 'Extract the captions into a separate folder. Keep the original ZIP so you can recover the original names after renaming.'],
      ['Read both numbers', 'S02E04 and 2x04 both describe season two, episode four. S04E02 is a different episode. Watch out for specials and double episodes that change the numbering.'],
      ['Match the release', 'Compare WEB-DL, BluRay and the release group. Check a line after the recap and another near the end. Save a renamed copy beside the episode once the timing is right.'],
    ], href: '/tools/subtitle-file-matcher', link: 'Compare filenames',
  },
  {
    slug: 'srt-vs-webvtt', title: 'SRT or WebVTT for a web video?',
    intro: 'SRT is common for local files. WebVTT is designed for timed text tracks in web video players.',
    steps: [
      ['Inspect the first cue', 'SRT uses 00:00:02,450 for a timestamp. A WebVTT file begins with WEBVTT and uses 00:00:02.450. Renaming the extension alone leaves the old syntax.'],
      ['Convert a copy', 'Use a plain SRT file with a blank line between captions. Check the first and last cues in the output, especially if the source contains formatting.'],
      ['Check delivery', 'Serve the VTT file as text/vtt and select the intended language track. If the track is missing, verify that the browser can load the file and that the URL points to captions.'],
    ], href: '/tools/srt-to-vtt', link: 'Convert SRT to WebVTT',
  },
  {
    slug: 'subtitle-file-not-showing', title: 'Why an SRT file opens but shows no subtitles',
    intro: 'A loaded track can appear blank when the first cue comes much later, the wrong track is selected or the file contains invalid timing.',
    steps: [
      ['Check the first timestamp', 'Open a copy in a text editor. If the first cue starts at 00:08:15,000, skip to eight minutes and fifteen seconds before deciding the track is broken.'],
      ['Inspect the file structure', 'Look for a start time, an arrow, an end time and a line of dialogue. A blank line separates cues. A page of HTML means the download saved a webpage.'],
      ['Select the external track', 'If an embedded track is already active, switch to the file you loaded. Check subtitle visibility and contrast. Test another player to isolate the issue.'],
    ], href: '/guides/add-subtitles-vlc', link: 'Load an SRT file in VLC',
  },
];
