# Roadmap

Phases 1 to 10 are recorded in [docs/history](docs/history/ROADMAP_PHASE10.md) with their reports.

## A steady globe on slow phones · December 2026

- Visitors saw the globe turn blurred and sharp again, and found it slow on some phones. On slow hardware it fell to a quarter of its sharpness, up to three times while the front page opened. Now it takes one or two steps and never falls below half.
- Under a finger a very slow phone went back to full sharpness between every two pictures. In a test browser without a graphics card the globe now shows about three times as many pictures under a finger.
- A pixel of the globe works out only the land or only the sea. Drawing takes about a third less time there and the picture at rest is the same.
- Not checked: real phones.

## Small faults · December 2026

- On a phone the last thing touched stayed lit or underlined, on every page. Effects of a hovering pointer are now kept to pointers that hover.
- Surprise me: on a phone the light fell beside the thing on show. Which was bigger: one half could turn almost black.
- Titles in the panel of an event no longer keep room for a button that stands over the picture, so they break into fewer lines.
- The picture beside a shared link keeps its name inside the middle square, because Facebook on a phone cuts the picture to that square. `scripts/launch.mjs` refuses a picture whose name is wider.
- The published site counts its visits with Vercel Web Analytics. Nothing shows on the page, and only `eartharchive.vercel.app` counts.

## A calmer panel · December 2026

- The panel of an event ended in a wide yellow bar with an underline that stayed after a tap. The way on is now a quiet row with an arrow, and “Read more” is the only gold button.
- Panels had a paler blue than the page behind them. They now lie in the same night. The date stands small and gold above the title.
- On the map the open event shows its place, not its whole title again, and other events are dots until it is closed.

## 3000 BCE at the start · December 2026

- On a phone the first date stood in the middle of the screen with an empty line before it. It now stands at the start, in line with the large year, and Today stands at the end. More dates are in view at both ends.

## A quiet step in time · December 2026

- Every step along the line ran over the globe with a light edge, and the picture lost and found its sharpness on the way, so the map seemed to flash. One map now melts into the next, and names that stand on both stay where they are.
- The link under the headline said “All events” at one date and “6 events” at another, and opened the same list each time. It is gone. The dots on the globe open the other events of a date, and the whole list stays under Map tools.

## One night for all · December 2026

- The map was the only bright page left, and going from it to the Library or Play was a hard step from white to dark. It now lies in the night of the front page, under the same stars, with a breath and a light of its own for every age and blue air round the globe.
- A page used to replace the one before it in an instant while the colours came after it. Now the map goes by, the new page rises out of the dark and the words at the top stay still. On the way back the map settles into its place.
- “Map” is no longer underlined on the front page, which stands before the map.

## The line and a name · December 2026

- On a phone the line under the dates began in the middle of the screen at 3000 BCE and stopped there at Today. It now runs on to the edge at both ends.
- The name of the Prophet is written Muhammad (Pbuh) everywhere.

## Pages to read · December 2026

- “Read more” led to a page of large titles and cards over a moving globe. Four or five screens held a few hundred words. Every civilization now has a calm page: one column of ordinary text, the facts beside it, a list of its parts, a still map with a button for each date, and nothing that moves.
- The 108 events have a page of their own for the first time (`#/event/plague`): what led to it, what happened, what came of it, where, who, and what came before and after.
- New texts for all 74 civilizations and 108 events, about 43,000 words: how people were ruled, how they lived, what they believed and made, how it ended, and one thing worth keeping. Every date, number and name was compared with the articles they link to.
- “Read more” is the button on every card of the map. The card of an object leads to its people and to the events of its time, and the games lead to the pages of the events.

## Tours as journeys · December 2026

- The same statues stood on several covers and said nothing about the way. Each of the 17 guided tours now has a relief map of its own, with a gold light at every stop. Lines between the stops were tried and taken out, because they needed an explanation. Rome looks over the Mediterranean, the Cold War looks down on the North Pole.
- On a phone each map is as wide as the screen. A tour in pictures keeps its photograph.

## Seven nights · December 2026

- Arches with statues said little about the times behind them. Each time is now a night view drawn for this atlas, lit the way people lit the dark: fires by the pyramids, lamps on the Acropolis, Angkor Wat under the moon, the lanterns of a ship, the windows of a mill town, searchlights over London, the towers of Shanghai. The stars above them are the real ones of the front page.
- The page of a time opens with its view, and the links to the times before and after show theirs. The objects stand further down, under “Made in this time”.
- Flames flicker, the ship rocks, a train crosses and the searchlights move. All of it stands still for those who ask for less motion.

