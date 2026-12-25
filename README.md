# Starlight — Birthday Reveal Template

A customizable, server-timed birthday surprise: a celestial countdown, butterfly-written greetings, glowing 3D flower bouquet, animated envelope, private-to-the-reveal letter and shareable story image. Built with HTML, CSS, JavaScript, Canvas, WebGL and a small Node.js server. No build step or third-party runtime packages are required.

This repository contains **fictional sample values only**. Create your own local configuration instead of editing or committing personal details into the template.

## Quick start

**Requirements:** Node.js 22 or newer, Git (optional), and a modern WebGL-enabled browser.

1. Clone your own fork or download the repository and extract it.
2. Open a terminal in the project directory.
3. Create your personal configuration (it will not overwrite an existing file):

   ```sh
   npm run setup
   ```

4. Open `config.local.json` in your editor. Change the name, date, letter and any appearance options you want.
5. Launch the interactive local preview:

   ```sh
   npm run preview
   ```

6. Visit **http://localhost:3000/**. Choose **Open scene now** for an immediate birthday preview or **Test in 10s** to see the full countdown-to-reveal animation. Seasonal cards preview the configured events.
7. Run the real countdown with `npm start`. Stop either local server with Ctrl+C.

```sh
npm test
```

Run automated tests before publishing. They cover the release boundary, date offsets, config validation, safe HTML/script insertion, preview routes, envelope interaction, and template defaults. They do not replace testing the actual WebGL animation on a phone and desktop.

## Personalize the template

All main settings live in **`config.local.json`**, which is copied from `config.example.json`. The example is a safe reference; the local file is ignored by Git by default. Partial overrides work, except the events array is replaced as a whole. Restart the server after editing.

| Setting | Purpose | Example |
| --- | --- | --- |
| `siteTitle` | Browser tab and metadata (public even before release) | `"Starlight"` |
| `revealDate` | Calendar date in the configured UTC offset | `"2031-08-20"` |
| `revealTime` | 24-hour release time (seconds included) | `"00:00:00"` |
| `utcOffset` | Fixed UTC offset for the countdown and seasonal calendar | `"+05:30"`, `"-04:00"` |
| `card.person` | Celebrant name | `"Friend"` |
| `card.recipient` | Letter salutation name; blank uses the celebrant name | `""` |
| `card.message` | Letter text; use JSON escapes for line breaks; token `[Name]` becomes the celebrant name | `"Happy birthday, [Name]!\\n\\nHave a lovely day."` |
| `card.closing`, `card.sender` | Letter sign-off; blank sender hides it | `"Best wishes,"` |
| `card.watermarkName` | Optional credit on the exported image, blank to hide | `""` |
| `card.giftText` | Short line before the bouquet | `"Here’s a gift for you."` |
| `card.showDate` | Show the release date in the greeting and letter | `true` |
| `card.cycleGreetings` | Rotate birthday wishes in 16 languages after the reveal | `true` |
| `theme.nameStyle` | Elegant italic display type or handwritten style | `"elegant"` / `"handwritten"` |
| `theme.flowerColors` | Nine RGB hex palette values for flower petals, stems, ribbon and accents | `"#9133e8"` |
| `theme.skySeed` | Random seed that changes the decorative stars and nebula | `12345` |
| `theme.showMoon`, `theme.showConstellation`, `theme.showChess` | Optional decorative objects; chess is off by default | `true` or `false` |
| `music.enabled`, `music.autoStart`, `music.volume` | Optional local background audio | `false`, `true`, `0.55` |
| `music.tracks` | MP3 basenames assigned to each scene; `null` disables that scene | `"scene-01.mp3"` |
| `events` | Optional pre-reveal holiday and celebration scenes, using the date, effect, greeting, name and note fields | See below |

All dates and times use a **fixed UTC offset**, not an automatically changing daylight-saving time zone. Set the offset applicable on the chosen dates. The server—not the visitor's browser clock—decides when the birthday scene is released.

### Seasonal greetings

