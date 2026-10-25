# Home identity

Original geometric roof/doorway mark created for this product. This mark replaces
the former Material Icons home symbol in the app identity; navigation pictograms
retain their own licenses. Brand artwork is covered by the repository's proprietary
UNLICENSED terms. No third-party logo or downloaded graphic is used.

- `packages/editor-ui/public/brand/home-mark.svg`: transparent monochrome master.
- `packages/editor-ui/public/brand/home-icon.svg`: evergreen/ivory tile, header/favicon.
- `packages/editor-ui/public/brand/home-logo.svg`: outlined wordmark lockup.
- `build/home-logo.png`: transparent 960px lockup export.
- `packages/editor-ui/public/brand/home-app.png`: runtime Dock icon.
- `build/icon.svg`: 1024px macOS icon master with transparent outer margins.
- `build/icon.png` and `build/icon.icns`: generated native distribution assets.

Colours: evergreen #254738, warm ivory #F5F0E6. Keep the open doorway clear and
preserve the mark's proportions. The wordmark uses the app's Avenir Next display
family; the standalone SVG lockup outlines these letters for portability. Monochrome master is suitable for one-colour use.

Rebuild PNG with ImageMagick, then ICNS with macOS tools:

```sh
magick -background none -density 384 build/icon.svg -resize 1024x1024 build/icon.png
cp build/icon.png packages/editor-ui/public/brand/home-app.png
magick -background none -density 384 packages/editor-ui/public/brand/home-logo.svg -resize 960x build/home-logo.png
node tooling/distribution/icons.mjs
```

The committed PNG/ICNS make ImageMagick unnecessary for normal builds/packaging.
