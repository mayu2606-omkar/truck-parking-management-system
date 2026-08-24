export type UserRole = 'SUPER_ADMIN' | 'RECEPTION_ADMIN' | 'DRIVER';

export type SpotStatus = 'AVAILABLE' | 'OCCUPIED' | 'RESERVED' | 'MAINTENANCE';

export type BookingStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export type TruckSize = 'SMALL' | 'MEDIUM' | 'LARGE';

export interface User {
  id: number;
  username: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: Date;
}

export interface ParkingZone {
  id: number;
  zoneName: string;
  totalSpots: number;
  availableSpots: number;
  locationDescription: string;
  createdAt: Date;
}

export interface ParkingSpot {
  id: number;
  zoneId: number;
  spotNumber: string;
  status: SpotStatus;
  size: TruckSize;
  createdAt: Date;
  updatedAt: Date;
}

export interface Truck {
  id: number;
  licensePlate: string;
  driverName: string;
  driverPhone: string;
  driverEmail: string;
  truckSize: TruckSize;
  companyName: string;
  createdAt: Date;
}

export interface Booking {
  id: number;
  truckId: number;
  spotId: number;
  checkInTime: Date;
  expectedCheckoutTime?: Date;
  actualCheckoutTime?: Date;
  status: BookingStatus;
  createdBy: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
  truck?: Truck;
  spot?: ParkingSpot;
}

export interface DashboardStats {
  totalSpots: number;
  availableSpots: number;
  occupiedSpots: number;
  reservedSpots: number;
  maintenanceSpots: number;
  activeBookings: number;
  todayCheckIns: number;
  todayCheckOuts: number;
}

export interface CheckInFormData {
  licensePlate: string;
  driverName: string;
  driverPhone: string;
  driverEmail: string;
  truckSize: TruckSize;
  companyName: string;
  expectedCheckoutTime?: Date;
  notes?: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface ParkingGridItem extends ParkingSpot {
  booking?: Booking;
  zoneName?: string;
}
