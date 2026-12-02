// src/pages/DashboardPage.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Building2, BadgeCheck, Clock, TimerOff, UserPlus, ArrowRight } from 'lucide-react';
import { api } from '../services/api';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import Card from '../components/ui/Card';
import StatCard from '../components/ui/StatCard';
import ExpiryChip from '../components/ui/ExpiryChip';
import StatusBadge from '../components/ui/StatusBadge';
import { Skeleton, ErrorState, EmptyState } from '../components/ui/States';
import { isLapsed, DAY } from '../utils/expiry';
import dashboardLogo from '../assets/admin.png';

function BranchRow({ branch, showStatus = false }) {
  return (
    <Link
      to={`/businesses/${branch.businessId}?ownerId=${branch.ownerId}`}
      className="flex items-center justify-between gap-3 py-3 px-2 -mx-2 rounded-xl hover:bg-[var(--color-neutral-bg)] transition-colors"
    >
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-[var(--color-text)] truncate">{branch.branchName}</p>
        <p className="text-xs text-[var(--color-text-muted)] truncate">{branch.businessName}</p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <ExpiryChip branch={branch} />
        {showStatus && <StatusBadge status={branch.subscriptionStatus} size="sm" />}
      </div>
    </Link>
  );
}

function Panel({ title, subtitle, to, children }) {
  return (
    <Card padded={false}>
      <div className="px-5 py-4 border-b border-[var(--color-border)] flex items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--color-text)]">{title}</h3>
          {subtitle && <p className="text-xs text-[var(--color-text-muted)] mt-0.5">{subtitle}</p>}
        </div>
        {to && (
          <Link to={to} className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-brand-700)] hover:underline">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        )}
      </div>
      <div className="px-5">{children}</div>
    </Card>
  );
}

export default function DashboardPage() {
  const { firebaseUser } = useAuth();
  const overview = useApi(() => api.get('/admin/analytics/overview'), []);
  const branchesQuery = useApi(() => api.get('/admin/branches'), []);

  const allBranches = branchesQuery.data?.branches || [];
  const now = Date.now();

  const expiringSoon = allBranches
    .filter((b) => ['trial', 'active'].includes(b.subscriptionStatus) && b.accessExpiresAt - now > 0 && b.accessExpiresAt - now < 2 * DAY)
    .sort((a, b) => a.accessExpiresAt - b.accessExpiresAt);

  // Lapsed = status expired OR expiry already passed. Most recently expired first (best win-back targets).
  const expired = allBranches
    .filter((b) => isLapsed(b, now))
    .sort((a, b) => (b.accessExpiresAt || 0) - (a.accessExpiresAt || 0));

  const suspended = allBranches.filter((b) => b.subscriptionStatus === 'suspended');

  if (overview.error) {
    return <ErrorState message={overview.error} onRetry={overview.refetch} />;
  }

  const name = (firebaseUser?.email || '').split('@')[0];

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[var(--color-navy-950)] via-[var(--color-navy-900)] to-[var(--color-brand-800)] text-white px-6 py-6 sm:py-7 flex items-center justify-between gap-6">
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-[var(--color-brand-500)]/20 blur-3xl" />
        <div className="relative min-w-0">
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--color-brand-400)] font-semibold">Overview</p>
          <h2 className="text-xl sm:text-2xl font-semibold tracking-tight mt-1 truncate">Welcome back{name ? `, ${name}` : ''}</h2>
          <p className="text-sm text-white/65 mt-1.5">
            {branchesQuery.isLoading
              ? 'Checking subscriptions…'
              : `${expiringSoon.length} expiring within 48h · ${expired.length} expired · ${suspended.length} suspended`}
          </p>
        </div>
        <div className="relative hidden sm:block w-24 h-24 shrink-0 overflow-hidden rounded-2xl">
          <img src={dashboardLogo} alt="" className="w-full h-full object-cover scale-[1.55]" />
        </div>
      </div>

      {overview.isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} rows={1} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard label="Total users" value={overview.data.totalUsers} icon={Users} />
          <StatCard
            label="Branches"
            value={overview.data.totalBranches}
            sublabel={`${overview.data.totalBusinesses} businesses`}
            icon={Building2}
          />
          <StatCard label="Active" value={overview.data.activeSubscriptions} tone="success" icon={BadgeCheck} />
          <StatCard
            label="Expiring soon"
            value={branchesQuery.isLoading ? '—' : expiringSoon.length}
            sublabel="Under 48 hours left"
            tone={expiringSoon.length > 0 ? 'warning' : 'neutral'}
            icon={Clock}
          />
          <StatCard
            label="Expired"
            value={branchesQuery.isLoading ? '—' : expired.length}
            sublabel="Access has ended"
            tone={expired.length > 0 ? 'danger' : 'neutral'}
            icon={TimerOff}
          />
          <StatCard label="New this week" value={overview.data.recentSignups} tone="brand" icon={UserPlus} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Panel title="Expiring soon" subtitle="Time left on trials and subscriptions" to="/subscriptions?status=trial&status=active">
          {branchesQuery.isLoading ? (
            <div className="py-4"><Skeleton rows={3} /></div>
          ) : expiringSoon.length === 0 ? (
            <EmptyState title="Nothing expiring soon" message="No branch ends within 48 hours." icon={Clock} />
          ) : (
            <div className="divide-y divide-[var(--color-border)]">
              {expiringSoon.slice(0, 8).map((b) => <BranchRow key={b.branchId} branch={b} />)}
            </div>
          )}
        </Panel>

        <Panel title="Expired accounts" subtitle="Most recently expired first, with how long ago" to="/subscriptions?status=expired">
          {branchesQuery.isLoading ? (
            <div className="py-4"><Skeleton rows={3} /></div>
          ) : expired.length === 0 ? (
            <EmptyState title="No expired accounts" message="Every branch still has access." icon={BadgeCheck} />
          ) : (
            <div className="divide-y divide-[var(--color-border)]">
              {expired.slice(0, 8).map((b) => <BranchRow key={b.branchId} branch={b} />)}
            </div>
          )}
        </Panel>
      </div>

      {suspended.length > 0 && (
        <Panel title="Suspended" subtitle="Switched off by an admin" to="/subscriptions?status=suspended">
          <div className="divide-y divide-[var(--color-border)]">
            {suspended.slice(0, 6).map((b) => <BranchRow key={b.branchId} branch={b} />)}
          </div>
        </Panel>
      )}
    </div>
  );
}