## A museum at night · December 2026

- The step from the dark front page to white pages was hard, and the first page of the Library was seven striped rows with a small object at the end of each. Library, Play and Surprise me now share the night of the front page. Only the map stands in daylight.
- The seven times are an arcade: an arch for each, a lamp in the colour of its age, one treasure in the light. The same light falls on the covers of the tours, the cards of Compare and Play, and the finds of Surprise me.
- Gold leads on everywhere. All outlines of civilizations have one tone, and the grey bands are gone.

## Ten equal slices · December 2026

- On the front page the slices were as wide as their lands. The one of 1450 CE was too thin for its year, so the year went missing. All ten are equally wide now, and four years greet the visitor on every screen.

## A dial of dates · December 2026

- “Open the map” begins with the first map, 3000 BCE. It used to begin at 1500 BCE.
- On a phone the timeline was one long line and six grey dashes without names. Now the dates slide past a mark in the middle, with their years written on them, and the names of the ages stand below.
- The line of the age in view has its colour, on every screen.
- The time since 1950 is electric indigo instead of ruby. The scale of World in numbers follows it.
- On a phone the link to the events no longer runs into the globe, and a button stays grey no longer after a tap. On tours the arrow back no longer lies on the last dot.

## The gallery · December 2026

Only colours changed. The front page, the layouts and the information stayed as they were.

- Whole pages in ten strong colours were too much at once. Behind the front page the walls are pale now, and the planet and the objects carry the colour (`src/time/rooms.ts`).
- Each age keeps one deep colour for its year, its place on the timeline and its button.
- All maps share eight softer washes. Panels are dark with cream words, like the night outside.
- The search opens on a dark sheet instead of a bright one. The crowd of Everyone alive stands on a pale wall.
- The Sources page says where the full colours are now.

## Another careful round · December 2026

Nothing was added and no layout changed.

- Every panel was opened, turned with the phone, left with Back, reached again with Forward and closed with Escape. Large text, a lost connection, refused storage, two-finger zoom and high contrast were tried as well.
- The last chapter of living countries is headed “Since then” instead of “Now”. The last chapters of eleven civilizations and the first ones of two tell what happened instead of commenting on it, with their sources.
- Names take their article inside a sentence, “the United States”, and “today” is a small word there. `inline`, `amid` and `during` see to that.
- With very large text the year no longer covers “About the data” on the numbers page.
- Fifteen picture credits lost leftovers of the pages they came from. Every name in them is still there.

## Better search, stronger first lines, an earlier globe · December 2026

No layouts changed, and nothing new to set.

- Search mends the spelling (“ghandi”, “genghis kahn”) and says what it searched for. It also reads the texts of civilizations and events, the stops of tours and the pictures, so Gandhi and Cleopatra are found (`src/app/texts.ts`, `scripts/texts.mjs`). Stories come before names that only stand on a map.
- The first lines of 66 civilizations now say why that civilization matters. New claims carry a source.
- Corrected: Ghana was not the first colony south of the Sahara to become independent, because Sudan was free in 1956.
- The globe starts with small pictures of relief and water, and larger ones take their place (`scripts/first.mjs`). On a slow phone line (1.6 Mbit/s) in a test browser it came into sight after about 5.5 seconds instead of 9.3.
- Where two lives are compared, the second bar could be as dark as the page. Both show now.
- Back on a phone left the open search lying over the next page. It closes now.
- The Library page would not have opened on iPhones older than iOS 16.4.
- Checked: robot visitors on six screen sizes took 424 random steps without an error.
- Not checked: Safari, Firefox, a real phone, and links to other sites.

## Ready to be shown · December 2026

No facts, maps or layouts changed.

- 42 pages were checked at seven window sizes, 428 inner addresses were followed, and every page passed an accessibility check on a phone and a desktop.
- A shared link shows a picture of the Earth with its ages. A wrong address leads back to the atlas (`scripts/launch.mjs`, `public/404.html`).
- Browsers keep files that never change, so a second visit loads less (`vercel.json`).
- On a slow line a faint ring keeps the place of the planet. The hint about turning it comes when there is something to turn.
- Long lists scroll under their heading. Before, the close button hid words.
- A date has a capital where it stands alone and none inside a sentence. The dates of a civilization stay on one line on most phones.
- Our own texts use British spelling throughout, and titles from museums are shown with curly quotes. Records keep what was printed.
- The browser tab names the open event or picture.
- Not checked: Safari, Firefox, a real phone, and links to other sites.

