// Image URL helpers used by the views.
//
// Listing photos are stored as plain Unsplash/Pexels links. Without size
// parameters those hosts send the original upload (often 5–20 MB each), which
// made list pages download ~70 MB. These helpers ask the CDN for a resized,
// compressed WebP/AVIF instead and build a srcset so the browser picks the
// smallest file that fits.

const FALLBACK = 'https://images.pexels.com/photos/259588/pexels-photo-259588.jpeg';

function sized(url, width) {
  if (!url) url = FALLBACK;
  try {
    const u = new URL(url);
    if (u.hostname === 'images.unsplash.com') {
      u.searchParams.set('w', String(width));
      u.searchParams.set('q', '70');
      u.searchParams.set('auto', 'format');
      u.searchParams.set('fit', 'crop');
      return u.toString();
    }
    if (u.hostname === 'images.pexels.com') {
      u.searchParams.set('auto', 'compress');
      u.searchParams.set('cs', 'tinysrgb');
      u.searchParams.set('w', String(width));
      return u.toString();
    }
  } catch (e) {
    // Not a valid absolute URL: fall through and return it unchanged
  }
  return url; // Other hosts: we can't resize, use as is
}

function srcset(url, widths = [400, 640, 960, 1280]) {
  const first = sized(url, widths[0]);
  // If the host can't be resized every entry is identical; skip srcset then
  if (first === (url || FALLBACK)) return '';
  return widths.map((w) => `${sized(url, w)} ${w}w`).join(', ');
}

module.exports = { imgSrc: sized, imgSrcset: srcset, IMG_FALLBACK: sized(FALLBACK, 640) };
