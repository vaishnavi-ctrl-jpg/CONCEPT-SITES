# Concept Sites

A portfolio of interactive websites for fictional brands, designed and built by [Vaishnavi Kamthe](https://github.com/vaishnavi-ctrl-jpg).

Each project explores a task a customer would come to the site to complete. Select a preview to see the design, try the interactions, and find the source code.

## Project gallery

| Preview | Project | What you can try |
| :--- | :--- | :--- |
| [<img src="sites/phonezon/preview/desktop.png" width="340" alt="Phonezon storefront with a pink crystal flip phone">](sites/phonezon/) | **[Phonezon](sites/phonezon/)** <br> Consumer electronics | Customize a 3D flip phone, play a mystery on its keypad, and try a sample checkout. |
| [<img src="sites/cherry-fm/preview/desktop.webp" width="340" alt="Cherry FM café with a pink iced latte and a vinyl record">](sites/cherry-fm/) | **[Cherry FM](sites/cherry-fm/)** <br> Café &amp; records | Play a record, customize a drink, and choose a pickup time. |

## Explore locally

Run this command from the repository root with Python 3 installed.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the sites directory](http://127.0.0.1:8000/sites/) and choose a project. Each site has its own README with controls, setup instructions, and credits.

## How the collection grows

Each concept lives in its own folder under [`sites/`](sites/). To add a project, create `sites/<project-name>/` using lowercase words separated by hyphens. Keep its entry page, assets, and dependencies together so it can run independently.

Include a `README.md` with the project brief and instructions, add screenshots to `preview/`, and link the project in the gallery above. Keep generated builds and local settings out of version control.
