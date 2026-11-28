# Mohammed Fawas & Risha Parwin — Wedding Invitation

A lightweight, mobile-first wedding invitation made with plain HTML, CSS, and JavaScript. No build step or package dependencies are required. The script and body fonts load from Google Fonts with system fallbacks.

The opening pairs a soft sage watercolor-inspired palette with botanical details, script names, and a clean sans-serif body font. The visual treatment is original and keeps the supplied wedding card available as a download.

## Run locally

Open `index.html` in a browser, or serve this folder over HTTP for a deployment-like preview:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Change invitation details

Edit [`wedding-config.js`](./wedding-config.js). It contains the couple and family details, wedding date/time and timezone, venue and map links, route origins and line geometry, invitation and closing messages, optional music, theme colors, RSVP switch, and social-sharing settings.

- The supplied official invitation is saved as `assets/official-wedding-card.jpeg`. The invitation page's download button saves this original image; update `assets.officialCard` in the configuration if you replace it.
- The official card is retained for download, subtle floral corner details, and the Open Graph / Twitter preview. `assets/floral-edge.svg` provides a recolored botanical border, and `assets/botanical-wreath.svg` decorates the opening screen.
- Set `couple.groom.photo` and `couple.bride.photo` to image paths to replace the clearly marked portrait placeholders.
- The licensed wedding nasheed is stored at `assets/wedding-nasheed.mp3` and starts after the guest opens the invitation. The floating control fades playback in and out and remembers the guest's choice for the session. Replace the file and update `music.src` in the configuration to use a different licensed track.
- Set `rsvp.enabled` to `true` and provide `rsvp.url` to show the RSVP link.
- Set `social.siteUrl` to the final, public HTTPS address when deployed. This lets the page build canonical and absolute Open Graph image URLs; the static Open Graph tags in `index.html` should also be updated if the couple's names or invitation details are changed.
- The displayed weekday and date are derived from `wedding.date`; set `wedding.time` in 24-hour format and update `timeLabel` for display.

Couple photographs are not included, so the site keeps explicit editable photo placeholders rather than using stock or generated people. The QR destination currently redirects to Google Maps for Taj Convention Center near Chemmad; both the resolved map link and original QR URL are editable in the configuration. The route preview uses simplified OpenStreetMap driving routes from Parappanangadi, Kakkad near Chemmad, and Calicut; the buttons open live Google Maps directions.
