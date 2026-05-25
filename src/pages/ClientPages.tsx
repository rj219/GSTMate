import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Users, Plus, Search, ArrowLeft, Edit2, Trash2,
  ArrowRight, Building2, Phone, Mail, MapPin, FileText, CheckCircle, XCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, Input, Select, Button, Badge, EmptyState, Skeleton, Modal } from '../components/ui';
import { clientApi } from '../services/api';
import type { ClientResponse } from '../types';
import { INDIAN_STATES } from '../types';
import { formatCurrency, formatDate, getInitials, validateGSTIN } from '../utils';

const stateOptions = INDIAN_STATES.map(s => ({ label: s, value: s }));

const clientSchema = z.object({
  name: z.string().min(2, 'Name required'),
  gstin: z.string().refine(v => !v || validateGSTIN(v), { message: 'Invalid GSTIN format' }),
  email: z.string().email('Invalid email').or(z.literal('')),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid 10-digit phone').or(z.literal('')),
  address: z.string().min(3, 'Address required'),
  city: z.string().min(2, 'City required'),
  state: z.string().min(2, 'State required'),
  pincode: z.string().regex(/^[1-9][0-9]{5}$/, 'Invalid pincode'),
});
type ClientForm = z.infer<typeof clientSchema>;

// ─── Client List ──────────────────────────────────────────────────────────────

