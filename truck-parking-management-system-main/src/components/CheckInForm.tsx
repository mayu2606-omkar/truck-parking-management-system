import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { CheckInFormData, TruckSize, ParkingSpot, Booking } from '../types';
import { Button } from '../app/components/ui/button';
import { Input } from '../app/components/ui/input';
import { Label } from '../app/components/ui/label';
import { Textarea } from '../app/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../app/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../app/components/ui/select';
import { bookingService } from '../services/api';
import { toast } from 'sonner';
import { ParkingBarcode } from './ParkingBarcode';

interface CheckInFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const CheckInForm: React.FC<CheckInFormProps> = ({ open, onClose, onSuccess }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState<CheckInFormData>({
    licensePlate: '',
    driverName: '',
    driverPhone: '',
    driverEmail: '',
    truckSize: 'MEDIUM',
    companyName: '',
    notes: '',
  });
  const [selectedSpot, setSelectedSpot] = useState<ParkingSpot | null>(null);
  const [showSpotSelector, setShowSpotSelector] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedBooking, setCompletedBooking] = useState<Booking | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedSpot) {
      toast.error('Please select a parking spot');
      return;
    }

    setIsSubmitting(true);
    try {
      const booking = await bookingService.createBooking(formData, selectedSpot.id, user!.id);
      toast.success(`Truck ${formData.licensePlate} checked in to ${selectedSpot.spotNumber}`);
      onSuccess();
      setCompletedBooking(booking);
    } catch (error) {
      toast.error('Failed to create booking');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setFormData({
      licensePlate: '',
      driverName: '',
      driverPhone: '',
      driverEmail: '',
      truckSize: 'MEDIUM',
      companyName: '',
      notes: '',
    });
    setSelectedSpot(null);
    setShowSpotSelector(false);
    setCompletedBooking(null);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        {completedBooking ? (
          <>
            <DialogHeader>
              <DialogTitle>Booking Confirmed</DialogTitle>
              <DialogDescription>
                The parking place has been booked successfully. The barcode below identifies the assigned parking place.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5">
              <div className="rounded-xl border bg-white p-6 shadow-sm">
                <ParkingBarcode value={completedBooking.spot?.spotNumber || selectedSpot?.spotNumber || ''} />
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-4 text-sm">
                <div>
                  <p className="text-slate-500">Parking place</p>
                  <p className="font-semibold">{completedBooking.spot?.spotNumber || selectedSpot?.spotNumber}</p>
                </div>
                <div>
                  <p className="text-slate-500">License plate</p>
                  <p className="font-semibold">{completedBooking.truck?.licensePlate || formData.licensePlate}</p>
                </div>
              </div>

              <DialogFooter>
                <Button type="button" onClick={handleClose}>
                  Done
                </Button>
              </DialogFooter>
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Truck Check-In</DialogTitle>
              <DialogDescription>
                Register a new truck and allocate a parking spot
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="licensePlate">License Plate *</Label>
              <Input
                id="licensePlate"
                placeholder="e.g., MH01AB1234"
                value={formData.licensePlate}
                onChange={(e) => setFormData({ ...formData, licensePlate: e.target.value.toUpperCase() })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="truckSize">Truck Size *</Label>
              <Select
                value={formData.truckSize}
                onValueChange={(value) => setFormData({ ...formData, truckSize: value as TruckSize })}
              >
                <SelectTrigger id="truckSize">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SMALL">Small</SelectItem>
                  <SelectItem value="MEDIUM">Medium</SelectItem>
                  <SelectItem value="LARGE">Large</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="driverName">Driver Name *</Label>
              <Input
                id="driverName"
                placeholder="e.g., John Doe"
                value={formData.driverName}
                onChange={(e) => setFormData({ ...formData, driverName: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="driverPhone">Driver Phone *</Label>
              <Input
                id="driverPhone"
                type="tel"
                placeholder="e.g., +91-9876543210"
                value={formData.driverPhone}
                onChange={(e) => setFormData({ ...formData, driverPhone: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="driverEmail">Driver Email</Label>
            <Input
              id="driverEmail"
              type="email"
              placeholder="e.g., driver@company.com"
              value={formData.driverEmail}
              onChange={(e) => setFormData({ ...formData, driverEmail: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="companyName">Company Name</Label>
            <Input
              id="companyName"
              placeholder="e.g., Express Logistics"
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Additional information..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
            />
          </div>

          <div className="border-t pt-4">
            {selectedSpot ? (
              <div className="p-4 bg-green-50 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-green-900">Selected Spot</p>
                    <p className="text-sm text-green-700">
                      {selectedSpot.spotNumber} - {selectedSpot.size} Size
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedSpot(null)}
                  >
                    Change
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => setShowSpotSelector(true)}
              >
                Select Parking Spot
              </Button>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!selectedSpot || isSubmitting}>
              {isSubmitting ? 'Checking In...' : 'Check In Truck'}
            </Button>
          </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>

      <SpotSelectorDialog
        open={showSpotSelector}
        onClose={() => setShowSpotSelector(false)}
        onSelect={(spot) => {
          setSelectedSpot(spot);
          setShowSpotSelector(false);
        }}
        preferredSize={formData.truckSize}
      />
    </Dialog>
  );
};

interface SpotSelectorDialogProps {
  open: boolean;
  onClose: () => void;
  onSelect: (spot: ParkingSpot) => void;
  preferredSize?: TruckSize;
}

const SpotSelectorDialog: React.FC<SpotSelectorDialogProps> = ({
  open,
  onClose,
  onSelect,
  preferredSize,
}) => {
  const [availableSpots, setAvailableSpots] = useState<ParkingSpot[]>([]);
  const [zones, setZones] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  React.useEffect(() => {
    if (open) {
      loadAvailableSpots();
    }
  }, [open]);

  const loadAvailableSpots = async () => {
    setIsLoading(true);
    try {
      const { parkingService } = await import('../services/api');
      const [spots, zoneList] = await Promise.all([
        parkingService.getAvailableSpots(),
        parkingService.getZones(),
      ]);
      setAvailableSpots(spots);
      setZones(zoneList);
    } catch (error) {
      toast.error('Failed to load available spots');
    } finally {
      setIsLoading(false);
    }
  };

  const spotsByZone = zones.map((zone) => ({
    zone,
    spots: availableSpots.filter((s) => s.zoneId === zone.id),
  }));

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Select Available Parking Spot</DialogTitle>
          <DialogDescription>
            Choose a spot for the truck{preferredSize && ` (Recommended: ${preferredSize} size)`}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="py-8 text-center text-slate-500">Loading available spots...</div>
        ) : availableSpots.length === 0 ? (
          <div className="py-8 text-center text-slate-500">No spots available</div>
        ) : (
          <div className="space-y-6">
            {spotsByZone.map(({ zone, spots }) => (
              spots.length > 0 && (
                <div key={zone.id}>
                  <h3 className="font-semibold mb-3">{zone.zoneName}</h3>
                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                    {spots.map((spot) => (
                      <button
                        key={spot.id}
                        onClick={() => onSelect(spot)}
                        className={`
                          p-3 rounded-lg border-2 transition-all
                          ${spot.size === preferredSize
                            ? 'bg-blue-500 text-white border-blue-600 hover:bg-blue-600'
                            : 'bg-green-500 text-white border-green-600 hover:bg-green-600'
                          }
                        `}
                      >
                        <div className="text-xs font-semibold">{spot.spotNumber}</div>
                        <div className="text-[10px] mt-1">{spot.size}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