Each item below lasts until the next local midnight. Available effects: `christmas`, `new-year`, `valentine`, and `may-birthday` (generic extra birthday/presents effect; the key is historical and can be used on any date). Set `events` to `[]` if you want no seasonal scenes.

```json
{
  "date": "2031-01-01",
  "effect": "new-year",
  "greeting": "Happy New Year",
  "name": "Friend",
  "note": "Wishing you a wonderful year!"
}
```

Dates must precede the main reveal to appear in the countdown. Future names are not sent to the visitor before their event. New Year fireworks use the configured event year.

### Music (optional)

No recordings are included in the public template. Place MP3 files that you have rights to use inside `public/music/`; the example config maps the six scenes to `scene-01.mp3` through `scene-06.mp3`. You can use other alphanumeric, underscore or hyphen filenames ending in `.mp3`, or assign the same filename to multiple scenes. Set `music.enabled` to `true` and `music.autoStart` to `true` if you want playback attempted immediately.

Modern browsers may block audible autoplay. In that case Starlight retries after the visitor's first click or key press; the visible toggle remains available and respects an explicit mute. Audio files served publicly can be downloaded by visitors. Git ignores MP3s by default; only intentionally add authorized tracks after reviewing their redistribution terms. For Git-connected deployment you must supply approved audio in the deployed assets (force-add only if you may redistribute it). If music is not supplied, leave it disabled.

### Advanced visual changes

- `src/scenes/countdown.html`: countdown layout, star field, seasonal effects and butterfly introduction.
- `src/scenes/birthday.html`: bouquet geometry, palette implementation, butterfly paths, greeting animations, letter design, story export and envelope.
- Search for `birthdayGreetings` to edit the translated greeting list, and `openingTimeline` for reveal timing. Keep related stages ordered.
- The name uses bundled Playfair Display Italic in elegant mode and Caveat in handwritten mode. Other bundled font licenses are included. To change typefaces, only embed web fonts you have a license to distribute and retain their notices.

The abstract constellation, moon and optional chess pieces are decorative; the sky is procedural, not an astronomical chart tied to someone's birth.

## Running and deploying

| Command | Purpose |
| --- | --- |
| `npm run setup` | Create an ignored local config if absent |
| `npm start` | Real clock, local server |
| `npm run preview` | Local-only menu for all scenes |
| `node scripts/local.mjs --rehearse` | Ten-second rehearsal; refresh restarts it |
| `node scripts/local.mjs --event=christmas` | Preview a configured seasonal effect (or use a date) |
| `npm test` | Automated regression tests |

### Vercel (recommended for this architecture)

1. Create a **new** GitHub repository or use a fork with only this sanitized template. Push the default example file; do not push your personal config.
2. Import it into Vercel as a new project. Choose Node.js 22+ and keep the included `vercel.json` (the project serves server-side functions and the `public` static directory).
3. In the project's environment variable settings, add **`STARLIGHT_CONFIG_JSON`** with the contents of your own `config.local.json` as a JSON string. Set it in the environments you want to personalize. This overrides the example config without committing your letter or names to Git.
4. Deploy or redeploy after changing environment variables. Test the countdown, preview locally, and open the actual deployment in a private browser window to verify it.
5. Confirm `/api/time` only returns the current clock and active greeting, `/api/page` reveals the birthday only after the release, and `/config.local.json` plus `/src/scenes/birthday.html` are unavailable directly.