export const ClientsPage: React.FC = () => {
  const [clients, setClients] = useState<ClientResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ClientResponse | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchClients = useCallback(async (q?: string) => {
    setLoading(true);
    try {
      const res = q
        ? await clientApi.search(q)
        : (await clientApi.getAll()).clients;
      setClients(Array.isArray(res) ? res : []);
    } catch { toast.error('Failed to load clients'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchClients(); }, [fetchClients]);

  const handleSearch = (v: string) => {
    setSearch(v);
    if (v.length >= 2) fetchClients(v);
    else if (v === '') fetchClients();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await clientApi.delete(deleteTarget.id);
      toast.success('Client deleted');
      setDeleteTarget(null);
      fetchClients();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Delete failed'); }
    finally { setDeleting(false); }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Clients</h1>
          <p className="text-sm text-void-400 mt-1">{clients.length} client{clients.length !== 1 ? 's' : ''} total</p>
        </div>
        <Link to="/clients/add">
          <Button variant="gold" icon={<Plus className="w-4 h-4" />}>Add Client</Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-void-500 pointer-events-none" />
        <input
          value={search}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Search by name, GSTIN, city…"
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-void-800/80 border border-void-600/50 text-sm text-white placeholder:text-void-500 focus:outline-none focus:ring-1 focus:ring-gold-500/30 focus:border-gold-500/50 transition-all"
        />
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-52 rounded-2xl" />)}
        </div>
      ) : clients.length === 0 ? (
        <EmptyState
          icon={<Users className="w-7 h-7" />}
          title="No clients found"
          body={search ? 'Try a different search term' : 'Add your first client to get started'}
          action={
            !search && (
              <Link to="/clients/add">
                <Button variant="gold" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>Add Client</Button>
              </Link>
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map((c, i) => (
            <ClientCard
              key={c.id}
              client={c}
              delay={i * 40}
              onDelete={() => setDeleteTarget(c)}
            />
          ))}
        </div>
      )}

      {/* Delete modal */}
      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete Client">
        <div className="px-6 py-5">
          <p className="text-void-300 text-sm">
            Are you sure you want to delete <span className="text-white font-semibold">{deleteTarget?.name}</span>?
            This action cannot be undone and will remove all associated data.
          </p>
          <div className="flex gap-3 mt-6">
            <Button variant="ghost" className="flex-1" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" className="flex-1" loading={deleting} onClick={handleDelete}
              icon={<Trash2 className="w-4 h-4" />}>
              Delete Client
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// ─── Client Card ──────────────────────────────────────────────────────────────

const ClientCard: React.FC<{ client: ClientResponse; delay: number; onDelete: () => void }> = ({ client, delay, onDelete }) => (
  <div
    className="group rounded-2xl border border-void-700/50 bg-void-900/80 p-5 hover:border-gold-500/25 hover:shadow-card-hover transition-all duration-300 animate-fade-up"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className="flex items-start justify-between mb-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-500/20 to-gold-600/10 border border-gold-500/20 flex items-center justify-center text-gold-400 font-bold text-sm flex-shrink-0">
          {getInitials(client.name)}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate">{client.name}</p>
          {client.gstin && (
            <p className="text-[10px] font-mono text-void-500 truncate">{client.gstin}</p>
          )}
        </div>
      </div>
      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Link to={`/clients/edit/${client.id}`}>
          <button className="p-1.5 rounded-lg hover:bg-void-700 text-void-400 hover:text-gold-400 transition-colors">
            <Edit2 className="w-3.5 h-3.5" />
          </button>
        </Link>
        <button onClick={onDelete} className="p-1.5 rounded-lg hover:bg-rose-500/15 text-void-400 hover:text-rose-400 transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>

    <div className="space-y-1.5 mb-4">
      {client.email && (
        <div className="flex items-center gap-2 text-xs text-void-400">
          <Mail className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">{client.email}</span>
        </div>
      )}
      {client.phone && (
        <div className="flex items-center gap-2 text-xs text-void-400">
          <Phone className="w-3 h-3 flex-shrink-0" />
          <span>{client.phone}</span>
        </div>
      )}
      {(client.city || client.state) && (
        <div className="flex items-center gap-2 text-xs text-void-400">
          <MapPin className="w-3 h-3 flex-shrink-0" />
          <span className="truncate">{[client.city, client.state].filter(Boolean).join(', ')}</span>
        </div>
      )}
    </div>

    <div className="flex items-center justify-between pt-3 border-t border-void-800/60">
      <div>
        <p className="text-[10px] text-void-500 uppercase tracking-wide">Total Billed</p>
        <p className="text-sm font-semibold font-mono text-gold-400">{formatCurrency(client.totalBilled)}</p>
      </div>
      <div className="text-right">
        <p className="text-[10px] text-void-500 uppercase tracking-wide">Invoices</p>
        <p className="text-sm font-semibold text-white">{client.totalInvoices}</p>
      </div>
    </div>

    <Link to={`/invoices?clientId=${client.id}`} className="mt-3 flex items-center gap-1.5 text-[11px] text-void-500 hover:text-gold-400 transition-colors">
      <FileText className="w-3 h-3" />
      View invoices
      <ArrowRight className="w-3 h-3" />
    </Link>
  </div>
);

// ─── Add / Edit Client ────────────────────────────────────────────────────────

export const ClientFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEdit = !!id;
  const [gstinValid, setGstinValid] = useState<boolean | null>(null);

  const { register, handleSubmit, reset, watch, formState: { errors, isSubmitting } } = useForm<ClientForm>({
    resolver: zodResolver(clientSchema),
    defaultValues: { gstin: '', email: '', phone: '', state: '' },
  });

  // Load existing client for edit
  useEffect(() => {
    if (!id) return;
    clientApi.getById(id).then(c => {
      reset({
        name: c.name, gstin: c.gstin, email: c.email, phone: c.phone,
        address: c.address, city: c.city, state: c.state, pincode: c.pincode,
      });
      setGstinValid(c.gstin ? validateGSTIN(c.gstin) : null);
    }).catch(() => toast.error('Failed to load client'));
  }, [id, reset]);

  const gstinValue = watch('gstin');
  useEffect(() => {
    if (!gstinValue) { setGstinValid(null); return; }
    if (gstinValue.length === 15) setGstinValid(validateGSTIN(gstinValue));
    else setGstinValid(null);
  }, [gstinValue]);

  const onSubmit = async (data: ClientForm) => {
    try {
      if (isEdit && id) {
        await clientApi.update(id, data);
        toast.success('Client updated');
      } else {
        await clientApi.create(data);
        toast.success('Client created');
      }
      navigate('/clients');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to save client');
    }
  };

  return (
    <div className="space-y-6 animate-fade-up max-w-2xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button type="button" variant="ghost" size="sm" onClick={() => navigate('/clients')} icon={<ArrowLeft className="w-4 h-4" />}>
          Back
        </Button>
        <div>
          <h1 className="font-display text-2xl font-bold text-white">{isEdit ? 'Edit Client' : 'Add Client'}</h1>
          <p className="text-sm text-void-400 mt-0.5">{isEdit ? 'Update client details' : 'Add a new client to your directory'}</p>
        </div>
      </div>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
          {/* Business Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <Input label="Business / Legal Name" placeholder="Acme Technologies Pvt. Ltd." required
                error={errors.name?.message} {...register('name')} />
            </div>

            {/* GSTIN with live feedback */}
            <div className="relative">
              <Input
                label="GSTIN"
                placeholder="24AAACR5055K1Z5"
                maxLength={15}
                className="uppercase font-mono"
                error={errors.gstin?.message}
                suffix={
                  gstinValue?.length === 15
                    ? gstinValid
                      ? <CheckCircle className="w-4 h-4 text-emerald-400" />
                      : <XCircle className="w-4 h-4 text-rose-400" />
                    : null
                }
                {...register('gstin', { onChange: e => { e.target.value = e.target.value.toUpperCase(); } })}
              />
            </div>

            <Input label="Email" type="email" placeholder="billing@company.com"
              error={errors.email?.message} {...register('email')} />
            <Input label="Phone" type="tel" placeholder="9876543210" maxLength={10}
              error={errors.phone?.message} {...register('phone')} />
          </div>

          {/* Address */}
          <div className="pt-2 border-t border-void-800/60">
            <p className="text-[11px] font-bold text-void-500 uppercase tracking-widest mb-4">Address</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Input label="Street Address" placeholder="123, MG Road, Navrangpura" required
                  error={errors.address?.message} {...register('address')} />
              </div>
              <Input label="City" placeholder="Ahmedabad" required error={errors.city?.message} {...register('city')} />
              <Select
                label="State"
                required
                options={stateOptions}
                placeholder="Select State"
                error={errors.state?.message}
                {...register('state')}
              />
              <Input label="Pincode" placeholder="380009" maxLength={6} className="font-mono"
                error={errors.pincode?.message} {...register('pincode')} />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => navigate('/clients')}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" className="flex-1" loading={isSubmitting}
              icon={<Building2 className="w-4 h-4" />}>
              {isEdit ? 'Update Client' : 'Add Client'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