## One name, one era, real names · December 2026

- “Start exploring” on the front page and “Explore” in the menu sounded alike and led to different places. The button now says Open the map and the menu says Library. Addresses are the same, and search still finds the Library under “explore”.
- Every year after 1 BCE now carries CE. Before, some places wrote it only for years below 1000, others always, and objects and pictures almost never, so 700 CE stood beside a bare 1400.
- Titles name the person at the centre of an event. Thirty-two turning points and thirty-seven events of single civilizations changed, among them Shah Jahan and the Taj Mahal, whose text now also tells of Mumtaz Mahal.
- Found on the way: headlines were cut off on phones 360 px wide, two then-and-now pairs ran over the edge, and “Mesopotamian” broke in two on desktops. Each has a test now.
- In the seconds of an update the page could open without its styles, because its first files had just been replaced. It now loads again by itself, three times at most.

## Explore, Play and Surprise me, set in order · December 2026

**Done**

- Explore is five calm pages under one row of words: Times, Civilizations, Tours, Pictures, Compare. The long page with everything on it, its strip about the day and its counter are gone.
- Times fills one screen with seven sheets. The page of a time tells its events as a list instead of a wall of cards.
- Civilizations starts with twelve that most people know and shows the others region by region. The chart of all lifetimes stands below on the same dark blue, each bar in the colour of the time it began.
- Tours stand on four shelves. Pictures start with 24 highlights and hang one wall at a time, by time, place, subject or colour.
- Compare has a first page of its own with six ways to compare. Everyone alive and One scale for all moved there from Play. Older links still open.
- Play is games only and fits one screen. New: Today's five, one question of each of five kinds, new every day and the same for everybody, with the days in a row.
- Surprise me has a page of its own. One event, object or people fills the screen in the colours of its time, and the next one is one click away. All 348 were opened at four window sizes to see that nothing overlaps.
- A page that is opened by its link no longer flashes the colours of the first map.

**Open**

- Real phones, Safari and Firefox have not been tried.

## Titles that say why it mattered · December 2026

- 85 of the 108 turning points and 144 of the 180 events in the stories have a new title. Vague ones such as “Ashoka regrets a war”, “A dated stela is carved at Tikal” or “Meroë loses its position” now say who did what and what changed.
- Each title was read against its own record, and nothing was added that the record does not say. Dates, places and sources are the same.
- Search also finds these events by the names people know them by, such as the Industrial Revolution or the Cuban Missile Crisis.
- 184 of the 191 short texts under the titles in the stories are new. Many only repeated the title, such as “Ismail took the throne.” They now tell what happened next, what it cost people or what is still disputed.
- The facts in them were checked through search results, and 144 new source links stand at the foot of the stories. The articles themselves could not be opened from this workspace.
- The most important event stands beside its map, not the first one. 1945 leads with Hiroshima and Nagasaki, 1450 with Constantinople.
- An event of two societies has the same title on both pages.
- Where was it? leaves out the events whose new title names the place.

## Every age on one Earth · December 2026

**Done**

- A new front page. Ten dates lie side by side on one turning Earth, each a slice of its real map in its own colours, under the name of the atlas in large letters.
- The Earth is whole and leaves room around it. A golden ring carries the years, and the stars behind are the real ones.
- The play button, the line of ages, the big year and the small travellers are gone. One line and one button are left.
- Touch a slice and its map opens from that spot. A hand spins the Earth. The keyboard and the flat map can do the same.

**Open**

- The front page loads ten maps, about one megabyte, after it has appeared.
- Real phones, Safari and Firefox have not been tried.

## Slower history, exact dates, one lettering · December 2026

**Done**

- History plays event by event. The globe turns to each place and a card gives the exact date, such as 29 May 1453 for Constantinople. One event takes about six seconds. Before, a whole map passed every two.
- The dates of all 108 events were gone through again. 66 have their day now and 12 their month. The rest stay a year or an estimate.
- The large year is the year of the event that is told or open. The date of the map stands under it when it is another one. Phones show the exact date too, which they used to leave out.
- Nothing else asks for attention while history plays. A pause brings the shelf, the marks and the list back.
- Explore names the event whose day comes next in the calendar.
- One lettering for all ages and one size for each kind of text. Before, every age had its own weight and there were more than eighty sizes.

**Open**

- The sources of the new days could only be read through a search engine from here.
- Real phones, Safari and Firefox have not been tried.

## Lapis and gold, calmer · December 2026

**Done**

