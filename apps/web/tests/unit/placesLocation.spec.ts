import { describe, expect, it } from 'vite-plus/test'

import { getGoogleMapsUrl, isPlaceAccessType, placeAccessLabels } from '@/lib/places'
import {
  getPlaceLocationFromPoint,
  getPlacesNearWhere,
  isPlaceLocationPoint,
  toPlaceLocationPoint,
  toGeoCoordinates,
} from '../../src/lib/placesLocation'

describe('placesLocation', () => {
  it('validates Payload point tuples as [longitude, latitude]', () => {
    expect(isPlaceLocationPoint([-70.6, -33.4])).toBe(true)
    expect(isPlaceLocationPoint([-70.6])).toBe(false)
    expect(isPlaceLocationPoint([-200, -33.4])).toBe(false)
  })

  it('converts between point tuples and latitude/longitude objects', () => {
    const point: [number, number] = [-70.6693, -33.4489]

    expect(toGeoCoordinates(point)).toEqual({
      latitude: -33.4489,
      longitude: -70.6693,
    })
    expect(toPlaceLocationPoint({ latitude: -33.4489, longitude: -70.6693 })).toEqual(point)
    expect(getPlaceLocationFromPoint(point)).toEqual({
      latitude: -33.4489,
      longitude: -70.6693,
    })
  })

  it('builds Payload near queries in [longitude, latitude] order', () => {
    expect(getPlacesNearWhere({ latitude: -33.4489, longitude: -70.6693 }, 25)).toEqual({
      location: {
        near: [-70.6693, -33.4489, 25_000],
      },
    })
  })

  it('links to coordinates when available and otherwise searches by place name and address', () => {
    const place = {
      id: 1,
      accessType: 'open' as const,
      city: 'Santiago',
      region: 'Metropolitana',
      slug: 'parque',
      title: 'Parque O’Higgins',
    }

    const pin = new URL(getGoogleMapsUrl({ ...place, location: [-70.66, -33.45] }))
    const search = new URL(getGoogleMapsUrl(place))

    expect(pin.origin).toBe('https://www.google.com')
    expect(pin.searchParams.get('query')).toBe('-33.45,-70.66')
    expect(search.searchParams.get('query')).toBe('Parque O’Higgins, Santiago, Metropolitana')
  })

  it('maps supported access values to visitor-facing labels', () => {
    const accessType = 'open'
    expect(isPlaceAccessType(accessType) && placeAccessLabels[accessType]).toBe('Abierto')
    expect(isPlaceAccessType('unknown')).toBe(false)
  })
})
