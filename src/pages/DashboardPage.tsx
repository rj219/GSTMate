import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, Clock, AlertTriangle, Users, FileText, Plus, ArrowUpRight, CheckCircle } from 'lucide-react';
import { StatCard, Card, Badge, Button, Skeleton, EmptyState } from '../components/ui';
import { invoiceApi } from '../services/api';
import type { DashboardStats, InvoiceResponse } from '../types';
import { formatCurrency, formatDate, cn } from '../utils';
import { STATUS_CONFIG } from '../types';
import { useAuth } from '../context/AuthContext';

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [invoices, setInvoices] = useState<InvoiceResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    Promise.all([invoiceApi.getDashboardStats(), invoiceApi.getAll()])
      .then(([s, inv]) => { setStats(s); setInvoices(inv.invoices.slice(0, 6)); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-sm text-void-400 font-medium">{greeting},</p>
          <h1 className="font-display text-3xl font-bold text-white mt-0.5 tracking-tight">
            {user?.name || 'Welcome back'} <span className="text-gold-400">✦</span>
          </h1>
          <p className="text-sm text-void-500 mt-1">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <Link to="/invoices/create">
          <Button variant="gold" icon={<Plus className="w-4 h-4" />}>
            New Invoice
          </Button>
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)
        ) : (
          <>
            <StatCard label="Total Revenue" value={formatCurrency(stats?.totalRevenue ?? 0)}
              icon={<TrendingUp className="w-5 h-5" />} color="gold" delay={0} />
            <StatCard label="Pending Amount" value={formatCurrency(stats?.pendingAmount ?? 0)}
              icon={<Clock className="w-5 h-5" />} color="teal" delay={75}
              sub={`${stats?.totalInvoices ?? 0} total invoices`} />
            <StatCard label="Overdue" value={String(stats?.overdueInvoices ?? 0)}
              icon={<AlertTriangle className="w-5 h-5" />} color="rose" delay={150}
              sub="Needs attention" />
            <StatCard label="Total Clients" value={String(stats?.totalClients ?? 0)}
              icon={<Users className="w-5 h-5" />} color="emerald" delay={225} />
          </>
        )}
      </div>

      {/* Recent invoices */}
      <Card glow>
        <div className="px-6 py-4 border-b border-void-700/50 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">Recent Invoices</h2>
            <p className="text-xs text-void-500 mt-0.5">Latest billing activity</p>
          </div>
          <Link to="/invoices">
            <Button variant="outline" size="sm" iconRight={<ArrowUpRight className="w-3.5 h-3.5" />}>
              View all
            </Button>
          </Link>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)}
          </div>
        ) : invoices.length === 0 ? (
          <EmptyState icon={<FileText className="w-8 h-8" />} title="No invoices yet"
            body="Create your first invoice to see it here."
            action={<Link to="/invoices/create"><Button variant="gold" size="sm" icon={<Plus className="w-4 h-4" />}>Create Invoice</Button></Link>} />
        ) : (
          <div className="divide-y divide-void-800/50">
            {invoices.map((inv, i) => {
              const sc = STATUS_CONFIG[inv.status] ?? { label: inv.status };
              return (
                <Link key={inv.id} to={`/invoices/${inv.id}`}
                  className="flex items-center gap-4 px-6 py-4 hover:bg-void-800/30 transition-colors group"
                  style={{ animationDelay: `${i * 50}ms` }}>
                  <div className="w-9 h-9 rounded-xl bg-void-800/60 border border-void-700/50 flex items-center justify-center flex-shrink-0 group-hover:border-gold-500/30 transition-colors">
                    <FileText className="w-4 h-4 text-void-400 group-hover:text-gold-400 transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-white font-mono truncate">{inv.invoiceNumber}</p>
                      <Badge variant={inv.status === 'PAID' ? 'success' : inv.status === 'OVERDUE' ? 'danger' : inv.status === 'SENT' ? 'teal' : 'muted'} dot>
                        {sc.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-void-400 mt-0.5 truncate">{inv.clientName} · {formatDate(inv.issueDate)}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-semibold text-white font-mono">{formatCurrency(inv.total)}</p>
                    <p className="text-[10px] text-void-500 mt-0.5">{inv.gstType === 'IGST' ? 'IGST' : 'CGST+SGST'}</p>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-void-600 group-hover:text-gold-400 transition-colors flex-shrink-0" />
                </Link>
              );
            })}
          </div>
        )}
      </Card>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: Plus, label: 'New Invoice', sub: 'Bill a client', to: '/invoices/create', accent: true },
          { icon: Users, label: 'Add Client', sub: 'Save client details', to: '/clients/create', accent: false },
          { icon: CheckCircle, label: 'Mark Paid', sub: 'Update invoice status', to: '/invoices', accent: false },
        ].map(({ icon: Icon, label, sub, to, accent }) => (
          <Link key={label} to={to}
            className={cn(
              'group flex items-center gap-4 p-4 rounded-2xl border transition-all duration-200 hover:shadow-card-hover',
              accent
                ? 'bg-gold-500/10 border-gold-500/30 hover:bg-gold-500/15 hover:border-gold-500/50'
                : 'bg-void-900/60 border-void-700/50 hover:border-void-600/80'
            )}>
            <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-200',
              accent ? 'bg-gold-500/20 text-gold-400 group-hover:bg-gold-500/30' : 'bg-void-800/60 text-void-400 group-hover:text-white group-hover:bg-void-700/60')}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className={cn('text-sm font-semibold', accent ? 'text-gold-300' : 'text-white')}>{label}</p>
              <p className="text-xs text-void-500">{sub}</p>
            </div>
            <ArrowUpRight className="w-4 h-4 ml-auto text-void-600 group-hover:text-void-400 transition-colors" />
          </Link>
        ))}
      </div>
    </div>
  );
};

export default DashboardPage;
