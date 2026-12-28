export interface SingleChargerType {
  connectors: SingleChargerConnectorType[];
  amenities: SingleChargerAmenitiesType[];
  recentReviews: SingleChargerReviewsType[];
  totalReviews: number;
  averageRating: number;
  noPorts: number;
  chargerLocation: string;
  chargerId: number;
  name: string;
  locationLongitude: number;
  locationLatitude: number;
  chargerType: string;
  pricePerUnit: number;
  isFavorite: boolean;
  message: string;
  lastUsedAt: string;
}

export interface SingleChargerConnectorType {
  connectorId: number;
  name: string;
  maxPower: number;
  status: string;
}
export interface SingleChargerAmenitiesType {
  isAvailable: boolean;
  createdAt: string;
  amenityName: string;
  chargerBoxId: number;
  updatedAt: string;
}

export interface SingleChargerReviewsType {
  createdAt: string;
  rating: number;
  comment: string;
  userName: string;
  userId: number;
  chargerBoxId: number;
  updatedAt: string;
}
