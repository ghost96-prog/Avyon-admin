// src/components/analytics/PaymentsTable.jsx
//
// ✅ NEW — accepts optional startDate/endDate props (YYYY-MM-DD) from
// AnalyticsPage's date range control. When either changes, resets to page
// 1 and refetches with the new range. No props = unfiltered (unchanged
// behavior for any other caller).

import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../services/api';
import { rangeQuery } from '../../utils/dateRange';

const PAYMENTS_PER_PAGE = 20;

export default function PaymentsTable({ start, end }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalPayments, setTotalPayments] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);

  const rangeKey = start && end ? rangeQuery(start, end) : '';

  const fetchPayments = useCallback(async (pageNum) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: pageNum, limit: PAYMENTS_PER_PAGE });
      if (start && end) {
        // local calendar days + browser timezone (see utils/dateRange.js)
        new URLSearchParams(rangeQuery(start, end)).forEach((v, k) => params.set(k, v));
      }

      // ✅ Your api.get returns the parsed data directly, not the response object
      const data = await api.get(`/admin/analytics/payments?${params.toString()}`);

      if (!data) {
        throw new Error('No data received from server');
      }

      if (!data.payments) {
        throw new Error('Invalid response format: missing payments array');
      }

      if (!data.pagination) {
        throw new Error('Invalid response format: missing pagination');
      }

      setPayments(data.payments);
      setTotalPages(data.pagination.totalPages);
      setTotalPayments(data.pagination.total);
      setHasNext(data.pagination.hasNext);
      setHasPrev(data.pagination.hasPrev);
      setPage(pageNum);

    } catch (err) {

      if (err.message.includes('404')) {
        setError('Payments endpoint not found (404). Please ensure the backend is updated and deployed.');
      } else if (err.message.includes('401')) {
        setError('Authentication failed. Please log in again.');
      } else if (err.message.includes('403')) {
        setError('You do not have permission to view payments.');
      } else {
        setError(err.message || 'Failed to load payments');
      }
    } finally {
      setLoading(false);
    }
  }, [rangeKey]);

  // ✅ Refetch from page 1 whenever the date range changes (not just on mount)
  useEffect(() => {
    fetchPayments(1);
  }, [fetchPayments]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      fetchPayments(newPage);
    }
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return `$${amount.toFixed(2)}`;
  };

  if (error) {
    return (
      <div className="bg-[var(--color-surface)] rounded-2xl border border-[var(--color-danger)]/30 p-6">
        <div className="text-red-600 font-medium">Error loading payments</div>
        <div className="text-sm text-red-500 mt-1">{error}</div>
        <button 
          onClick={() => fetchPayments(page)}
          className="mt-3 px-4 py-2 text-sm bg-[var(--color-brand-600)] text-white rounded-lg hover:bg-[var(--color-brand-700)] transition-opacity"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-surface)] rounded-2xl shadow-[var(--shadow-card)] border border-[var(--color-border)] overflow-hidden">
      <div className="px-4 sm:px-6 py-4 border-b border-[var(--color-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-[var(--color-navy-900)]">Payment History</h3>
          <p className="text-sm text-[var(--color-text-muted)]">
            {totalPayments > 0 ? `Showing ${payments.length} of ${totalPayments} total payments` : 'No payments recorded'}
          </p>
        </div>
        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={!hasPrev || loading}
              className="px-3 py-1 text-sm border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-neutral-bg)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-sm text-[var(--color-text-muted)]">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(page + 1)}
              disabled={!hasNext || loading}
              className="px-3 py-1 text-sm border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-neutral-bg)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-[var(--color-bg)]">
            <tr>
              <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                Business
              </th>
              <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                Branch
              </th>
              <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider">
                Amount
              </th>
              <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider hidden sm:table-cell">
                Method
              </th>
              <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider hidden md:table-cell">
                Date
              </th>
              <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-[var(--color-text-muted)] uppercase tracking-wider hidden lg:table-cell">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border)]">
            {loading && payments.length === 0 ? (
              Array.from({ length: 5 }).map((_, index) => (
                <tr key={`skeleton-${index}`}>
                  <td className="px-4 sm:px-6 py-4">
                    <div className="h-4 bg-[var(--color-neutral-bg)] rounded animate-pulse w-24"></div>
                  </td>
                  <td className="px-4 sm:px-6 py-4">
                    <div className="h-4 bg-[var(--color-neutral-bg)] rounded animate-pulse w-20"></div>
                  </td>
                  <td className="px-4 sm:px-6 py-4">
                    <div className="h-4 bg-[var(--color-neutral-bg)] rounded animate-pulse w-16"></div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 hidden sm:table-cell">
                    <div className="h-4 bg-[var(--color-neutral-bg)] rounded animate-pulse w-12"></div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 hidden md:table-cell">
                    <div className="h-4 bg-[var(--color-neutral-bg)] rounded animate-pulse w-20"></div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 hidden lg:table-cell">
                    <div className="h-4 bg-[var(--color-neutral-bg)] rounded animate-pulse w-16"></div>
                  </td>
                </tr>
              ))
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan="6" className="px-4 sm:px-6 py-8 text-center text-[var(--color-text-muted)]">
                  No payment records found for this period.
                </td>
              </tr>
            ) : (
              payments.map((payment) => (
                <tr key={payment.id} className="hover:bg-[var(--color-bg)] transition-colors">
                  <td className="px-4 sm:px-6 py-4 text-sm text-[var(--color-navy-900)]">
                    <div className="font-medium">{payment.businessName}</div>
                    <div className="text-xs text-[var(--color-text-muted)] truncate max-w-[120px] sm:max-w-none">
                      {payment.ownerEmail}
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-sm text-[var(--color-navy-900)]">
                    {payment.branchName}
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-sm font-medium text-[var(--color-success)] tabular">
                    {formatCurrency(payment.amount)}
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-sm text-[var(--color-navy-900)] hidden sm:table-cell">
                    <span className="capitalize">{payment.paymentMethod}</span>
                  </td>
                  <td className="px-4 sm:px-6 py-4 text-sm text-[var(--color-navy-900)] hidden md:table-cell">
                    {formatDate(payment.createdAt)}
                  </td>
                  <td className="px-4 sm:px-6 py-4 hidden lg:table-cell">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      payment.status === 'completed' 
                        ? 'bg-[var(--color-success-bg)] text-[var(--color-success)]' 
                        : payment.status === 'pending'
                        ? 'bg-[var(--color-warning-bg)] text-[var(--color-warning)]'
                        : 'bg-[var(--color-neutral-bg)] text-[var(--color-neutral)]'
                    }`}>
                      {payment.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="px-4 sm:px-6 py-3 border-t border-[var(--color-border)] flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="text-sm text-[var(--color-text-muted)]">
            Showing {((page - 1) * PAYMENTS_PER_PAGE) + 1} - {Math.min(page * PAYMENTS_PER_PAGE, totalPayments)} of {totalPayments}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={!hasPrev || loading}
              className="px-3 py-1 text-sm border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-neutral-bg)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-sm text-[var(--color-text-muted)]">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => handlePageChange(page + 1)}
              disabled={!hasNext || loading}
              className="px-3 py-1 text-sm border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-neutral-bg)] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}