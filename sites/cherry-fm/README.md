[← Concept Sites](../../README.md)

# Cherry FM · Coffee on repeat

![Type](https://img.shields.io/badge/Type-Record%20caf%C3%A9-b80618)
![Audio](https://img.shields.io/badge/Audio-Web%20Audio%20API-8b132b)
![Language](https://img.shields.io/badge/Language-JavaScript-fbc535)
![Input](https://img.shields.io/badge/Input-Touch%20%2B%20keyboard-ff91ba)

Cherry FM is a fictional vinyl café in Pune. Visitors can put a record on, customize a Cherry Cloud latte and choose a pickup time while the music plays.

<p>
  <a href="preview/desktop.webp"><img width="76%" src="preview/desktop.webp" alt="Cherry FM with its pink and red lettering, the signature iced latte and a vinyl record"></a>
  <a href="preview/mobile.webp"><img width="22%" src="preview/mobile.webp" alt="Cherry FM with the headline, menu button and latte stacked on a phone"></a>
</p>

## Try it

Run this command from the repository root with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [Cherry FM](http://127.0.0.1:8000/sites/cherry-fm/). To host it separately, serve this folder with `index.html` as the entry point. The fonts, photos and scripts are local.

- **Play a record.** Tap the vinyl or the waveform in the header to start the radio. Use the floating player to switch between *Cherry Crush*, *Sugar, Twice* and *Closing Time*. The browser synthesizes all three loops on demand.
- **Order the signature drink.** Tap the glass, select a size and milk, then change the quantity. The total updates with your choices.
- **Explore the menu.** Filter the nine items by category or browse the whole selection. The bag survives a reload when local storage is available.
- **Choose pickup.** Select a slot in Pune local time and complete a practice order. You can review a receipt without entering personal or payment information.

The café, location, hours and prices are illustrative. This demo sends no orders and collects no payments.

## Offline demo

Run `python3 sites/cherry-fm/pack.py` from the repository root. Open `sites/cherry-fm/dist/Cherry-FM.html` in a browser or share the generated `Cherry-FM-demo.zip`. The packager uses the Python standard library.

## Source guide

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Page sections, accessible controls, radio player and order panel |
| [style.css](style.css) | Responsive composition, typography and reduced-motion styling |
| [shop.js](shop.js) | Menu, customization, bag, pickup times and receipts |
| [radio.js](radio.js) | Web Audio instruments, scores, scheduling and playback controls |
| [assets/](assets/) | Lettering, product imagery, café interior, fonts and licenses |
| [pack.py](pack.py) | Portable HTML and ZIP export |

## Credits

A concept site by Vaishnavi Kamthe. The artwork and café photography were generated for this project. [DM Sans](assets/dmsans-OFL.txt) and [Shrikhand](assets/shrikhand-OFL.txt) are included under the SIL Open Font License 1.1.
