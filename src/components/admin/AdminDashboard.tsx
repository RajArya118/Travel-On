import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  DollarSign,
  Globe,
  Mail,
  ShieldCheck,
  Trash2,
  Users
} from 'lucide-react';
import {
  adminApi,
  AdminBookingItem,
  AdminInquiryItem,
  AdminStats,
  catalogApi
} from '../../services/api';
import { Destination, PageRoute } from '../../types/travel';

interface AdminDashboardProps {
  onNavigate: (page: PageRoute) => void;
  showToast: (msg: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate, showToast }) => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [bookings, setBookings] = useState<AdminBookingItem[]>([]);
  const [inquiries, setInquiries] = useState<AdminInquiryItem[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [s, b, i, d] = await Promise.all([
        adminApi.getStats(),
        adminApi.getBookings(),
        adminApi.getInquiries(),
        catalogApi.getDestinations()
      ]);
      setStats(s);
      setBookings(b);
      setInquiries(i);
      setDestinations(d);
    } catch {
      showToast('Unable to load admin telemetry');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadDashboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleToggleBookingStatus = async (item: AdminBookingItem) => {
    const nextStatus = item.status === 'CONFIRMED' ? 'CANCELLED' : 'CONFIRMED';
    try {
      const updated = await adminApi.updateBookingStatus(item._id, { status: nextStatus });
      setBookings((prev) => prev.map((b) => (b._id === item._id ? { ...b, status: updated.status } : b)));
      showToast(`Booking ${item.reference} marked ${nextStatus}`);
    } catch {
      showToast('Failed to update booking status');
    }
  };

  const handleResolveInquiry = async (item: AdminInquiryItem) => {
    try {
      const updated = await adminApi.resolveInquiry(item._id, !item.resolved);
      setInquiries((prev) => prev.map((q) => (q._id === item._id ? updated : q)));
      showToast(updated.resolved ? 'Inquiry resolved' : 'Inquiry reopened');
    } catch {
      showToast('Failed to update inquiry');
    }
  };

  const handleDeactivateDestination = async (slug: string) => {
    try {
      await adminApi.deactivateDestination(slug);
      setDestinations((prev) => prev.filter((d) => d.id !== slug));
      showToast(`Destination '${slug}' deactivated`);
    } catch {
      showToast('Failed to deactivate destination');
    }
  };

  return (
    <section className="py-12 bg-[#F5F7FA] min-h-[75vh]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#087EAA] text-xs font-mono font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>ADMIN CONCIERGE OPERATIONS</span>
            </div>
            <h1 className="text-3xl font-extrabold text-[#071827] mt-1">Wanderlust Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => void loadDashboard()}
              className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#071827] hover:bg-slate-50"
            >
              Refresh Data
            </button>
            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="px-4 py-2.5 rounded-xl bg-[#071827] text-white text-xs font-semibold hover:bg-[#087EAA] transition"
            >
              Back to Profile
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>MEMBERS</span>
              <Users className="w-4 h-4 text-[#087EAA]" />
            </div>
            <div className="text-3xl font-extrabold text-[#071827] mt-2">
              {loading ? '—' : (stats?.totalUsers ?? 0)}
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>BOOKINGS</span>
              <CheckCircle2 className="w-4 h-4 text-[#087EAA]" />
            </div>
            <div className="text-3xl font-extrabold text-[#071827] mt-2">
              {loading ? '—' : (stats?.totalBookings ?? 0)}
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>PAID REVENUE</span>
              <DollarSign className="w-4 h-4 text-[#FF8A45]" />
            </div>
            <div className="text-3xl font-extrabold text-[#071827] mt-2 font-mono">
              {loading ? '—' : `$${(stats?.paidRevenueUsd ?? 0).toLocaleString()}`}
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-xs font-mono text-slate-500">
              <span>OPEN INQUIRIES</span>
              <Mail className="w-4 h-4 text-[#087EAA]" />
            </div>
            <div className="text-3xl font-extrabold text-[#071827] mt-2">
              {loading ? '—' : (stats?.openInquiries ?? 0)}
            </div>
          </div>
        </div>

        {/* Bookings Table */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-[#071827]">Recent Reservations</h2>
          {bookings.length === 0 ? (
            <p className="text-sm text-slate-500">No bookings recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-mono text-slate-500">
                    <th className="py-2 pr-4">REF</th>
                    <th className="py-2 pr-4">ITINERARY</th>
                    <th className="py-2 pr-4">GUEST</th>
                    <th className="py-2 pr-4">TOTAL</th>
                    <th className="py-2 pr-4">PAYMENT</th>
                    <th className="py-2 pr-4">STATUS</th>
                    <th className="py-2">ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b._id} className="border-b border-slate-100">
                      <td className="py-3 pr-4 font-mono text-xs font-bold text-[#087EAA]">{b.reference}</td>
                      <td className="py-3 pr-4 font-semibold text-[#071827]">{b.title}</td>
                      <td className="py-3 pr-4 text-xs text-slate-600">{b.user?.email || 'Member'}</td>
                      <td className="py-3 pr-4 font-mono">${b.totalUsd.toLocaleString()}</td>
                      <td className="py-3 pr-4 text-xs font-mono">{b.paymentStatus || 'UNPAID'}</td>
                      <td className="py-3 pr-4 text-xs font-semibold">{b.status}</td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => void handleToggleBookingStatus(b)}
                          className="px-3 py-1 rounded-lg bg-[#F5F7FA] hover:bg-slate-200 text-xs font-semibold text-[#071827]"
                        >
                          {b.status === 'CONFIRMED' ? 'Cancel' : 'Confirm'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Inquiries & Destination Manager */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-[#071827]">Concierge & Newsletter Inquiries</h2>
            {inquiries.length === 0 ? (
              <p className="text-sm text-slate-500">No inquiries found.</p>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {inquiries.map((inq) => (
                  <div
                    key={inq._id}
                    className="p-4 rounded-2xl bg-[#F5F7FA] border border-slate-200 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs font-mono">
                        <span className="text-[#087EAA] font-bold">{inq.type}</span>
                        <span className="text-slate-500">{inq.email}</span>
                      </div>
                      {inq.subject && <div className="text-sm font-bold text-[#071827]">{inq.subject}</div>}
                      {inq.message && <p className="text-xs text-slate-600">{inq.message}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleResolveInquiry(inq)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 ${
                        inq.resolved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-[#071827] text-white hover:bg-[#087EAA]'
                      }`}
                    >
                      {inq.resolved ? 'Resolved' : 'Resolve'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#087EAA]" />
              <h2 className="text-lg font-bold text-[#071827]">Active Catalog Destinations ({destinations.length})</h2>
            </div>
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {destinations.map((dest) => (
                <div
                  key={dest.id}
                  className="p-3 rounded-2xl bg-[#F5F7FA] border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold text-[#071827]">{dest.name}</div>
                    <div className="text-xs text-slate-500 font-mono">
                      {dest.country} • ${dest.price.toLocaleString()}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeactivateDestination(dest.id)}
                    className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-white transition"
                    title="Deactivate Destination"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
