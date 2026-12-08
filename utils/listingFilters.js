// Turns the All stays query string into a MongoDB filter and sort.
//
// Supported query parameters (all optional):
//   q        text, matched against title, town/city and country
//   country  exact country name (case-insensitive)
//   min, max nightly price bounds in USD
//   sort     "new" (default) | "price-asc" | "price-desc"
//
// Invalid values are ignored rather than causing errors, so a hand-edited URL
// still shows a sensible page.

const SORTS = {
  'new':        { label: 'Newest first',       mongo: { _id: -1 } },
  'price-asc':  { label: 'Price: low to high', mongo: { price: 1, _id: -1 } },
  'price-desc': { label: 'Price: high to low', mongo: { price: -1, _id: -1 } },
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const toPrice = (v) => {
  if (v === undefined || v === null || String(v).trim() === '') return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
};

function parseListingFilters(query = {}) {
  const one = (v) => (Array.isArray(v) ? v[0] : v);
  const q = String(one(query.q) || one(query.query) || '').trim().slice(0, 60);
  const country = String(one(query.country) || '').trim().slice(0, 60);
  let min = toPrice(one(query.min));
  let max = toPrice(one(query.max));
  if (min !== null && max !== null && min > max) [min, max] = [max, min];
  const sort = SORTS[one(query.sort)] ? one(query.sort) : 'new';

  const filter = {};
  if (q) {
    const rx = { $regex: escapeRegex(q), $options: 'i' };
    filter.$or = [{ title: rx }, { location: rx }, { country: rx }];
  }
  if (country) filter.country = { $regex: `^${escapeRegex(country)}$`, $options: 'i' };
  if (min !== null || max !== null) {
    filter.price = {};
    if (min !== null) filter.price.$gte = min;
    if (max !== null) filter.price.$lte = max;
  }

  const state = { q, country, min, max, sort };
  const activeCount = [q, country, min !== null, max !== null].filter(Boolean).length;

  return { filter, sort: SORTS[sort].mongo, state, activeCount };
}

// Builds a /all-listings URL from a filter state, with optional overrides
// (pass a key with value null to drop it). Used for the "remove filter" chips.
function filterUrl(state, overrides = {}) {
  const merged = { ...state, ...overrides };
  const params = new URLSearchParams();
  if (merged.q) params.set('q', merged.q);
  if (merged.country) params.set('country', merged.country);
  if (merged.min !== null && merged.min !== undefined) params.set('min', merged.min);
  if (merged.max !== null && merged.max !== undefined) params.set('max', merged.max);
  if (merged.sort && merged.sort !== 'new') params.set('sort', merged.sort);
  const qs = params.toString();
  return '/all-listings' + (qs ? '?' + qs : '');
}

module.exports = { parseListingFilters, filterUrl, SORTS };
