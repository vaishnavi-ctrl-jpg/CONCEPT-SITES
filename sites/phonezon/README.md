[← Concept Sites](../../README.md)

# Phonezon · FLIP.EXE

![Type](https://img.shields.io/badge/Type-Concept%20store-ec4899)
![3D](https://img.shields.io/badge/3D-Three.js-8753d6)
![Graphics](https://img.shields.io/badge/Graphics-WebGL-087bbf)
![Language](https://img.shields.io/badge/Language-JavaScript-f4ce45)
![Input](https://img.shields.io/badge/Input-Touch%20%2B%20keyboard-9b4fb2)

A storefront for a fictional Y2K flip phone. The 3D model doubles as a playable demo. Flip it open at 2:17 AM in Tokyo and an unknown caller needs a ride. Your replies lead to one of four endings.

<p>
  <a href="preview/desktop.png"><img width="76%" src="preview/desktop.png" alt="Candy Pink storefront on desktop with the phone, finish selector, and shopping controls"></a>
  <a href="preview/mobile.png"><img width="22%" src="preview/mobile.png" alt="Lilac Frost storefront on mobile with the matching purple glow"></a>
</p>

## Run the storefront

From the repository root, start a local server with Python 3.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [Phonezon](http://127.0.0.1:8000/sites/phonezon/) in a browser. The site loads its scripts, fonts, and artwork locally. For static hosting, use this folder as the site root and keep `assets/` and `handset/` beside `index.html`.

## Try it

1. **Pick a finish.** Switch between Candy Pink, Lilac Frost, Ice Blue, and Pearl Silver. Watch the light behind the phone, the lettering, and the rest of the store change together.
2. **Inspect the phone.** Drag to turn it, pause the automatic rotation, or tap the cover to flip it open. With reduced motion enabled, it starts paused. Browsers without WebGL use still views and retain the playable story.
3. **Read the message.** Choose **Try demo**, then tap the new message. Choose a reply with the keys beneath the hinge and confirm with the heart. On a keyboard, use the arrow keys, Enter, and Backspace. Choose **Store** to return.
4. **Try checkout.** Use the heart in the header to save a color. Add different finishes to the bag, adjust quantities, and place a sample order.

The ₹12,999 price and hardware specifications are fictional. Checkout takes no payments and submits no orders. When browser storage is available, the selected finish, wishlist, bag, and story progress stay on the device.

## Take it offline

From the repository root, run the optional packager with Python 3.

```sh
python3 sites/phonezon/pack.py
```

Open `sites/phonezon/dist/Phonezon.html` directly in a browser, or share the generated `Phonezon-demo.zip`. Extract the ZIP before opening the HTML file. Both outputs include the game, artwork, fonts, and license notices.

## Source guide

| File | Purpose |
| --- | --- |
| [index.html](index.html) · [style.css](style.css) | Page content, layout, responsive styles, and lighting |
| [shop.js](shop.js) | Color palette, shopping controls, local storage, and communication with the phone |
| [handset/device.js](handset/device.js) | Three.js geometry, materials, hinge, charm, and automatic rotation |
| [handset/game.js](handset/game.js) | Phone apps, sound, dialogue, and story branches |
| [handset/layout.js](handset/layout.js) · [handset/input.js](handset/input.js) | Screen placement, touch targets, keyboard controls, and fallback views |
| [assets/](assets/) · [handset/](handset/) | Product renders, fonts, textures, and the bundled Three.js library |
| [pack.py](pack.py) | Optional single-file export using the Python standard library |

## Third-party credits

[Three.js](handset/three-license.txt) is distributed under the MIT license. The fonts [DM Sans](assets/dmsans-OFL.txt), [Archivo Black](assets/archivoblack-OFL.txt), [Caveat](assets/caveat-OFL.txt), and [VT323](handset/type-license.txt) are distributed under the SIL Open Font License 1.1.
