'use client';

import { useAuth } from '@/hooks/useAuth';
import { ManagerDashboard } from '@/components/dashboard/ManagerDashboard';
import { TeamDashboard } from '@/components/dashboard/TeamDashboard';

export default function DashboardPage() {
  const { user } = useAuth();
  if (!user) return null;
  return user.role === 'team_member' ? <TeamDashboard /> : <ManagerDashboard />;
}
