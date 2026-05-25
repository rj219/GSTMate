import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Edit2, Trash2, Printer, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, Button, Badge, Skeleton, Modal } from '../components/ui';
import { invoiceApi } from '../services/api';
import type { InvoiceResponse } from '../types';
import { STATUS_CONFIG } from '../types';
import { formatCurrency, formatDate, amountInWords } from '../utils';

const InvoiceDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<InvoiceResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [markingPaid, setMarkingPaid] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    invoiceApi.getById(id)
      .then(setInvoice)
      .catch(() => toast.error('Invoice not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleMarkPaid = async () => {
    if (!invoice) return;
    setMarkingPaid(true);
    try {
      const updated = await invoiceApi.markPaid(invoice.id);
      setInvoice(updated);
      toast.success('Marked as paid');
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed'); }
    finally { setMarkingPaid(false); }
  };

  const handleDelete = async () => {
    if (!invoice) return;
    setDeleting(true);
    try {
      await invoiceApi.delete(invoice.id);
      toast.success('Invoice deleted');
      navigate('/invoices');
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Delete failed'); }
    finally { setDeleting(false); }
  };

  if (loading) return (
    <div className="space-y-4 animate-fade-up">
      <Skeleton className="h-10 w-48 rounded-xl" />
      <Skeleton className="h-96 rounded-2xl" />
    </div>
  );

  if (!invoice) return (
    <div className="text-center py-20">
      <p className="text-void-400">Invoice not found</p>
      <Link to="/invoices"><Button variant="gold" className="mt-4">Back to Invoices</Button></Link>
    </div>
  );

  const sc = STATUS_CONFIG[invoice.status] ?? { label: invoice.status };
  const isCgst = invoice.gstType === 'CGST_SGST';

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <Button type="button" variant="ghost" size="sm" onClick={() => navigate('/invoices')} icon={<ArrowLeft className="w-4 h-4" />}>
            Back
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-2xl font-bold text-white font-mono">{invoice.invoiceNumber}</h1>
              <Badge variant={invoice.status === 'PAID' ? 'success' : invoice.status === 'OVERDUE' ? 'danger' : invoice.status === 'SENT' ? 'teal' : 'muted'} dot>
                {sc.label}
              </Badge>
            </div>
            <p className="text-sm text-void-400 mt-0.5">{invoice.clientName} · {formatDate(invoice.issueDate)}</p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" icon={<Printer className="w-4 h-4" />} onClick={() => window.print()}>
            Print
          </Button>
          {invoice.status !== 'PAID' && invoice.status !== 'CANCELLED' && (
            <Button variant="success" size="sm" loading={markingPaid} onClick={handleMarkPaid}
              icon={<CheckCircle2 className="w-4 h-4" />}>
              Mark Paid
            </Button>
          )}
          <Link to={`/invoices/edit/${invoice.id}`}>
            <Button variant="outline" size="sm" icon={<Edit2 className="w-4 h-4" />}>Edit</Button>
          </Link>
          <Button variant="danger" size="sm" onClick={() => setShowDelete(true)} icon={<Trash2 className="w-4 h-4" />}>
            Delete
          </Button>
        </div>
      </div>

      {/* Invoice paper */}
      <Card className="overflow-hidden" id="invoice-print">
        {/* Invoice header bar */}
        <div className="bg-gradient-to-r from-void-800 to-void-900 border-b border-void-700/50 px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
            <div>
              <h2 className="font-display text-3xl font-bold text-white tracking-wide">TAX INVOICE</h2>
              <div className="flex items-center gap-3 mt-2">
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                  isCgst
                    ? 'bg-teal-500/10 text-teal-300 border-teal-500/20'
                    : 'bg-navy-800/40 text-navy-300 border-navy-700/40'
                }`}>
                  {isCgst ? 'CGST + SGST (Intra-State)' : 'IGST (Inter-State)'}
                </span>
                {invoice.status === 'PAID' && (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                    ✓ PAID
                  </span>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="font-mono text-xl font-bold text-gold-400">{invoice.invoiceNumber}</p>
              <p className="text-sm text-void-400 mt-1">Issue Date: <span className="text-void-200">{formatDate(invoice.issueDate)}</span></p>
              <p className="text-sm text-void-400">Due Date: <span className="text-void-200">{formatDate(invoice.dueDate)}</span></p>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-8">
          {/* Billed to */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl bg-void-800/40 border border-void-700/40 p-4">
              <p className="text-[10px] font-bold text-void-500 uppercase tracking-widest mb-2">Billed To</p>
              <p className="font-semibold text-white">{invoice.clientName}</p>
              <p className="text-xs text-void-400 mt-1">Client ID: <span className="font-mono">{invoice.clientId}</span></p>
            </div>
            <div className="rounded-xl bg-void-800/40 border border-void-700/40 p-4">
              <p className="text-[10px] font-bold text-void-500 uppercase tracking-widest mb-2">Invoice Info</p>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-void-400">GST Type</span>
                  <span className="text-void-200 font-medium">{invoice.gstType}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-void-400">Status</span>
                  <Badge variant={invoice.status === 'PAID' ? 'success' : invoice.status === 'OVERDUE' ? 'danger' : 'muted'} dot>
                    {sc.label}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Line items */}
          <div>
            <div className="overflow-x-auto rounded-xl border border-void-700/40 bg-void-800/20">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-void-700/40 bg-void-800/60">
                    <th className="text-left px-4 py-3 text-[10px] font-bold text-void-400 uppercase tracking-widest">#</th>
                    <th className="text-left px-4 py-3 text-[10px] font-bold text-void-400 uppercase tracking-widest">Description</th>
                    <th className="text-center px-3 py-3 text-[10px] font-bold text-void-400 uppercase tracking-widest">HSN/SAC</th>
                    <th className="text-right px-3 py-3 text-[10px] font-bold text-void-400 uppercase tracking-widest">Qty</th>
                    <th className="text-right px-3 py-3 text-[10px] font-bold text-void-400 uppercase tracking-widest">Rate</th>
                    <th className="text-right px-3 py-3 text-[10px] font-bold text-void-400 uppercase tracking-widest">Amount</th>
                    <th className="text-right px-3 py-3 text-[10px] font-bold text-void-400 uppercase tracking-widest">GST %</th>
                    <th className="text-right px-4 py-3 text-[10px] font-bold text-void-400 uppercase tracking-widest">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-void-800/40">
                  {invoice.items.map((item, i) => (
                    <tr key={item.id} className="hover:bg-void-800/20 transition-colors">
                      <td className="px-4 py-3.5 text-void-500 font-mono text-xs">{i + 1}</td>
                      <td className="px-4 py-3.5 font-medium text-void-100">{item.description}</td>
                      <td className="px-3 py-3.5 text-center font-mono text-xs text-void-400">{item.hsnSac}</td>
                      <td className="px-3 py-3.5 text-right font-mono text-void-200">{item.quantity}</td>
                      <td className="px-3 py-3.5 text-right font-mono text-void-200">{formatCurrency(item.rate)}</td>
                      <td className="px-3 py-3.5 text-right font-mono text-void-200">{formatCurrency(item.amount)}</td>
                      <td className="px-3 py-3.5 text-right">
                        <span className="text-xs font-semibold text-gold-400">{item.gstRate}%</span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-semibold text-white">{formatCurrency(item.totalAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals */}
          <div className="flex flex-col md:flex-row md:justify-end gap-6">
            {invoice.notes && (
              <div className="flex-1 rounded-xl bg-void-800/30 border border-void-700/40 p-4">
                <p className="text-[10px] font-bold text-void-500 uppercase tracking-widest mb-2">Notes</p>
                <p className="text-sm text-void-300">{invoice.notes}</p>
              </div>
            )}

            <div className="w-full md:w-72 rounded-xl bg-void-800/40 border border-void-700/40 overflow-hidden">
              <div className="divide-y divide-void-700/40">
                <div className="flex justify-between px-4 py-2.5 text-sm">
                  <span className="text-void-400">Subtotal</span>
                  <span className="font-mono text-void-200">{formatCurrency(invoice.subtotal)}</span>
                </div>

                {isCgst ? (
                  <>
                    <div className="flex justify-between px-4 py-2.5 text-sm">
                      <span className="text-void-400">CGST</span>
                      <span className="font-mono text-void-200">{formatCurrency(invoice.gstAmount / 2)}</span>
                    </div>
                    <div className="flex justify-between px-4 py-2.5 text-sm">
                      <span className="text-void-400">SGST</span>
                      <span className="font-mono text-void-200">{formatCurrency(invoice.gstAmount / 2)}</span>
                    </div>
                  </>
                ) : (
                  <div className="flex justify-between px-4 py-2.5 text-sm">
                    <span className="text-void-400">IGST</span>
                    <span className="font-mono text-void-200">{formatCurrency(invoice.gstAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between px-4 py-3.5 bg-gold-500/10 border-t border-gold-500/20">
                  <span className="font-bold text-white">Grand Total</span>
                  <span className="font-mono font-bold text-gold-400 text-lg">{formatCurrency(invoice.total)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Amount in words */}
          <div className="rounded-xl bg-void-800/30 border border-void-700/30 px-4 py-3">
            <p className="text-[10px] font-bold text-void-500 uppercase tracking-widest mb-1">Amount in Words</p>
            <p className="text-sm font-medium text-void-200 italic">{amountInWords(invoice.total)}</p>
          </div>
        </div>
      </Card>

      {/* Delete modal */}
      <Modal open={showDelete} onClose={() => setShowDelete(false)} title="Delete Invoice">
        <div className="px-6 py-5">
          <p className="text-void-300 text-sm">
            Permanently delete invoice <span className="text-gold-400 font-mono font-semibold">{invoice.invoiceNumber}</span>?
          </p>
          <div className="flex gap-3 mt-6">
            <Button variant="ghost" className="flex-1" onClick={() => setShowDelete(false)}>Cancel</Button>
            <Button variant="danger" className="flex-1" loading={deleting} onClick={handleDelete}
              icon={<Trash2 className="w-4 h-4" />}>Delete</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default InvoiceDetailPage;
