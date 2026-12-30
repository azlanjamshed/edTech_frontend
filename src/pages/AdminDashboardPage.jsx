import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Download,
  IndianRupee,
  ShoppingBag,
  UploadCloud,
  Users,
} from 'lucide-react';
import apiClient from '../api/apiClient';
import { ENDPOINTS } from '../api/endpoints';
import AdminSidebar from '../components/admin/AdminSidebar';
import Badge from '../components/common/Badge';
import Button from '../components/common/Button';
import Loader from '../components/common/Loader';
import Seo from '../components/Seo';
import { formatDateTime, formatINR } from '../utils/format';

export const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    const loadStats = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await apiClient.get(ENDPOINTS.ADMIN.STATS);
        if (!ignore) setData(res.data.data);
      } catch (err) {
        if (!ignore) setError(err.message);
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    loadStats();
    return () => {
      ignore = true;
    };
  }, []);

  const stats = data?.stats || {};
  const recentOrders = data?.recentOrders || [];
  const recentDownloads = data?.recentDownloads || [];

  const statCards = [
    {
      label: 'Total Revenue',
      value: formatINR(stats.totalRevenuePaise || 0),
      icon: IndianRupee,
      tone: 'bg-limehl/30 text-ink',
    },
    {
      label: 'Students',
      value: stats.totalStudents ?? 0,
      icon: Users,
      tone: 'bg-sky-100 text-skyaccent',
    },
    {
      label: 'Paid Orders',
      value: stats.paidOrders ?? 0,
      icon: ShoppingBag,
      tone: 'bg-cobalt/12 text-cobalt',
    },
    {
      label: 'Active Courses',
      value: stats.activeCourses ?? 0,
      icon: BookOpen,
      tone: 'bg-amber-100 text-amber-700',
    },
  ];

  return (
    <div className="flex flex-col lg:flex-row">
      <Seo title="Admin Dashboard" noIndex />
      <AdminSidebar />

      <main className="flex-1 p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="font-display text-3xl font-bold text-ink">Admin Overview</h1>
            <p className="mt-1 text-sm text-ink/70">
              Monitor sales, student enrollments, active courses, and access audits.
            </p>
          </div>
          <Link to="/admin/upload">
            <Button variant="primary">
              <UploadCloud className="h-4 w-4" />
              Upload New PDF
            </Button>
          </Link>
        </div>

        {loading ? (
          <Loader label="Loading dashboard metrics..." />
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : (
          <>
            <div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {statCards.map(({ label, value, icon: Icon, tone }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-stone-300 bg-white p-5 shadow-card"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-ink/55">
                      {label}
                    </span>
                    <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${tone}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-display text-2xl font-extrabold text-ink">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-8 grid gap-6 xl:grid-cols-12">
              {/* Recent Orders */}
              <div className="rounded-2xl border border-stone-300 bg-white shadow-card xl:col-span-8">
                <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
                  <h2 className="text-sm font-bold text-ink">Recent Orders</h2>
                  <span className="text-xs text-ink/60">
                    {stats.totalOrders ?? 0} total
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left text-sm">
                    <thead className="bg-paper text-[11px] font-bold uppercase tracking-wider text-ink/60">
                      <tr>
                        <th className="px-5 py-3">Student</th>
                        <th className="px-4 py-3">Course</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {recentOrders.map((o) => (
                        <tr key={o.id}>
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-ink">{o.student_name}</p>
                            <p className="text-xs text-ink/60">{o.student_email}</p>
                          </td>
                          <td className="px-4 py-3.5 text-ink/80">{o.course_title}</td>
                          <td className="px-4 py-3.5 font-bold text-ink">
                            {formatINR(o.amount_paise)}
                          </td>
                          <td className="px-4 py-3.5">
                            <Badge
                              tone={
                                o.status === 'PAID'
                                  ? 'emerald'
                                  : o.status === 'FAILED'
                                  ? 'red'
                                  : 'amber'
                              }
                            >
                              {o.status}
                            </Badge>
                          </td>
                          <td className="px-5 py-3.5 text-right text-xs text-ink/60">
                            {formatDateTime(o.created_at)}
                          </td>
                        </tr>
                      ))}
                      {recentOrders.length === 0 && (
                        <tr>
                          <td
                            colSpan={5}
                            className="px-5 py-10 text-center text-sm text-ink/50"
                          >
                            No orders recorded yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recent Downloads Audit */}
              <div className="rounded-2xl border border-stone-300 bg-white shadow-card xl:col-span-4">
                <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
                  <h2 className="flex items-center gap-2 text-sm font-bold text-ink">
                    <Download className="h-4 w-4 text-cobalt" />
                    Access Audit Log
                  </h2>
                  <span className="text-xs text-ink/60">{stats.totalDownloads ?? 0} total</span>
                </div>
                <div className="divide-y divide-stone-100">
                  {recentDownloads.map((log) => (
                    <div key={log.id} className="px-5 py-3.5">
                      <p className="text-xs font-bold text-ink">{log.student_name}</p>
                      <p className="truncate text-xs text-ink/70">{log.course_title}</p>
                      <p className="mt-1 font-mono text-[10px] text-ink/50">
                        {formatDateTime(log.downloaded_at)}
                        {log.ip_address ? ` • ${log.ip_address}` : ''}
                      </p>
                    </div>
                  ))}
                  {recentDownloads.length === 0 && (
                    <p className="px-5 py-10 text-center text-xs text-ink/50">
                      No reading sessions logged yet.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default AdminDashboardPage;
