# ProForm KS

The website of ProForm KS, a sports performance centre in Prishtina: one page, in Albanian, at [www.proformks.com](https://www.proformks.com/).

Plain HTML, CSS and JavaScript with no build step. To work on it, serve the folder (`python3 -m http.server`) and open it in a browser.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | All the content |
| `styles.css` | All the styles; colours and spacing are variables at the top |
| `script.js` | Menu, scroll motion, video player, poster gallery, contact form |
| `404.html` | Shown for unknown addresses |
| `images/site/` | Photos, video covers, logo, icons, link preview (`share.jpg`) |
| `images/AboutImages/` | The posters in the gallery |
| `videos/hero-*.mp4` | The three short silent loops at the top of the page |
| `videos/1.mp4` to `4.mp4` | The full training clips; they load only when opened |
| `fonts/`, `vendor/` | Barlow fonts; GSAP, ScrollTrigger, SplitText and Lenis |

## Common changes

- **Poster gallery:** copy a `gallery-slide` button in `index.html` and set the image's real `width` and `height`. The counter updates itself.
- **Training clip:** copy an `<li>` in the `clips` list. The link points to the MP4, and its `data-` attributes hold the text shown beside the video.
- **Phone or email:** they appear in the header, the contact section, the structured data in `index.html`, and `initForm` in `script.js`.

## Good to know

- The contact form has no server. It opens the visitor's email app with the message filled in.
- Without JavaScript, or for visitors who prefer reduced motion, the page shows everything without animation. Hero videos are also skipped in data-saving mode.
