# The Arctic Trail 🦊

A mobile-friendly, educational, single-player, Oregon Trail-inspired Arctic fox survival game.

## Run locally

Open `index.html` in a modern browser. No installation, server, account, or database is needed. Internet is only needed for the optional Google Fonts.

For a development server, from this directory run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish for QR-code classroom play

1. Create a public GitHub repository, for example `arctic-trail`.
2. Upload `index.html`, `styles.css`, and `game.js` to the repository root.
3. Open repository **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then save.
5. When GitHub shows the published Pages URL, open it on a phone to test. (Usually `https://USERNAME.github.io/arctic-trail/`.)
6. Create a QR code from the exact, working URL and put it on the final presentation slide.

Every player gets an **independent local playthrough**. There is no server leaderboard or personal data collection.

## How to edit

- **Encounters, choices, game balance, and facts:** `game.js`
- **Colors, typography, layout, and mobile styling:** `styles.css`
- **Page sections and SVG illustration:** `index.html`

Each of 4 seasons has 4 events, for 16 total encounters. Health, energy, hunger, Luck, and cached food carry across encounters. Higher Luck improves the displayed odds on risky choices. Risky choices spend 12 Luck and guaranteed choices restore 10. At 25 energy or below, risky choices lose another 10 percentage points before the odds are capped. You can eat one cached meal before choosing how to handle each encounter.

The probability values, resource effects, and the condensed seasonal sequence are fictional gameplay mechanics, **not measured scientific survival rates**. Some coat colors vary by Arctic fox color morph: this game depicts the *white morph*.

## Animal research sources

- [Alaska Department of Fish and Game — Arctic Fox](https://www.adfg.alaska.gov/index.cfm?adfg=arcticfox.main)
- [National Park Service — Arctic Fox](https://www.nps.gov/kova/learn/nature/arctic-fox.htm)
- [National Park Service — Alaskan Animal Adaptations](https://www.nps.gov/bela/learn/kidsyouth/alaskan-animal-adaptations.htm)
