import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Navbar } from './Navbar';
import { Card, CardContent, CardHeader, CardTitle } from '../app/components/ui/card';
import { Badge } from '../app/components/ui/badge';
import { Button } from '../app/components/ui/button';
import { Alert, AlertDescription } from '../app/components/ui/alert';
import { Booking, ParkingZone } from '../types';
import { bookingService, parkingService } from '../services/api';
import { format, formatDistanceToNow } from 'date-fns';
import { MapPin, Clock, Info, CheckCircle, Navigation } from 'lucide-react';
import { toast } from 'sonner';

export const DriverPortal: React.FC = () => {
  const { user } = useAuth();
  const [activeBooking, setActiveBooking] = useState<Booking | null>(null);
  const [zones, setZones] = useState<ParkingZone[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadDriverBooking();
  }, []);

  const loadDriverBooking = async () => {
    try {
      const [bookings, zonesData] = await Promise.all([
        bookingService.getBookingsByDriver(user!.id),
        parkingService.getZones(),
      ]);

      if (bookings.length > 0) {
        setActiveBooking(bookings[0]);
      }
      setZones(zonesData);
    } catch (error) {
      toast.error('Failed to load booking information');
    } finally {
      setIsLoading(false);
    }
  };

  const getDuration = (checkInTime: Date) => {
    const minutes = Math.floor((Date.now() - new Date(checkInTime).getTime()) / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const getZoneName = (zoneId: number) => {
    return zones.find((z) => z.id === zoneId)?.zoneName || 'Unknown Zone';
  };

  const getZoneDescription = (zoneId: number) => {
    return zones.find((z) => z.id === zoneId)?.locationDescription || '';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-slate-500">Loading your parking information...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Welcome, {user?.username}!</h1>
          <p className="text-slate-600 mt-1">Your parking information</p>
        </div>

        {!activeBooking ? (
          <Alert>
            <Info className="h-4 w-4" />
            <AlertDescription>
              You don't have any active parking allocation at the moment.
              Please check in at the reception desk when you arrive.
            </AlertDescription>
          </Alert>
        ) : (
          <>
            <Card className="border-2 border-blue-500">
              <CardHeader className="bg-blue-50">
                <CardTitle className="flex items-center gap-2 text-blue-900">
                  <MapPin className="h-5 w-5" />
                  Your Allocated Parking Spot
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-32 h-32 bg-blue-500 text-white rounded-full mb-4">
                    <div>
                      <div className="text-4xl font-bold">{activeBooking.spot?.spotNumber}</div>
                      <div className="text-sm mt-1">{getZoneName(activeBooking.spot?.zoneId || 0)}</div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Navigation className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="font-semibold text-slate-900">Location</p>
                        <p className="text-sm text-slate-600 mt-1">
                          {getZoneDescription(activeBooking.spot?.zoneId || 0)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Clock className="h-5 w-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="font-semibold text-slate-900">Parking Duration</p>
                        <p className="text-sm text-slate-600 mt-1">
                          {getDuration(activeBooking.checkInTime)}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          Since {format(new Date(activeBooking.checkInTime), 'PPp')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Booking Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-500">Truck License Plate</p>
                    <p className="font-semibold text-lg">{activeBooking.truck?.licensePlate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Truck Size</p>
                    <Badge variant="outline" className="mt-1">
                      {activeBooking.truck?.truckSize}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-500">Driver Name</p>
                    <p className="font-medium">{activeBooking.truck?.driverName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-500">Contact</p>
                    <p className="font-medium">{activeBooking.truck?.driverPhone}</p>
                  </div>
                </div>

                {activeBooking.truck?.companyName && (
                  <div>
                    <p className="text-sm text-slate-500">Company</p>
                    <p className="font-medium">{activeBooking.truck?.companyName}</p>
                  </div>
                )}

                {activeBooking.notes && (
                  <div>
                    <p className="text-sm text-slate-500">Notes</p>
                    <p className="text-sm text-slate-700 mt-1">{activeBooking.notes}</p>
                  </div>
                )}

                <div className="pt-4 border-t">
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium">
                      Active booking - Please proceed to your allocated spot
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                When you're ready to leave, please inform the reception desk or use the
                self-checkout option (if available). Have a safe journey!
              </AlertDescription>
            </Alert>

            <div className="text-center">
              <Button
                variant="outline"
                size="lg"
                onClick={loadDriverBooking}
                className="gap-2"
              >
                Refresh Status
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
