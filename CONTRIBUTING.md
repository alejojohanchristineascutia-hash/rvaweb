# Editing a room together

Each room has its own file. Change your assigned room's file and its artwork assets
on your own branch, then open a pull request into `main`.

| Room | File | Artwork folder |
| --- | --- | --- |
| Artworks | `site/rooms/artworks.js` | `site/artworks/01 Artworks/` |
| CMM Plots | `site/rooms/cmm-plots.js` | `site/artworks/02 CMM Plots/` |
| Newsletter | `site/rooms/newsletter.js` | `site/artworks/03 Newsletter/` |
| Photography | `site/rooms/photography.js` | `site/artworks/04 Photography/` |
| Poster | `site/rooms/poster.js` | `site/artworks/05 Poster/` |
| RS Maps | `site/rooms/rs-maps.js` | `site/artworks/06 RS Maps/` |
| TropMet Post | `site/rooms/tropmet-post.js` | `site/artworks/07 TropMet Post/` |

## What to change in your room file

- `name`: the room's displayed name. Keep `id` unchanged.
- `items`: exhibit titles, image paths, proportions, and optional PDF or newsletter spread paths.
- `look`: wall, panel, trim, and light colors, plus spacing between side exhibits.
- `furnish(...)`: room furniture built using helpers supplied by the engine.
- `placement`: floor, side, doorway position, and display layout. Coordinate placement changes
  with the team because rooms share the building and doorways must not overlap.

For example, an exhibit in the Photography room looks like this:

```js
{
  title: "My new photo",
  folder: "Photography",
  aspect: 1.5,
  url: "./artworks/04%20Photography/my-photo.png"
}
```

Put the image in `site/artworks/04 Photography/`. Paths are relative to `site/`,
even though the room module lives in `site/rooms/`. `aspect` is image width divided
by height. Use URL encoding for spaces and special characters in filenames.
The first item is the large back-wall exhibit. Remaining items fill the room's
side displays, with extra display boards in the Poster room.

Colors use hexadecimal numbers such as `wall: 0x304f67`. Keep `spacing` positive;
large spacing or extra furniture can cause visual overlap, so visit the room after editing.

## Furniture helpers

Add the helpers you need to your `furnish` function's destructured parameter list.
Positions use local room coordinates: x is left/right, y is height, and z is negative
toward the back wall. `depth` is the room length and `width` its width.

| Helper | Arguments |
| --- | --- |
| `galleryBench` | `(x, z, span, rotation = 0)`; includes collision |
| `floorMat` | `(width, depth, x, z, color)` |
| `displayTable` | `(x, z, width, depth, topHeight, style)`; returns a group and includes collision; optional style is `"cabinet"` |
| `box` | `(width, height, depth, x, y, z, color, parent)`; parent defaults to this room |
| `markFixture` | `(x, z, width, depth)`; add collision for a custom floor object |
| `woodBookshelf` | `(x, z)`; includes collision |
| `brassReadingLamp` | `(x, z, baseHeight)` |
| `horizontalExhibit` | `(item, x, z, height, width, depth, tilt, url = item.url)`; interactive image |
| `cylinder` | `(topRadius, bottomRadius, height, color, parent = room)` |
| `sphere` | `(radius, x, y, z, color)`; adds a sphere to the room |
| `cone` | `(radius, height, x, y, z, color, segments = 8)`; adds a cone to the room |
| `furnitureText` | `(text, width, height, x, y, z, rotationY = 0, fontSize = 34)`; wrapped text panel |
| `readingLight` | `(color, x, y, z, intensity = 1, distance = 3)`; adds a point light to the room |

The callback also receives `room`, `hero` (first exhibit, possibly undefined),
`look`, and the shared wood color `walnut`. Check `hero` before using it if a room
might be empty. Keep furniture out of the entrance and walking lanes.

## Shared files

Coordinate edits to `site/museum.js` (engine, lobby, campus, common exhibit displays),
`site/museum.css` (global styles), `site/index.html` (page structure), and
`site/museum-config.js` (museum title and dialogue). Room-only edits normally do
not need these files. `site/rooms/index.js` registers rooms in navigation order;
leave it alone when editing an existing room.

Do not regenerate the site from the original notebook: it contains the old export
layout and could overwrite the collaborative files.

## Branch workflow

First, merge this folder restructuring into `main` before the team starts room work.
Then each teammate can create their own branch from the updated `main`:

```sh
git switch main
git pull --ff-only origin main
git switch -c teammate-photography
```

For the existing `johan` branch, use `git switch johan`. To bring in newer main changes,
commit your work first, then run `git fetch origin` and `git merge origin/main`.

After editing, run `npm run check`, open the site using `python Launch_Museum.py`,
and visit your room. Review and stage only the intended files, for example:

```sh
git diff
git add site/rooms/photography.js "site/artworks/04 Photography/"
git commit -m "Update photography room"
git push -u origin HEAD
```

Open a pull request from your branch into `main`. Different room files usually merge
automatically. Edits to the same lines, or the same image file, can still conflict.
Even a clean merge can cause visual issues, so check the museum after merging.
