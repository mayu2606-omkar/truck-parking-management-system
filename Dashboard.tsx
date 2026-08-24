import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navbar } from './Navbar';
import { DashboardStats } from './DashboardStats';
import { ParkingGrid } from './ParkingGrid';
import { ActiveBookings } from './ActiveBookings';
import { CheckInForm } from './CheckInForm';
import { BookingConfirmationDialog } from './BookingConfirmationDialog';
import { Button } from '../app/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../app/components/ui/tabs';
import { PlusCircle, LayoutGrid, List, BarChart3 } from 'lucide-react';
import {
  dashboardService,
  parkingService,
  bookingService,
} from '../services/api';
import {
  DashboardStats as Stats,
  ParkingSpot,
  ParkingZone,
  Booking,
} from '../types';
import { ReportsView } from './ReportsView';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [spots, setSpots] = useState<ParkingSpot[]>([]);
  const [zones, setZones] = useState<ParkingZone[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('grid');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  useEffect(() => {
    loadData();
    // Auto refresh every 30 seconds
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadData = async () => {
    try {
      const [statsData, spotsData, zonesData, bookingsData] = await Promise.all([
        dashboardService.getStats(),
        parkingService.getSpots(),
        parkingService.getZones(),
        bookingService.getActiveBookings(),
      ]);

      setStats(statsData);
      setSpots(spotsData);
      setZones(zonesData);
      setBookings(bookingsData);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const canCheckIn = user?.role === 'SUPER_ADMIN' || user?.role === 'RECEPTION_ADMIN';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar bookings={bookings} />
        <div className="flex items-center justify-center h-96">
          <div className="text-slate-500">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar bookings={bookings} />

      <div className="p-6 space-y-6">
        {stats && <DashboardStats stats={stats} />}

        <div className="flex items-center justify-between">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="grid" className="gap-2">
                <LayoutGrid className="h-4 w-4" />
                Parking Grid
              </TabsTrigger>
              <TabsTrigger value="bookings" className="gap-2">
                <List className="h-4 w-4" />
                Active Bookings
              </TabsTrigger>
              <TabsTrigger value="reports" className="gap-2">
                <BarChart3 className="h-4 w-4" />
                Reports
              </TabsTrigger>
            </TabsList>
          </Tabs>

          {canCheckIn && activeTab !== 'reports' && (
            <Button onClick={() => setShowCheckIn(true)} className="gap-2">
              <PlusCircle className="h-4 w-4" />
              New Check-In
            </Button>
          )}
        </div>

        {activeTab === 'grid' && (
          <ParkingGrid spots={spots} zones={zones} bookings={bookings} />
        )}

        {activeTab === 'bookings' && (
          <ActiveBookings bookings={bookings} onCheckout={loadData} />
        )}

        {activeTab === 'reports' && <ReportsView bookings={bookings} />}
      </div>

      {canCheckIn && (
        <CheckInForm
          open={showCheckIn}
          onClose={() => setShowCheckIn(false)}
          onSuccess={loadData}
          onBookingCreated={(booking) => setConfirmedBooking(booking)}
        />
      )}

      <BookingConfirmationDialog
        booking={confirmedBooking}
        onClose={() => setConfirmedBooking(null)}
      />

    </div>
  );
};
