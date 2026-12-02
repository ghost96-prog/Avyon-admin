// src/pages/AnalyticsPage.jsx
import React, { useState, useCallback } from 'react';
import { DollarSign, CreditCard, TrendingUp, ChevronDown, ChevronRight } from 'lucide-react';
import { api } from '../services/api';
import { useApi } from '../hooks/useApi';
import StatCard from '../components/ui/StatCard';
import PageHeader from '../components/ui/PageHeader';
import DateRangePicker from '../components/ui/DateRangePicker';
import RevenueChart from '../components/analytics/RevenueChart';
import GrowthChart from '../components/analytics/GrowthChart';
import StatusBreakdownChart from '../components/analytics/StatusBreakdownChart';
import PaymentMethodChart from '../components/analytics/PaymentMethodChart';
import PaymentsTable from '../components/analytics/PaymentsTable';
import { ErrorState } from '../components/ui/States';
import { computePresetRange, shiftRange, rangeQuery, startOfToday } from '../utils/dateRange';

export default function AnalyticsPage() {
  // The APPLIED range. It only changes when the user presses Apply (or uses the ‹ › arrows).
  const [range, setRange] = useState(() => ({ ...computePresetRange('this_month'), presetId: 'this_month' }));
  const [showPayments, setShowPayments] = useState(false);

  // Local calendar days + the browser timezone, so the server cuts days where the user lives.
  const query = rangeQuery(range.start, range.end);

  const revenue = useApi(() => api.get(`/admin/analytics/revenue?${query}`), [query]);
  const growth = useApi(() => api.get('/admin/analytics/users/growth'), []);
  const branchesQuery = useApi(() => api.get('/admin/branches'), []);

  const handleApply = useCallback((r) => setRange(r), []);

  const handleStep = useCallback((dir) => {
    setRange((prev) => ({ ...shiftRange(prev, dir), presetId: 'custom' }));
  }, []);

  // Can't step into a period that starts after today.
  const next = shiftRange(range, 1);
  const canStepForward = next.start <= startOfToday();

  if (revenue.error) {
    return <ErrorState message={revenue.error} onRetry={revenue.refetch} />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        subtitle="Revenue, growth and payments for the period you choose"
        actions={
          <DateRangePicker
            value={range}
            onApply={handleApply}
            onStep={handleStep}
            canStepForward={canStepForward}
          />
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard
          label="Recorded revenue"
          value={revenue.data ? `$${revenue.data.totalRevenue.toFixed(2)}` : '—'}
          tone="success"
          sublabel="From activation records in this period"
          icon={DollarSign}
        />
        <StatCard
          label="Payments recorded"
          value={revenue.data?.totalPayments ?? '—'}
          tone="brand"
          icon={CreditCard}
        />
        <StatCard
          label="Average payment"
          value={revenue.data ? `$${revenue.data.averagePayment.toFixed(2)}` : '—'}
          icon={TrendingUp}
        />
      </div>

      <RevenueChart data={revenue.data} isLoading={revenue.isLoading} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <GrowthChart data={growth.data} isLoading={growth.isLoading} />
        <StatusBreakdownChart branches={branchesQuery.data?.branches} isLoading={branchesQuery.isLoading} />
      </div>

      <PaymentMethodChart data={revenue.data} isLoading={revenue.isLoading} />

      <div>
        <button
          onClick={() => setShowPayments(!showPayments)}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-text)] hover:text-[var(--color-brand-700)] transition-colors"
        >
          {showPayments ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
          {showPayments ? 'Hide payment details' : 'Show payment details'}
        </button>

        {showPayments && (
          <div className="mt-3">
            <PaymentsTable start={range.start} end={range.end} />
          </div>
        )}
      </div>

      <p className="text-xs text-[var(--color-text-muted)] text-center px-2">
        Revenue reflects amounts recorded manually at subscription activation. This panel is not connected to a payment gateway.
      </p>
    </div>
  );
}
