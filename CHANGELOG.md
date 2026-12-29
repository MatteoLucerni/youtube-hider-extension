# Changelog

### Version 4.3.0

**Changed**

- **Up to 20,000 videos can be marked as watched, up from 3,000.** The 3,000 most recent sync across your devices as before. The older ones are no longer dropped: they stay hidden in every browser that already has them. Past 3,000 videos, the Manage page explains how many are not synced and marks each of them **Not synced**, and **Export** and **Import** copy them to another device. The amber warning now appears from 19,000 videos on instead of 2,700
- Removing videos, or clearing the whole list, also holds for the ones that are not synced: they do not come back from another device that still has them
- The title and channel of each marked video are saved separately, so marking a video stays light however long the list is

### Version 4.2.3

**Fixed**

- A section of videos, like **Most relevant** at the top of Subscriptions, disappeared entirely as soon as one of its videos was filtered, and in Dim mode as soon as one was dimmed. Now only the filtered videos are hidden, and the section goes away only when all of its videos are hidden. Shorts sections are still hidden as before

### Version 4.2.2

**Fixed**

- On video and channel pages the extension filtered the page again about 9 times per second, for as long as the page stayed open. The Whitelist and Blacklist buttons next to Subscribe rewrote their own text on every pass, and the extension took that for a change made by YouTube. The buttons are now updated only when something changes. A slower check stays in place on these pages, 4 times per second for 3 seconds after the page changes and then once per second, so videos whose details arrive late are still filtered

### Version 4.2.1

**Changed**

- Filtering a page takes less work, with the same videos hidden as before. Long channel and word lists are looked up faster, the search for Mixes and playlists runs once instead of twice, the text of each video is read once for all the filters instead of once per filter, and the Undo countdown touches the page only when its number changes

### Version 4.2.0

**Added**

- **Hovering a video now shows when its channel is whitelisted.** On a video from a channel on your Channel Whitelist, the hover buttons show a green **Whitelisted** in place of **Blacklist**, next to **Watched**. Click it to take the channel off the whitelist, with the same 3-second **Undo** as the other buttons: nothing changes until the countdown ends. Nothing is visible until you hover, and on the channel's own page the button next to Subscribe still does this job

**Fixed**

- The text of the buttons on video cards (Watched, Whitelisted, Whitelist, Blacklist, Unblacklist, Unmark and Undo) sat slightly too high, with more space below it than above. It is now centered

### Version 4.1.1

**Changed**

- The demo video on youtubehider.com is new. The old one showed an outdated version of the extension and could not be kept up to date, so it was replaced by a 47-second video that opens on the same YouTube Home page before and after turning the extension on, then shows the main filters and lists with a voiceover, on-screen captions and upbeat background music, in smooth 60 fps. It is recorded from the extension itself by `npm run video`, so it can be regenerated whenever the menu changes, and it ends without naming a single store. It is served from the site instead of YouTube, so nothing loads from YouTube when you play it

### Version 4.1.0

**Added**

- **Hide Lives now also hides past live streams**, the videos YouTube labels "Streamed 3 days ago", on every page where it already hides streams that are live right now. They are recognized in all 80 YouTube interface languages, from the label YouTube itself shows ("Trasmesso in streaming", "gestreamt", "直播时间", ...). In Dim mode their badge reads "Past live stream". Requested in issue #53

### Version 4.0.3

**Fixed**

- When YouTube refreshed the Home feed, for example after clicking the YouTube logo, it reused the existing video cards for new videos, and a new video could inherit the filter of the old one that was on its card before. In Hide mode that kept a new, recent video hidden. The extension now notices when a card shows a different video and filters it again from scratch

### Version 4.0.2

**Fixed**

- **Hide Watched Videos no longer depends only on the red progress bar being drawn.** YouTube sends how much of each video you watched together with the page, and the extension now reads it from there too. A watched video whose card shows no progress bar, because YouTube draws it late or another extension or browser removes it, is hidden as well. Nothing changes for videos that show their bar. Videos still cannot be detected while your YouTube watch history is paused, because YouTube then does not send this information at all
- The settings menu opened from the gear button on YouTube no longer leaves an empty strip at the bottom: it now fits its content, grows when a filter is opened, and scrolls only when the window is too short

### Version 4.0.1

**Fixed**

- With Hide Shorts on, the Shorts tab of a channel page stayed visible in languages where YouTube does not call it "Shorts", such as Italian, and opening it showed an empty page. The tab is now hidden in every language

### Version 4.0.0

**Changed**

- **A new settings menu in three tabs: Filters, Lists and Settings.** The long single page is gone. A bar at the top says which page you are on and how many filters apply there. Watched videos, View count and Upload date are now rows with their own switch and a one-line summary; open one to set its sliders and the pages it applies to. Shorts, Mixes, Playlists and Lives sit together in one card. Nothing was removed: every option of the old menu is still there
- **Simple mode and Advanced mode are gone, and everyone can choose the pages.** The page choices (All pages, Home, Subs, Search, Channel, Related) are always one click away inside each filter. A filter you switch on works on every page, so most people never need to open it
- **Each filter's switch remembers its values.** Switching Watched videos, View count or Upload date off and on again brings back the thresholds you had. Switching Upload date on for the first time selects every page, so it filters straight away
- **The Lists tab acts on the page you are on.** On a channel or a video it shows that channel with **Whitelist channel** and **Blacklist channel**, or with Remove when it is already listed. A video made by several channels gets one row per channel. One box adds a word to the Title Whitelist or the Title Blacklist, and each list has its count, **Manage** and its pause switch
- **The settings moved to their own tab**, with Hide on-page controls, the sync status and the tour. Pressing **Restart** on the tour now turns the button green with a check mark and **Scheduled**, and says in green that the tour starts on your next YouTube visit. The **Support** button stays in the header, and becomes a heart icon when a translation does not fit
- **The tour is shorter and works in any window.** A welcome card and 4 steps: the gear button, the filters, the channel actions and the buttons on a video. It sits next to what it explains on a wide window and docks to the edge of a narrow one, glides from one step to the next instead of jumping, closes with Escape, and no longer waits 5 seconds before it can be skipped
- **Whitelist is green everywhere**, on YouTube's own pages too: the Whitelisted button, the Undo countdown of a Whitelist click and the Manage page. Blacklisted now shows a ban sign instead of a check mark
- **The Manage page follows the menu**: Marked as watched is the last tab, the channel of the tab you came from is marked **Open in your tab**, the Move button takes the color of the list it moves to, and everything pasted that is not a channel is listed with the reason, such as a video link or a word without @
- Interface sentences no longer end with a period, in every language

**Fixed**

- After the extension was reloaded or updated, a YouTube tab left open could log "Unsafe attempt to load URL" when it tried to show the welcome card; that tab now skips the welcome card, the tour and the settings menu until it is reloaded
- The toolbar badge said a filter was active when only Shorts in Search results was on, even though that switch does nothing while Shorts itself is off

**Removed**

- The Advanced Controls setting and the old "Open settings in a tab" handler, which nothing used any more

### Version 3.8.0

**Added**

- **Keep music visible.** A new switch in the Hide Watched Videos card leaves the songs you have already listened to on the page, so you can play them again, while every other watched video is still hidden. A video counts as a song when YouTube itself labels it as music: the same label YouTube shows next to the length of a song, read from YouTube's own data, so it works the same in every language. That label belongs to the video, not to the channel, so a song posted by a fan channel stays visible while an interview posted by an artist's official channel is still hidden. The switch is off by default, so nothing changes until you turn it on. It applies only to Hide Watched Videos: the Views Filter, the Upload Date Filter and the lists keep filtering songs as before, and a song you marked as watched by hand stays hidden

**Fixed**

