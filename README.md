# voxel-portfolio

A portfolio you walk through. Every building is something I built.

It is open source: change one file and it becomes yours.

**[eklavya2201.github.io](https://eklavya2201.github.io)** · [plain version](https://eklavya2201.github.io/resume)

![The home island](public/og.png)

Scroll, use the arrow keys, or press `/` for a terminal. There is one gold block on every island.

## Run it

```bash
npm install
npm run dev
```

## Make it yours

1. Fork this repo.
2. Edit `src/data.js`: your name, your links, your islands and the stories on them.
3. Change the title, description and web addresses in `index.html` and `resume.html`. Run `node shot.mjs` to redraw the share image.
4. Deploy it. On Vercel, import the repo and keep the defaults.

A new story gets a house and a place to stand automatically. To draw your own building, add a function with the story's `id` to `src/buildings.js`. Most are 3 to 8 lines:

```js
sheldon: B(v => { // a vault
  v.box(-6, 0, -4, 12, 11, 8, '#8c949b'); // x, y, z, width, height, depth, colour
  v.lit(5, 8, 4, 1, 1, 1, '#66d17a');     // a block that glows at night
}),
```

Please swap my work and links for yours. A link back is nice, not required.

## Contribute

New buildings, trees and small surprises are the easiest way in. Look for [good first issues](https://github.com/eklavya2201/voxel-portfolio/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22), and see [CONTRIBUTING.md](CONTRIBUTING.md).

## Where things are

- `src/data.js`: all the text. The 3D site and the plain page both read from it.
- `src/buildings.js`: every building, drawn in code with a tiny voxel canvas (`src/vox.js`). No model files.
- `src/world.js`: islands, bridges, trees, the walking character and the drone.
- `src/main.js`: camera, input, stories, terminal.
- `shot.mjs`: browser checks at desktop and phone sizes. Needs Chrome: `npm run build && npx vite preview --port 4180`, then `node shot.mjs`.

Built with Three.js and Vite. MIT licence.
