import React, { useState } from 'react';
import { Booking } from '../types';
import { Card, CardContent, CardHeader, CardTitle } from '../app/components/ui/card';
import { Button } from '../app/components/ui/button';
import { Badge } from '../app/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../app/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../app/components/ui/alert-dialog';
import { format, formatDistanceToNow } from 'date-fns';
import { LogOut, Search, Barcode } from 'lucide-react';
import { ParkingBarcode } from './ParkingBarcode';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../app/components/ui/dialog';
import { bookingService } from '../services/api';
import { toast } from 'sonner';
import { Input } from '../app/components/ui/input';

interface ActiveBookingsProps {
  bookings: Booking[];
  onCheckout: () => void;
}

export const ActiveBookings: React.FC<ActiveBookingsProps> = ({ bookings, onCheckout }) => {
  const [checkoutBooking, setCheckoutBooking] = useState<Booking | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [barcodeBooking, setBarcodeBooking] = useState<Booking | null>(null);

  const handleCheckout = async () => {
    if (!checkoutBooking) return;

    setIsProcessing(true);
    try {
      await bookingService.checkout(checkoutBooking.id);
      toast.success(`Truck ${checkoutBooking.truck?.licensePlate} checked out successfully`);
      setCheckoutBooking(null);
      onCheckout();
    } catch (error) {
      toast.error('Failed to checkout truck');
    } finally {
      setIsProcessing(false);
    }
  };

  const getDuration = (checkInTime: Date) => {
    const minutes = Math.floor((Date.now() - new Date(checkInTime).getTime()) / (1000 * 60));
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const filteredBookings = bookings.filter((booking) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      booking.truck?.licensePlate.toLowerCase().includes(search) ||
      booking.truck?.driverName.toLowerCase().includes(search) ||
      booking.truck?.companyName.toLowerCase().includes(search) ||
      booking.spot?.spotNumber.toLowerCase().includes(search)
    );
  });

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Active Bookings</CardTitle>
            <Badge variant="secondary">{bookings.length} Active</Badge>
          </div>
          <div className="relative mt-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by license plate, driver, company, or spot..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardHeader>
        <CardContent>
          {filteredBookings.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              {searchTerm ? 'No bookings found matching your search' : 'No active bookings'}
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Spot</TableHead>
                    <TableHead>License Plate</TableHead>
                    <TableHead>Driver</TableHead>
                    <TableHead>Company</TableHead>
                    <TableHead>Check-in Time</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBookings.map((booking) => (
                    <TableRow key={booking.id}>
                      <TableCell>
                        <Badge variant="outline">{booking.spot?.spotNumber}</Badge>
                      </TableCell>
                      <TableCell className="font-medium">
                        {booking.truck?.licensePlate}
                      </TableCell>
                      <TableCell>{booking.truck?.driverName}</TableCell>
                      <TableCell>{booking.truck?.companyName}</TableCell>
                      <TableCell className="text-sm text-slate-600">
                        {format(new Date(booking.checkInTime), 'PPp')}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {getDuration(booking.checkInTime)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-slate-600">
                        {booking.truck?.driverPhone}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setBarcodeBooking(booking)}
                          >
                            <Barcode className="h-4 w-4 mr-1" />
                            Barcode
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => setCheckoutBooking(booking)}
                          >
                            <LogOut className="h-4 w-4 mr-1" />
                            Check Out
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog
        open={!!checkoutBooking}
        onOpenChange={() => setCheckoutBooking(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Checkout</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to check out truck{' '}
              <strong>{checkoutBooking?.truck?.licensePlate}</strong> from spot{' '}
              <strong>{checkoutBooking?.spot?.spotNumber}</strong>?
            </AlertDialogDescription>
          </AlertDialogHeader>
          {checkoutBooking && (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Driver:</span>
                <span className="font-medium">{checkoutBooking.truck?.driverName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Check-in:</span>
                <span className="font-medium">
                  {formatDistanceToNow(new Date(checkoutBooking.checkInTime), {
                    addSuffix: true,
                  })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Duration:</span>
                <span className="font-medium">{getDuration(checkoutBooking.checkInTime)}</span>
              </div>
            </div>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isProcessing}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleCheckout} disabled={isProcessing}>
              {isProcessing ? 'Processing...' : 'Confirm Checkout'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!barcodeBooking} onOpenChange={(open) => !open && setBarcodeBooking(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Parking Barcode</DialogTitle>
            <DialogDescription>
              Barcode for the active booking at {barcodeBooking?.spot?.spotNumber}.
            </DialogDescription>
          </DialogHeader>
          {barcodeBooking?.spot?.spotNumber && (
            <div className="rounded-xl border bg-white p-6">
              <ParkingBarcode value={barcodeBooking.spot.spotNumber} />
              <div className="mt-4 text-center text-sm text-slate-500">
                Truck: <span className="font-medium text-slate-800">{barcodeBooking.truck?.licensePlate}</span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
