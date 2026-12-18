# Local Pixel Works

Open `public/index.html` to preview the site. No build step or package install is required.

## Replace the three portfolio pictures

Save your screenshots as PNGs over the files in `public/assets/images/projects/`.

| Card | File |
| --- | --- |
| Ember & Oak | restaurant.png |
| Fieldday | market.png |
| Butterfold | bakery.png |

Each PNG fills the whole card above the category label. The current ratio is 1060 × 950. For wide screenshots, change the `.cover` aspect ratio to `16 / 9` in `public/assets/css/interactions.css`. The default crop starts at the top center.

## Where to edit

- `public/index.html` contains the agency copy, portfolio links, packages, FAQ and quote form.
- `public/demos/` contains the three business pages. Each one can be opened directly.
- `public/assets/css/home.css` controls the homepage layout.
- `public/assets/css/interactions.css` controls transitions, portfolio thumbnails and form styles.
- `public/assets/css/demos.css` contains the shared demo styles and sections for each business.
- `public/assets/data/` contains one product list per demo. Category names match filter buttons in the HTML. Photo numbers 0 through 8 refer to the three rows of `public/assets/images/demo-photos.png`, starting at the top left.
- `public/assets/js/` contains the storefront illustration, inquiry handling and demo interactions.
- `server.cjs` serves the public folder and handles quote requests.

## Email

See EMAIL-SETUP.txt for server configuration. Start the server from this folder with `node server.cjs`. Direct file previews and servers without a sending key create email drafts. Never place a key in public files.
