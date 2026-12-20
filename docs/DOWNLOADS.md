# ColossusKit UI downloads

The [ColossusKit UI v1.0.0 release](https://github.com/brajesh31-dev/colossuskit-ui/releases/tag/v1.0.0) contains all 31 controls. It keeps the artwork and interactions and uses a newly synthesized soundtrack. The live gallery continues to use its original sound.

## Install from GitHub Packages

Sign in to the GitHub Packages registry before running:

```sh
npm i @brajesh31-dev/colossuskit-ui --registry=https://npm.pkg.github.com
npm i @brajesh31-dev/colossus-ticket-punch --registry=https://npm.pkg.github.com
```

Use the first package for all 31 controls, or replace `ticket-punch` with any component’s folder name. Append `@1.0.0` to pin a package version. In a bundler:

```js
import '@brajesh31-dev/colossus-ticket-punch';
// Registers <kaiju-ticket-punch>.
```

Public npm is separate: staged versions are not installable there until the owner approves them. The GitHub release tarballs are downloadable without waiting for npm approval.

## Install with shadcn

The gallery's Copy install buttons use the pinned replacement-audio registry. For example:

```sh
npx shadcn add https://cdn.jsdelivr.net/gh/brajesh31-dev/colossuskit-ui@v1.0.0/r/ticket-punch.json
```

The pinned registry entries for [Password](https://gcore.jsdelivr.net/gh/brajesh31-dev/colossuskit-ui@v1.0.0/r/password.json) and [Send](https://gcore.jsdelivr.net/gh/brajesh31-dev/colossuskit-ui@v1.0.0/r/send.json) use a jsDelivr mirror.

## Use without a build step

```html
<script defer src="https://cdn.jsdelivr.net/gh/brajesh31-dev/colossuskit-ui@v1.0.0/ticket-punch/ticket-punch.js"></script>
<kaiju-ticket-punch></kaiju-ticket-punch>
```

- [Pinned registry](https://cdn.jsdelivr.net/gh/brajesh31-dev/colossuskit-ui@v1.0.0/registry.json)
- [Ticket Punch registry entry](https://cdn.jsdelivr.net/gh/brajesh31-dev/colossuskit-ui@v1.0.0/r/ticket-punch.json)
- [Checksums](https://github.com/brajesh31-dev/colossuskit-ui/releases/download/v1.0.0/SHA256SUMS)
- [Companion choreography](CHOREOGRAPHY.md)

If the CDN refuses a large file, use the source ZIP. It includes the same single-file controls, gallery and standalone pages. To try the replacement-audio gallery offline, unpack it, run `python3 -m http.server 8000` in its top directory, and open `http://localhost:8000/gallery/`.

Audio credits and the notices for embedded fonts are included in the packages and source ZIP.
