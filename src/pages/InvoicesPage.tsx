import React, { useEffect, useState, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FileText, Plus, Search, RefreshCw, Download, CheckCircle2, Trash2, ArrowRight, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, Button, Badge, EmptyState, Skeleton, Modal } from '../components/ui';
import { invoiceApi } from '../services/api';
import type { InvoiceResponse, InvoiceStatus } from '../types';
import { STATUS_CONFIG } from '../types';
import { formatCurrency, formatDate } from '../utils';

const STATUS_FILTERS: { label: string; value: InvoiceStatus | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Paid', value: 'PAID' },
  { label: 'Sent', value: 'SENT' },
  { label: 'Overdue', value: 'OVERDUE' },
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const InvoicesPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [invoices, setInvoices] = useState<InvoiceResponse[]>([]);
  const [filtered, setFiltered] = useState<InvoiceResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'ALL'>('ALL');
  const [deleteTarget, setDeleteTarget] = useState<InvoiceResponse | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [markingPaid, setMarkingPaid] = useState<string | null>(null);

  const clientIdFilter = searchParams.get('clientId');

  const fetchInvoices = useCallback(async () => {
    setLoading(true);
    try {
      const res = clientIdFilter
        ? await invoiceApi.getByClient(clientIdFilter)
        : await invoiceApi.getAll();
      setInvoices(res.invoices);
    } catch { toast.error('Failed to load invoices'); }
    finally { setLoading(false); }
  }, [clientIdFilter]);

  useEffect(() => { fetchInvoices(); }, [fetchInvoices]);

  // Local filter
  useEffect(() => {
    let list = [...invoices];
    if (statusFilter !== 'ALL') list = list.filter(i => i.status === statusFilter);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(i =>
        i.invoiceNumber.toLowerCase().includes(q) ||
        i.clientName.toLowerCase().includes(q)
      );
    }
    setFiltered(list);
  }, [invoices, statusFilter, search]);

  const handleMarkPaid = async (inv: InvoiceResponse) => {
    setMarkingPaid(inv.id);
    try {
      const updated = await invoiceApi.markPaid(inv.id);
      setInvoices(prev => prev.map(i => i.id === updated.id ? updated : i));
      toast.success('Invoice marked as paid');
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed'); }
    finally { setMarkingPaid(null); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await invoiceApi.delete(deleteTarget.id);
      toast.success('Invoice deleted');
      setDeleteTarget(null);
      fetchInvoices();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Delete failed'); }
    finally { setDeleting(false); }
  };

  const totalShown = filtered.reduce((s, i) => s + i.total, 0);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Invoices</h1>
          <p className="text-sm text-void-400 mt-1">
            {filtered.length} invoice{filtered.length !== 1 ? 's' : ''} · {formatCurrency(totalShown)} total
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" size="sm" icon={<RefreshCw className="w-4 h-4" />} onClick={fetchInvoices}>
            Refresh
          </Button>
          <Link to="/invoices/create">
            <Button variant="gold" icon={<Plus className="w-4 h-4" />}>New Invoice</Button>
          </Link>
        </div>
      </div>

      {/* Filters row */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-void-500 pointer-events-none" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search invoice or client…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-void-800/80 border border-void-600/50 text-sm text-white placeholder:text-void-500 focus:outline-none focus:ring-1 focus:ring-gold-500/30 focus:border-gold-500/50 transition-all"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-void-500 flex-shrink-0" />
          {STATUS_FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 ${
                statusFilter === f.value
                  ? 'bg-gold-500 text-void-950 shadow-glow-gold'
                  : 'bg-void-800/60 text-void-400 hover:text-white hover:bg-void-700/60 border border-void-700/50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 rounded-xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<FileText className="w-7 h-7" />}
            title="No invoices found"
            body={search || statusFilter !== 'ALL' ? 'Try adjusting your filters' : 'Create your first invoice'}
            action={
              !search && statusFilter === 'ALL' && (
                <Link to="/invoices/create">
                  <Button variant="gold" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>Create Invoice</Button>
                </Link>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-void-800/60">
                  {['Invoice #', 'Client', 'Date', 'Due Date', 'GST Type', 'Amount', 'Status', ''].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-[10px] font-bold text-void-500 uppercase tracking-widest whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-void-800/30">
                {filtered.map((inv, i) => {
                  const sc = STATUS_CONFIG[inv.status] ?? { label: inv.status };
                  const isPaying = markingPaid === inv.id;
                  return (
                    <tr
                      key={inv.id}
                      className="group hover:bg-void-800/25 transition-colors"
                      style={{ animationDelay: `${i * 30}ms` }}
                    >
                      <td className="px-4 py-3.5">
                        <Link to={`/invoices/${inv.id}`} className="font-mono text-sm font-semibold text-gold-400 hover:text-gold-300 transition-colors">
                          {inv.invoiceNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-sm font-medium text-white">{inv.clientName}</p>
                      </td>
                      <td className="px-4 py-3.5 text-sm text-void-400 whitespace-nowrap">{formatDate(inv.issueDate)}</td>
                      <td className="px-4 py-3.5 text-sm text-void-400 whitespace-nowrap">{formatDate(inv.dueDate)}</td>
                      <td className="px-4 py-3.5">
                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                          inv.gstType === 'IGST'
                            ? 'bg-navy-800/40 text-navy-300 border-navy-700/40'
                            : 'bg-teal-500/10 text-teal-300 border-teal-500/20'
                        }`}>
                          {inv.gstType === 'IGST' ? 'IGST' : 'CGST+SGST'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="text-sm font-semibold font-mono text-white whitespace-nowrap">{formatCurrency(inv.total)}</p>
                        <p className="text-[10px] text-void-500">GST: {formatCurrency(inv.gstAmount)}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge
                          variant={inv.status === 'PAID' ? 'success' : inv.status === 'OVERDUE' ? 'danger' : inv.status === 'SENT' ? 'teal' : inv.status === 'CANCELLED' ? 'muted' : 'muted'}
                          dot
                        >
                          {sc.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link to={`/invoices/${inv.id}`}>
                            <button className="p-1.5 rounded-lg hover:bg-void-700 text-void-400 hover:text-gold-400 transition-colors" title="View">
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </Link>
                          {inv.status !== 'PAID' && inv.status !== 'CANCELLED' && (
                            <button
                              onClick={() => handleMarkPaid(inv)}
                              disabled={isPaying}
                              className="p-1.5 rounded-lg hover:bg-emerald-500/15 text-void-400 hover:text-emerald-400 transition-colors"
                              title="Mark Paid"
                            >
                              {isPaying ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                            </button>
                          )}
                          <button
                            onClick={() => setDeleteTarget(inv)}
                            className="p-1.5 rounded-lg hover:bg-rose-500/15 text-void-400 hover:text-rose-400 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Delete confirm */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Invoice">
        <div className="px-6 py-5">
          <p className="text-void-300 text-sm">
            Delete invoice <span className="text-gold-400 font-mono font-semibold">{deleteTarget?.invoiceNumber}</span>?
            This is permanent and cannot be reversed.
          </p>
          <div className="flex gap-3 mt-6">
            <Button variant="ghost" className="flex-1" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" className="flex-1" loading={deleting} onClick={handleDelete}
              icon={<Trash2 className="w-4 h-4" />}>
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default InvoicesPage;
