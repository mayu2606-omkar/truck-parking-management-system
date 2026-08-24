import React, { useState } from 'react';
import { ParkingSpot, ParkingZone, Booking } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '../app/components/ui/card';
import { Badge } from '../app/components/ui/badge';
import { Button } from '../app/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../app/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../app/components/ui/tabs';
import { CheckCircle, XCircle, Clock, Wrench, Info, Barcode } from 'lucide-react';
import { ParkingBarcode } from './ParkingBarcode';
import { format } from 'date-fns';

interface ParkingGridProps {
  spots: ParkingSpot[];
  zones: ParkingZone[];
  bookings: Booking[];
  onSpotSelect?: (spot: ParkingSpot) => void;
  selectable?: boolean;
}

const getStatusColor = (status: ParkingSpot['status']) => {
  switch (status) {
    case 'AVAILABLE':
      return 'bg-green-500 hover:bg-green-600 border-green-600';
    case 'OCCUPIED':
      return 'bg-red-500 hover:bg-red-600 border-red-600';
    case 'RESERVED':
      return 'bg-amber-500 hover:bg-amber-600 border-amber-600';
    case 'MAINTENANCE':
      return 'bg-gray-500 hover:bg-gray-600 border-gray-600';
    default:
      return 'bg-slate-500';
  }
};

const getStatusIcon = (status: ParkingSpot['status']) => {
  switch (status) {
    case 'AVAILABLE':
      return <CheckCircle className="h-4 w-4" />;
    case 'OCCUPIED':
      return <XCircle className="h-4 w-4" />;
    case 'RESERVED':
      return <Clock className="h-4 w-4" />;
    case 'MAINTENANCE':
      return <Wrench className="h-4 w-4" />;
  }
};

export const ParkingGrid: React.FC<ParkingGridProps> = ({
  spots,
  zones,
  bookings,
  onSpotSelect,
  selectable = false,
}) => {
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null);
  const [selectedZone, setSelectedZone] = useState<number | 'all'>('all');

  const filteredSpots = selectedZone === 'all'
    ? spots
    : spots.filter((s) => s.zoneId === selectedZone);

  const handleSpotClick = (spot: ParkingSpot) => {
    if (selectable && spot.status === 'AVAILABLE' && onSpotSelect) {
      onSpotSelect(spot);
    } else {
      setSelectedSpot(spot);
    }
  };

  const getSpotBooking = (spotId: number) => {
    return bookings.find((b) => b.spotId === spotId && b.status === 'ACTIVE');
  };

  const spotsByZone = zones.map((zone) => ({
    zone,
    spots: filteredSpots.filter((s) => s.zoneId === zone.id),
  }));

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Parking Layout</CardTitle>
            <Tabs value={selectedZone.toString()} onValueChange={(v) => setSelectedZone(v === 'all' ? 'all' : parseInt(v))}>
              <TabsList>
                <TabsTrigger value="all">All Zones</TabsTrigger>
                {zones.map((zone) => (
                  <TabsTrigger key={zone.id} value={zone.id.toString()}>
                    {zone.zoneName}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>

          <div className="flex gap-4 mt-4 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span className="text-sm">Occupied</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-amber-500 rounded"></div>
              <span className="text-sm">Reserved</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-500 rounded"></div>
              <span className="text-sm">Maintenance</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-8">
            {spotsByZone.map(({ zone, spots: zoneSpots }) => (
              <div key={zone.id}>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-semibold text-lg">{zone.zoneName}</h3>
                  <Badge variant="outline">
                    {zoneSpots.filter(s => s.status === 'AVAILABLE').length} / {zoneSpots.length} Available
                  </Badge>
                </div>
                <div className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                  {zoneSpots.map((spot) => (
                    <button
                      key={spot.id}
                      onClick={() => handleSpotClick(spot)}
                      className={`
                        relative p-3 rounded-lg border-2 text-white transition-all
                        ${getStatusColor(spot.status)}
                        ${selectable && spot.status === 'AVAILABLE' ? 'cursor-pointer ring-2 ring-offset-2 ring-transparent hover:ring-blue-500' : ''}
                        ${!selectable ? 'cursor-pointer' : ''}
                        ${spot.status !== 'AVAILABLE' && selectable ? 'cursor-not-allowed opacity-60' : ''}
                      `}
                      title={`${spot.spotNumber} - ${spot.status}`}
                    >
                      <div className="flex flex-col items-center justify-center gap-1">
                        {getStatusIcon(spot.status)}
                        <span className="text-xs font-semibold">{spot.spotNumber}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!selectedSpot} onOpenChange={() => setSelectedSpot(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Parking Spot Details</DialogTitle>
            <DialogDescription>
              {selectedSpot?.spotNumber} - {zones.find(z => z.id === selectedSpot?.zoneId)?.zoneName}
            </DialogDescription>
          </DialogHeader>

          {selectedSpot && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500">Status</p>
                  <Badge className={getStatusColor(selectedSpot.status) + ' text-white'}>
                    {selectedSpot.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Size</p>
                  <p className="font-medium">{selectedSpot.size}</p>
                </div>
              </div>

              {selectedSpot.status === 'OCCUPIED' && (() => {
                const booking = getSpotBooking(selectedSpot.id);
                return booking ? (
                  <div className="border-t pt-4 space-y-4">
                    <h4 className="font-semibold">Current Booking</h4>
                    <div className="rounded-lg border bg-white p-4">
                      <div className="mb-3 flex items-center gap-2 text-sm font-medium text-slate-700">
                        <Barcode className="h-4 w-4" />
                        Parking barcode
                      </div>
                      <ParkingBarcode value={selectedSpot.spotNumber} height={64} />
                    </div>
                    <div className="space-y-2 text-sm">
                      <div>
                        <p className="text-slate-500">Truck License</p>
                        <p className="font-medium">{booking.truck?.licensePlate}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">Driver</p>
                        <p className="font-medium">{booking.truck?.driverName}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">Company</p>
                        <p className="font-medium">{booking.truck?.companyName}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">Check-in Time</p>
                        <p className="font-medium">
                          {format(new Date(booking.checkInTime), 'PPp')}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">Duration</p>
                        <p className="font-medium">
                          {Math.floor((Date.now() - new Date(booking.checkInTime).getTime()) / (1000 * 60))} minutes
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null;
              })()}

              {selectedSpot.status === 'AVAILABLE' && (
                <div className="flex items-start gap-2 p-3 bg-green-50 rounded-lg">
                  <Info className="h-5 w-5 text-green-600 mt-0.5" />
                  <div className="text-sm text-green-800">
                    This parking spot is available and ready for allocation.
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