- **Videos opened in a background tab are filtered as soon as you switch to them.** A video opened with Ctrl+click or the middle button briefly showed already watched videos in its related videos column when you switched to its tab, before they were hidden. Chrome slows down the timers of a tab in the background, and the extension waited for the page to stop changing before filtering it, so while YouTube kept updating the page the filtering could be postponed again and again. The extension now filters the moment a tab becomes visible, and while the page keeps changing it filters at least every 300 ms instead of waiting for it to settle

### Version 3.7.1

**Fixed**

- **Mark several videos as watched in a row, without waiting.** After clicking **Watched** on a video, its 3-second countdown used to block the button on every other video until it finished, so marking five videos took fifteen seconds. Each countdown now stays on its own video with its own **Undo**, and the button appears on the next video right away, so all the countdowns run at the same time. The same goes for **Blacklist** on the thumbnails
- When several videos were marked as watched at the same moment, one of them could lose its title and channel on the Manage page. Those details are now saved one after another, so none is lost

### Version 3.7.0

**Added**

- **One Manage page for every list.** The Manage buttons in the settings menu now open a single page, in its own tab, with a tab for each list in the same order as the menu: Marked as watched, Channel Whitelist, Channel Blacklist, Title Whitelist and Title Blacklist. If the page is already open, the button switches it to the right tab instead of opening another copy. It replaces the page that managed only the marked videos, and it is built for lists of thousands of entries:
  - **Add many at once**: paste handles such as `@veritasium`, channel links or words, one per line. Before anything is saved, a preview counts what is new, what is already in the list, which channels will move over from the opposite list, and which lines were not recognized; those stay in the box so they can be fixed
  - **Search and sort**: the list filters while you type and says how many entries match, sorted by most recently added or alphabetically, 50 rows at a time
  - **Select in bulk**: click a row or its checkbox, Shift-click to select a range, then select every matching entry at once, and remove the selection or move it to the opposite list
  - **Undo everything**: every add, removal and move can be undone for 10 seconds, and the countdown waits while the pointer or the keyboard is on the message. **Clear all** is the only action that asks first, and its dialog offers to export a backup before anything is removed
  - **Know how sync is doing at a glance**: one quiet line at the top says your lists are synced across your devices. When the space Chrome gives extensions for syncing is about 80% full, it becomes a warning with a bar and an estimate of how many more channels or words still fit, and a paused sync is explained in plain words, starting with the fact that nothing is lost
  - **Export and import every list in one file**. Importing only ever adds, after a preview of what each list will gain. Files exported from the old marked videos page still import

**Changed**

- **The lists sync about half again as many entries.** Chrome caps what an extension can sync across devices at 100 KB, and nothing can raise that, so the lists now spend fewer bytes on each entry: they are sorted, each entry stores only the part that differs from the one before it, and the compressed result is written in a denser encoding. That fits roughly 12,000 to 14,000 channels and words across the four lists, up from 8,000 to 9,000 channels. Past that point nothing is lost: the lists keep working and growing in the browser where they were edited, and syncing resumes by itself once they fit again
- **The Title Whitelist and Title Blacklist have no size limit any more.** Each used to be a single synced setting capped at 8 KB, a few hundred words, after which **+ Add** turned off. They are now saved in the browser and synced together with the channel lists, the same way and with the same protection against losing entries when two devices edit at once
- The four list cards in the settings menu show how many entries each list has and a **Manage** button, instead of one removable chip per entry, which turned into a wall of chips that took ages to scroll with long lists. The quick actions stay in the menu: **+ Add current channel** on the channel lists and the word box on the title lists, which now confirms the word it added
- The "Sync paused" notice now says plainly that nothing is lost, and it also appears on the title list cards, which share the synced space now
- Devices still on an older version stop syncing the lists, without overwriting them, until Chrome updates them, and show their title lists as empty until then

### Version 3.6.0

**Added**

- **YouTube Hider now speaks your language**: the settings menu, the marked videos page, the first-run tour and every button and label on YouTube itself are available in Spanish, Brazilian Portuguese, German, French, Italian, Japanese, Russian, Turkish, Indonesian and Korean, besides English. The language follows the browser's, with nothing to set. Pages and content types use the words YouTube itself uses in each language, and the names **Whitelist** and **Blacklist** stay in English everywhere so they always match the feature's name
- Numbers and dates follow the language too: the slider values ("2 settimane", "2 Wochen", "2週間"), the view counts ("2,5 Mln", "250万"), the marked video counts and the date each video was marked are written the way YouTube writes them there
- The extension's name and short description in the Chrome Web Store are translated as well, so it can be found by searching in any of these languages

**Fixed**

- Removing every marked video when only one was left asked to "Remove all 1 marked videos"; it now asks about that one video
- A few labels still read "Youtube Hider" instead of "YouTube Hider"

### Version 3.5.0

**Added**

- **Mark as watched**: hover any video and click the new **Watched** button, next to **Blacklist** at the top of the thumbnail, to hide it the same way as a video you already watched. This covers the videos YouTube forgets to show a progress bar on, and the ones you watched on another account. The button runs the same 3-second countdown as **Blacklist**, so a click can be undone with **Undo** before anything is hidden. Marked videos follow the Hide Watched Videos card: they are hidden only where that card is active (its slider above 0 and its per-page toggle on), and the button only shows up there. A marked video stays hidden even when its channel or its title is on a whitelist, since marking it is a choice about that one video. In Dim mode the overlay reads **Marked as watched** and carries an **Unmark** button that brings the video back right away
- A new **Marked as watched** row in the Hide Watched Videos card shows how many videos are marked, and its **Manage** button opens a full page listing them all, newest first, with thumbnail, title, channel and date. From there you can search them, remove one or several at once, clear the whole list, and export it to a JSON file or import one back, for example to move the list to another browser. Every removal, including **Clear all**, can be undone from the message that confirms it for 10 seconds, and a selection made before a search is kept while you search
- Up to 3,000 videos are kept. Marking one more drops the video marked longest ago, which then shows up on YouTube again. From 2,700 videos on, the count in the card and on the page turns amber and says so, before anything is dropped
- The marked videos sync across devices signed into the same Chrome profile, like the channel lists. They share Chrome's synced storage with the Channel Whitelist and Channel Blacklist, and the channel lists always come first: when both do not fit, syncing of the marked videos pauses (the card says so) while they keep working in this browser, and resumes once there is room again. Titles and channels are kept only on the device where a video was marked, so another device shows the video's thumbnail until it comes across the video on YouTube and fills them in
- youtubehider.com has a new **Mark as Watched** section that explains the feature step by step, next to a screenshot of the page that manages the marked videos

**Fixed**

- The progress dots of the first-run tour no longer touch the **Back** button: with the tour at twelve steps, the row of dots had grown wide enough to leave no space before the buttons

### Version 3.4.0

**Added**

- **Title Whitelist**: a new card that exempts videos by a word or phrase in their title instead of by channel. Type a word such as "tutorial" or "AI", press Enter or **+ Add**, and every video whose title contains it is left alone by every active filter, on every page, the same way a whitelisted channel's videos are. Matching ignores upper and lower case and looks for the word at the start of a word in the title, so "tutorial" also matches "tutorials" and "AI" matches "AI-generated", but "AI" does not match "said" or "rain". In languages written without spaces, such as Chinese, Japanese and Thai, the word is found anywhere in the title. The list holds as many words as fit in Chrome's synced storage, a few hundred in practice; once it is full, **+ Add** is disabled and the card says so instead of silently dropping the new word. Each word shows up as a removable chip, adding or removing one takes effect on the open page immediately, and the card's own switch pauses the whole list without clearing it. Thanks to [@TschiAtsch](https://github.com/TschiAtsch) for contributing this feature
- A blacklisted channel stays hidden even when one of its titles contains a whitelisted word, and Shorts are always filtered regardless, matching how the Channel Whitelist already behaves
- **Title Blacklist**: the opposite of Title Whitelist. Every video whose title contains one of the listed words or phrases is always hidden, everywhere, including Shorts, Mixes and Playlists, regardless of any other filter's own on/off state. A blacklisted word always wins: it hides the video even from a whitelisted channel, and even when the same title also contains a Title Whitelist word. Matching and the size limit are the same as the Title Whitelist's. In Dim mode the overlay names the word that matched, for example **Blacklisted word: "reaction"**, so it is always clear why a video was hidden; it carries no button, since words are managed from the popup card only. An active, non-empty Title Blacklist also counts as an active filter for the toolbar badge, like the Channel Blacklist

