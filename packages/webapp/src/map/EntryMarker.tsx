import * as React from "react"
import { useMemo } from 'react'
import { Marker, Popup } from 'react-leaflet'
import * as L from 'leaflet'

import { getHigherPreviewUrl } from '../utils/preview'
import { formatDate } from '../utils/format'
import type { Entry } from '../store/entry'

const ICON_SIZE = 64

const resize = (entry, size): [number, number] => {
  if (entry.width >= entry.height) {
    return [size, size * (entry.height / entry.width)]
  } else {
    return [size * (entry.width / entry.height), size]
  }
}

const photoIcon = (entry: Entry) => {
  const iconUrl = getHigherPreviewUrl(entry.previews, ICON_SIZE)
  const iconSize = resize(entry, ICON_SIZE)
  if (!entry.imageDirection) {
    return L.icon({ iconUrl, iconSize })
  }

  const photo = document.createElement('img')
  photo.src = iconUrl
  photo.alt = ''
  photo.style.width = '100%'
  photo.style.height = '100%'

  const arrow = document.createElement('span')
  arrow.className = 'map-camera-direction'
  arrow.style.transform = `rotate(${entry.imageDirection.degrees}deg)`

  const thumbnail = document.createElement('div')
  thumbnail.className = 'size-full'
  thumbnail.append(photo, arrow)
  return L.divIcon({ iconSize, html: thumbnail, className: '' })
}

type EntryMarkerProps = {
  entry: Entry
  dispatch: React.Dispatch<{type: 'entryClick', entry: Entry}>
}

export const EntryMarker = ({entry, dispatch}: EntryMarkerProps) => {
  const icon = useMemo(() => photoIcon(entry), [entry])
  const direction = entry.imageDirection
  const reference = direction?.reference ? ` from ${direction.reference} north` : ''
  const bearing = direction && `Camera direction: ${+direction.degrees.toFixed(2) % 360}°${reference}`

  const [width, height] = useMemo(() => resize(entry, 320), [entry])

  const position = useMemo(() => L.latLng(entry.latitude, entry.longitude), [entry])

  return (
    <Marker key={entry.id} position={position} icon={icon} title={bearing}>
      <Popup closeButton={false} minWidth={width} maxWidth={width}>
        <img src={getHigherPreviewUrl(entry.previews, 320)} width={width} height={height} onClick={() => dispatch({type: 'entryClick', entry})}/>
        <p>File: {entry.files[0].index}:{entry.files[0].filename}</p>
        <p>Date: {formatDate('%d.%m.%Y %H:%M', entry.date)}</p>
        {bearing && <p>{bearing}</p>}
      </Popup>
    </Marker>
  )
}
