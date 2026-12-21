[← Concept Sites](../../README.md)

# Mori · Matcha, slowly.

![Type](https://img.shields.io/badge/Type-Matcha%20bar-254618)
![3D](https://img.shields.io/badge/3D-Three.js-729732)
![Graphics](https://img.shields.io/badge/Graphics-WebGL-38615B)
![Language](https://img.shields.io/badge/Language-JavaScript-FFC443)
![Input](https://img.shields.io/badge/Input-Touch%20%2B%20keyboard-E99983)

A fictional Pune matcha bar. Follow the tea from a stone mill in Uji to your glass, spin a latte, and put together a pickup order.

**[Open Mori in browser](https://vaishnavi-ctrl-jpg.github.io/CONCEPT-SITES/sites/mori/)**

<p>
  <a href="https://vaishnavi-ctrl-jpg.github.io/CONCEPT-SITES/sites/mori/"><img width="76%" src="preview/desktop.webp" alt="Mori home page with a fresh pour of iced matcha in the café"></a>
  <a href="https://vaishnavi-ctrl-jpg.github.io/CONCEPT-SITES/sites/mori/#strawberry-matcha"><img width="22%" src="preview/mobile.webp" alt="Strawberry matcha customizer with size, milk and sweetness options"></a>
</p>

## Try it

- Scroll through [Our matcha](https://vaishnavi-ctrl-jpg.github.io/CONCEPT-SITES/sites/mori/#matcha) or choose **Grind**, **Whisk** and **Pour**. Drag the glass horizontally to turn it. On a keyboard, focus the glass and use the arrow keys. Home resets the angle.
- Swipe through [the menu](https://vaishnavi-ctrl-jpg.github.io/CONCEPT-SITES/sites/mori/#menu), use its arrows, or tap the smiling leaf for a surprise pick.
- Pick a drink and choose its size, milk where available, and sweetness. Both bakes can be added by quantity.
- Review the bag, change quantities, and choose a pickup time in Pune. Checkout creates a sample receipt on your device.

The café, address, menu, prices and hours are illustrative. No payments or orders are transmitted. The bag persists when local storage is available. The site respects reduced motion preferences and falls back to product images if WebGL is unavailable.

## Offline demo

Run `python3 sites/mori/pack.py` at the repository root to create `sites/mori/dist/Mori.html` and `Mori-demo.zip`. The stand-alone HTML contains the assets, scripts and license notices. Extract the ZIP before opening its HTML file.

## Source guide

| File | Purpose |
| --- | --- |
| [index.html](index.html) · [style.css](style.css) | Responsive layout, paper edges, product layers and motion |
| [mori.js](mori.js) | Menu, scroll progression, carousel and touch controls |
| [glass.js](glass.js) | Tapered 3D glass, UV mapping, highlights, drag physics and fallback |
| [order.js](order.js) | Customizations, bag storage, pickup slots and practice checkout |
| [assets/](assets/) | Local lettering, café artwork, drink textures, typefaces and Three.js |
| [pack.py](pack.py) | Optional portable export using the Python standard library |

## Credits

Concept site by Vaishnavi Kamthe. The artwork and food photography were generated for this concept. [Three.js](assets/three-license.txt) uses the MIT license. [DM Sans](assets/dmsans-OFL.txt), [Caprasimo](assets/Caprasimo-OFL.txt) and [Shrikhand](assets/shrikhand-OFL.txt) use the SIL Open Font License 1.1.
