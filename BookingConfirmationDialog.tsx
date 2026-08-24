import React from 'react';
import { Booking } from '../types';
import { Button } from '../app/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../app/components/ui/dialog';
import { ParkingBarcode } from './ParkingBarcode';

interface BookingConfirmationDialogProps {
  booking: Booking | null;
  onClose: () => void;
}

export const BookingConfirmationDialog: React.FC<BookingConfirmationDialogProps> = ({ booking, onClose }) => {
  if (!booking) return null;

  const spotNumber = booking.spot?.spotNumber || `Spot ${booking.spotId}`;

  return (
    <Dialog open={!!booking} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Booking Confirmed</DialogTitle>
          <DialogDescription>
            The parking place has been booked successfully. Use this barcode to identify the assigned parking place.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="rounded-xl border bg-white p-6 shadow-sm">
            <ParkingBarcode value={spotNumber} />
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-4 text-sm">
            <div>
              <p className="text-slate-500">Parking place</p>
              <p className="font-semibold">{spotNumber}</p>
            </div>
            <div>
              <p className="text-slate-500">License plate</p>
              <p className="font-semibold">{booking.truck?.licensePlate || '-'}</p>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" onClick={onClose}>Done</Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};
