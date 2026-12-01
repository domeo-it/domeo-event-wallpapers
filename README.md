# Domeo event wallpapers

A web app that makes lock screen wallpapers for the events where Domeo goes. Each wallpaper has the Domeo brand,
the event data and a QR code. The QR code gives the contact of the user as a vCard.

The app has no build step and no server code. GitHub Pages can publish it as it is.

## Use the app

1. Open the app on the phone.
2. Select the event and the phone model.
3. Select a layout ("Istituzionale", "Networking" or "Chiaro") and tap "Scarica".
4. Set the image as the lock screen wallpaper:
   - iPhone: tap "Salva immagine". In Photos, open the image and tap Share > "Usa come sfondo".
   - Android: open the image in the gallery and tap "Imposta come sfondo" > "Schermata di blocco".

The preview shows a lock screen clock. The clock is not in the PNG.

## Add an event

1. Open `js/config.js`.
2. Add one object to `DOMEO_EVENTS`. Use the event of `sinergie-2026` as an example.
3. Write the `headline` in 2 short lines at maximum.
4. Open the app and examine the 3 layouts before you publish.

To open an event directly, use the `event` parameter, for example `?event=sinergie-2026&phone=android`.

## Files

| Path                     | Content                                                                 |
| ------------------------ | ----------------------------------------------------------------------- |
| `index.html`             | The page.                                                               |
| `css/app.css`            | The style of the page.                                                  |
| `js/config.js`           | The profile of the user, the events and the phone sizes.                |
| `js/render.js`           | The layouts. Each layout draws one wallpaper on a canvas.               |
| `js/app.js`              | The controls, the previews and the download.                            |
| `js/brand-assets.js`     | The logos as data URIs. `tools/embed_assets.py` writes this file.        |
| `assets/brand/`          | The Domeo logos from the "Domeo Brand" design system.                    |

## Brand rules

The colours, the fonts and the logos come from the "Domeo Brand" design system:

- Colours: `blu-profondo` `#133168`, `blu-domeo` `#366FFF`, `blu-notte` `#1B2743`, `grigio-chiaro` `#F7F7F7`,
  `giallo-accento` `#FFC30F` (small details only).
- Font: Inter (Google Fonts).
- Do not redraw, stretch or recolour the logos.

## Run the app on your computer

The app loads the fonts and the QR code library from the internet. Start a local web server in the root folder:

```
python -m http.server 8765
```

Then open `http://localhost:8765`.

After you change a logo in `assets/brand/`, run `python tools/embed_assets.py`.
