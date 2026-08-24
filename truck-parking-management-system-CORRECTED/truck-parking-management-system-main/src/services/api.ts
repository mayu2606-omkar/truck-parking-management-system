import {
  User,
  ParkingSpot,
  Booking,
  DashboardStats,
  CheckInFormData,
  LoginCredentials,
  AuthResponse,
  ParkingZone,
  Truck,
} from '../types';
import {
  mockUsers,
  mockZones,
  mockSpots,
  mockBookings,
  mockTrucks,
  DEMO_CREDENTIALS,
} from './mockData';

// Simulated API delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// In-memory state (simulating database)
let users = [...mockUsers];
let zones = [...mockZones];
let spots = [...mockSpots];
let bookings = [...mockBookings];
let trucks = [...mockTrucks];

// Auth Service
export const authService = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    await delay(500);

    const validCredentials = Object.values(DEMO_CREDENTIALS).find(
      (cred) => cred.username === credentials.username && cred.password === credentials.password
    );

    if (!validCredentials) {
      throw new Error('Invalid credentials');
    }

    const user = users.find((u) => u.username === credentials.username);
    if (!user) {
      throw new Error('User not found');
    }

    return {
      token: `mock-jwt-token-${user.id}-${Date.now()}`,
      user,
    };
  },

  logout: async (): Promise<void> => {
    await delay(200);
  },

  getCurrentUser: async (token: string): Promise<User | null> => {
    await delay(200);
    // In real app, decode JWT
    const userId = parseInt(token.split('-')[3]);
    return users.find((u) => u.id === userId) || null;
  },
};

// Parking Service
export const parkingService = {
  getZones: async (): Promise<ParkingZone[]> => {
    await delay(300);
    return zones;
  },

  getSpots: async (zoneId?: number): Promise<ParkingSpot[]> => {
    await delay(300);
    if (zoneId) {
      return spots.filter((s) => s.zoneId === zoneId);
    }
    return spots;
  },

  getAvailableSpots: async (size?: string): Promise<ParkingSpot[]> => {
    await delay(300);
    let available = spots.filter((s) => s.status === 'AVAILABLE');
    if (size) {
      available = available.filter((s) => s.size === size);
    }
    return available;
  },

  updateSpotStatus: async (spotId: number, status: ParkingSpot['status']): Promise<ParkingSpot> => {
    await delay(300);
    const spot = spots.find((s) => s.id === spotId);
    if (!spot) throw new Error('Spot not found');

    spot.status = status;
    spot.updatedAt = new Date();

    // Update zone available count
    const zone = zones.find((z) => z.id === spot.zoneId);
    if (zone) {
      const zoneSpots = spots.filter((s) => s.zoneId === zone.id);
      zone.availableSpots = zoneSpots.filter((s) => s.status === 'AVAILABLE').length;
    }

    return spot;
  },
};

// Booking Service
export const bookingService = {
  getActiveBookings: async (): Promise<Booking[]> => {
    await delay(300);
    return bookings
      .filter((b) => b.status === 'ACTIVE')
      .map((b) => ({
        ...b,
        truck: trucks.find((t) => t.id === b.truckId),
        spot: spots.find((s) => s.id === b.spotId),
      }));
  },

  getBookingsByDriver: async (driverId: number): Promise<Booking[]> => {
    await delay(300);
    const driverTrucks = trucks.filter((t) => t.driverEmail.includes('driver'));
    const truckIds = driverTrucks.map((t) => t.id);

    return bookings
      .filter((b) => truckIds.includes(b.truckId) && b.status === 'ACTIVE')
      .map((b) => ({
        ...b,
        truck: trucks.find((t) => t.id === b.truckId),
        spot: spots.find((s) => s.id === b.spotId),
      }));
  },

  createBooking: async (
    formData: CheckInFormData,
    spotId: number,
    userId: number
  ): Promise<Booking> => {
    await delay(500);

    // Find or create truck
    let truck = trucks.find((t) => t.licensePlate === formData.licensePlate);
    if (!truck) {
      truck = {
        id: trucks.length + 1,
        licensePlate: formData.licensePlate,
        driverName: formData.driverName,
        driverPhone: formData.driverPhone,
        driverEmail: formData.driverEmail,
        truckSize: formData.truckSize,
        companyName: formData.companyName,
        createdAt: new Date(),
      };
      trucks.push(truck);
    }

    // Create booking
    const booking: Booking = {
      id: bookings.length + 1,
      truckId: truck.id,
      spotId,
      checkInTime: new Date(),
      expectedCheckoutTime: formData.expectedCheckoutTime,
      status: 'ACTIVE',
      createdBy: userId,
      notes: formData.notes,
      createdAt: new Date(),
      updatedAt: new Date(),
      truck,
      spot: spots.find((s) => s.id === spotId),
    };

    bookings.push(booking);

    // Update spot status
    await parkingService.updateSpotStatus(spotId, 'OCCUPIED');

    return booking;
  },

  checkout: async (bookingId: number): Promise<Booking> => {
    await delay(500);

    const booking = bookings.find((b) => b.id === bookingId);
    if (!booking) throw new Error('Booking not found');

    booking.status = 'COMPLETED';
    booking.actualCheckoutTime = new Date();
    booking.updatedAt = new Date();

    // Update spot status
    await parkingService.updateSpotStatus(booking.spotId, 'AVAILABLE');

    return booking;
  },

  getAllBookings: async (): Promise<Booking[]> => {
    await delay(300);
    return bookings.map((b) => ({
      ...b,
      truck: trucks.find((t) => t.id === b.truckId),
      spot: spots.find((s) => s.id === b.spotId),
    }));
  },
};

// Dashboard Service
export const dashboardService = {
  getStats: async (): Promise<DashboardStats> => {
    await delay(300);

    const totalSpots = spots.length;
    const availableSpots = spots.filter((s) => s.status === 'AVAILABLE').length;
    const occupiedSpots = spots.filter((s) => s.status === 'OCCUPIED').length;
    const reservedSpots = spots.filter((s) => s.status === 'RESERVED').length;
    const maintenanceSpots = spots.filter((s) => s.status === 'MAINTENANCE').length;
    const activeBookings = bookings.filter((b) => b.status === 'ACTIVE').length;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayCheckIns = bookings.filter(
      (b) => b.checkInTime >= today && b.checkInTime < new Date(today.getTime() + 24 * 60 * 60 * 1000)
    ).length;

    const todayCheckOuts = bookings.filter(
      (b) =>
        b.actualCheckoutTime &&
        b.actualCheckoutTime >= today &&
        b.actualCheckoutTime < new Date(today.getTime() + 24 * 60 * 60 * 1000)
    ).length;

    return {
      totalSpots,
      availableSpots,
      occupiedSpots,
      reservedSpots,
      maintenanceSpots,
      activeBookings,
      todayCheckIns,
      todayCheckOuts,
    };
  },
};

// Export for debugging
export const getState = () => ({
  users,
  zones,
  spots,
  bookings,
  trucks,
});
