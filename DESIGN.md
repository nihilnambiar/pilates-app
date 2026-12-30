# Vigour Pilates: public site design

Direction: **Paper kites**. Indian paper kites on open, flat colour. A kite holds tension on a string the way a body does on a spring, so type and kites stretch and settle.

Applies to every public page. The member (`/dashboard`) and staff (`/admin`) screens keep their own older theme. All styles live in `src/styles/site.css`, scoped under `.vp`.

## Colour
| Token | Value | Use |
|---|---|---|
| `--blue` | `#0b57d0` | Hero, trial section, links |
| `--ink` | `#081a4a` | Text, dark buttons, footer |
| `--rose` | `#c80a58` | Sections and selected states that carry white text |
| `--magenta` | `#f0146e` | Kite panels only; too light for small white text |
| `--marigold` | `#ffb300` | Main call to action, with ink text |
| `--orange` `--lime` `--sky` | `#ff5a1f` `#b5d334` `#dfe9ff` | Section and panel fills, with ink text |
| `--paper` | `#fff7fb` | Page background |

Sections are flat, full-width colour. White text only on blue, ink and rose.

## Type
- **Anybody** (`--display`): headings, weights 800 to 900. Its width axis (50 to 150%) is the brand's motion: headings widen on hover, scroll or pull.
- **Anek Latin**: everything else, 18px base. It includes the ₹ sign.

## Components
- `Kite`: four panels, spine, bow and tail. Children sit upright in front of the kite, whole; set `--ar` for photos that are not 4:5. `colors` runs top-left, top-right, bottom-right, bottom-left, tail.
- `SubPage` and `TryOne`: the shell and closing invitation for inner pages. Give each page its own `sky`.
- `.btn` with `btn-ink`, `btn-sun` or `btn-plain`; `.field`; `.sheet`; `.ticks`.

## Rules
- Never crop a photo or video in CSS. Frames take the shape of the picture.
- Kites may cross section edges but never sit over text people need to read.
- No small label above headings, no emoji as icons, no gradients behind text.
- Pages must be readable before JavaScript runs.
- With reduced motion, nothing sways, drags or animates in.
