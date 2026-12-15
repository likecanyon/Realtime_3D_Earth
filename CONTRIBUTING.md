# Contributing

Bug reports, documentation improvements and focused pull requests are welcome. For a large API or rendering change, [open an issue](https://github.com/likecanyon/Realtime_3D_Earth/issues) to discuss the use case and compatibility first.

## Run the demo locally

Fork the project, clone your fork and start a static server in the repository root.

```sh
git switch -c improve-globe
python -m http.server 8000 --bind 127.0.0.1
```

Open [the demo](http://127.0.0.1:8000/). No build step or package installation is required.

## Check your changes

Use Node.js 22 or later to run the solar and configuration tests.

```sh
node --test tests/*.test.js
```

For changes to rendering, controls or the demo, keep the local server running. Install Playwright as a temporary development tool and run the browser suites from a second terminal.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
npm run test:browser
```

Set `BASE_URL` to the complete site URL, including a project subdirectory if present. The default is `http://localhost:8000/`. Set `CHROME_PATH` to use an existing Chromium-based browser executable. The demo test exercises the copy button and reads the clipboard in headless Chromium. On HTTPS it loads the generated snippets on a separate origin.

Before submitting a visual change, check a narrow phone layout and a wide desktop view. Try dragging, pinching, keyboard navigation, reduced motion and zooming past the viewport. Include a screenshot and browser details in the pull request. For shader changes, compare a fixed UTC time with the same camera position before and after.

## Keep the library portable

- Keep runtime code in `src/` dependency-free. Site-specific controls, typography and stars belong in `demo/`.
- Preserve the distinction between UTC solar time and camera rotation. Use milliseconds for time and degrees for public angles.
- Include a regression test for a bug fix when possible. Document public options, defaults and changes in the README.
- Update [CREDITS.md](CREDITS.md) with the source and reuse terms of any new media. Only submit code and assets you can share.
- Keep changes focused, describe how you tested them and target `main` in your pull request.

## Windows wallpaper

Preview the [clean wallpaper](http://127.0.0.1:8000/wallpaper/) through the same static server. Add `?longitude=151.2093&latitude=-33.8688&speed=6` to test rotation from a custom view. After editing the library, maps, coordinate parser, star field, thumbnail or wallpaper files, rebuild and commit the offline archive.

```sh
python tools/package_wallpaper.py
python -m zipfile -t downloads/Realtime-3D-Earth-Lively.zip
```

The ZIP places `LivelyInfo.json`, `LivelyProperties.json` and `index.html` at its root. Lively's WebView2 player serves the modules and textures from a local virtual host. To test the archive on Windows, import it in Lively and check the [customization controls](https://github.com/lively-community/lively/wiki/Web-Guide-IV-%3A-Interaction), including pause, resume and resetting speed to zero.

## Publishing

The project uses GitHub Pages with **Deploy from a branch**, branch `main`, folder `/ (root)`. A push to `main` triggers deployment. The `.nojekyll` file keeps the site static. Keep page links relative and resolve library assets from `import.meta.url`. If you deploy a fork, update the hosted module URL in `demo/embed.js`, the sharing image URL in `index.html` and the documentation for your domain.
