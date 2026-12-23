# ProForm KS

The website of ProForm KS, a sports performance centre in Prishtina: one page, in Albanian, at [www.proformks.com](https://www.proformks.com/).

Plain HTML, CSS and JavaScript with no build step. To work on it, serve the folder (`python3 -m http.server`) and open it in a browser.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | All the content |
| `styles.css` | All the styles; colours, corners and shadows are variables at the top |
| `script.js` | Menu, scroll motion, testing tabs, video carousel, poster gallery |
| `404.html` | Shown for unknown addresses |
| `Logo/logoPro.webp` | The logo behind the top of the page |
| `images/site/` | Photos, video covers, icons, link preview (`share.jpg`) |
| `images/AboutImages/` | The posters in the gallery |
| `videos/hero-*.mp4` | The two short silent loops at the top of the page |
| `videos/1.mp4` to `4.mp4` | The full training videos |
| `fonts/`, `vendor/` | Inter, IBM Plex Mono and Font Awesome; GSAP, ScrollTrigger, SplitText and Lenis |

## Common changes

- **Poster gallery:** copy a `gallery-slide` button in `index.html` and set the image's real `width` and `height`.
- **Training video:** copy a slide in the video carousel and a `video-thumb` button below it. They are matched by order.
- **Icons:** the icon fonts hold only the icons in use. The class names are listed in `styles.css`; a new icon needs a new copy of the font.
- **Phone or email:** they appear in the header, the call-to-action, the footer and the structured data in the head of `index.html`.
