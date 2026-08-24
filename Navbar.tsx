import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Booking } from '../types';
import { Button } from '../app/components/ui/button';
import { Badge } from '../app/components/ui/badge';
import { Truck, LogOut, User, Bell } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../app/components/ui/dropdown-menu';

interface NavbarProps {
  bookings?: Booking[];
}

export const Navbar: React.FC<NavbarProps> = ({ bookings = [] }) => {
  const { user, logout } = useAuth();
  const recentBookings = [...bookings]
    .sort((a, b) => new Date(b.checkInTime).getTime() - new Date(a.checkInTime).getTime())
    .slice(0, 5);

  return (
    <nav className="bg-white border-b border-slate-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <Truck className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-slate-900">Warehouse Parking System</h1>
            <p className="text-sm text-slate-500">Container Truck Management</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="relative" aria-label="Notifications">
                <Bell className="h-4 w-4" />
                {bookings.length > 0 && (
                  <Badge className="absolute -right-2 -top-2 h-5 min-w-5 rounded-full px-1 text-[10px] justify-center">
                    {bookings.length > 9 ? '9+' : bookings.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {recentBookings.length === 0 ? (
                <div className="px-3 py-5 text-sm text-slate-500 text-center">No new notifications</div>
              ) : (
                recentBookings.map((booking) => (
                  <DropdownMenuItem key={booking.id} className="items-start py-3 cursor-default">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Spot {booking.spot?.spotNumber} booked</p>
                      <p className="text-xs text-slate-500">
                        {booking.truck?.licensePlate || 'Truck'} checked in by {booking.truck?.driverName || 'driver'}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {formatDistanceToNow(new Date(booking.checkInTime), { addSuffix: true })}
                      </p>
                    </div>
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <User className="h-4 w-4" />
                {user?.username}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="px-2 py-1.5 text-sm text-slate-500">
                <p className="font-medium text-slate-900">{user?.email}</p>
                <p className="text-xs mt-1">Role: {user?.role.replace('_', ' ')}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-red-600 cursor-pointer">
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </nav>
  );
};
