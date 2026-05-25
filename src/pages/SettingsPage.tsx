import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Lock, Save, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { Card, Input, Button } from '../components/ui';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { UserResponse } from '../types';

const profileSchema = z.object({
  id: z.string(),
  name: z.string().min(2, 'Name required'),
  email: z.string().email('Invalid email'),
});
type ProfileForm = z.infer<typeof profileSchema>;

const pwdSchema = z.object({
  oldPassword: z.string().min(1, 'Required'),
  newPassword: z.string().min(8, 'Min 8 characters'),
  confirm: z.string(),
}).refine(d => d.newPassword === d.confirm, { message: "Passwords don't match", path: ['confirm'] });
type PwdForm = z.infer<typeof pwdSchema>;

const SettingsPage: React.FC = () => {
  const { user, login } = useAuth();
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const { register: regP, handleSubmit: hP, formState: { errors: eP, isSubmitting: sP } } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { id: user?.id || '', name: user?.name || '', email: user?.email || '' },
  });

  const { register: regPwd, handleSubmit: hPwd, reset: resetPwd, formState: { errors: ePwd, isSubmitting: sPwd } } = useForm<PwdForm>({
    resolver: zodResolver(pwdSchema),
  });

  const onProfileSave = async (data: ProfileForm) => {
    try {
      const updated = await authApi.updateProfile(data as UserResponse);
      const token = localStorage.getItem('gstmate_token') || '';
      login(token, updated);
      toast.success('Profile updated');
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed'); }
  };

  const onChangePwd = async (data: PwdForm) => {
    try {
      await authApi.changePassword({ oldPassword: data.oldPassword, newPassword: data.newPassword });
      toast.success('Password changed successfully');
      resetPwd();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed'); }
  };

  return (
    <div className="space-y-6 animate-fade-up max-w-xl">
      <div>
        <h1 className="font-display text-3xl font-bold text-white">Settings</h1>
        <p className="text-sm text-void-400 mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile */}
      <Card>
        <div className="flex items-center gap-3 px-5 py-4 border-b border-void-800/60">
          <div className="w-8 h-8 rounded-xl bg-gold-500/15 border border-gold-500/20 flex items-center justify-center">
            <User className="w-4 h-4 text-gold-400" />
          </div>
          <h3 className="font-display text-base font-semibold text-white">Profile</h3>
        </div>
        <form onSubmit={hP(onProfileSave)} className="p-5 space-y-4">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center text-void-950 text-xl font-bold shadow-glow-gold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-white">{user?.name}</p>
              <p className="text-sm text-void-400">{user?.email}</p>
            </div>
          </div>
          <Input label="Full Name" required error={eP.name?.message} {...regP('name')} />
          <Input label="Email Address" type="email" required error={eP.email?.message} {...regP('email')} />
          <Button type="submit" variant="gold" loading={sP} icon={<Save className="w-4 h-4" />}>
            Save Profile
          </Button>
        </form>
      </Card>

      {/* Change Password */}
      <Card>
        <div className="flex items-center gap-3 px-5 py-4 border-b border-void-800/60">
          <div className="w-8 h-8 rounded-xl bg-teal-500/15 border border-teal-500/20 flex items-center justify-center">
            <Lock className="w-4 h-4 text-teal-400" />
          </div>
          <h3 className="font-display text-base font-semibold text-white">Change Password</h3>
        </div>
        <form onSubmit={hPwd(onChangePwd)} className="p-5 space-y-4">
          <Input
            label="Current Password"
            type={showOld ? 'text' : 'password'}
            required
            error={ePwd.oldPassword?.message}
            suffix={
              <button type="button" onClick={() => setShowOld(v => !v)} className="hover:text-white transition-colors cursor-pointer">
                {showOld ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
            {...regPwd('oldPassword')}
          />
          <Input
            label="New Password"
            type={showNew ? 'text' : 'password'}
            required
            error={ePwd.newPassword?.message}
            hint="Minimum 8 characters"
            suffix={
              <button type="button" onClick={() => setShowNew(v => !v)} className="hover:text-white transition-colors cursor-pointer">
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
            {...regPwd('newPassword')}
          />
          <Input
            label="Confirm New Password"
            type={showNew ? 'text' : 'password'}
            required
            error={ePwd.confirm?.message}
            {...regPwd('confirm')}
          />
          <Button type="submit" variant="outline" loading={sPwd} icon={<Lock className="w-4 h-4" />}>
            Change Password
          </Button>
        </form>
      </Card>
    </div>
  );
};

export default SettingsPage;
