# Home identity

Original artwork created for this product: an H drawn as a plan, two walls and between
them a wall with an open door. It replaced the courtyard mark of October 2026; the files
of that mark are listed below. Navigation pictograms retain their own licenses. The
repository's MIT license covers the source code. The Home name and this brand artwork are
reserved: do not use them to suggest that a fork or derived product is the official Home
app. No third-party logo or downloaded graphic is used.

- `packages/shell/editor-ui/src/bar/BrandMark.tsx`: the mark in the app, in the colour of
  the text.
- `packages/shell/editor-ui/public/brand/home-icon.svg`: favicon.
- `packages/shell/editor-ui/public/brand/home-app.png`: runtime Dock icon, a copy of
  `build/icon.png`.
- `build/icon.svg`: 1024px macOS icon master with transparent outer margins.
- `build/icon-small.svg`: the same for 16 and 32px, without a shadow. Its edges lie on
  whole pixels, like those of the favicon.
- `build/icon.png`, `build/icon-16.png`, `build/icon-32.png` and `build/icon.icns`:
  generated native distribution assets.
- `.github/readme/home-logo.svg` / `home-logo-dark.svg`: the mark and "Home" outlined from
  National Park Bold (SIL OFL 1.1).

Colours: table #C5C9C6, ink #1A201F and foam #62B5EA, as in the light theme of the app.
Keep the proportions and the open door intact.

Rebuild the PNG files with ImageMagick, then the ICNS with macOS tools:

```sh
magick -background none -density 384 build/icon.svg -resize 1024x1024 build/icon.png
for size in 16 32; do
  magick -background none -density 1536 build/icon-small.svg -filter box \
    -resize ${size}x${size} build/icon-$size.png
done
cp build/icon.png packages/shell/editor-ui/public/brand/home-app.png
node tooling/distribution/icons.mjs
```

The committed PNG/ICNS make ImageMagick unnecessary for normal builds/packaging. Draw in
plain coordinates: ImageMagick makes corners out of a curve in a scaled group.

## The courtyard mark

Kept from October 2026; nothing in the app uses these files: `home-mark.svg`,
`home-wordmark.svg` and `home-logo.svg` in `packages/shell/editor-ui/public/brand`,
`build/home-logo.png` and `build/home-identity.svg` / `.png`. Two facing courtyard walls
and their passage form an H, in clay #AE654A, limestone #FFF5E5 and charcoal #292822, with
outlined Baskerville letters.

References informed typographic restraint and material warmth, not logo geometry:
[Norm Architects](https://normcph.com/),
[The Modern House](https://themodernhouse.com/), and
[Goodside / Follow Architecture](https://www.goodside.studio/work/follow).
No reference artwork is redistributed in the application.
