export interface userVehicleType {
  id: number;
  user_id: number;
  vehicle_id: number;
  registration_number: string;
  current_battery_level: number;
  default_vehicle: boolean;
  created_at: string;
  make: string;
  model: string;
  vehicle_type: string;
  battery_capacity: number;
  range_km: number;
  charge_port: string;
  image_url: string;
}
