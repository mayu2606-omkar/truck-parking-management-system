import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../app/components/ui/card';
import { Booking, ParkingZone } from '../types';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { bookingService, parkingService } from '../services/api';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../app/components/ui/tabs';
import { TrendingUp, Clock, Users, Award } from 'lucide-react';

interface ReportsViewProps {
  bookings: Booking[];
}

export const ReportsView: React.FC<ReportsViewProps> = ({ bookings: activeBookings }) => {
  const [allBookings, setAllBookings] = useState<Booking[]>([]);
  const [zones, setZones] = useState<ParkingZone[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [bookingsData, zonesData] = await Promise.all([
        bookingService.getAllBookings(),
        parkingService.getZones(),
      ]);
      setAllBookings(bookingsData);
      setZones(zonesData);
    } catch (error) {
      console.error('Failed to load reports data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate average parking duration in minutes
  const getAverageDuration = () => {
    const completedBookings = allBookings.filter(
      (b) => b.status === 'COMPLETED' && b.actualCheckoutTime
    );

    if (completedBookings.length === 0) return 0;

    const totalMinutes = completedBookings.reduce((sum, booking) => {
      const duration =
        new Date(booking.actualCheckoutTime!).getTime() -
        new Date(booking.checkInTime).getTime();
      return sum + duration / (1000 * 60);
    }, 0);

    return Math.round(totalMinutes / completedBookings.length);
  };

  // Zone utilization data
  const getZoneUtilization = () => {
    return zones.map((zone) => {
      const zoneBookings = activeBookings.filter(
        (b) => b.spot?.zoneId === zone.id
      );
      return {
        name: zone.zoneName,
        occupied: zoneBookings.length,
        available: zone.availableSpots,
        total: zone.totalSpots,
      };
    });
  };

  // Last 7 days check-ins
  const getLast7DaysData = () => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(new Date(), i);
      const dayStart = startOfDay(date);
      const dayEnd = endOfDay(date);

      const checkIns = allBookings.filter((b) => {
        const checkIn = new Date(b.checkInTime);
        return checkIn >= dayStart && checkIn <= dayEnd;
      }).length;

      const checkOuts = allBookings.filter((b) => {
        if (!b.actualCheckoutTime) return false;
        const checkOut = new Date(b.actualCheckoutTime);
        return checkOut >= dayStart && checkOut <= dayEnd;
      }).length;

      data.push({
        date: format(date, 'MMM dd'),
        checkIns,
        checkOuts,
      });
    }
    return data;
  };

  // Truck size distribution
  const getTruckSizeDistribution = () => {
    const sizes = { SMALL: 0, MEDIUM: 0, LARGE: 0 };
    allBookings.forEach((booking) => {
      if (booking.truck?.truckSize) {
        sizes[booking.truck.truckSize]++;
      }
    });
    return [
      { name: 'Small', value: sizes.SMALL },
      { name: 'Medium', value: sizes.MEDIUM },
      { name: 'Large', value: sizes.LARGE },
    ];
  };

  const avgDuration = getAverageDuration();
  const avgHours = Math.floor(avgDuration / 60);
  const avgMins = avgDuration % 60;

  const COLORS = ['#10B981', '#3B82F6', '#F59E0B'];

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-slate-500">
          Loading reports...
        </CardContent>
      </Card>
    );
  }

  const completedCount = allBookings.filter((b) => b.status === 'COMPLETED').length;
  const totalBookings = allBookings.length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Total Bookings
            </CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBookings}</div>
            <p className="text-xs text-slate-500 mt-1">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Completed Bookings
            </CardTitle>
            <Award className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedCount}</div>
            <p className="text-xs text-slate-500 mt-1">
              {totalBookings > 0
                ? `${((completedCount / totalBookings) * 100).toFixed(1)}% completion rate`
                : 'No data'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Avg. Parking Duration
            </CardTitle>
            <Clock className="h-4 w-4 text-amber-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {avgHours > 0 ? `${avgHours}h ${avgMins}m` : `${avgMins}m`}
            </div>
            <p className="text-xs text-slate-500 mt-1">Per booking</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-600">
              Active Now
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeBookings.length}</div>
            <p className="text-xs text-slate-500 mt-1">Current occupancy</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Last 7 Days Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={getLast7DaysData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="checkIns"
                stroke="#10B981"
                strokeWidth={2}
                name="Check-ins"
              />
              <Line
                type="monotone"
                dataKey="checkOuts"
                stroke="#EF4444"
                strokeWidth={2}
                name="Check-outs"
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Zone Utilization</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getZoneUtilization()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="occupied" fill="#EF4444" name="Occupied" />
                <Bar dataKey="available" fill="#10B981" name="Available" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Truck Size Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={getTruckSizeDistribution()}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {getTruckSizeDistribution().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
