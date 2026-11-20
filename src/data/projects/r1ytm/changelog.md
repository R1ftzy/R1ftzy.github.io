# Changelog

Every r1ytm update, newest first. The same list is in r1ytm under Settings > Misc > What's new.

## 1.9.10

**A tidier sidebar for the bar on the left** · 2026-11-20

- Left + Compact, in the sidebar: your library list now ends above the bar and scrolls in that space, instead of running behind the bar and the entries under it. Setting: Bar & menus > Size & position > Sidebar list ends above the bar
- No more line down the sidebar's edge (it showed with a custom background once you scrolled or opened the player). Setting: Hide sidebar edge line

## 1.9.9

**Faster everywhere, animation settings and fixes** · 2026-11-20

- Faster: the bar shows a click at once (play / pause, mute, like, shuffle, repeat), Lyrics and Up next open sooner from a closed player page, an auto-hidden bar comes back as soon as you point near it, the 3-dot menus open and run their actions about twice as fast, and the settings open faster
- Much less work in the background, in Firefox most of all: r1ytm no longer makes YouTube Music restyle the whole page several times a second, and does almost nothing in a background tab
- Animations (Look > Animations): turn every r1ytm animation off, or make them faster or slower (0.5× to 3×). Also in the Ctrl+K palette
- Art circle: when the player page closes (or you turn it off), the circle shrinks back into the bar. It, the custom background's blur and refraction are much lighter on the graphics card now
- Menus fade and slide in, shuffle gives a small press when clicked, and repeat one shows its 1 inside the icon
- Vinyl: the record goes away while the player page is closed
- Fixed: the repeat and shuffle icons didn't change on newer YouTube Music layouts
- Fixed: the bar could show the artist of another song (the one before, or one in the queue)
- Fixed: YouTube channels showed two round pictures with the artist picture on. High-quality art skipped many pictures

## 1.9.8

**Fixes: short windows, the up-next peek and the search box** · 2026-11-16

- Up-next peek: works again while the player page shows Lyrics or Related (or was left on them)
- The search box keeps its see-through look while you type (YouTube Music turned it black). The suggestions show in boxes styled like the search box, one for searches and one for songs and artists, with the text at the same size and a line between results
- Left / right bar: in a window too short for it, the bar moves to the bottom, and goes back to the side when the window is taller again. Before, the rail's buttons ran off the bottom of the window and the sidebar card covered YouTube Music's header

## 1.9.7

**Finer speed and more shortcuts** · 2026-11-16

- Speed: point at Speed in the 3-dot menu and it folds out a slider, from 0.5× to 2× in 0.01× steps (it snaps to 1×), and a Keep pitch switch. − and + now step by 0.05×, and so do the speed shortcuts
- New shortcuts (Settings > Shortcuts, and in the Ctrl+K palette): Art circle (Alt+Shift+A), Vinyl (Alt+Shift+V), next bar layout (Alt+Shift+L), and, with no key until you set one: shuffle, repeat, floating bar, auto-hide, up-next peek, refraction, high-quality art, player page pop, keep pitch and What's new

## 1.9.6

**Art circle** · 2026-11-15

- Art circle (Look > Art, off by default): when the player page opens, the bar bounces away from its edge, and a heavily blurred copy of the album art grows out of it in a circle until it covers the whole window, the header and sidebar too. The art turns slowly; on a new song the next art fades in

## 1.9.5

**Looks and sharper art** · 2026-11-15

- A new Look page in the settings: presets that set up everything in one click: a gradient background, where the bar goes and its layout, the glass and the font. Aurora, Sunset, Nebula, Candy and Ember. They hide the page banners, so the gradient shows everywhere. Their gradients can be edited in the gradient maker afterwards
- Save your current look as your own preset, with the bar's place too (it is in the settings backup)
- High-quality art (Look > Art, off by default): sharper art on the player page, in the queue and in lists
- Experimental (Misc, off by default): with the bar on the left or right, the player page zooms out of the bar's art and back into it
- Fixed: the up-next peek sometimes showed a song from earlier in the queue instead of the next one

## 1.9.4

**Links for Discord, shortcuts and a command palette** · 2026-11-14

- Share in the 3-dot menus opens a small popup of links: YouTube (plays inline in Discord), YouTube Music, short, Koutube (a richer Discord preview, through a third-party service) and Markdown, plus More for YouTube Music's own share options. “Start at” makes the link start where you are in the song
- Shortcuts: Ctrl+K opens a command palette for every action and setting. Change any key in Settings > Shortcuts
- YouTube Music's own pop-up notices now show as r1ytm's note at the bar (with their Undo button). A like just gives the heart a small bounce
- Volume: scrolling on the volume button glides smoothly; down turns it up (Bar & menus > Volume > Invert scroll for the other way). The volume % is off by default (Bar & menus > Volume)
- L likes the song playing now
- Auto-hide works on the left / right rail, and the What's new text is bigger
- Up-next peek: point at the next button and the bar flows out to show the next song, like the tape on the rail
- Auto-hide (Bar & menus > Behavior): the bar hides when you are not using it and comes back when you point near it
- Optional: answer YouTube Music's false “Listen on this device?” prompt with Switch automatically (Playback)
- With the bar on the left or right, the 3-dot menu opens centered on the bar

