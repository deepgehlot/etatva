export interface MapMarkerInterface {
  chargerId: number
  name: string
  distanceKm: number
  location: string
  chargeBoxId: string
  locationLatitude: number,
  locationLongitude: number,
  pricePerUnit: number,
  isAvailable: boolean,
  chargerType: string
}