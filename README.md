# Birthing Jus+ Shop · deck

Static HTML deck (1280×832 stage), rebuilt 1:1 from the Figma "Portfolio Deck" page.

- Edit a slide in `slides/NN.html`, then run `python3 build.py` to regenerate `index.html`.
- `style.css` / `app.js` come from the bhavya-deck template (tokens, chrome, keyboard/touch engine).
- Images in `img/` are 1x renders from Figma.
- `tools/` holds the helper scripts used to make the renders.

## Motion layer
`motion.js` + `motion.css` sit on top of the template engine (they watch which slide is active):
- **Shared elements:** identical text/images on neighbouring slides stay put or glide; the rest exits/enters (slides 4→5, 18–20, 22–25, 28–29, 33–42).
- **Launch:** slide 33 opens from the app icon on 32 (`data-launch`).
- **Chapters:** `data-chapter` on a slide starts a chapter (progress segments, page wipe).
- **The call (7, 12):** active-speaker border + typing dots (`data-seq="meet"`).
- **Counters:** `data-count="0.1>0.5"`. **Skeletons/unmasks:** `data-skel`, `data-rv` on images.
- **Preloader** warms the first slides, then the rest in idle time. Honours `prefers-reduced-motion`.
Markup hooks were added by `tools/motion_markup.py` (already applied).

### Motion budget (audited)
Every transition settles in ~0.6–1.0s. Rules: shared-element glides only where text/images repeat; one chapter wipe per act (Direction, Foundation, Pre-Launch, Validation, Deliver & Launch); skeleton only on the first app screen after launch; the call sequence is skippable (press next once to finish it).

**Slots (14–16):** `data-slot` = same place, new content (numeral digits roll, title words swap, body swaps); `data-morph` = one image becomes the next; `data-fly` = enters/leaves along a vector.

**Video (slide 2):** media/maxxsaver-card.mp4 (cropped to the bottom sheet, 1.1 MB) plays inside a CSS iPhone mock; it plays only while the slide is showing and restarts on arrival.