## 1.9.3

**Speed, volume and a settings backup** · 2026-11-12

- Possibly fixed: the progress bar and the time sometimes counted the songs before this one, after a new song started. If it still happens, please report it on GitHub: github.com/R1ftzy/r1ytm-player/issues
- Speed: 0.5× to 2× in Playback settings or in the 3-dot menu. Turn off Keep pitch for a nightcore / slowed sound. The 3-dot button shows the speed while it is not 1×
- The volume shows in % next to its slider. Scroll on the volume button to change it
- Misc > Backup: export every setting (with your font and background) to a file, and import it on another browser

## 1.9.2

2026-11-11

- The player page slides in from the side the bar is on (top, left or right), and slides back toward it when it closes

## 1.9.1

**A Misc category, a vinyl to try and this list** · 2026-11-11

- What's new: this popup. It shows once after each update; turn it off under Misc
- Misc: one category at the end of the settings for the YouTube Music header, updates and experimental features
- Experimental: Vinyl (off by default). The art on the player page becomes a big spinning record, centered on the left column. It stops while the music is paused

## 1.9.0

**The bar on the left or right** · 2026-11-10

- New Left and Right positions: an upright rail with the art, the progress as an outline around it, the heart, playback and the rest
- Compact + Left sits in YouTube Music's sidebar: a rail when the sidebar is collapsed, a card when it is expanded
- Full runs the whole height of the window, and the page moves aside for it. On the right, your account picture goes into the rail
- Point at the art to roll out a tape with the song, the time and a progress bar you can drag
- The volume slider opens upright, and the outline shrinks around the art while paused
- Header settings: “R1ytm logo” shows R1ytm next to YouTube Music's red mark (off by default)

## 1.8.0

**The bar at the top, and a classic layout** · 2026-11-10

- Position: Bottom or Top. Top + Compact sits in YouTube Music's header, next to a shorter search box that grows while you search
- Classic layout, in YouTube Music's own order, next to Full and Compact
- Floating: turn it off to make the bar full width at the edge of the window, like YouTube Music's own
- Menus open on the page side of the bar, wherever the bar is

## 1.7.0

**Zen lyrics and a new settings layout** · 2026-11-09

- Zen shows the line being sung from Better Lyrics: 1 or 2 lines, at the bottom or under the title, with a hard cut or a smooth slide
- Zen settings: the layout, the fonts, which parts show, and what each line ends with
- Settings come in two layouts: Modern (categories on the side) or Legacy (one long list)
- Settings are faster, and sliders no longer slow the page down

## 1.6.1

2026-11-08

- Zen mode uses less battery

## 1.6.0

**Zen mode** · 2026-11-08

- A black title-card screen that locks the music for a time you pick (or with no limit)
- Only play / pause, next, a sleep timer and a close button that unlocks when the time is up

## 1.5.3

2026-11-08

- Right-click works on the upcoming songs in the queue
- The playing song gets a rounded highlight that fits its row

## 1.5.2

2026-11-05

- Hide the big banners at the top of pages
- Artist pages: show the banner, a round picture, both or neither, and remove the dark shadow
- Dim and blur the background separately for each kind of page

## 1.5.1

2026-11-05

- Easy progress bar: it grows when you point at it, so it is easier to drag

## 1.5.0

**Fonts, backgrounds and the gradient maker** · 2026-11-05

- Use any font from your device, from Google Fonts or from a font file
- Set your own background: a color, an image or GIF, or a gradient
- The gradient maker: paint with soft glowing brushes, then add grain, bloom and glass

## 1.4.2

2026-11-05

- Clicking the bar no longer pauses the song in some YouTube Music layouts

## 1.4.1

2026-11-03

- The r1ytm settings entry also shows in the collapsed sidebar

## 1.4.0

2026-11-03

- Refraction: the edges of the bar bend the background like glass (Chrome, Edge and Brave)

## 1.3.0

2026-11-03

- A settings panel for the bar and menus: how see-through and blurred they are

## 1.2.0

2026-11-03

- Every 3-dot menu and right-click opens in one cleaner popup

## 1.1.0

2026-11-01

- Works in the phone layout of YouTube Music

## 1.0.0

**The first version** · 2026-11-01

- A floating, Apple Music style bar in place of YouTube Music's own, with playback, like, volume, lyrics and the queue
- Click the bar to open the player page, with a smoother open animation
