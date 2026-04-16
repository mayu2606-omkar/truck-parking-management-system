import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../app/components/ui/card';
import { DashboardStats as Stats } from '../types';
import { ParkingSquare, CheckCircle, XCircle, Clock, Wrench, TrendingUp } from 'lucide-react';

interface DashboardStatsProps {
  stats: Stats;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ stats }) => {
  const occupancyRate = ((stats.occupiedSpots / stats.totalSpots) * 100).toFixed(1);

  const statCards = [
    {
      title: 'Total Spots',
      value: stats.totalSpots,
      icon: ParkingSquare,
      color: 'bg-slate-100 text-slate-600',
    },
    {
      title: 'Available',
      value: stats.availableSpots,
      icon: CheckCircle,
      color: 'bg-green-100 text-green-600',
    },
    {
      title: 'Occupied',
      value: stats.occupiedSpots,
      icon: XCircle,
      color: 'bg-red-100 text-red-600',
    },
    {
      title: 'Reserved',
      value: stats.reservedSpots,
      icon: Clock,
      color: 'bg-amber-100 text-amber-600',
    },
    {
      title: 'Maintenance',
      value: stats.maintenanceSpots,
      icon: Wrench,
      color: 'bg-gray-100 text-gray-600',
    },
    {
      title: 'Occupancy Rate',
      value: `${occupancyRate}%`,
      icon: TrendingUp,
      color: 'bg-blue-100 text-blue-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {statCards.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                {stat.title}
              </CardTitle>
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <Icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
