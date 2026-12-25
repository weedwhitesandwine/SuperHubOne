# Changelog

## 1.5.0 (25 December 2026)

- **New look: SuperMinimal.** Minimal pared right back, after the reMarkable's home screen. A small bold clock and the date at the top, then **Folders**: up to four rows of six small folders, each with its name beside it. A folder's icon is black when it holds something and white when it is empty. A thin rule runs across the page, and under **Last opened** your most recent pages sit five to a row (none, one, two or three rows). It starts with the Supernote's own six folders (Note, Document, Export, Inbox, MyStyle, Screenshot); rename them, point them at any folder, note, app or page, or add more in settings. Every button is the same folder: one that opens something else is white with a small serif letter inside (A an app, N a note or document, S a SuperHubOne page, + a new note or document). SuperMinimal keeps its own folders, so the other looks' buttons stay as they are. The headings are set in Playfair Display (SIL Open Font License). Pick it in settings → **Change look**.
- **New look: Reading room.** A quiet library look set in EB Garamond. The clock sits on a double-ruled card like a book's title page, with a small ornament on its top edge; the date is in small capitals and the week and battery in italics, beside this month's calendar (weekends in italics, today ringed). The buttons are Minimal's icons on tiles with a fine rule inside, and your recent pages stand as books under "recently read". Pick it in settings → **Change look**.
- **The pen no longer writes through the home screen.** While SuperHubOne is open, the pen, the eraser and the lasso can't reach the note or calendar underneath any more; they work again the moment you leave or open something. Before, writing on the home screen could leave ink in the notebook behind it, and a lasso there could select or delete what was under it.
- **Santa has gone home for the year.** If you were using Santa, SuperHubOne switches you to Minimal; your buttons stay as they were.
- **The calendar opens the Calendar app.** Tap anywhere on the home screen's calendar, in any look, to open Supernote's Calendar app. It opens on the day and view you last used there (the Calendar app doesn't let other apps choose them). Before, tapping a date did something only when one of your buttons was set to "Today's notebook", and then opened that day's notebook.

## 1.4.0 (18 December 2026)

- **New look: Santa.** Minimal dressed for Christmas. A Santa hat sits on the clock's first digit (or on top of the analog dial), snow lies along the top of the clock card, and your recent pages hang from pegs on a string of fairy lights. Snowflakes are scattered over the whole screen. Under the date it counts the sleeps till Christmas, and in December the 25th is ringed with a star. A few icons have their own festive version (a present for a new note, the 25th on the calendar, a nice list for To-do, a tree for Favourites, a gift tag for Keywords, a bauble for Starred, a snowflake under the magnifier for Search); every other icon is Minimal's. Pick it in settings → **Change look**.

## 1.3.10 (12 December 2026)

- **Note Clips and To-do as blocks again.** With the home screen turned off, the two blocks have their frame and header back, so they fold like every other block and follow the look. Opened from a home button, they keep the new page heading.
- **To-do numbers never clash.** A new to-do skips any number already written on its page, and a number whose old mark couldn't be taken off a note is never given out again. Two to-dos filed in quick succession can no longer get the same number.
- **Deleting a clip removes its frame.** With clip frames turned on, deleting a clip from Note Clips now takes its frame off the note too.
- **Deleting a to-do leaves your own drawing alone.** Only the tick-box and underline SuperHubOne drew are removed, never a square or line of yours nearby.
- **The paste link fits its words.** A notebook with a Japanese name gets a link wide enough for the whole name and page number, and a picture pasted into a notebook from the other tablet gets its link in the right place.

## 1.3.9 (12 December 2026)

- **Paste works again.** Paste on Note Clips and To-do pastes the clip once, as real ink you can move straight away, with its link right under it (it used to land at the top of the page now and then); the link is much smaller now. Before, it looked for the ink under the wrong name, fell back to pasting the picture twice, and the second copy crashed the Notes app, which threw you back to the folder.
- **New look for Note Clips and To-do.** Each page has a proper heading (a square icon, the page name beside it, a line under it), the text is much bigger and now follows Settings → Text size, and every clip or to-do gets a full-width card. The source reads "Daily · page 3" in plain type, and the buttons say what they do: **Open page**, **Paste**, **Move to To-do** / **Move to Clips**, **+ Label**. An **All** button clears the label filter.
- **Deleting a to-do or clip cleans up the note.** Its tick-box, number and underline are taken off the note too. Before, deleting a to-do took off only its number, and deleting from Note Clips took off nothing. Your handwriting is never touched.
- **To-do numbers start again from #1.** A new to-do takes the lowest number not in use, instead of counting up for ever, and its "#N" no longer wraps onto two lines on the note. The tick-box on the note is a little smaller.
- **Going to a page always shows it.** Tapping a clip, a to-do, a starred page or a search result could turn the page in a notebook hidden behind another app (Supernote's To-Do app, for example) and leave you looking at that app. The notebook now comes to the front.
- **Clearer wording.** The empty Note Clips and To-do pages name the real lasso buttons (SuperHubOne Clip and SuperHubOne To-do). The Search page explains in plain words what it searches, instead of showing a line of search shorthand. The Keywords hint reads like the rest of SuperHubOne, Starred pages use the drawn-star mark ⛤, and the permission prompt talks about your home screen.

## 1.3.2 (12 December 2026)

- **Files is clear about locked folders.** The Supernote lets plugins look inside only six folders (Note, Document, MyStyle, EXPORT, INBOX and SCREENSHOT). Every other folder, and the whole system, used to look empty; they now show a lock and say that Supernote doesn't let plugins in. The Whole system button is gone, since nothing in it can be opened.

## 1.3.1 (12 December 2026)

- **No more endless "loading…".** Opened over some notes or documents, SuperHubOne could stay on "loading…" for good, because it waited for the Supernote to say which file was open and sometimes no answer came. It now waits at most a second and a half, then carries on.

## 1.3.0 (12 December 2026)

- **Covers.** Recent pages, the Bookshelf and Favourites can show each notebook's cover, the first page of a PDF and the cover of an EPUB, instead of a note's last page. Switch it on in settings, under For every look → **File previews** → **Cover**. A note with no cover still shows its last page. Written by [Tim Forrer](https://github.com/tim-forrer). Thank you, Tim!
- **Leave files and folders out of SuperSearch.** SuperSearch's Settings → **Choose files and folders…** lets you pick any file or folder (with everything in it) that should never show up in its results. Everything left out is listed at the top of its Settings with a **Put back** button.
- **Page previews survive updates.** Installing a new version used to empty them all, so they had to be drawn again.
- The hint on the Favourites page now points at the right place in settings.

## 1.2.5 (8 December 2026)

- **Bookshelf fits the screen.** On a Nomad the third shelf sat below the bottom of the screen and the covers weren't centred. The covers are now sized to the screen, so every shelf fits without scrolling on a Nomad and a Manta alike, and the five places on each shelf sit centred.
- **A slimmer to-do mark.** A to-do made with the lasso used to draw a grey frame around Supernote's selection box, which leaves a wide margin around the words, so on small handwriting (especially on a Nomad) it took a lot of the page. The writing is now simply underlined, with the tick-box and its number beside it, sized to the ink itself. To-dos made before keep their frame and work as before.
- **Clips and to-dos at their real size.** The Note Clips and To-do pages showed each capture about twice as big as it is on the note (more on a Nomad), so a few took the whole page. They now appear at the size they have on the note, and each picture is cut down to the writing with a small margin (the saved picture used to carry a lot of empty paper, mostly above and below). Clips and to-dos you already have are trimmed once, the first time the page opens.
- **A bigger analog clock in Minimal.** The dial now fills the height of the clock card, with the day, date, week and battery in a column beside it. Digital Minimal and the other looks are unchanged.
- **Nine favourites at a glance.** The Favourites page now sizes its cards so three rows of three fit on the screen without scrolling, on a Nomad too. Names fit on one line under each card.

This version keeps the lighter battery use from 1.2.4, which comes from [SuperDashboard](https://github.com/AgP42/SuperDashboard) 2.4.7 by AgP42, who found the cause and wrote the fix. Thank you again!

## 1.2.4 (8 December 2026)

- **Lighter on the battery.** Opening SuperHubOne used to read the folders of your Supernote again for each thing that needed them: Recent, Starred pages, Keywords, the search list and note headings each did their own pass, sometimes several times per open. Now each folder is read once and shared by all of them for a few minutes, so opening SuperHubOne again soon after costs almost nothing. The folder of the file you have open, and those of files you opened recently, are always read fresh, so a note you just changed still shows at once. **↻** reads everything fresh.
- **Nothing keeps running after you close it.** The background reading of note headings now stops as soon as SuperHubOne is folded away, and carries on where it left off at the next open.
- **Clips with handwriting recognition no longer reload everything.** Adding one used to start a full refresh in the background; now only the clip lists update.
- The Search page (names, keywords and headings) refreshes its list of files every 15 minutes (was 5); **↻** updates it at once.

All of this comes from [SuperDashboard](https://github.com/AgP42/SuperDashboard) 2.4.7 by AgP42, who found the cause and wrote the fix. Thank you!

## 1.2.3 (7 December 2026)

- **The floating house remembers its place.** After a restart it used to jump back to the top-right corner; it now comes back where you last dragged it.
- **Fixed: the floating house in landscape.** With the tablet turned, the house couldn't be dragged further right than about three quarters of the way across. It now goes anywhere on the screen, and on turning the tablet it is pulled back on screen if it would be off the edge.
- **Works beside SuperDashboard.** SuperHubOne and SuperDashboard each used to remove the other's floating house, so with both installed one kept disappearing. Each now keeps its own.
- **Fixed: a log file with logging off.** With Settings → Diagnostics → Debug log off, a log file could still be written when the plugin started, in MyStyle/Plugins/SuperHubOne. Nothing is written now until you turn the log on.
- **No note names in the log.** A notebook that couldn't be read used to be named in the debug log (once per notebook); the log now notes only that a read failed, once.

## 1.2.2 (5 December 2026)

- **Fixed: files that wouldn't open.** With no notebook or document open behind SuperHubOne (opened over the home screen, Settings or another app), tapping a recent file, a button or a search result could do nothing at all until the tablet was restarted. SuperHubOne now opens the file another way when that happens. Likewise, tapping the file that was last open while another app (the file manager, for instance) was in front now brings it forward instead of doing nothing.
- **SuperSearch page: words run together are found.** The handwriting recognition sometimes joins two words (“are incomplete” read as “areincomplete”). On pages, a word of four letters or more is now also found inside a longer word, shown as a close match. File and folder names still match from the start of a word.
- **SuperSearch page: fixed searching from an open PDF.** The page on screen could go missing from results and reading could stop for good, because the tablet sometimes never answers with the PDF open. The old text now stays until a new reading succeeds, and a request without an answer is given up after a few seconds.
- **SuperSearch page: pages with no words count as read.** A PDF page where the recognition finds no words (ticks, underlines, a drawing) is now done instead of being tried again on every open.
- **SuperSearch page: one read at a time.** Leaving the search page and coming back used to start a second read of your files beside the one still running, so both went slower and could get in each other's way. The page now stays where you left it, results included, and catches up after the read that's running.
- **SuperSearch page: clearer count.** The handwriting count now says "14 of the 17 pages you wrote on are read": pages written on, not PDFs.

## 1.2.1 (4 December 2026)

- **Files page.** A file manager any button can open. It shows every file and folder, hidden ones included (names starting with a dot, which the Supernote's own file manager leaves out), on Internal storage, an SD card or the whole system. Sort by name, newest or largest; hidden files on or off. Notes, PDFs and books open in the Supernote's reader; other files show their size, date and, for text files, what they say. Read only: it never changes a file.
- **Fixed: a crash when dragging the floating house.** Dragging it while SuperHubOne was being reloaded (after installing an update, for instance) could close the plugin.
- **Unused buttons are blank.** A slot with nothing set up no longer shows "Set up" and a dashed box on the home screen: it shows nothing and does nothing when tapped, and the other buttons keep their places. Settings still marks it with "+". On Gamer, an unused button has no name under it.
- **Your own pictures sit level with the built-in icons.** An own picture used to be drawn edge to edge, so its size depended on the file: a wide empty border made it tiny, none made it fill the whole tile. SuperHubOne now trims off any empty (transparent or white) border once, keeps the trimmed copy, and draws it at the same size as the built-in icons, in every look and in Settings. Any shape of picture works.
- **Easier to find where your own pictures go.** Under Choose a picture, the first thing is now a box naming the folder (MyStyle/SuperHubOne/Icons) with a **Look again** button that picks up new files without leaving Settings. Your own pictures come first in the list.
- **17 new icons in every look:** hamburger, pizza, utensils, shopping cart, apple, cake, wallet, plane, music, camera, people, paw, water, sleep, pill, target and gift, each drawn in its look's own style. Handy for meal planners, budgets, trips, pets and health.

- **Analog clocks.** Settings → Clock now offers Digital or Analog for every look except Gamer. Each look gets its own dial: a hand-drawn one with a hatched rim (Pencil sketch), a thin line dial (Minimal), hands on Orbit's ring, a cut-corner frame (Interface), an outlined hexagon (Lattice) and a pixel dial (Ready). The hands move once a minute, on the minute; there is no second hand, which would make e-ink flicker. In Interface and Lattice the date moves beside the dial.

## 1.2.0 (2 December 2026)

- **SuperSearch page.** A new page any button can open: one box for words, a file name or a day. Folders come first, then files by name (pictures included), then pages with the words inside them: handwriting in real-time recognition notebooks, typed text boxes, keywords, headings and your handwriting on PDFs and books. Type a day (nov 21, 21/11, yesterday, monday) or tap one on the calendar to see files named for it, every page written or added that day and why, and pages that mention it; words and a day together (banana nov 21) find pages from that day with those words. A When menu (all time, last week, last month, dates you choose) and a Close matches box. The same search as the SuperSearch plugin.
- **The right page, always.** Opening a page in the notebook or document you are already in (from SuperSearch, Keywords, Starred pages, recent pages or a clip's link) now goes to that page instead of staying where you were.
- **Icons for your apps.** Every look with icons now has pictures for the apps people add to Supernotes: Joplin, Obsidian, Syncthing, Kindle, KOReader, EinkBro, SuperPen, InkFlow and InkHub. Pencil sketch also gains an envelope for Email.
- **Gamer keeps its own buttons.** Gamer's nine console buttons are now separate from the other looks' ten, so setting up Gamer no longer changes the buttons of Minimal, Pencil sketch and the rest, and the other way round. Gamer starts from the buttons it showed before.

## 1.0.1 (28 November 2026)

- **Two Supernotes that sync no longer clash.** Each Supernote now keeps its own settings file (`config.<Manta|Nomad>-xxxx.json` in `MyStyle/Plugins/SuperHubOne`), so a Manta and a Nomad syncing through Supernote Cloud or a Private Cloud can each have their own look and buttons, with no more `CONFLICT` copies. On first open, each Supernote starts from the shared 1.0.0 settings, so nothing is lost. Settings shows which Supernote you are on; use **Saved copies of your settings** to copy a set-up from one Supernote to the other. The old `config.json` and any `CONFLICT` files can be deleted.
- **Ready speaks real C64.** The Ready look now uses Pet Me 64 by Kreative Software, a pixel-for-pixel copy of the Commodore 64's own character set (included unmodified, with its licence).
- **Ready's new layout.** The battery appears once, as the listing's last line ("92% BATTERY FREE."), which now stays even when recent pages are switched off. On the Nomad, the clock is a little smaller and this month's calendar sits beside it, as on the Manta. The calendar's first line is level with READY.
- **Newest file in a folder.** A new button type: it opens whichever note, PDF, EPUB or other document in a folder arrived or changed most recently, whatever it is called. Handy when another app drops a new file in a folder every day.
- Fixed: in Ready, tapping a name in the recent-pages listing (and a date on the calendar) now opens it.
- Ready no longer has a grey frame around the screen.
- The look gallery's previews are sized to fit two to a row on both the Manta and the Nomad.

## 1.0.0 (28 November 2026)

- First release: SuperHub, SuperHub-v2 and SuperHub-v3 in one plugin, with seven looks (Pencil sketch, Minimal, Gamer, Orbit, Interface, Lattice and Ready), each new look with its own 48 icons.
- Lays itself out for the Manta or the Nomad, read from the screen size; this month's calendar beside the clock on the Manta.
- Set-up in three steps: confirm the Supernote, choose a look from a gallery of large previews, then that look's own settings.
- Starts from an existing SuperHub, SuperHub-v2 or SuperHub-v3's settings on first open.
