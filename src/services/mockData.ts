import { User, ParkingZone, ParkingSpot, Truck, Booking, UserRole } from '../types';

// Mock Users
export const mockUsers: User[] = [
  {
    id: 1,
    username: 'admin',
    email: 'admin@warehouse.com',
    role: 'SUPER_ADMIN',
    isActive: true,
    createdAt: new Date('2024-01-01'),
  },
  {
    id: 2,
    username: 'reception',
    email: 'reception@warehouse.com',
    role: 'RECEPTION_ADMIN',
    isActive: true,
    createdAt: new Date('2024-01-01'),
  },
  {
    id: 3,
    username: 'driver1',
    email: 'driver1@transport.com',
    role: 'DRIVER',
    isActive: true,
    createdAt: new Date('2024-01-15'),
  },
];

// Mock Parking Zones
export const mockZones: ParkingZone[] = [
  {
    id: 1,
    zoneName: 'Zone A',
    totalSpots: 30,
    availableSpots: 18,
    locationDescription: 'North Wing - Near Main Entrance',
    createdAt: new Date('2024-01-01'),
  },
  {
    id: 2,
    zoneName: 'Zone B',
    totalSpots: 40,
    availableSpots: 25,
    locationDescription: 'South Wing - Loading Dock Area',
    createdAt: new Date('2024-01-01'),
  },
  {
    id: 3,
    zoneName: 'Zone C',
    totalSpots: 30,
    availableSpots: 22,
    locationDescription: 'East Wing - Covered Parking',
    createdAt: new Date('2024-01-01'),
  },
];

// Generate mock parking spots
export const generateMockSpots = (): ParkingSpot[] => {
  const spots: ParkingSpot[] = [];
  let id = 1;

  mockZones.forEach((zone) => {
    for (let i = 1; i <= zone.totalSpots; i++) {
      const spotNumber = `${zone.zoneName.split(' ')[1]}-${i.toString().padStart(2, '0')}`;

      // Randomly assign status for demo
      let status: ParkingSpot['status'] = 'AVAILABLE';
      const rand = Math.random();
      if (rand < 0.40) status = 'OCCUPIED';
      else if (rand < 0.45) status = 'RESERVED';
      else if (rand < 0.48) status = 'MAINTENANCE';

      spots.push({
        id: id++,
        zoneId: zone.id,
        spotNumber,
        status,
        size: i % 3 === 0 ? 'LARGE' : i % 2 === 0 ? 'MEDIUM' : 'SMALL',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date(),
      });
    }
  });

  return spots;
};

export const mockSpots = generateMockSpots();

// Mock Trucks
export const mockTrucks: Truck[] = [
  {
    id: 1,
    licensePlate: 'MH01AB1234',
    driverName: 'Rajesh Kumar',
    driverPhone: '+91-9876543210',
    driverEmail: 'rajesh@transport.com',
    truckSize: 'LARGE',
    companyName: 'Express Logistics',
    createdAt: new Date('2024-03-01'),
  },
  {
    id: 2,
    licensePlate: 'DL05XY5678',
    driverName: 'Sarah Johnson',
    driverPhone: '+91-9876543211',
    driverEmail: 'sarah@freight.com',
    truckSize: 'MEDIUM',
    companyName: 'Global Freight Co',
    createdAt: new Date('2024-03-15'),
  },
  {
    id: 3,
    licensePlate: 'KA03CD9012',
    driverName: 'Amit Patel',
    driverPhone: '+91-9876543212',
    driverEmail: 'amit@cargo.com',
    truckSize: 'SMALL',
    companyName: 'Swift Cargo',
    createdAt: new Date('2024-04-01'),
  },
];

// Mock Bookings
export const generateMockBookings = (): Booking[] => {
  const bookings: Booking[] = [];
  const occupiedSpots = mockSpots.filter(s => s.status === 'OCCUPIED');

  occupiedSpots.slice(0, 15).forEach((spot, index) => {
    const truck = mockTrucks[index % mockTrucks.length];
    const checkInTime = new Date();
    checkInTime.setHours(checkInTime.getHours() - Math.floor(Math.random() * 5));

    bookings.push({
      id: index + 1,
      truckId: truck.id,
      spotId: spot.id,
      checkInTime,
      expectedCheckoutTime: new Date(checkInTime.getTime() + 4 * 60 * 60 * 1000),
      status: 'ACTIVE',
      createdBy: 2,
      notes: 'Regular delivery',
      createdAt: checkInTime,
      updatedAt: checkInTime,
      truck,
      spot,
    });
  });

  return bookings;
};

export const mockBookings = generateMockBookings();

// Password for demo: "password"
export const DEMO_CREDENTIALS = {
  admin: { username: 'admin', password: 'password' },
  reception: { username: 'reception', password: 'password' },
  driver: { username: 'driver1', password: 'password' },
};
