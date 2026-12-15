# Credits

## Earth imagery

The globe uses three NASA Earth Observatory composites. The original homepage
prepared each map as a 2048 × 1024 WebP file. This project reuses those files
unchanged.

| File | Source and contributors |
| --- | --- |
| [day.webp](assets/day.webp) | [Blue Marble Next Generation, August 2004](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/), with topography and bathymetry. [Produced by Reto Stöckli](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/), NASA Earth Observatory, Goddard Space Flight Center. |
| [night.webp](assets/night.webp) | [Black Marble 2016](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/), from Suomi NPP VIIRS observations. [Miguel Román and Joshua Stevens](https://science.nasa.gov/svs/black-marble-2016/) contributed the science and image processing, respectively. |
| [clouds.webp](assets/clouds.webp) | [Blue Marble 2002](https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/), [cloud mosaic](https://assets.science.nasa.gov/content/dam/science/esd/eo/content-feature/bluemarble/images/cloud_combined_2048.tif). Imagery by Reto Stöckli with enhancements by Robert Simmon, NASA Goddard Space Flight Center. |

The shader combines the maps, adjusts color and brightness, and adds atmospheric
glow. The [fallback image](assets/poster.webp) is a 640 × 640 still from the
homepage globe. The Sun's position follows UTC. The maps show historical cloud
cover and city lights.

When reusing these images or a rendering that includes them, credit **NASA Earth
Observatory** and follow [NASA's media usage guidelines](https://www.nasa.gov/nasa-brand-center/images-and-media/).
The project's MIT license covers the code only. NASA does not endorse this project.

## Code and solar calculations

Realtime_3D_Earth adapts the WebGL globe that likecanyon built for
[their homepage](https://github.com/likecanyon/likecanyon.github.io/blob/38d4ea24dd8ccae9bafe47e07d0b76149a394d9c/site/assets/earth.js).
The original code is available under the [MIT license](LICENSE).
The solar calculation follows the U.S. Naval Observatory's
[Computing Approximate Solar Coordinates](https://aa.usno.navy.mil/faq/sun_approx).

## Demo website

The demo uses [Inter](https://fontsource.org/fonts/inter) by the Inter Project
Authors, distributed under the [SIL Open Font License 1.1](demo/inter-LICENSE.txt).
The GitHub mark, reused from the homepage icon set, identifies the repository
link. It belongs to GitHub, Inc. and is subject to [GitHub's logo guidelines](https://github.com/logos).
