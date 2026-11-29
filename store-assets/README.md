# Store assets

`bun run assets` creates the upload-ready 128×128 store icon, the 440×280 promotional tile, and packaged extension icons from the original SVG artwork in `assets/`.

The art is one picture at three sizes: a leaderboard bar chart in the site's own series colors, under a crescent moon.

- `assets/icon.svg` draws the 48px and 128px icons.
- `assets/icon-small.svg` redraws the picture on a 16px grid for the 16px and 32px icons, so its bars land on whole pixels.
- `assets/promo-tile.svg` draws the promotional tile. Its lettering is Newsreader (SIL Open Font License 1.1), Light at optical size 72 for "Dark Mode" and Regular for the second line, converted to outlines so the tile renders the same on machines without the typeface. To change the wording, set the new text in Newsreader and replace the two outline paths.

The release command uploads only the package. The store icon and the promotional tile are uploaded by hand on the developer dashboard's Store listing tab.

`bun run test:e2e` captures five current 1280×800 screenshots from the live site with the real packaged extension loaded. Review every screenshot before submission; they intentionally are not frozen test baselines because Artificial Analysis data changes frequently.
