# RVA 3D Museum

An online arts exhibition for GEC 22.4 — Reading Visual Arts, by BS-Meteorology-4.

## Run locally

Install Python 3. On Windows, double-click `Launch_Museum.cmd`, or run this from the repository root:

```sh
python Launch_Museum.py
```

The launcher opens the museum in your browser. Keep the terminal open; press Ctrl+C to stop.
No Python packages or JavaScript build tools are required.

For a fixed address, you can also run:

```sh
python -m http.server 8000 --bind 127.0.0.1 --directory site
```

Then visit http://127.0.0.1:8000. Serve the website over HTTP instead of opening `index.html` directly.

## Folder layout

```text
site/                    Website files; deploy this folder
  index.html             Page structure and startup screen
  rooms/                 One editable module per room (exhibits, colors, furniture)
  museum-config.js       Museum title and shared NPC dialogue
  museum.js              Shared movement, rendering, lobby, and interactions
  museum.css             Styles
  artworks/              Exhibition images and PDFs
  audio/                 Music and dialogue
  vendor/                Bundled Three.js and its license
notebooks/               Original export notebook, kept for reference
Launch_Museum.py         Portable local web server and browser launcher
Launch_Museum.cmd        Windows launcher
archive/                 Original ZIP, cache, and machine-specific settings (Git ignored)
```

Edit the files in `site/` for normal website development. The original notebook contains
paths and export settings from its author's computer and needs adjustment before rerunning.
It is not required to run or edit this website.

## Branches

- `main`: stable project version.
- `johan`: your working branch.

Switch branches with `git switch main` or `git switch johan`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for the room-to-file list, examples, and
the collaboration workflow. Everyone should start room work from the same version
of this folder structure.

## Check your edits

With Node.js 22 or newer installed, run `npm run check`. No `npm install` is needed.
This checks the shared entry point's syntax, room imports, exhibit asset paths,
room settings, and furniture callbacks. Also open the museum and visit your room
to check the appearance and interactions.

## Deployment

Publish the contents of `site/` to a static web host. If the host accepts ZIP uploads,
zip the contents of `site/` so that `index.html` is at the ZIP root. The original ZIP
in `archive/` is a historical export and will not reflect subsequent edits.