**Changed**

- The whitelist and blacklist cards in the settings menu are now grouped by what they match: Channel Whitelist, Channel Blacklist, Title Whitelist, Title Blacklist. The first-run tour walks through them in the same order

### Version 3.3.1

**Fixed**

- The Upload Date Filter ignored most videos in most interface languages. YouTube's current layout writes the upload date in a shortened form ("13 gg fa", "vor 2 Std.", "il y a 3 sem.", "1 ч назад", "12 h lalu"), and the extension only recognized the full words in about ten languages, so a video whose date it could not read was simply never filtered: with **Hide older than** set to 1 day, videos weeks or years old stayed on the page. Upload dates are now read in all 82 languages YouTube's interface is available in, in both the short and the full form, including languages that put the unit before the number, wrap it in parentheses, or write a count of one or two as a word (Arabic "قبل سنتين", two years ago). The abbreviations are read in the page's own language, since the same letters mean different things in different languages: "1 h fa" is one hour in Italian, while "1 h lalu" is one day in Indonesian
- The Views Filter misread or skipped the shortened view counts the current layout shows in about half the interface languages. Some were not read at all (Polish "1,3 tys.", Arabic "1.3 ألف", Hindi "1.5 लाख", and others), and some were read wrongly: Turkish "1,3 B" (1,300 views) was taken as 1.3 billion, and Vietnamese "1,3 N" and Hungarian "1,3 E" as 13. All of them are now read correctly
- The Channel Whitelist and Channel Blacklist stopped accepting new channels after a few hundred entries, without saying so. Each list was stored as a single synced setting, and Chrome caps one synced setting at 8 KB, roughly 300 to 600 channels depending on how long their handles are. Past that point a newly added channel looked added until the next page load, then quietly disappeared. The lists are now saved in the browser first, with no practical limit, and synced to other devices compressed and split across several settings, which fits roughly 8,000 to 9,000 channels across the two lists. Beyond that, the lists keep working on the device they were added on, the Whitelist and Blacklist cards show a "Sync paused" notice, and syncing resumes by itself once they fit again. Edits made on another device in the meantime are still merged in without dropping any channel this device has. Existing lists are moved over automatically on update

### Version 3.3.0

**Added**

- The Minimum Views Filter becomes the **Views Filter** and gains a **Maximum Views** slider under the existing one, the same shape the Upload Date Filter already had with its two thresholds. Set only the minimum to keep hiding low-view videos exactly as before, set only the maximum to hide anything above a view count, or set both to keep only videos inside a popularity range. The maximum is off by default, so nothing changes until it is moved, and both sliders share the card's per-page toggles. As with the two date sliders, a warning appears when the two ends cross over
- The Maximum Views slider starts at 1,000 views rather than at the 50 the minimum starts from, and steps through the same 1 / 1.5 / 2 / 2.5 / 3 / 5 / 7.5 ladder per decade up to 10M. The lowest stops of the minimum slider make no sense as an upper bound: a maximum of 50 or 100 views would hide practically every video on the page

**Changed**

- Videos hidden for being above the maximum are labelled "Views too high" in Dim mode, next to the existing "Views too low"

**Fixed**

- Two Upload Date thresholds set so that they cross over hid every video on the page instead of doing nothing, despite the warning under the sliders saying "Filter not active". With **Hide newer than** at 30 days and **Hide older than** at 7 days, every video was either newer than 30 days or older than 7, so each one matched one of the two rules and the feed came out empty. Overlapping thresholds now genuinely switch the filter off, which is what the warning said all along, and the toolbar badge no longer counts an overlapping filter as active. The Views Filter's two thresholds behave the same way

### Version 3.2.0

**Added**

- The Support button in the settings menu header now opens a panel inside the menu instead of jumping straight to Ko-fi. The panel explains why support matters for a project like this one, which aims at a moving target: YouTube reshapes its page markup without warning, and a change nobody announces can quietly break a filter that worked the day before, so keeping the extension working means hunting those changes down one selector at a time. From there it offers three ways to help, each as its own button: contributing on GitHub (a pull request, or a bug report naming the page the breakage happened on), a one-off contribution on Ko-fi, and leaving a review on the Chrome Web Store. The panel closes with its close button, a click outside it, or Escape, and it shrinks its own spacing and scrolls internally when there is not enough vertical room for it, which is what happens to the on-page settings dropdown in a short browser window

**Changed**

- The Support button is restyled to match the rest of the menu, and every corner radius in the settings menu is now a single, slightly tighter one. Previously the menu mixed four different radii: the setting cards, the toggle rows and grids, the tooltips and buttons and warnings, and the fully rounded pills on the Support button, the switches and the channel name chips. Cards, rows, grids, buttons, tooltips, chips and switch tracks now share one value, so the whole panel reads as one set of shapes. The knob inside each switch is a rounded square as well, rounded slightly tighter than the track it sits in so the two curves stay concentric. The slider handle and the slider bar itself keep their round shapes. The red border marking two overlapping Upload Date sliders is rounded like everything else instead of being a hard rectangle, and the separator lines between toggle rows are drawn as straight lines rather than as a row border, so the radius does not bend their ends. Nothing outside the menu is affected: the on-page badges, buttons and pills injected into YouTube keep their own styling
- The Minimum Views Filter slider offers 38 thresholds instead of 18, so a threshold can be placed where it is actually wanted rather than at the nearest of a handful of stops. The old ladder jumped straight from 100 to 500 views and from 1M to 10M; the new one steps 1, 1.5, 2, 2.5, 3, 5 and 7.5 through every decade from 50 views up to 10M. Every threshold the old slider could produce is still on the new one, so an existing setting keeps its exact value
- The Upload Date Filter's two sliders gain the same treatment. **Hide newer than** goes from 16 stops to 29 and **Hide older than** from 13 to 24, filling in the gaps the old ladders left: 2 and 3 hours, 2 and 5 and 10 days, 3 weeks, 45 days, 4 and 9 months, 18 months, and 3, 4 and 7 years. As with the views filter, every threshold the old sliders could produce is still there, so existing settings keep their exact value
- Both Upload Date sliders are full width as well, and the whole card is laid out in one column. The two sliders used to be pinned to 200px in the left half of the card with the per-page toggles squeezed into a narrow column beside them, which is also why those toggles' tooltips had to open leftwards. The toggles now sit under the sliders in a full-width list, the same shape as every other filter card, and their tooltips open normally
- All four slider boxes, Watch Percentage, Minimum Views and the two Upload Date ones, now use the full width of their card instead of stopping at 260px. The extra travel is what makes the finer thresholds practical to hit. The Watch Percentage slider keeps its 5% steps, it just has more room to place them
- youtubehider.com is restyled to match the extension. The site was a light theme with a blue banner and a dark footer, which looked like a different product from the menu it was advertising; it now uses the same background, text, border and accent colors as the settings menu, and the same single corner radius on every card, button and icon badge, where each page had previously invented its own scale ranging from 4px to 50px. The homepage title picks up the menu's two-tone gradient, feature icons sit in the same tinted rounded badge the setting cards use, and sections are separated by hairline rules over one background instead of alternating grey bands. The 404 page, the first-install welcome page and the feedback widget got the same treatment. The install button in the header no longer pulses forever, and every page now honours the reduced-motion setting
- The site's sections each have their own depth instead of sharing one flat background. The page steps through three background tones rather than repeating one, each section carries a large soft glow in blue or green placed differently from its neighbours, cards are lit from the top so they lift off the band behind them, and the hero carries a faint dot grid that fades out before the edges. Section boundaries are hairlines that fade at both ends rather than full-width rules
- The Support button on the site now opens the same panel as the one in the extension's settings menu, explaining why support matters and offering Ko-fi, GitHub and a Chrome Web Store review, instead of jumping straight to Ko-fi. The same panel is reachable from a new Support button in the footer of every page, which replaces the third-party Ko-fi widget that used to sit there: it was a light-themed button that could not be restyled to match anything, and it pulled a script from Ko-fi's servers on every page load

