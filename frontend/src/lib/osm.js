// Links to openstreetmap.org for a point.
export const osmViewUrl = (lat, lng, zoom = 17) =>
  `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=${zoom}/${lat}/${lng}`

export const osmDirectionsUrl = (lat, lng) =>
  `https://www.openstreetmap.org/directions?to=${lat}%2C${lng}`
