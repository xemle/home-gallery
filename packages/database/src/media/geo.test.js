import t from 'tap'

import { getGeo } from './geo.js'

const location = { GPSLatitude: 48.123456, GPSLongitude: 11.123456, GPSAltitude: 512.345 }
const coordinates = { latitude: 48.12346, longitude: 11.12346, altitude: 512.35 }
const photo = exif => ({ filename: 'photo.jpg', meta: { exif } })
const sidecar = exif => ({ type: 'meta', filename: 'photo.xmp', meta: { exif } })

t.test('image direction', async t => {
  const entry = photo({ ...location, GPSImgDirection: 0, GPSImgDirectionRef: 'True North' })
  t.same(getGeo(entry), { ...coordinates, imageDirection: { degrees: 0, reference: 'true' } })

  entry.sidecars = [sidecar({ GPSImgDirection: 92.5, GPSImgDirectionRef: 'M' })]
  t.same(getGeo(entry), { ...coordinates, imageDirection: { degrees: 92.5, reference: 'magnetic' } },
    'a sidecar can override the direction without changing the coordinates')

  t.same(getGeo(photo({ ...location, GPSImgDirection: 359.9 })).imageDirection, { degrees: 359.9 },
    'do not infer a north reference when none was recorded')
})

t.test('location overrides preserve the camera direction', async t => {
  const entry = photo({ ...location, GPSImgDirection: 275.5, GPSImgDirectionRef: 'Magnetic North' })
  entry.sidecars = [sidecar({ GPSLatitude: 48, GPSLongitude: 11, GPSImgDirectionRef: 'T' })]
  t.same(getGeo(entry), {
    latitude: 48, longitude: 11, altitude: 0,
    imageDirection: { degrees: 275.5, reference: 'magnetic' }
  })
})

t.test('missing or invalid direction does not change the location', async t => {
  for (const GPSImgDirection of [undefined, null, '', NaN, Infinity, -1, 360]) {
    t.same(getGeo(photo({ ...location, GPSImgDirection, GPSTrack: 90 })), coordinates)
  }
  t.same(getGeo(photo({ GPSImgDirection: 90 })), {}, 'direction alone is not a location')
})
