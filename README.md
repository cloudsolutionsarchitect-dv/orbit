# Orbit

Turn any dataset into an explorable star map. No frameworks, no build step, no dependencies — just HTML, CSS, and JavaScript.

**[Live demo →](#)** *(enable GitHub Pages on this repo to get a link — see below)*

## What it does

Orbit renders each row of a dataset as a star:

- **Category** → which orbit ring it sits on
- **Value** → the star's size and brightness
- **Click a star** → see its details in the side panel
- **Search** → dims every star that doesn't match

Comes with two built-in datasets (language popularity, and a literal solar system as a sanity check), plus a CSV uploader so you can drop in your own data on the fly.

## Running it

There's nothing to install. Clone the repo and open `index.html` in a browser:

```bash
git clone https://github.com/YOUR_USERNAME/orbit.git
cd orbit
open index.html   # or just double-click it
```

Or serve it locally if you prefer:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Using your own data

Upload a CSV with three columns:

```csv
name,category,value
TypeScript,Web,91
Rust,Systems,89
Python,Data & ML,87
```

- `name` — label shown on hover and in the detail panel
- `category` — groups stars onto the same orbit ring
- `value` — drives size, brightness, and the bar in the detail panel

## Publishing it live (GitHub Pages)

1. Push this repo to GitHub.
2. Go to **Settings → Pages**.
3. Under **Branch**, pick `main` and `/root`, then **Save**.
4. Your live demo will be at `https://YOUR_USERNAME.github.io/orbit/`.

## Project structure

```
orbit/
├── index.html   # markup
├── style.css    # space-themed design system
├── script.js    # rendering + interaction logic
└── README.md
```

## Why it's built this way

No charting library was used on purpose — every star's position is plain trigonometry (`computeLayout` in `script.js`), so it's easy to read, fork, and extend. Want spiral galaxies instead of rings? Bar-chart-race mode? Multi-value stars? The layout function is the only place you'd need to touch.

## License

MIT — do whatever you want with it.
