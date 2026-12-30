# Home identity

Original courtyard/H floor-plan mark created for this product. This mark replaces
the former Material Icons home symbol in the app identity; navigation pictograms
retain their own licenses. The repository's MIT license covers the source code. The
Home name and this brand artwork are reserved: do not use them to suggest that a fork
or derived product is the official Home app. No third-party logo or downloaded graphic
is used.

- `packages/shell/editor-ui/public/brand/home-mark.svg`: transparent monochrome master.
- `packages/shell/editor-ui/public/brand/home-icon.svg`: clay/limestone tile, header/favicon.
- `packages/shell/editor-ui/public/brand/home-wordmark.svg`: standalone outlined lettering.
- `packages/shell/editor-ui/public/brand/home-logo.svg`: outlined wordmark lockup.
- `build/home-logo.png`: transparent 960px lockup export.
- `.github/readme/home-logo.svg` / `home-logo-dark.svg`: the mark of the app bar, an H drawn
  as a plan with a door, and "Home" outlined from National Park Bold (SIL OFL 1.1).
- `build/home-identity.svg` / `.png`: presentation sheet and small-size study.
- `packages/shell/editor-ui/public/brand/home-app.png`: runtime Dock icon.
- `build/icon.svg`: 1024px macOS icon master with transparent outer margins.
- `build/icon.png` and `build/icon.icns`: generated native distribution assets.

Colours: clay #AE654A, limestone #FFF5E5, charcoal #292822. Two facing courtyard
walls and their connecting passage form an H. Keep openings and proportions intact.
The wordmark uses outlined Baskerville letters with optical spacing; both the
header and standalone lockup render the same vector artwork. No font is bundled
or fetched. The monochrome master works without colour.

References informed typographic restraint and material warmth, not logo geometry:
[Norm Architects](https://normcph.com/),
[The Modern House](https://themodernhouse.com/), and
[Goodside / Follow Architecture](https://www.goodside.studio/work/follow).
No reference artwork is redistributed in the application.

Rebuild PNG with ImageMagick, then ICNS with macOS tools:

```sh
magick -background none -density 384 build/icon.svg -resize 1024x1024 build/icon.png
cp build/icon.png packages/shell/editor-ui/public/brand/home-app.png
magick -background none -density 384 packages/shell/editor-ui/public/brand/home-logo.svg -resize 960x build/home-logo.png
node tooling/distribution/icons.mjs
```

The committed PNG/ICNS make ImageMagick unnecessary for normal builds/packaging.
