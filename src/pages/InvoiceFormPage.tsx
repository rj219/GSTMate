import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft, Plus, Trash2, Save, Send,
  ChevronDown, ChevronUp, Zap, Package, Users
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, Input, Select, Textarea, Button, Divider, Badge } from '../components/ui';
import { invoiceApi, clientApi } from '../services/api';
import type { ClientResponse } from '../types';
import { GST_RATES } from '../types';
import { formatCurrency, computeItem, today, addDays, amountInWords } from '../utils';

// ─── Schema ───────────────────────────────────────────────────────────────────

const itemSchema = z.object({
  description: z.string().min(1, 'Required'),
  hsnSac: z.string().min(4, 'Min 4 digits'),
  quantity: z.coerce.number().positive('Must be > 0'),
  rate: z.coerce.number().positive('Must be > 0'),
  gstRate: z.coerce.number().refine(v => GST_RATES.includes(v as never), { message: 'Invalid rate' }),
});

const invoiceSchema = z.object({
  clientId: z.string().min(1, 'Select a client'),
  issueDate: z.string().min(1, 'Required'),
  dueDate: z.string().min(1, 'Required'),
  gstType: z.enum(['CGST_SGST', 'IGST']),
  items: z.array(itemSchema).min(1, 'Add at least one item'),
  notes: z.string().optional(),
});
type InvoiceForm = z.infer<typeof invoiceSchema>;

const gstRateOptions = GST_RATES.map(r => ({ label: `${r}%`, value: r }));
const gstTypeOptions = [
  { label: 'CGST + SGST (Intra-State)', value: 'CGST_SGST' },
  { label: 'IGST (Inter-State)', value: 'IGST' },
];

const DEFAULT_ITEM = { description: '', hsnSac: '', quantity: 1, rate: 0, gstRate: 18 };

// ─── Component ────────────────────────────────────────────────────────────────

const InvoiceFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [clients, setClients] = useState<ClientResponse[]>([]);
  const [nextNumber, setNextNumber] = useState('');
  const [expandedSections, setExpandedSections] = useState({ details: true, items: true, notes: false });

  const { register, handleSubmit, control, reset, watch, formState: { errors, isSubmitting } } = useForm<InvoiceForm>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      issueDate: today(),
      dueDate: addDays(today(), 30),
      gstType: 'CGST_SGST',
      items: [{ ...DEFAULT_ITEM }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'items' });

  // Load clients + next number
  useEffect(() => {
    Promise.all([
      clientApi.getAll(),
      invoiceApi.getNextNumber(),
    ]).then(([clientsRes, num]) => {
      setClients(clientsRes.clients);
      setNextNumber(num);
    }).catch(() => {});
  }, []);

  // Load existing invoice for edit
  useEffect(() => {
    if (!id) return;
    invoiceApi.getById(id).then(inv => {
      reset({
        clientId: inv.clientId,
        issueDate: inv.issueDate,
        dueDate: inv.dueDate,
        gstType: inv.gstType,
        notes: inv.notes || '',
        items: inv.items.map(i => ({
          description: i.description,
          hsnSac: i.hsnSac,
          quantity: i.quantity,
          rate: i.rate,
          gstRate: i.gstRate,
        })),
      });
    }).catch(() => toast.error('Failed to load invoice'));
  }, [id, reset]);

  const toggle = (k: keyof typeof expandedSections) =>
    setExpandedSections(s => ({ ...s, [k]: !s[k] }));

  // Live totals
  const itemsWatch = useWatch({ control, name: 'items' });
  const gstType = watch('gstType');

  const totals = React.useMemo(() => {
    let subtotal = 0, gstAmount = 0;
    (itemsWatch || []).forEach(item => {
      const { amount, gstAmount: ga } = computeItem(
        Number(item?.quantity) || 0,
        Number(item?.rate) || 0,
        Number(item?.gstRate) || 0
      );
      subtotal += amount;
      gstAmount += ga;
    });
    return { subtotal, gstAmount, total: subtotal + gstAmount };
  }, [itemsWatch]);

  const clientOptions = clients.map(c => ({ label: `${c.name}${c.gstin ? ` (${c.gstin})` : ''}`, value: c.id }));

  const onSubmit = async (data: InvoiceForm) => {
    try {
      const payload = { ...data };
      if (isEdit && id) {
        await invoiceApi.update(id, payload);
        toast.success('Invoice updated');
      } else {
        await invoiceApi.create(payload);
        toast.success('Invoice created');
      }
      navigate('/invoices');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to save invoice');
    }
  };

  const SectionToggle: React.FC<{
    label: string;
    sectionKey: keyof typeof expandedSections;
    icon: React.ReactNode;
    badge?: string;
  }> = ({ label, sectionKey, icon, badge }) => (
    <button
      type="button"
      onClick={() => toggle(sectionKey)}
      className="w-full flex items-center justify-between p-5 hover:bg-void-800/30 transition-colors"
    >
      <div className="flex items-center gap-2.5">
        <span className="text-gold-500">{icon}</span>
        <span className="font-display text-base font-semibold text-white">{label}</span>
        {badge && (
          <span className="text-[10px] font-bold bg-gold-500/15 text-gold-400 border border-gold-500/25 px-2 py-0.5 rounded-full">
            {badge}
          </span>
        )}
      </div>
      {expandedSections[sectionKey]
        ? <ChevronUp className="w-4 h-4 text-void-500" />
        : <ChevronDown className="w-4 h-4 text-void-500" />}
    </button>
  );

  return (
    <div className="space-y-5 animate-fade-up max-w-4xl">
      {/* Page header */}
      <div className="flex items-center gap-4">
        <Button type="button" variant="ghost" size="sm" onClick={() => navigate('/invoices')} icon={<ArrowLeft className="w-4 h-4" />}>
          Back
        </Button>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">
            {isEdit ? 'Edit Invoice' : 'Create Invoice'}
          </h1>
          {!isEdit && nextNumber && (
            <p className="text-xs text-void-500 mt-0.5">Next number: <span className="font-mono text-gold-500">{nextNumber}</span></p>
          )}
        </div>
      </div>

      {/* GST type indicator */}
      <div className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all duration-300 ${
        gstType === 'IGST'
          ? 'bg-navy-800/30 border-navy-700/40 text-navy-300'
          : 'bg-teal-500/10 border-teal-500/20 text-teal-300'
      }`}>
        <Zap className="w-4 h-4" />
        {gstType === 'IGST'
          ? 'Inter-State Supply — IGST will apply on all line items'
          : 'Intra-State Supply — CGST + SGST will apply on all line items'}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

        {/* ── Invoice Details ── */}
        <Card>
          <SectionToggle label="Invoice Details" sectionKey="details" icon={<Package className="w-4 h-4" />} />
          {expandedSections.details && (
            <div className="px-5 pb-5 space-y-4 border-t border-void-800/60">
              <div className="pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select
                  label="Client"
                  required
                  options={clientOptions}
                  placeholder="Select a client"
                  error={errors.clientId?.message}
                  {...register('clientId')}
                />
                <Select
                  label="GST Type"
                  required
                  options={gstTypeOptions}
                  error={errors.gstType?.message}
                  {...register('gstType')}
                />
                <Input label="Issue Date" type="date" required error={errors.issueDate?.message} {...register('issueDate')} />
                <Input label="Due Date" type="date" required error={errors.dueDate?.message} {...register('dueDate')} />
              </div>
              {clients.length === 0 && (
                <div className="flex items-center gap-2 text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
                  <Users className="w-3.5 h-3.5" />
                  No clients found. <a href="/clients/add" className="underline hover:text-amber-300">Add a client first →</a>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* ── Line Items ── */}
        <Card>
          <SectionToggle
            label="Line Items"
            sectionKey="items"
            icon={<Package className="w-4 h-4" />}
            badge={`${fields.length} item${fields.length !== 1 ? 's' : ''}`}
          />
          {expandedSections.items && (
            <div className="px-5 pb-5 border-t border-void-800/60 space-y-3 pt-4">
              {errors.items?.root && (
                <p className="text-xs text-rose-400">⚠ {errors.items.root.message}</p>
              )}

              {fields.map((field, index) => (
                <LineItemRow
                  key={field.id}
                  index={index}
                  register={register}
                  errors={errors}
                  control={control}
                  gstType={gstType}
                  onRemove={() => remove(index)}
                  canRemove={fields.length > 1}
                />
              ))}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ ...DEFAULT_ITEM })}
                icon={<Plus className="w-4 h-4" />}
                className="w-full border-dashed"
              >
                Add Line Item
              </Button>

              {/* Live totals */}
              {totals.total > 0 && (
                <div className="mt-4">
                  <Divider label="Live Summary" />
                  <div className="bg-void-800/30 rounded-xl border border-void-700/40 overflow-hidden mt-3">
                    <div className="divide-y divide-void-700/30">
                      <div className="flex justify-between px-4 py-2.5 text-sm">
                        <span className="text-void-400">Subtotal</span>
                        <span className="font-mono text-void-200">{formatCurrency(totals.subtotal)}</span>
                      </div>
                      {gstType === 'CGST_SGST' ? (
                        <>
                          <div className="flex justify-between px-4 py-2.5 text-sm">
                            <span className="text-void-400">CGST</span>
                            <span className="font-mono text-void-200">{formatCurrency(totals.gstAmount / 2)}</span>
                          </div>
                          <div className="flex justify-between px-4 py-2.5 text-sm">
                            <span className="text-void-400">SGST</span>
                            <span className="font-mono text-void-200">{formatCurrency(totals.gstAmount / 2)}</span>
                          </div>
                        </>
                      ) : (
                        <div className="flex justify-between px-4 py-2.5 text-sm">
                          <span className="text-void-400">IGST</span>
                          <span className="font-mono text-void-200">{formatCurrency(totals.gstAmount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between px-4 py-3 bg-gold-500/10">
                        <span className="font-bold text-white">Total</span>
                        <span className="font-mono font-bold text-gold-400 text-lg">{formatCurrency(totals.total)}</span>
                      </div>
                    </div>
                    <div className="px-4 py-2.5 bg-void-800/20 border-t border-void-700/30">
                      <p className="text-[11px] text-void-500 italic">{amountInWords(totals.total)}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* ── Notes ── */}
        <Card>
          <SectionToggle label="Notes (Optional)" sectionKey="notes" icon={<span>📝</span>} />
          {expandedSections.notes && (
            <div className="px-5 pb-5 pt-4 border-t border-void-800/60">
              <Textarea
                label="Notes"
                placeholder="Any additional notes, payment instructions, or remarks for the client…"
                {...register('notes')}
              />
            </div>
          )}
        </Card>

        {/* ── Sticky action bar ── */}
        <div className="sticky bottom-0 bg-void-950/95 backdrop-blur-md border-t border-void-800/60 -mx-4 md:-mx-6 lg:-mx-8 px-4 md:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between gap-4 max-w-4xl mx-auto">
            <div className="hidden sm:block">
              {totals.total > 0 && (
                <p className="text-sm text-void-400">
                  Total: <span className="font-mono font-bold text-gold-400 text-base ml-1">{formatCurrency(totals.total)}</span>
                </p>
              )}
            </div>
            <div className="flex gap-3 w-full sm:w-auto">
              <Button type="button" variant="outline" className="flex-1 sm:flex-initial" onClick={() => navigate('/invoices')}>
                Cancel
              </Button>
              <Button
                type="submit"
                variant="gold"
                loading={isSubmitting}
                className="flex-1 sm:flex-initial"
                icon={isEdit ? <Save className="w-4 h-4" /> : <Send className="w-4 h-4" />}
              >
                {isEdit ? 'Update Invoice' : 'Create Invoice'}
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

// ─── Line Item Row ────────────────────────────────────────────────────────────

const LineItemRow: React.FC<{
  index: number;
  register: ReturnType<typeof useForm<InvoiceForm>>['register'];
  errors: ReturnType<typeof useForm<InvoiceForm>>['formState']['errors'];
  control: ReturnType<typeof useForm<InvoiceForm>>['control'];
  gstType: string;
  onRemove: () => void;
  canRemove: boolean;
}> = ({ index, register, errors, control, gstType, onRemove, canRemove }) => {
  const qty = useWatch({ control, name: `items.${index}.quantity` });
  const rate = useWatch({ control, name: `items.${index}.rate` });
  const gstRate = useWatch({ control, name: `items.${index}.gstRate` });

  const { amount, gstAmount, totalAmount } = computeItem(
    Number(qty) || 0, Number(rate) || 0, Number(gstRate) || 0
  );

  const lineErrors = (errors.items as Record<number, Record<string, { message?: string }>> | undefined)?.[index];
  const fe = (f: string) => lineErrors?.[f]?.message;

  return (
    <div className="group relative bg-void-800/30 border border-void-700/40 rounded-xl p-4 hover:border-void-600/60 transition-all duration-200 animate-slide-right">
      {/* Row header */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-bold text-void-600 uppercase tracking-widest font-mono">
          Item #{index + 1}
        </span>
        <div className="flex items-center gap-3">
          {totalAmount > 0 && (
            <Badge variant="gold">{formatCurrency(totalAmount)}</Badge>
          )}
          {canRemove && (
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={onRemove}
              className="text-void-500 hover:text-rose-400 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 transition-all"
              icon={<Trash2 className="w-3 h-3" />}
            >
              Remove
            </Button>
          )}
        </div>
      </div>

      {/* Fields */}
      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12 md:col-span-5">
          <Input
            label="Description"
            required
            placeholder="Service or product name"
            error={fe('description')}
            {...register(`items.${index}.description`)}
          />
        </div>
        <div className="col-span-6 md:col-span-2">
          <Input
            label="HSN / SAC"
            required
            placeholder="e.g. 9983"
            className="font-mono"
            error={fe('hsnSac')}
            {...register(`items.${index}.hsnSac`)}
          />
        </div>
        <div className="col-span-6 md:col-span-2">
          <Input
            label="Quantity"
            type="number"
            min="0"
            step="0.001"
            placeholder="1"
            className="font-mono"
            error={fe('quantity')}
            {...register(`items.${index}.quantity`)}
          />
        </div>
        <div className="col-span-6 md:col-span-2">
          <Input
            label="Rate (₹)"
            type="number"
            min="0"
            step="0.01"
            placeholder="0.00"
            prefix="₹"
            className="font-mono"
            error={fe('rate')}
            {...register(`items.${index}.rate`)}
          />
        </div>
        <div className="col-span-6 md:col-span-1">
          <Select
            label="GST %"
            options={gstRateOptions}
            error={fe('gstRate')}
            {...register(`items.${index}.gstRate`)}
          />
        </div>
      </div>

      {/* Computed row */}
      {totalAmount > 0 && (
        <div className="mt-3 flex items-center justify-end gap-4 text-xs text-void-500">
          <span>Taxable: <span className="text-void-300 font-mono">{formatCurrency(amount)}</span></span>
          {gstType === 'CGST_SGST' ? (
            <>
              <span>CGST: <span className="text-void-300 font-mono">{formatCurrency(gstAmount / 2)}</span></span>
              <span>SGST: <span className="text-void-300 font-mono">{formatCurrency(gstAmount / 2)}</span></span>
            </>
          ) : (
            <span>IGST: <span className="text-void-300 font-mono">{formatCurrency(gstAmount)}</span></span>
          )}
          <span className="font-semibold text-void-200">Total: <span className="text-gold-400 font-mono">{formatCurrency(totalAmount)}</span></span>
        </div>
      )}
    </div>
  );
};

export default InvoiceFormPage;
