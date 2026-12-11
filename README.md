# Gaabho

A React fashion storefront that pairs Gaabho’s campaign films with a shoppable lookbook. Scroll down and the opening wordmark shrinks into the centre of the navigation bar. Scroll back up and it returns to the film.

![Still from the Gaabho orchard campaign](public/media/poster.webp)

## Quick start

Use Node.js 22.12 or later and npm. From the project root, install the locked dependencies and start the development server.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite.

## Explore the collection

- **Campaign film** — Pause the background video, turn on sound or open the full film with playback controls.
- **Atelier** — Watch garment details alongside matching portraits. Select a chapter to jump to a look.
- **3D lookbook** — Drag through eight looks or use the previous and next controls. Select the featured look to see sizes and pricing.
- **Shop** — Search 34 pieces, filter by category, compare photos and save favourites. Choose a size to add a piece to the bag.

The wishlist and bag are stored in the current browser. Prices and availability come from a [catalog snapshot](src/products.json). Checkout passes the selected Shopify variant IDs and quantities to [Gaabho](https://gaabho.com/), where the store confirms current stock and pricing.

## Build and deploy

React 19 and Vite power the storefront. GSAP ScrollTrigger, Lenis and Three.js drive the motion and gallery. Icons come from Lucide React.

To build and preview a production version, run these commands.

```sh
npm run build
npm run preview
```

On Vercel, use the **Vite** preset, the repository root, `npm run build` and the `dist` output directory. Vercel installs dependencies from the package files. Keep `node_modules/` and `dist/` out of Git so each deployment builds from source.

For a local preview without a server, open `dist/index.html` after building.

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
