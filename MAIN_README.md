# Cal Poly Pomona Biomedical Design — website

Static website for GitHub Pages. No npm, framework, backend, API key, build command, or paid animation service is required. The existing design, Playfair headings, square frames, DNA, floating particles and original fades are retained. Project focus panels expand independently.

## 1. Publish to the existing repository

1. Extract this ZIP on your computer. Open the extracted folder; index.html must be directly inside it.
2. Back up your current repository and any photos you already uploaded (do not delete your asset files).
3. In GitHub, open the repository's Code tab, then Add file > Upload files. Upload the extracted files and the assets folder, not the ZIP itself. Replace the old index.html and style.css if prompted; keep the new scripts alongside them at the repository root.
4. Commit with a useful message such as "Organize website files for officer handoff".
5. In Settings > Pages, use the existing publishing branch (main) and folder (/ root). Wait for deployment and open the published URL from the Pages settings.
6. Check the homepage, project panels, image viewer, phone layout and contact link.

## 2. Work locally first

Open the extracted folder in VS Code. With Live Server, right-click index.html and choose Open with Live Server. For developers, `python -m http.server 8000` in this folder is an alternative, then open http://localhost:8000. No install or build step is necessary.

## 3. What to edit

| File | Purpose |
|---|---|
| content.js | Routine editable wording, project descriptions, officer names/roles, event titles, sponsor support list and myBAR/contact link |
| assets/ | Real photographs, logos, posters and graphics |
| assets/README.md | All 20 image filenames, mapped to their purpose |
| index.html | Section structure, static fallback text, image paths/alt text, navigation and extra content |
| style.css | Design: colors, fonts, spacing, buttons, square frames, responsive layout |
| site.js | Essential navigation, text bindings, image loading and image viewer |
| animations.js | Optional DNA, particles, cinematic fades, hover motion, motion control and chapter navigation |
| .nojekyll | Serves the site as static files without processing |

### Update text without touching layout

Open content.js. Change only text values in double quotes. Keep the keys, braces and commas. For example, change "officer1.nameAndRole" from "Name · Role" to the new officer's name and position, or edit "project2.focus". Contact link accepts HTTPS, HTTP, mailto or same-page anchor URLs. The contact link is currently the generic myBAR homepage; replace it with the official club page once available.

The page contains the existing text as a static fallback. If you make a major content revision, update matching fallback text in index.html as well. To add or remove cards, edit the markup in index.html and add/remove its matching content.js entries. Avoid changing existing IDs and class names unless you also check CSS and scripts. Never add private student contact details or credentials.

### Update photos

Use the exact names in assets/README.md. No existing photos are bundled; retain any photos already on GitHub. Replace a file with the new image of the same name to update it without editing code. For new filenames update index.html's data-image and placeholder filename, plus the image's data-alt.

### Update the design

The main color and font variables are at the beginning of style.css. Several section-specific accent colors also appear in the stylesheet. The Google Fonts link in index.html loads Playfair Display, with local serif fallbacks if it is unavailable. Change both the font link and CSS variables if switching to another web font.

### Manage animations (optional)

Open animations.js and change only SETTINGS near the top:
- enabled: false turns off the optional motion layer.
- dna / particles: false removes the corresponding canvas effect.
- fades: false turns off the entrance effects without removing canvas motion.
- pointerMotion: false turns off pointer tracking and tilt logic.
- clickRipples: false removes background-click ripples.
- speed, intensity and cursorResponse adjust the procedural graphics.
- helixSamples controls the minimum sampling density for the helix; leave alone unless testing performance.

The default values reproduce the current site's visual effects. A footer Motion button and system reduced-motion preference are also supported. Basic navigation, image loading and project disclosure controls do not depend on animations.js. The animation code is procedural and requires no third-party graphics library. The DNA is an illustrative model, not an atomic simulation.

## 4. Officer handoff and review checklist

- Keep the repository under a club-controlled GitHub organization when possible. Invite appropriate current officers through their own accounts; avoid sharing passwords. Arrange at least two trusted administrators and review access when terms change.
- Give the next website maintainer the repository link, published URL, and this guide.
- Preview each change locally before committing. Test a small phone viewport, keyboard navigation, the three independent project buttons, missing-image placeholders, real photo viewer, all links, and the motion switch.
- Check that the published contact link, sponsor names, and membership information are accurate; confirm the financial-contribution wording reflects the club's actual account status before public launch.
- Keep text readable when animations are off; don't require motion to find information.
- Use descriptive commits. If a change breaks the site, review repository history and revert the problematic commit or restore the known-good files. Do not force-push or delete the repository to undo a change.
- Keep confidential information, personal details, passwords, and unreleased sponsor material out of this public repository.

## Verification of this package

The original single-page content and default design rules were retained and the JavaScript was split by responsibility. Static syntax, paths, content bindings and ZIP integrity were checked. Preview in Live Server and test the published site before announcing it; a live browser comparison was not performed for this package.
