# Gaabho

A React fashion storefront that pairs Gaabho’s campaign films with a shoppable lookbook. Scroll down and the opening wordmark shrinks into the centre of the navigation bar. Scroll back up and it returns to the film.

![Still from the Gaabho orchard campaign](public/media/poster.webp)

## Quick start

Clone or download the repository, then open [index.html](index.html) in a browser. It launches the included [production build](dist/index.html). Keep the `dist` folder beside the launcher so the videos, fonts and photos load.

To preview the included build over HTTP, run these commands in the project root and open the URL printed by Vite.

```sh
npm ci
npm run preview
```

## Explore the collection

- **Campaign film** — Pause the background video, turn on sound or open the full film with playback controls.
- **Atelier** — Watch garment details alongside matching portraits. Select a chapter to jump to a look.
- **3D lookbook** — Drag through eight looks or use the previous and next controls. Select the featured look to see sizes and pricing.
- **Shop** — Search 34 pieces, filter by category, compare photos and save favourites. Choose a size to add a piece to the bag.

The wishlist and bag are stored in the current browser. Prices and availability come from a [catalog snapshot](src/products.json). Checkout passes the selected Shopify variant IDs and quantities to [Gaabho](https://gaabho.com/), where the store confirms current stock and pricing.

## Develop locally

Use Node.js 22.12 or later and npm. The project uses React 19, Vite, GSAP ScrollTrigger, Lenis, Three.js and Lucide React.

**Before running the development server or rebuilding**, replace the root `index.html` in your development copy with the Vite entry point below. The checked-in launcher redirects to `dist/index.html`. Building that launcher directly would copy its redirect into the production output and break the preview.

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#290713" />
    <title>Gaabho — The New Collection</title>
  </head>
  <body style="margin: 0; background: #250810">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

Install the locked dependencies and start Vite.

```sh
npm ci
npm run dev
```

To build and preview a production version, run these commands.

```sh
npm run build
npm run preview
```

For static hosting, publish the contents of `dist/`. The build uses relative asset paths so it can run under a GitHub Pages project URL.

## Project guide

| Path | What to edit |
| --- | --- |
| [src/main.jsx](src/main.jsx) | Navigation, search, product views, wishlist, bag and checkout |
| [src/Film.jsx](src/Film.jsx) | Wordmark motion, parallax, video chapters and 3D lookbook |
| [src/style.css](src/style.css) | Typography, colours, responsive layouts and reduced-motion styles |
| [src/products.json](src/products.json) | Product names, photos, prices, sizes and Shopify variant IDs |
| [src/textures/](src/textures/) | Lookbook images bundled for local playback |
| [public/media/](public/media/) | Campaign videos, photography, fonts and logo |
| [vite.config.js](vite.config.js) | Build settings and local file support |

When updating the catalog, keep product handles in sync with the featured pieces in `main.jsx` and the chapter and gallery lists in `Film.jsx`. Each size needs its own Shopify variant ID for checkout to select the correct item.