- The maps from 250 to 699 are painted like the ages beside them: flat washes, ink borders, soft relief. The mosaic and the gold and glass that followed it are gone.
- The age keeps a look of its own, a gold page and a lapis sea.
- The grain of all ages had a faint line at every 45th degree, where the pattern turned. It is blended now, and the grain costs less to paint.

## A round of repairs · December 2026

Every page was used, resized, interrupted and compared on phones, tablets and desktops, with slow and broken connections, and what went wrong was repaired.

**Done**

- The opening: the Earth, the year and the traveller stay together. Coming back with the name in the corner, with Back or after the window had changed could leave the whole globe in the middle, with the year behind it and the train at its edge.
- The first seconds: the planet stays out of sight until its page has said where it stands. Before, it appeared whole in the middle and then jumped, and the year showed for a moment in the wrong corner.
- Phones: the address bar that comes and goes no longer moves the globe over the words. The year, the traveller and the Earth follow the height of the window together.
- Back takes the last step again everywhere. A panel, a picture and a country each open as one step, and closing one leaves none behind. Start leads on from the opening, so Back returns there instead of leaving the site.
- A map that does not load takes the old borders away and says so. Pages that cover the planet ask for no map and wear their own colours from the start.
- The styles of one page no longer change another one that was opened before it.
- Games fit into low and narrow windows, keep the keyboard's place after each question and no longer ask for a date without a map.
- Words stay where they are while pictures, figures and outlines load. A picture that does not come leaves its room empty, and a large one says so.
- An event opened while history plays stays open. The wheel that starts the map no longer zooms it as well. Quick steps through time no longer stop the address from changing.
- Names keep out from under bars, panels and buttons, and the names of tour stops do not overlap.
- Two new test files, `tests/steady.spec.ts` and `tests/looks.spec.ts`, watch over all this.

**Open**

- All checks ran in Chromium with software graphics, with the address bar of a phone imitated. Real phones, Safari and Firefox have not been tried.

## A calmer front page · December 2026

**Done**

- The large object, its label and the names on the map are gone from the opening. A small traveller of each age crosses the edge of the Earth instead: boats, a camel, an elephant, a train, a plane, a satellite. The objects keep their place beside the globe on the map.
- The site opens close to the Earth. The year rises behind the horizon. Every few seconds the Earth turns to another age, with its own colours. There are fourteen scenes, two for each age.
- One sentence, one button and the seven ages are all there is to choose from. Before, the first page had 28 controls on a desktop.
- Start pulls back until the whole globe is in sight. The year travels to its place in the corner.
- On the map the year stands small in the corner, so nothing covers the globe. One event is named and the rest are a click away. One object is shown at a time, with a dot for each of the others.
- The timeline shows seven ages. The one in view opens up and its dates get room. The others fold away, so nothing scrolls sideways on a phone any more.
- Zoom, flat map, layers, the list of places and the comparison are behind one button, Map tools. Zoom buttons come out by themselves when the map is close.
- Map in the menu returns to the date last looked at. The name in the corner leads to the opening.
- The flat map for browsers without 3D graphics now shows the land around the mapped areas.

**Open**

- The checks use a browser that draws without a graphics card. Look at the opening on real phones and in Safari and Firefox.

## Three doors and four games · December 2026

**Done**

- Six sections became three: Map, Explore and Play. The phone menu is gone, because three words fit on every screen.
- Explore gathers what was spread over Timeline, Stories, Gallery, Compare and Data. It opens with seven sheets of colour, one for each time, with famous objects standing on them.
- Each time has its own page: what people made, what happened, who was there, the tours through it, and the times before and after.
- Civilizations have a page of their own by region, with every lifetime on one chart below.
- Play has four games: pin a place on the globe, guess the year of a map, put events in order, and pick the larger empire.
- Surprise me opens something not seen before. Explore counts what has been opened. Both stay in the browser.
- Search finds pages, games and objects as well.
- Pictures shows a first dozen of each age and the rest on request.
- Old addresses lead to the new pages.
- Links open a page at its top, and Back returns to the same place.

**Open**

- The games use the events, places and maps already here. More places outside Europe and Asia would make "Where was it?" fairer.
- British and Spanish rule is left out of "Which was bigger?", because flat outlines bend lands so far apart.

## A front page that shows its contents · December 2026

**Done**