**Removed**

- The "High filtering detected" toast is gone. It watched for repeated loading spinners appearing without the page scrolling and suggested lowering the filters, but the signal it keyed on is not specific to heavy filtering: YouTube pops those spinners for its own reasons, so the warning fired on people who had nothing wrong and gave advice they did not need, in a corner of the screen they did not ask for. The whole detector went with it, along with `content/warning.js`, which held nothing else once the toast below was removed too
- The post-update "what's new" toast is gone. Updating no longer announces itself on the page in any way. `background.js` stops recording an update flag and deletes any leftover one, so nobody gets a toast for an update they installed before this version. The changelog is still one click away in the settings menu footer for anyone who wants it

### Version 3.1.21

**Fixed**

- Hide Watched Videos stopped hiding anything on the search results page. YouTube has started serving a third generation of thumbnail overlay components there, `ytw-thumbnail-overlay-resume-playback-renderer`, whose progress bar carries a class none of the existing selectors matched, so no watched video was ever detected on that page while every other filter kept working. The new progress bar is now recognized alongside the legacy `ytd-*` and the `yt-lockup-view-model` ones. The rollout is per account and per surface, so the same component can appear on other pages later, and it is handled everywhere rather than only on search

### Version 3.1.20

**Fixed**

- Japanese full view counts such as "1526 回視聴" are now recognized by the Minimum Views Filter, so videos below the configured threshold are hidden correctly. Thanks to [@JAM924](https://github.com/JAM924) for reporting the bug and contributing the fix
- The same gap affected around forty other interface languages, and the Minimum Views Filter now reads full view counts in all of them. The suffixless fallback only accepted a single Latin-script word after the number, so a full count was discarded whenever the label was not written in Latin script ("106 просмотров", "36 προβολές", "36 צפיות"), whenever it was more than one word ("235 x ditonton", "36 de vizionări", "36 lượt xem"), and whenever the language puts the label before the number instead of after it ("조회수 36회", "การดู 104 ครั้ง", "觀看次數：36次"). Two smaller parsing gaps found alongside it are fixed as well: Persian view counts carry an invisible right-to-left mark before the number, which stopped the number from being read at all and is now stripped, and the Japanese and Chinese hundred-million magnitude characters (億, 亿) are now recognized next to the ten-thousand ones that were already there. The label tables are keyed by interface language and every entry was taken from the strings YouTube itself returns for that language, since several are multi-word and some separate their words with a non-breaking space rather than a plain one. Languages that already worked are untouched by design: a label is only added when the parser currently fails on it, which was checked against 5,684 real view-count strings and 2,625 real non-view metadata strings across 80 interface languages, with no value, no confidence level and no rejected date string changing

### Version 3.1.19

**Fixed**

- The settings menu left a wide empty strip along its right edge, with the panel pinned to the left of a window noticeably wider than the panel itself. The cause was invisible: Chrome sizes the popup window from the document box, and a tooltip belonging to one of the right-hand toggles extends past the panel edge while hidden, so the window was being sized to fit something that is never drawn. That overflow is now clipped by the content wrapper rather than by the page itself, which is what makes it disappear from the measurement, so the window is exactly as wide as the panel and there is no leftover space on either side
- The menu keeps its 400px width, the same as the on-page settings dropdown, but now shrinks to fit anything narrower instead of overflowing it, and is centered only in the standalone settings tab, which is the one place with a window genuinely wider than the panel. Previously the sole adaptive rule required at least 500px of viewport, so a settings page opened in a narrow window kept the panel at 400px against the left edge and wasted everything past it
- Below roughly 380px of width, the Upload Date Filter's two side-by-side blocks (the date sliders and their per-page toggles) no longer overflow. The two date sliders lose their fixed 200px width and the per-page toggles move underneath them, and the header, cards and content padding tighten so the menu stays usable on very narrow windows
- Tooltips on the toggles closest to the right edge, the Shorts, Mixes, Playlists and Lives row and the Upload Date Filter's per-page toggles, now open leftwards instead of being centered, so they stay fully readable instead of running past the panel edge

### Version 3.1.18

**Added**

- A "Support on Ko-fi" link in the popup footer, next to the existing Feature/Bug feedback, Changelog and Website links, and a Ko-fi donation button in the footer of every page of youtubehider.com (homepage, welcome page, 404 page)

### Version 3.1.17

**Fixed**

- The extension appeared to do nothing right after being installed, until the page was reloaded by hand. Chrome does not inject content scripts into tabs that are already open when an extension is installed, so the YouTube tab a user had open while installing from the Web Store stayed completely unfiltered: the extension was not running in it at all. Any YouTube tab open at install time is now reloaded once, so filtering starts immediately instead of only on the next navigation. This runs on first install only, never on an update, and needs no new permission, since querying and reloading those tabs is already covered by the extension's existing host permissions
- The first-run welcome card had to be dismissed once per tab. With several YouTube tabs open at install time (now that they are all reloaded, this is the common case), each one showed its own copy, and starting or skipping the tour in one left the other tabs untouched. Finishing or skipping the tour now dismisses it everywhere, and so does pressing "Start", which previously did not record the choice at all and only wrote it once the tour reached its last step. This reuses the settings-change event the extension already listens to rather than polling: the tab running the tour is identified by its own active-tour flag and is deliberately left alone, so the tab the user is actually working in is never interrupted by another tab's choice, and a tab already mid-tour is never cut short by a different tab finishing first
- Settings could be silently rewritten some time after a fresh install. The one-time migration that converted the old per-filter on/off toggles into the current "slider at 0 = Off" model is guarded by a `sliderOffMigrationDone` flag, but that flag was missing from the first-install defaults, so a brand new installation was indistinguishable from an old one that had never been migrated. The migration therefore stayed armed and fired on a later service worker start, this time against the user's own live settings rather than legacy ones: turning off all five per-surface toggles of Hide Watched Videos or Minimum Views Filter would then silently force that filter's slider to Off, and re-enabling the toggles no longer had any effect until the slider itself was moved. Fresh installs are now marked as already migrated. Users who genuinely still need the legacy migration are unaffected and keep running it exactly once, since that check reads the settings snapshot taken before the defaults are written

### Version 3.1.16

**Changed**

- The settings button in YouTube's header now shows a gear icon instead of the extension logo, so it reads as a settings control at a glance and matches the visual language of the rest of the header. It is a solid filled shape, drawn in a muted grey rather than the header's full text color, so it sits quietly next to YouTube's own header controls instead of competing with them, and brightens on hover. The icon is an inline SVG using `currentColor`, instead of two separate logo image files, so it stays crisp at any zoom level and no longer needs a theme-dependent image swap. Nothing about the button's position, behavior, or dropdown changed
- `assets/icons/youtube-hider-logo-light.png` is no longer exposed as a web-accessible resource, since the header button was its only consumer. The dark logo stays exposed for the first-run welcome card

### Version 3.1.15

**Fixed**

- The hover "Blacklist" pill misbehaved while scrolling a feed with the pointer resting over the videos. Three separate defects, all measured on a live Home feed: the pill kept following its thumbnail as the page scrolled, so it visibly chased the card and stayed painted over YouTube's own header (and even past the top of the window) until the 400ms watchdog removed it; moving from one card to the next started the new pill before the previous one had finished its leaving animation, leaving up to three pills on screen at once; and Chrome, unlike Firefox and Safari, keeps dispatching hover events while the page scrolls under a stationary cursor, so every card passing by created and destroyed its own pill. The pill is now dropped the moment a scroll starts and comes straight back, without its fade-in animation, on whichever card the pointer is over once the scroll stops. Finding that card walks the whole element stack under the pointer rather than just the topmost element, since YouTube's inline preview player covers the thumbnail while living outside the card's own subtree, which would otherwise leave the pill gone until the pointer left the card and came back. A pill whose blacklist countdown is already running does the same thing on screen, but is hidden instead of destroyed, since destroying it would silently cancel a blacklist the user had already asked for and remove its Undo button mid-countdown. The pill now never animates out, in any situation: it disappears instantly, since anything that lingers while the page is moving is what made this look broken in the first place. Coming back after a scroll uses a 90ms fade, quicker than the 180ms slide a plain hover uses, and neither plays when the system asks for reduced motion. Replacing a pill now also removes the previous one synchronously, and repositioning happens on an animation frame instead of on every scroll event

### Version 3.1.14

**Fixed**

- Regular videos uploaded by a channel that is currently live streaming were immune to the Minimum Views Filter. The views filter deliberately skips live streams, since their "N watching" text would otherwise be read as a very low view count, but the detection also matched the LIVE ring and badge YouTube draws on the channel avatar of every card while that channel is live. Those indicators mean "the channel is live now", not "this video is a live stream", so every upload from a live channel was wrongly exempted for the duration of the stream. The check now only looks at per-video indicators (the LIVE badge on the thumbnail itself), which a regular upload never carries

### Version 3.1.13

**Changed**

- Performance pass, no behavior change. Every network response that updated the page bridge's channel cache used to trigger an immediate full-page filtering scan on top of the debounced one already scheduled for the same mutation batch, so heavy pages were scanned twice per infinite-scroll continuation; the redundant immediate scan was removed and the debounced pass now handles both cases. Inside the Shorts filter, two query blocks that exactly duplicated the work of earlier blocks (the guide-entry pass and the `grid-shelf-view-model:has()` pass) were removed, and the check that collapses a `ytd-rich-section-renderer` containing filtered content no longer iterates every descendant of every section reading inline styles: it now runs a single query for the extension's own `data-yt-hider-hidden`/`data-yt-hider-dimmed` markers, which every hidden or dimmed element always carries
- The video container selector strings, rebuilt on every filter pass and on every mouseover for the hover "Blacklist" pill, are now module-level constants, and the infinite-loader detector no longer redeclares its selector list for every added node in every mutation batch. The hover pill's mouseover handler also returns immediately when the pointer is still inside the card that already owns the pill, skipping a parent-chain walk and several channel-resolution queries that fire on every element boundary crossing within the card
- The MAIN-world page bridge's video-to-channel and channel-identity caches are now size-capped (2000 and 1000 entries) with oldest-first eviction instead of growing without bound for the whole session. This bounds the size of the serialized cache attribute that gets rewritten and re-parsed on every cache update. Entries already read by the content script are unaffected by eviction, since its own copy of the cache is merged additively and never pruned

### Version 3.1.12

**Fixed**

- The hover "Blacklist" pill shown on video thumbnails was drawn on top of YouTube's own header (masthead) when a card was scrolled up against it, unlike the dim-mode overlay badge, which correctly slides under the header. The pill is a `position: fixed` top-level element and carried the maximum possible z-index (2147483647), placing it above everything, header included. That maximum value was never actually needed: now that the pill lives at the document root (appended to `document.body`) instead of nested inside the thumbnail, any positive z-index is enough to stay above YouTube's inline preview player, which paints at stacking level 0. The pill's z-index is now 2000, safely above the preview player but below the masthead's 2020, so it passes under the header the same way the overlay badge does, on every surface

### Version 3.1.11

**Fixed**

- YouTube's own hover preview no longer starts on unfiltered videos on Home, Subscriptions, and Search. Since the hover "Blacklist" pill was introduced, the guard that blocks the preview on dimmed cards also treated the entire video card hosting the pill as a blocked area, not just the pill itself, so it swallowed the `mouseenter` event YouTube's preview player listens for on `ytd-rich-item-renderer`. Channel pages and the Watch sidebar were unaffected because their `yt-lockup-view-model` cards use an animated thumbnail overlay driven by pointer events instead. The guard now only blocks hover events on the pill element itself; dimmed cards keep suppressing the preview as intended
- On Search results, the hover "Blacklist" pill was covered by YouTube's inline preview player as soon as the preview started, making it impossible to click. Search still renders legacy `ytd-video-renderer` cards, where the preview is a `ytd-video-preview` player portaled to the `ytd-app` level and drawn larger than the thumbnail, so it painted above anything nested inside the thumbnail regardless of z-index. The pill wrapper is now a `position: fixed` top-level element appended to `document.body`, positioned from the thumbnail's bounding rect and realigned on scroll, resize, and by its existing watchdog, so it always stays on top of the preview. If the underlying card leaves the DOM, the pill is torn down and any pending blacklist countdown is cancelled, preserving the 3.1.10 behavior

### Version 3.1.10

**Fixed**

- The hover "Blacklist" pill shown on video thumbnails kept appearing even after the master extension switch was turned off. Its eligibility check never looked at the master switch, only at the Channel Blacklist's own settings, so the on-page control survived the one setting meant to tear down every filter and every piece of on-page UI at once. It now also checks the master switch, matching every other on-page element
- The "High filtering detected" toast could still appear after the master extension switch was turned off. Its detection logic ran on every DOM mutation regardless of the master switch, only skipping if the toast was already dismissed or shown
- A channel could still get silently added to the Channel Blacklist after the master switch was turned off (or "Hide on-page controls" was turned on, or the page navigated away) if the hover pill's Blacklist button had already started its 3-second undo countdown. Removing the pill in those cases discarded the button but left its countdown timer running in the background, so the deferred write still fired once the countdown ended. Removing the pill now also cancels any pending countdown, the same way it is already cancelled when the underlying video card disappears from the page on its own

### Version 3.1.9

**Fixed**

- Whitelisted (and blacklisted) channels were not recognized for many recommended videos in the Watch page sidebar. The MAIN-world page bridge that builds the video-to-channel cache walked YouTube's response JSON only up to a depth of 14, but on the Watch page the related lockups sit at depth 17 in `ytInitialData`, so their channel handle was never cached. Those cards resolved to an unknown channel, which meant the Channel Whitelist could not exempt them and they were hidden anyway. The traversal depth limit was raised so those nodes are reached and cached. This only adds channel identity coverage: it never changes the hide/dim decision of cards that already resolved correctly

### Version 3.1.8

**Fixed**

- Already-watched videos were not hidden on channel pages when rendered as the new `yt-lockup-view-model` cards. The Hide Watched filter used its own hardcoded list of container selectors that, on the channel surface, was missing `yt-lockup-view-model`, so those cards were never matched and stayed visible. It now reuses the shared `getVideoContainerSelectors`/`findOutermostMatch` logic used by every other filter, so the same renderer is handled consistently across all surfaces

### Version 3.1.7

**Changed**

- Reworked the settings popup visuals: per-filter card icons, a single-column list layout for the per-surface toggles (replacing the previous multi-column grid), refreshed spacing, radii, shadows, and gradient toggle switches
- The "Hide Shorts, Mixes, Playlists & Lives" card's Simple Mode toggles now sit in bordered boxes with the label above the switch, instead of the label-left/switch-right list row used everywhere else; its Advanced Mode toggles keep the standard list row
- The Blacklist and Whitelist buttons' pending state during their 3-second undo countdown now says "Undo" instead of "Cancel"
- Replaced the "Interface Mode" Simple/Advanced switch in Extra Settings with a single "Advanced Controls" toggle
- Moved Filter Mode's info tooltip icon next to its title instead of the card's top-right corner, matching every other section

### Version 3.1.6

**Fixed**

- The "Add Current Channel" button in the Channel Blacklist popup section stayed disabled even on a valid channel page. Its enabled state was only refreshed when the blacklist data loaded or changed, never when the current tab's channel was actually resolved, so it missed the one update that mattered. The equivalent Whitelist button was unaffected since it was refreshed at the right point already

### Version 3.1.5

**Fixed**

- The hover "Blacklist" pill left behind a forced `position: relative` on the thumbnail it last appeared over, since the marker attribute driving that style was never cleared when the pill was dismissed
- The hover "Blacklist" pill could get stuck showing on the wrong card, or fail to disappear at all, when the pointer left a card in a way YouTube's own hover-preview reported ambiguously. A periodic check now confirms the pointer's actual position while the pill is visible, instead of relying solely on the single browser event that can be misreported
- If a video card was removed from the page (YouTube re-rendering the feed) while its "Blacklist" pill was mid-countdown, the pill could block every other card's pill from appearing for up to 3 seconds. It now recovers as soon as the pointer moves to a different card

**Changed**

- Consolidated the duplicated inline Whitelist/Blacklist button styling, rendering and lifecycle code, and the undo-countdown timer shared by both, into common helpers. No behavior change; this only reduces the surface area for the two lists' buttons to drift out of sync with each other

### Version 3.1.4

**Changed**

- The dim-mode overlay for a video filtered by something other than the blacklist (views too low, already watched, etc.) no longer bakes in its own "Blacklist" button next to "Whitelist". Adding the channel to the blacklist from a video card is now done the same way everywhere, filtered or not: hover the card and use the "Blacklist" pill that appears at the top, whether or not the card already has a dimmed overlay
- The hover "Blacklist" pill now uses a solid near-black background with white text when shown over a plain, undimmed thumbnail, since the previous translucent style was unreadable with no dark backdrop behind it. Over an already-dimmed card it keeps the previous translucent style, which reads fine there since the badge's own dark overlay is already behind it
- The Whitelist button's pending state used to read "Remove from Whitelist" or "Disable Whitelist" during its 3-second undo countdown. It now says "Cancel", matching the Blacklist button's pending label, for a consistent feel across both

### Version 3.1.3

**Fixed**

- The dim-mode overlay's "Remove from Blacklist" button could show an ellipsis and cut off its own label on narrower thumbnails, because the row wrapping the Whitelist/Blacklist buttons sized itself to its own content instead of to the actual available width, capping every button's text to a few dozen pixels regardless of the thumbnail's real size. The row now sizes to the full available width, and the button label was also shortened to "Unblacklist" so it stays comfortably clear of the edge on every thumbnail size, including the narrowest ones

### Version 3.1.2

**Removed**

- The in-popup "What's New" modal that listed feature descriptions per version. It required hand-writing and maintaining a features list on every update, which was routinely skipped in practice. The post-update toast still appears and still links to settings; it just no longer opens a modal describing specific new features

### Version 3.1.1

**Fixed**

- The "See what's new" button on the post-update toast always opened the settings as a standalone tab, even when the header settings button was enabled and visible. It now opens the in-page header dropdown instead whenever on-page controls are on, and only falls back to the standalone tab when "Hide on-page controls" is enabled (no header button to open)

### Version 3.1.0

**Added**

- Channel Blacklist: the opposite of Channel Whitelist. A blacklisted channel's videos are always hidden, everywhere, including Shorts, Mixes, Playlists and Lives, regardless of any other filter's own on/off state. A channel can be blacklisted from the header dropdown or popup's new Channel Blacklist card, the inline "Blacklist" button next to Subscribe and the inline "Whitelist" button on watch and channel pages, the video overlay's "Blacklist" button next to "Whitelist", or a new "Blacklist" pill that appears when hovering any unfiltered video card. Adding a channel gives a 3 second window to undo before it takes effect, the same pattern as Channel Whitelist, but the channel is only written to the blacklist once the countdown finishes, so the video does not disappear mid-countdown. A channel can never be on both lists at once: adding it to one removes it from the other. Turning the whole feature off removes every on-page Blacklist button, same as "Hide on-page controls" already does for Whitelist buttons

### Version 3.0.0

**Fixed**

- The "what's new" toast never appeared on a major version update: the check only compared the minor version segment, so going from 2.9.x to 3.0.0 (minor segment reset to 0) was read as no update at all
- The first-run onboarding tour could be silently skipped on a fresh install if YouTube's header hadn't finished rendering yet when the extension initialized, since the tour was gated on the header button already existing at that exact moment with no retry
- Un-whitelisting a collaboration video (multiple channels credited on the same upload) did nothing if only some of its channels were already on the whitelist, since the check required every one of them to be listed before allowing a removal

**Removed**

- The floating quick-settings button and its draggable mini-panel, including the ability to drag it to a screen edge and its own hand-maintained subset of settings
- The dedicated "Floating Button" on/off setting. The header settings button's visibility is now governed solely by "Hide on-page controls", with no separate toggle

**Added**

- A header settings button, built into YouTube's own header on desktop next to the Create button, always available including on the Watch page. Clicking it opens a dropdown with your complete settings, the exact same UI as the popup, instead of a smaller hand-maintained subset

**Changed**

- Mobile web (m.youtube.com) no longer has any on-page quick-access element, since the new header button is desktop only. The toolbar popup remains fully available there
- The onboarding tutorial now walks through the header button and every settings section inside its dropdown, scrolling to and highlighting each one in turn, instead of the old five-step tour over the floating button and mini-panel
- The header button no longer has a position to remember, since it lives in YouTube's own header layout instead of floating over the page
- Filter Mode moved out of Extra Settings into its own dedicated card at the top of the popup, with a two-option Hide/Dim picker instead of a toggle switch, reflecting how central it is to every other filter

### Version 2.10.0

**Changed**

- Cleaner Dim mode overlay: removed the YouTube Hider logo from the dimmed-video overlay and from the inline "Whitelist" button next to Subscribe, so filtered videos and profile actions read as plain YouTube UI instead of branded extension chrome. The floating quick-settings button keeps the logo, since that's the extension's own dedicated entry point
- Renamed the overlay's "Whitelist channel" button to "Whitelist" and restyled it as a subtler, translucent pill closer to YouTube's own ghost-button look, instead of a solid gray filled button
- Hovering the overlay or inline "Whitelist" button now shows a tooltip explaining what it does and pointing to "Hide on-page controls" for anyone who'd rather not see these buttons at all, since removing the logo made the buttons less obviously tied to the extension. The overlay tooltip does not show up on the watch page, since the related videos there use a thumbnail too small to fit it without cutting it off

### Version 2.9.4

**Fixed**

- Channel Whitelist did not exempt collaboration videos (multiple channels credited on the same upload, shown with a stacked-avatar icon instead of a single channel avatar): none of their channels were ever recorded in the internal channel cache, so the whitelist had no way to know one of them was exempt and kept filtering the video. The cache now reads all collaborating channels for these videos, and the video is exempted if any one of them is whitelisted. The "Whitelist channel" button on these videos now whitelists every collaborating channel at once (with the same undo window as before)
- The inline "Whitelist" button next to Subscribe never appeared on the watch page for a collaboration video: the currently-played video's owner info uses yet another layout for crediting multiple channels, one that doesn't carry a browsable link either, and whose collaborator list lives in a different part of the page data than the one already handled for collaboration videos in feeds. That collaborator list is now read as well, keyed to the currently-played video, and the button whitelists all of them at once, same as the overlay button
- The inline "Whitelist" button on a channel page's new header layout was smaller and misaligned compared to the Subscribe/Join/Community buttons next to it, since it was appended as a bare button instead of wrapped in the same action container YouTube uses for its own buttons in that row. It's now wrapped the same way, matching their size and spacing. On the watch page, where the button sits as a plain sibling next to Subscribe instead (a different layout), it now gets matching spacing for that context instead of reusing the channel page's
- A channel was treated as two different channels depending on which URL was used to reach it: the handle form (`/@name`) and the internal id form (`/channel/UC...`) were compared as plain strings with no link between them, so whitelisting one didn't exempt the other, and per-page filter toggles for the Channel surface (Hide Watched, Minimum Views, Upload Date) silently did nothing on a `/channel/UC...` URL since they only recognized `/@name`. Both forms are now resolved to the same identity using the id-to-handle mapping YouTube's own page data already provides, and every per-surface Channel check now recognizes both URL forms

### Version 2.9.3

**Fixed**

- Upload Date Filter did not hide videos whose age was rendered in YouTube's newer abbreviated format (e.g. "7y ago", "3mo ago" instead of "7 years ago", "3 months ago"), so old videos kept showing up even with "Hide older than" set. The parser now recognizes short unit abbreviations (h, d, wk/w, mo, yr/y) alongside the full words. Thanks to [@maciej-p-pawlowski](https://github.com/maciej-p-pawlowski) for reporting the bug and contributing the fix

### Version 2.9.2

**Changed**

- Merged the popup footer's separate "Request a Feature" and "Report a Bug" links into a single "Feature or Bug feedback" link, since both pointed to the same form
- Added a "Website" link to the popup footer, pointing to the official YouTube Hider website
- Reordered popup footer links to Feature Request and Feedback, Changelog, Website
- Darkened the background and sharpened the border of the feedback cards in the website's "How can we help?" widget so they read as distinct boxes in their default (non-hover) state

### Version 2.9.1

`
**Added**

- Hide on-page controls: a new option in Extra Settings that hides all of the extension's on-screen elements on YouTube - the floating button, the inline and overlay "Whitelist" buttons, and the YouTube Hider logo on dimmed videos - for a cleaner, more discreet look. Filtering keeps working in the background. While the option is on, the Floating Button toggle is greyed out, with a hover tooltip explaining how to re-enable it

**Fixed**

- Minimum Views Filter hid videos with high view counts in locales that show the full number: a count written with a single thousands separator (e.g. "98.756" or "98,756") was parsed as a decimal (~98) and wrongly hidden even with the threshold set to 100. View counts without a magnitude suffix are now treated as integers, so all separators are read as thousands groupings
- Minimum Views Filter treated live streams as regular videos: a live stream's concurrent-viewer count (e.g. "5 spettatori" / "5 watching") was read as a view count and the stream was hidden when below the threshold. Live videos are now detected by their live badge and skipped by the views filter on Home, Search and the watch-page sidebar
- Upload Date Filter misread non-date text as a video's age: channel names that contain a number followed by a time word (e.g. "5-Minute Crafts", "7-Second Riddles") were parsed as an upload age and hid unrelated videos. The parser now requires the time unit to immediately follow the number, rejects trailing non-date text, and reads the date from the last metadata item so a channel name can no longer win
- Upload Date Filter now recognizes the Spanish/Portuguese plural "minutos"
- Removed an orphaned tutorial overlay that could remain on screen when enabling "Hide on-page controls" while the guided tour was active

**Changed**

- Slightly reduced the YouTube Hider logo size on dimmed video overlays
- Removed trailing periods from popup descriptions and tooltips for consistent text styling

### Version 2.9.0

**Added**

- Channel Whitelist: exempt specific channels from all active filters, so their videos are never hidden or dimmed (Shorts are always filtered regardless). Add a channel from three places - the "Whitelist channel" button on a filtered/dimmed overlay (with a 3-second undo window before it takes effect), the inline "Whitelist" button next to Subscribe on video and channel pages, or the toggle in the floating mini-panel. Manage the full list anytime from the popup's new Channel Whitelist card

### Version 2.8.2

**Fixed**

- Already Watched filter produced false positives on videos in "now playing" state: while a video is actively playing, YouTube injects a live playback progress bar (`.ytThumbnailOverlayProgressBarHostWatchedProgressBarSegment`) into the thumbnail, which the extension was incorrectly interpreting as watch history. Fixed by scoping the "now playing" guard exclusively to that element, leaving the real resume-playback bar (`ytd-thumbnail-overlay-resume-playback-renderer #progress`) always evaluated so genuinely watched videos are still hidden
- Fixed an "Extension context invalidated" crash in Dim mode when the extension is reloaded while the page is still open: `chrome.runtime.getURL` now runs inside a try-catch and falls back to omitting the logo image rather than throwing

### Version 2.8.1

**Added**

- Extension toggle in the floating mini-panel: allows disabling all filtering directly from the panel without opening the main popup. Turning it off removes the floating button immediately; re-enabling requires the main popup

**Fixed**

- Upload Date Filter produced false positives on channel name spans: words such as "ascensore" or collaborative labels like "Around Dread and 4 more" caused `ore` (Italian for "hours") to be matched as a time unit, returning a fake age value and preventing the actual date span from being evaluated. Fixed by adding word-boundary lookarounds to `TIME_UNIT_REGEX` and removing the fallback that searched the full original string when no unit was found after the number
- Upload Date Filter stopped applying to new items on the Subscriptions page after the initial batch loaded, because YouTube Polymer updates text node data rather than replacing DOM nodes on infinite scroll. Fixed by adding `characterData: true` to the MutationObserver options
- Lives filter failed to detect live streams in the `yt-lockup-view-model` DOM format introduced in recent YouTube updates. Fixed by adding `ytBadgeShapeThumbnailLive` and `ytBadgeShapeLive` selectors alongside the existing BEM-style ones

### Version 2.8.0

**Added**

- Global Extension switch in the popup header to instantly enable or disable all filtering behavior

**Changed**

- Simplified popup header by removing the old Easy Mode switch from the top area
- Moved mode switching into Extra Settings as a dedicated "Interface Mode" row with a Simple/Advanced toggle
- Updated tutorial copy to point users to Interface Mode in Extra Settings for per-page controls
- Updated welcome page copy to match the new Interface Mode location

**Fixed**

- Reduced false positives on YouTube collection pages by restricting Mixes, Playlists, and Lives filters to core feed contexts
- Excluded sensitive pages such as /feed/playlists, /playlist, /feed/library, and /feed/history from those global content-type filters
- Minimum Views Filter restored on Home, Related and Subscriptions after recent YouTube DOM changes
- Updated selectors to support `yt-lockup-view-model` containers in affected pages
- Updated metadata parsing to support newer `ytContentMetadataViewModelMetadataRow` layout classes used by current YouTube structures
- Fixed empty placeholders in Home and Subscriptions when Hide mode is active by hiding the outer video card wrapper for lockup-based items
- Added automatic filter re-apply on preference changes, so lowering thresholds/toggles restores matching content immediately without reloading the page

### Version 2.7.0

**Added**

- Version update toast: on the first YouTube visit after a minor version update, a toast notification appears in the bottom-right corner inviting users to check what's new. Clicking "See what's new" opens the full settings page. The toast is dismissed manually and never shown again for the same version. Only triggers on minor version bumps (e.g. 2.6 to 2.7), not on patch updates.
- Filter Mode: choose between Hide and Dim for all active filters. Dim mode overlays a dark semi-transparent layer with the Youtube Hider logo and a compact reason label ("Already watched", "Views too low", "Video too new", "Video too old", "Mix playlist", "Playlist", "Live stream") over filtered elements instead of removing them, keeping them visible but visually de-emphasized and still clickable. Shorts are always force-hidden regardless of this setting.
- Filter Mode toggle is accessible from both the popup (Extra Settings card) and the floating mini-panel
- Extra Settings card in the popup now groups Floating Button, Filter Mode and Restart Tutorial into a single section
- Hide Mixes: removes YouTube Mix playlists from feed, search results and related sidebar
- Hide Playlists: removes YouTube playlists from feed, search results and related sidebar
- Hide Lives: removes live streams from feed and search results
- Combined Hide Shorts, Hide Mixes, Hide Playlists and Hide Lives into a single unified card
- Easy Mode now shows 4 quick toggles (Shorts, Mixes, Playlists, Lives) in a 2x2 grid
- Floating mini-panel updated with Hide Mixes, Hide Playlists and Hide Lives toggles
- Upload Date Filter: hide videos by their upload date with two independent sub-filters
  - "Hide newer than" - hide videos uploaded more recently than a chosen threshold
  - "Hide older than" - hide videos uploaded longer ago than a chosen threshold
  - Both sub-filters can be used together to keep only a specific age range
  - Logarithmic time steps: 1 day, 3 days, 1 week, 2 weeks, 1 month, 2 months, 3 months, 6 months, 1 year, 2 years, 5 years, 10 years
  - Per-page toggles (Home, Channel, Subs, Search, Related) shared between both sub-filters
  - Full support in the floating mini-panel (master toggle + 2 sub-toggles + 2 sliders)
  - Multi-language upload date parsing (EN, IT, FR, DE, ES, PT, RU, JA, KO, AR and more)
  - Supports classic, new (`yt-content-metadata-view-model`), and mobile YouTube layouts

**Refactored**

- Split monolithic content.js (3000+ lines) into 11 focused modules organized in content/ and content/fab/
- Split popup.js (655 lines) into data.js (constants/utilities) and popup.js (initialization/events)
- Split popup.css (935 lines) into 4 files: base.css, cards.css, toggles.css, filters.css
- Organized project into content/, content/fab/, popup/ folder structure
- Split content-fab.js (1200 lines) into fab/styles.js, fab/panel.js, fab/core.js

**Improved**

- Upload Date Filter layout and UX improved in both popup and mini-panel
- All slider tooltips updated: now explain that dragging fully left disables the filter
- Removed switches for all settings that have a slider: now you just drag the slider fully left to turn off the feature
- Overlap error message is clearer and matches the width of the filter boxes
- No more layout shift in the mini-panel when the overlap warning appears or disappears
- Tutorial updated: now mentions the Upload Date Filter and how to disable filters
- Mini-panel tooltips are always visible and never cut off or out of viewport
- Removed all uses of the em dash (—) symbol in code and documentation

**Fixed**

- Minimum Views Filter incorrectly parsed upload time strings (e.g. "44 minuti fa", "2 minutes ago") as view counts: the suffix "mi" (x1000) matched the start of "minute/minuto/minuti" in all Latin-based languages, producing a spurious high-confidence reading of 44,000 views that prevented low-view videos from being hidden until a much higher threshold was set

### Version 2.6.0

**Removed**

- Removed Auto-Skip feature for Netflix and Prime Video (Chrome Web Store Single Purpose policy compliance)
- Removed Netflix and Prime Video host permissions and content script injection
- Simplified badge indicator: no badge when active, "OFF" when all disabled (removed "A", "S", "H" states)

**Added**

- Changelog link and dynamic version number in popup footer

### Version 2.5.2

**Fixed**

- Minimum Views Filter rewritten with language-agnostic parsing (works with all YouTube interface languages)
- View count parser now supports 17+ suffix formats (K, M, Mln, Mio, 万, 만, тыс, млн, etc.)
- Fixed decimal/thousands separator detection across locales
- Fixed Strategy A only checking the first metadata span instead of all spans
- Fixed Strategy C hardcoding the second metadata row as views
- Removed duplicate un-debounced MutationObserver
- Fixed stale pathname bug after SPA navigation

### Version 2.5.1

**Added**

- Guided spotlight tutorial: 5-step tour replaces the old onboarding system (welcome toast, FAB pulse, tip bubble, panel green flash, first-action toast)
- Welcome card on first YouTube visit with "Start Tutorial" and "Skip" (disabled for 5 seconds)
- Tour spotlight with blocking overlay and cutout on the highlighted element
- "Restart Tutorial" button in the Floating Button card (popup) with visual confirmation
- `safeStorageSet()` utility in utils.js with `chrome.runtime.lastError` check
- `safeSendMessage()` utility in utils.js with `.catch()` error handling

**Fixed**

- Crash in `finishTour()` when floating button is removed during the tour
- Orphaned tutorial overlay and tour elements during SPA navigation (new `cleanupTour()`)
- `skipInterval` timer leak on navigation
- Document `click`/`keydown` listeners never removed after floating button removal
- Resize resetting the button position instead of clamping to current edge
- `DEV_MODE = true` shipped in production builds (build.ps1 now forces `false`)
- Tutorial impossible when floating button is disabled (`forceForTutorial` parameter)
- Tutorial repeating infinitely when FAB is missing at start time
- Disabling floating button from popup during active tour now runs proper cleanup
- "Restart Tutorial" button padding misaligned

**Removed**

- Old onboarding system (6 separate mechanisms)
- Dead code `fabWasDisabled`

### Version 2.5.0

- Floating button is now hidden on video watch pages for a cleaner viewing experience
- Floating button is now draggable and snaps to the nearest viewport edge on release
- Floating button remembers its position across page reloads (stored locally per device)
- Mini-panel automatically aligns based on the floating button position
- Added build script (`build.ps1`) for packaging the extension for Chrome Web Store upload
- Added `short_name` to manifest.json
- Rewrote README with shields.io badges and richer documentation
- Added MIT LICENSE file
- Improved `.gitignore` with standard patterns for OS files, editor settings, build artifacts and promo graphics

### Version 2.4.0

- Welcome page now redirects to youtubehider.com
- Removed local welcome page files (HTML, JS, CSS)
- Welcome toast moved to top-right corner, closer to the toolbar
- Added bouncing arrow animation pointing to toolbar icon
- Increased welcome toast appearances from 3 to 5 visits
- Floating button now pulses on first 2 sessions to attract attention
- Added confirmation toast on first setting change from mini-panel
- Panel rows highlight on first open to guide new users
- Mini-panel: added minimum views slider
- Mini-panel: grouped toggles and sliders into visual cards
- Mini-panel: added info icon tooltips on each setting
- Mini-panel: added toolbar hint text in footer
- Mini-panel: replaced arrow with external redirect icon on "Open full settings"
- Compacted mini-panel footer layout

### Version 2.3.1

- Fixed tooltips visibility for page options
- Fixed tooltips overflow preventing text from being cut off
- Improved tooltip icon vertical alignment with labels

### Version 2.3.0

- Added mobile youtube (m.youtube.com) support
- Added infinite loading warning
- Added tooltips for filter sliders

### Version 2.2.0

- Now hiding also in Channel page
- Fixed shorts icon not hiding
- Reduced debounce time

### Version 2.1.0

- Fixed path handle
- After uninstall form for feedback
- Popup link to report bug/give feedback

### Version 2.0.2

- Fixed autoskip repeated click bug

### Version 2.0.1

- Changed header title style

### Version 2.0.0

- New popup UI/UX
- Introducing "Easy Mode"
- Env variable for logging

### Version 1.6.0

- Now views selector has fixed values

### Version 1.5.9

- Corrected hide shorts bug, was hiding also if disabled

### Version 1.5.8

- Removing section divider in home and subs pages, was causing empty boxes

### Version 1.5.7

- Fixed selectors for hiding related and home low views videos
- Added observer for hiding related low views videos
- Fixed selectors for hiding related and home watched videos

### Version 1.5.6

- Fixed selectors for hiding related low views videos

### Version 1.5.5

- Fixed selectors for hiding related watched videos

### Version 1.5.4

- Added more selectors for hiding shorts

### Version 1.5.3

- Style and alignment

### Version 1.5.2

- Icon style

### Version 1.5.1

- Icon style

### Version 1.5.0

- Hide youtube Shorts everywhere
- Toggle for hide Shorts in Search results
- Changed extension name
- Fixed badge inizialization

### Version 1.4.0

- General Style and changed Extension name and branding

### Version 1.3.0

- New popup style
- Possibility to hide videos based on minimum amount of views
- Optimized sliders performance

### Version 1.2.0

- Auto save settings on edit
- Removed save button
