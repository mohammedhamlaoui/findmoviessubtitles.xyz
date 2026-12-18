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
      ['Check the encoding', 'If you see strings such as ÃƒËœ or Ãƒâ„¢ instead of Arabic words, reopen the original using UTF-8. For older files, try Windows-1256. Save a separate UTF-8 copy only after the words look right.'],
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
      ['Isolate the problem', 'Try the same pair on a computer. If it works there, check the TV modelÃ¢â‚¬â„¢s supported subtitle formats and character sets. Try a UTF-8 copy if the text looks wrong.'],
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
  {
    "slug": "subtitle-drift",
    "title": "Why subtitles drift as a movie plays",
    "intro": "A fixed delay can align the opening and leave the finale several seconds off. Measure the error at three points.",
    "steps": [
      [
        "Record three cues",
        "Write down a line at minutes 5, 35 and 65. Gaps of 1, 4 and 7 seconds suggest a speed mismatch."
      ],
      [
        "Compare running times",
        "Look for a 25 fps conversion of a 24 fps source. Try a release with matching frame rate before editing hundreds of cues."
      ],
      [
        "Check the midpoint",
        "After retiming a copy, replay the middle line. If only one scene is off, look for a cut or an inserted recap."
      ]
    ],
    "href": "/guides/fix-subtitle-delay",
    "link": "How to fix subtitle delay"
  },
  {
    "slug": "two-part-subtitles",
    "title": "Join subtitles for a two-part movie",
    "intro": "Two files marked CD1 and CD2 often both start at zero. Joining the text alone creates overlapping captions.",
    "steps": [
      [
        "Locate the join",
        "Find the exact frame where part two begins in the combined video. Account for any logos removed at the join."
      ],
      [
        "Move part two",
        "If part two starts at 48 minutes and 10 seconds, delay its cues by 2890 seconds. A line at 00:00:03 should land at 00:48:13."
      ],
      [
        "Merge and review",
        "Append shifted cues in a subtitle editor, renumber them and check the last line before the join and the first line after it."
      ]
    ],
    "href": "/tools/subtitle-sync",
    "link": "Open subtitle sync"
  },
  {
    "slug": "extract-subtitle-zip",
    "title": "Choose the right SRT inside a ZIP",
    "intro": "An archive can contain several cuts, languages or episodes. Extract it to a separate folder so identical filenames stay separate.",
    "steps": [
      [
        "Read the names",
        "Match the season, episode, source and edition. A forced track usually covers only selected speech or signs."
      ],
      [
        "Inspect one cue",
        "Open the text file in an editor. A numbered block with start and end times is typical SRT. Leave unrelated programs unopened."
      ],
      [
        "Keep a clean pair",
        "Copy the chosen file next to the video. Give both the same base name and preserve their individual extensions."
      ]
    ],
    "href": "/tools/subtitle-file-matcher",
    "link": "Open subtitle file matcher"
  },
  {
    "slug": "android-local-subtitles",
    "title": "Load a subtitle file on Android",
    "intro": "For local playback, start with a video player that can select an external subtitle track.",
    "steps": [
      [
        "Find both files",
        "Extract the SRT into Downloads or the same accessible folder as the movie. Confirm the file does not end in .txt."
      ],
      [
        "Choose a track",
        "Open the video, tap the caption or audio menu and use the external file picker. Grant access to the selected file."
      ],
      [
        "Test offline playback",
        "Seek to a conversation and reopen the film. If the selection resets, use matching filenames in the same folder."
      ]
    ],
    "href": "/guides/subtitle-file-not-showing",
    "link": "Why an SRT file opens but shows no subtitles"
  },
  {
    "slug": "duplicate-captions",
    "title": "Remove double subtitles during playback",
    "intro": "Two translations can appear when a video already contains text and an external track is active.",
    "steps": [
      [
        "Disable every track",
        "Pause on a line and turn captions off. If one line remains, it may be part of the picture."
      ],
      [
        "Check secondary captions",
        "Some players support two tracks. Clear the secondary selection and enable just the external SRT."
      ],
      [
        "Handle burned text",
        "If the original line is visible with all tracks off, move your external captions higher or use a clean video source."
      ]
    ],
    "href": "/guides/sdh-vs-forced-subtitles",
    "link": "SDH, forced or dialogue subtitles?"
  },
  {
    "slug": "ass-to-srt",
    "title": "Convert styled ASS captions to plain SRT",
    "intro": "ASS supports positioning and styling that plain SRT cannot reliably preserve. Keep the original for reference.",
    "steps": [
      [
        "Inspect overlapping lines",
        "Find signs and dialogue that occur together. Decide which text should come first when both appear at the bottom."
      ],
      [
        "Export a copy",
        "Open the ASS file in a subtitle editor and export as SubRip in UTF-8. Review formatting tags and karaoke timing."
      ],
      [
        "Compare complex scenes",
        "Check a sign, a song and a two-person exchange. Keep ASS for players that support the original layout."
      ]
    ],
    "href": "/guides/srt-vs-webvtt",
    "link": "SRT or WebVTT for a web video?"
  },
  {
    "slug": "subtitle-safe-area",
    "title": "Keep captions visible on a cropped screen",
    "intro": "If the last line disappears below the picture, check video scaling before changing timestamps.",
    "steps": [
      [
        "Reset the picture",
        "Switch from fill or zoom to fit. Compare a frame with two caption lines on screen."
      ],
      [
        "Adjust placement",
        "Raise the bottom margin in the player and reduce text size one step. Test a long line near the edge."
      ],
      [
        "Identify fixed text",
        "Disable subtitles briefly. If the cropped text remains, change picture framing because the letters are part of the video."
      ]
    ],
    "href": "/guides/subtitle-files-smart-tv",
    "link": "How to load external subtitles on a smart TV"
  },
  {
    "slug": "subtitle-remake",
    "title": "Match subtitles to a remake or alternate title",
    "intro": "Two films with the same title may be decades apart. A plausible filename alone can lead to unrelated dialogue.",
    "steps": [
      [
        "Check the year",
        "Compare the release year on the film page with the credits. A local premiere year can differ from the original release."
      ],
      [
        "Compare the story",
        "Read the synopsis and check character names against the first dialogue scene. Try the original title if a translated title is ambiguous."
      ],
      [
        "Confirm the cut",
        "Compare the runtime and a late line before adjusting timing. A remake needs its own translation."
      ]
    ],
    "href": "/movie-subtitles",
    "link": "Continue to movie subtitles"
  },
  {
    "slug": "subtitle-overlap",
    "title": "Repair overlapping SRT cues",
    "intro": "A line that stays visible through the next sentence may have an end time later than the next cue starts.",
    "steps": [
      [
        "Find the pair",
        "If cue 8 ends at 12.800 seconds and cue 9 starts at 12.500, the overlap lasts 300 milliseconds."
      ],
      [
        "Edit the end",
        "On a copy, end cue 8 at 12.450 if speech allows. Keep its end later than its start."
      ],
      [
        "Replay the exchange",
        "Check whether both speakers intentionally speak together. Preserve meaningful simultaneous dialogue as a readable two-line cue."
      ]
    ],
    "href": "/guides/fix-subtitle-delay",
    "link": "Open guides/fix subtitle delay"
  },
  {
    "slug": "subtitle-encoding-boxes",
    "title": "Fix missing letters and square boxes in captions",
    "intro": "A missing font and a broken encoding require different fixes. Start by comparing the same line in two apps.",
    "steps": [
      [
        "Copy a line",
        "Paste a problem word into an editor with broad script support. Correct letters there suggest a player font problem."
      ],
      [
        "Test the font",
        "Choose a subtitle font that covers the language. For Arabic, check joined letters and punctuation as well as individual glyphs."
      ],
      [
        "Recover the original",
        "If both apps show garbled text, reopen the original bytes with another encoding before saving a UTF-8 copy."
      ]
    ],
    "href": "/tools/subtitle-encoding-fixer",
    "link": "Open subtitle encoding fixer"
  },
  {
    "slug": "subtitle-extended-edition",
    "title": "Match an extended edition to its subtitles",
    "intro": "A longer cut can insert several scenes throughout the film. A single time shift only helps before the first difference.",
    "steps": [
      [
        "Check the edition",
        "Compare labels such as theatrical, extended and director cut. Look at runtime without counting an extra disc of bonus material."
      ],
      [
        "Locate the divergence",
        "Play a line before and after the inserted scene. A sudden change from zero to minutes of delay suggests missing footage."
      ],
      [
        "Choose a matching track",
        "Search for the exact edition. If you have to edit, split at each insertion and review dialogue missing from the shorter version."
      ]
    ],
    "href": "/tools/subtitle-file-matcher",
    "link": "Open subtitle file matcher"
  },
  {
    "slug": "subtitle-forced-signs",
    "title": "Find translations for signs and foreign dialogue",
    "intro": "A dubbed movie may still need captions for a map, a letter or a second language.",
    "steps": [
      [
        "Choose a test scene",
        "Locate a sign or foreign exchange and note its time. Normal dialogue may be intentionally silent in a forced track."
      ],
      [
        "Inspect the cue list",
        "Look for a short track with a cue near the test scene. Compare it with the full dialogue version."
      ],
      [
        "Check playback",
        "Enable the forced track and skip to the scene. If text is already embedded in the image, turn off the duplicate."
      ]
    ],
    "href": "/guides/sdh-vs-forced-subtitles",
    "link": "SDH, forced or dialogue subtitles?"
  },
  {
    "slug": "subtitle-bilingual",
    "title": "Watch a movie with bilingual subtitles",
    "intro": "Two tracks can help language learners compare phrases. Both need to match the same release.",
    "steps": [
      [
        "Pair the editions",
        "Choose tracks with matching source and runtime. Check a short line near the end in both languages."
      ],
      [
        "Separate the text",
        "Use a player with secondary subtitles. Place one language above the picture and one below when space allows."
      ],
      [
        "Reduce clutter",
        "Try shorter dialogue tracks if repeated sound descriptions hide the action. Adjust each delay independently."
      ]
    ],
    "href": "/subtitles",
    "link": "Continue to subtitles"
  },
  {
    "slug": "subtitle-episode-numbering",
    "title": "Match absolute and seasonal episode numbers",
    "intro": "An episode labeled 27 may also be season two episode three when the first season has 24 regular episodes.",
    "steps": [
      [
        "Count regular episodes",
        "Check season one for specials. A recap numbered zero may be excluded from the absolute count."
      ],
      [
        "Compare episode titles",
        "Use the episode name and opening scene to verify the mapping before renaming files."
      ],
      [
        "Check the release",
        "A double episode can contain two openings or a removed recap. Verify the second half separately."
      ]
    ],
    "href": "/tv-subtitles",
    "link": "Open tv subtitles"
  },
  {
    "slug": "subtitle-vtt-browser",
    "title": "Add WebVTT subtitles to an HTML video",
    "intro": "A browser video needs a timed text track and a usable URL. Test a short local sample first.",
    "steps": [
      [
        "Prepare a track",
        "Convert the SRT to UTF-8 WebVTT. Check the WEBVTT header and the blank line before the first cue."
      ],
      [
        "Attach the file",
        "Inside the video element add <track kind=\"subtitles\" src=\"film.vtt\" srclang=\"en\" label=\"English\" default>. Serve the file as text/vtt."
      ],
      [
        "Check the response",
        "Open the track URL and verify it returns text. Test a line during playback with captions enabled."
      ]
    ],
    "href": "/tools/srt-to-vtt",
    "link": "Open SRT to VTT"
  },
  {
    "slug": "subtitle-rename-batch",
    "title": "Name subtitle files for a whole season",
    "intro": "Consistent names make it easier to spot missing episodes before copying a season to another device.",
    "steps": [
      [
        "Sort by episode",
        "Put videos and subtitles in separate lists. Compare episode codes before pairing files by position."
      ],
      [
        "Test one pair",
        "Use Show.S01E02.mkv and Show.S01E02.srt. Confirm automatic selection in your player."
      ],
      [
        "Review gaps",
        "If episode four is missing, keep its number unused. Check the last pair before applying changes to the folder."
      ]
    ],
    "href": "/tools/subtitle-file-matcher",
    "link": "Open subtitle file matcher"
  },
  {
    "slug": "subtitle-negative-time",
    "title": "Fix negative subtitle times after a shift",
    "intro": "Advancing a track can move the first cue before the video begins. Check the opening before exporting.",
    "steps": [
      [
        "Calculate the shift",
        "A cue from second 1 to 5 advanced by 3 seconds would start at minus 2 and end at 2."
      ],
      [
        "Trim carefully",
        "For that example, set the start to zero and keep the end at second 2. Review entirely negative cues before dropping them."
      ],
      [
        "Verify later dialogue",
        "Check the first scene after the credits. If the shift only helps the opening, undo it and inspect the cut."
      ]
    ],
    "href": "/tools/subtitle-sync",
    "link": "Open subtitle sync"
  },
  {
    "slug": "subtitle-line-breaks",
    "title": "Improve line breaks in long captions",
    "intro": "A subtitle that wraps into three lines on a phone may fit comfortably on a desktop.",
    "steps": [
      [
        "Test a narrow screen",
        "Preview the longest cue at your normal font size. Watch for a single word pushed onto a third line."
      ],
      [
        "Break at a phrase",
        "Keep a name together and split near punctuation. Preserve a new line for a second speaker."
      ],
      [
        "Replay at normal speed",
        "Read the cue without pausing. If it disappears too quickly, review the timing against the next line."
      ]
    ],
    "href": "/guides/subtitle-overlap",
    "link": "Repair overlapping SRT cues"
  },
  {
    "slug": "subtitle-burn-in",
    "title": "Burn subtitles into a video copy",
    "intro": "Permanent captions are useful when the destination player cannot load external files. Keep the original video.",
    "steps": [
      [
        "Preview a short clip",
        "Load the video and the matching track in a video encoder. Check accents, timing and margins."
      ],
      [
        "Choose burn-in",
        "Select the subtitle track for rendering into the picture and save to a new filename. Encoding the video takes time."
      ],
      [
        "Test the output",
        "Turn off selectable captions on the output. The rendered text should remain visible through the final scene."
      ]
    ],
    "href": "/guides/subtitle-safe-area",
    "link": "Keep captions visible on a cropped screen"
  },
  {
    "slug": "subtitle-webvtt-errors",
    "title": "Troubleshoot a WebVTT track that fails to load",
    "intro": "A browser may reject a track even when its text looks correct in an editor.",
    "steps": [
      [
        "Read the header",
        "Start with WEBVTT followed by a blank line. Remove any copied HTML or error message."
      ],
      [
        "Check a timestamp",
        "Use 00:00:02.000 --> 00:00:05.000 with a decimal point. Separate adjacent cue blocks with a blank line."
      ],
      [
        "Isolate the problem",
        "Test one cue from the same origin as the video. Restore the remaining cues in batches until the error returns."
      ]
    ],
    "href": "/guides/subtitle-vtt-browser",
    "link": "Add WebVTT subtitles to an HTML video"
  },
];
