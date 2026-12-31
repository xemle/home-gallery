import { getMetaEntries } from './utils.js'

const getExifGeo = exif => {
  if (!exif) {
    return false
  }

  const { GPSLatitude, GPSLongitude, GPSAltitude } = exif
  if (!GPSLatitude || !GPSLongitude) {
    return false
  }

  return {
    latitude: +GPSLatitude.toFixed(5),
    longitude: +GPSLongitude.toFixed(5),
    altitude: +GPSAltitude?.toFixed(2) || 0,
  }
}

const getImageDirection = exif => {
  const degrees = exif?.GPSImgDirection
  if (!Number.isFinite(degrees) || degrees < 0 || degrees >= 360) {
    return
  }

  const ref = exif.GPSImgDirectionRef
  if (ref === 'M' || ref === 'Magnetic North') {
    return { degrees, reference: 'magnetic' }
  }
  if (ref === 'T' || ref === 'True North') {
    return { degrees, reference: 'true' }
  }
  return { degrees }
}

export const getGeo = (entry) => {
  // A metadata sidecar may correct the location without specifying a camera direction.
  let geo, imageDirection
  for (const source of [...getMetaEntries(entry), entry, ...(entry.sidecars || [])]) {
    const exif = source.meta?.exif
    geo ||= getExifGeo(exif)
    imageDirection ||= getImageDirection(exif)
    if (geo && imageDirection) {
      return { ...geo, imageDirection }
    }
  }
  return geo || {}
}

export const geoLocationMapper = {
  name: 'geoLocationMapper',
  mapEntry(entry, media) {
    return {...media, ...getGeo(entry)}
  }
}