References: [Vercel project configuration](https://vercel.com/docs/project-configuration), [environment variables](https://vercel.com/docs/environment-variables), [rewrites](https://vercel.com/docs/routing/rewrites).

GitHub Pages alone cannot perform the server-side time check; use Node.js hosting with the provided server/routes or Vercel. Do not run a static file server from the repository root.

## Project structure

```text
starlight/
├── .github/workflows/ci.yml   # Automated checks on push / pull request
├── .editorconfig
├── .gitattributes
├── .gitignore
├── README.md
├── package.json
├── config.example.json        # Generic settings to commit
├── config.local.json          # Created by setup; ignored, never commit
├── vercel.json
├── api/
│   ├── page.js                # Serves countdown or birthday HTML
│   └── time.js                # Supplies server time and active greeting
├── src/
│   ├── server/
│   │   ├── clock.js           # Server-side release clock
│   │   ├── config.js          # Validates and separates scene data
│   │   ├── greetings.js       # Seasonal calendar
│   │   └── music-assets.js    # Local optional audio serving
│   └── scenes/
│       ├── countdown.html
│       └── birthday.html
├── public/
│   ├── music/README.md       # Optional authorized tracks
│   └── robots.txt
├── scripts/
│   ├── local.mjs
│   ├── preview.mjs
│   ├── setup.mjs
│   └── test.mjs
├── tests/
│   ├── test.mjs
│   ├── test-letter.mjs
│   └── test-starlight.mjs
└── licenses/                 # Bundled font notices
```

## Publish your own GitHub repository

The suggested repository name is **starlight-birthday-template**. Extract the archive to a new folder named `starlight-birthday-template`; do not extract over the original personal project or reuse its Git history.

1. Create an empty GitHub repository (no auto-generated README, license, or .gitignore if you want the following commands to work without merging histories).
2. In a terminal opened at the extracted folder, run:

   ```sh
   npm test
   git init -b main
   git add .
   git status --short
   git diff --cached --stat
   ```

3. Review the staged files. The ignored local config, audio, deployment linkage, and environment files must not appear. When the review is complete:

   ```sh
   git commit -m "feat: initialize Starlight birthday reveal template"
   git remote add origin https://github.com/YOUR_USERNAME/starlight-birthday-template.git
   git push -u origin main
   ```

   Replace `YOUR_USERNAME` and the repository name with your actual values. If Git requests identity details, configure your preferred public Git author information before committing. The archive does not include a pre-existing repository, username, remote, or credentials.

4. In GitHub repository settings you can enable the template repository option if you want users to create copies from the **Use this template** button. Keep the default configuration fictional.

## Privacy and safe publishing

- Before pushing, run `git status --short` and review `git diff --cached`. Ensure private config, credentials, actual dates, messages, images and audio are absent from the Git staging area. Do not copy old Git history into the sanitized repository.
- `config.local.json`, environment files, MP3s and Vercel linkage are ignored. Git ignores aren't retroactive: if sensitive files were committed previously, deleting them from the current tree does not remove them from history.
- This is a **time gate, not authentication**. After release, anyone who can open the URL can view, save or share the letter and image. The countdown's deadline and active seasonal greeting are visible. For an invitation-only letter, add proper authentication/authorization before deploying.
- URL obscurity, the `private` directory and no-index hints do not guarantee secrecy. Never enter credentials or truly confidential information into the card.

## Acknowledgments

### Original Inspiration

Special thanks to [Toha (@cloneyou)](https://github.com/cloneyou)
for the [ulip-point-lines](https://github.com/cloneyou/ulip-point-lines)
project, which served as the initial reference for Starlight's
botanical visualization and flower-rendering implementation.

Starlight expands upon the concept through celestial animations,
butterfly choreography, interactive letters, multilingual
greetings, countdown transitions, and customizable themes.

### Typography

- [Carlito](https://github.com/googlefonts/carlito)
- [Caveat](https://github.com/googlefonts/caveat)
- [Manrope](https://github.com/googlefonts/manrope)
- [Playfair Display](https://github.com/clauseggers/Playfair-Display)

The bundled fonts are distributed under the SIL Open Font
License. Their respective licenses are available in the
[licenses](./licenses) directory.

## Licensing and credits

The repository includes notices in `licenses/` for the bundled fonts under the SIL Open Font License. No project-wide license is selected here; before making the repository a reusable open-source project, verify rights to all upstream code and assets and choose a license you are authorized to grant. Respect the terms of any fonts, music, images or code you add. The template contains no bundled recordings or personal photos. It uses only generic procedural motifs and example content.
