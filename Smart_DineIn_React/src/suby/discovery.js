const normalize = value => String(value ?? '').toLowerCase().replace(/[-_\s]+/g, ' ').trim()

export function restaurants(data) {
  if (!Array.isArray(data?.vendors)) throw new Error('Invalid vendor list')
  const unique = new Map()
  for (const vendor of data.vendors) {
    if (!Array.isArray(vendor?.firm)) continue
    for (const firm of vendor.firm) {
      if (!firm?._id || !firm.firmName) continue
      const cuisines = [firm.region].flat().filter(Boolean)
      unique.set(firm._id, {
        ...firm, cuisines,
        keywords: normalize([firm.firmName, firm.area, ...cuisines].join(' '))
      })
    }
  }
  return [...unique.values()]
}

export function selectRestaurants(list, query, cuisine, savedOnly, saved) {
  const term = normalize(query)
  return list.filter(item =>
    (!savedOnly || saved.includes(item._id)) &&
    (!cuisine || item.cuisines.includes(cuisine)) &&
    item.keywords.includes(term))
}
