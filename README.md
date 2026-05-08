# Real Estate Advisory — Responsive Video Background Website

A premium, fully responsive Webpack website using GSAP animations, SVG line motion, HTML5, CSS3, attached city imagery, and a fixed autoplay background video.

## Updates in this version

- Fixed responsiveness for desktops, laptops, tablets, iPads, and mobile screens.
- Rebuilt the CSS layout to avoid horizontal overflow.
- Each main section uses full-screen `100svh / 100dvh` behavior with safe content expansion.
- Fixed picture placement across breakpoints.
- Added a fixed full-site background video with:
  - autoplay
  - loop
  - muted
  - playsinline
  - no controls
- Background video overlay layer is set to `0.1`.
- Gilroy-first typography with `font-weight: 600` is configured. Add your licensed Gilroy font files if you want the exact typeface locally.
- Maintains premium GSAP animations and responsive mobile navigation.

## Run locally

```bash
npm.cmd install
npm.cmd run dev
```

Then open:

```text
http://localhost:3000
```

## Production build

```bash
npm.cmd run build
```

The production files will be generated inside the `dist` folder.