- Source names, the link to GitHub, the paint names and their colour squares are off the front page. The credits stay on the Sources page, one click away.
- 166 real objects take their place, up to five for each of the 48 dates. They change as history moves. Opening one turns the globe to where it comes from.
- They are the famous and important things of each time, the best known first: the Rosetta Stone, Nefertiti, the terracotta army, the Lewis chessmen, the Gutenberg Bible, Queen Idia, the first telephone, the Wright Flyer, Apollo 11, the first iPhone, and for our own time a laptop, a smartphone, robots, a car that drives itself and the kind of chip that set off today's AI.
- 92 of them are new to the archive, each with its maker or photographer, its own date and the place its facts were checked.
- Headlines keep clear of the year on low windows. Names on the map stay out from under an open panel.
- Works dated to a century BCE sat among the works of the same century CE in the Gallery. They are in the right place now.

**Open**

- The objects of the last hundred years are mostly American, because the open collections used here are. Look for free pictures from other places. South America, Oceania and South and Southeast Asia are still thin at every date.
- The newest machines shown are from 2011 to 2014, because free pictures of later ones were not found. Replace them when better ones turn up.
- Some of the most famous things are missing, because no picture was found that is free to change and could be reached from this workspace. The mask of Tutankhamun is one.

## Focus and finding your way · December 2026

**Done**

- 108 turning points on the map, each with what happened, why it matters, its sources and the next one a click away.
- 17 guided tours, from the big picture in 15 stops to China, Africa and the Americas.
- A timeline page with every civilization on one chart and seven periods to read through.
- A new strip under the map: every date equally easy to hit, periods as buttons, dots for events.
- Plain names for the six sections and for every measure. Search shows its word, finds events by the names people use, and offers places to start.
- Little-known societies, events, pictures, places and measures taken out, and seven missing great powers brought in. See [docs/data/FOCUS.md](docs/data/FOCUS.md).
- 29 museum pictures from the Smithsonian and 7 from Wikimedia Commons, so every civilization and 55 of the events have one.
- Early maps show the largest and best known polities. A place without a page here links to Wikipedia.

**Open**

- Pictures for the 53 turning points that show a small map instead. Wikimedia limited downloads while this was made.
- A reader who knows each region should look at the choice of events.

## The rebuild · December 2026

**Done**

- A new globe: relief, sea floor, pressed borders, lettering that follows the land, ten painted surfaces, and a flat map it can unroll into.
- New World, Ages, Story, Stories, Gallery, Compare, Measures and Sources pages, for desktop, tablet and phone.
- Search across societies, places, cities, continents, oceans and years.
- Older links still open. Addresses from the old statistics and empire comparisons lead to their new homes.
- The old interface, its fonts, icons and unused images are gone.
- New checks for colours, outlines, dates and headlines, and a new browser test suite.

**Checked and repaired after release**

A pass over every page at nine window sizes, with lost connections, broken links, fast input, turned phones and graphics resets.

- Phones: the year no longer prints over the opening title, and long years such as 3000 BCE keep their era. Phones on their side and low laptop windows have their own layout.
- Borders are sharp at every zoom. Dragging and scrubbing are faster on slow graphics, and the newest date loads first.
- A bad link, a page that fails to download, a lost connection or a graphics reset now ends in a message with a way out, not an empty screen.
- Back closes a picture. The name in the corner, Gallery and Ages start afresh. Forward leaves the opening.
- Search reads names without accents, takes Enter at once and no longer matches catalogue numbers.
- Maps, extents and pictures that are still loading are no longer described as missing.
- Close in, every area that fills a fair part of the map keeps its name. The name moves to the land in sight, folds onto two or three lines when it has to, keeps out from under bars and buttons, and never stands on the land of another. In 66 sampled views the old lettering missed 63 of 138 such areas and the new one misses none.
- Measures: the menu and the zoom buttons stay readable over a map that fills the page.

**Kept as it was at the time**

The records from phases 1 to 10: maps, series, societies, events, pictures and credits. The rebuild changed how they are shown. The later focus made the selection smaller. Map layers still cover cities, trading places, Roman roads, railways, roads, ports and power plants, each only for the dates it belongs to.

**Left out on purpose**

- Saved places, the list of regions, the scatter plot and the ranking page from the old interface. Measures now has a dot for every country and a table of every figure.
- The separate events layer. Its six events are told in the stories.

**Open**

- Try it on real phones, tablets and laptops. It has only run in Chromium with software graphics.
- Try Safari and Firefox.
- Test with a screen reader and a person who relies on one.
- Ask regional historians to review the societies, above all where only one has been chosen for a region.
- Find dated borders for the many places and centuries that have none.
- CO₂ covers 12 countries. The full series could be imported.
- Settle rights for the 1886 to 2019 borders before any commercial use.
