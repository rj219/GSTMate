import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Receipt, ArrowRight, Lock, Mail, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { Input, Button } from '../components/ui';
import { authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required'),
});
type LoginForm = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const [showPwd, setShowPwd] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });
  const onSubmit = async (data: LoginForm) => {
    try {
      const res = await authApi.login(data);
      login(res.token, res.user);
      toast.success(`Welcome back, ${res.user.name}!`);
      navigate('/');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Login failed');
    }
  };
  return (
    <AuthShell title="Welcome back" subtitle="Sign in to your GSTMate account"
      footer={<>Don't have an account?{' '}<Link to="/register" className="text-gold-400 hover:text-gold-300 font-semibold transition-colors">Create one →</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Email address" type="email" placeholder="you@company.com" required
          prefix={<Mail className="w-4 h-4" />} error={errors.email?.message} {...register('email')} />
        <Input label="Password" type={showPwd ? 'text' : 'password'} placeholder="••••••••" required
          prefix={<Lock className="w-4 h-4" />}
          suffix={<button type="button" onClick={() => setShowPwd(v => !v)} className="hover:text-white transition-colors">{showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>}
          error={errors.password?.message} {...register('password')} />
        <Button type="submit" variant="gold" size="lg" loading={isSubmitting} className="w-full mt-2"
          iconRight={<ArrowRight className="w-4 h-4" />}>Sign In</Button>
      </form>
    </AuthShell>
  );
};

const registerSchema = z.object({
  name: z.string().min(2, 'Name too short'),
  email: z.string().email('Invalid email'),
  role: z.string(),
  password: z.string().min(6, 'At least 6 characters'),
});
type RegisterForm = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const [showPwd, setShowPwd] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });
  const onSubmit = async (data: RegisterForm) => {
    try {
      const res = await authApi.register(data);
      login(res.token, res.user);
      toast.success('Account created! Welcome to GSTMate.');
      navigate('/');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Registration failed');
    }
  };
  return (
    <AuthShell title="Create account" subtitle="Start managing GST invoices professionally"
      footer={<>Already have an account?{' '}<Link to="/login" className="text-gold-400 hover:text-gold-300 font-semibold transition-colors">Sign in →</Link></>}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Full name" placeholder="Your Business Name" required
          prefix={<User className="w-4 h-4" />} error={errors.name?.message} {...register('name')} />
        <Input label="Email address" type="email" placeholder="you@company.com" required
          prefix={<Mail className="w-4 h-4" />} error={errors.email?.message} {...register('email')} />
        <Input label="Roles" type="role" placeholder="Admin" required {...register('role')} />
        <Input label="Password" type={showPwd ? 'text' : 'password'} placeholder="Min. 6 characters" required
          prefix={<Lock className="w-4 h-4" />}
          suffix={<button type="button" onClick={() => setShowPwd(v => !v)} className="hover:text-white transition-colors">{showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>}
          error={errors.password?.message} {...register('password')} />
        <Button type="submit" variant="gold" size="lg" loading={isSubmitting} className="w-full mt-2"
          iconRight={<ArrowRight className="w-4 h-4" />}>Create Account</Button>
      </form>
    </AuthShell>
  );
};

const AuthShell: React.FC<{ title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode }> = ({ title, subtitle, children, footer }) => (
  <div className="min-h-screen bg-void-950 font-body flex items-center justify-center p-4 relative overflow-hidden">
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-gold-500/4 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] rounded-full bg-navy-600/10 blur-[100px]" />
      <div className="absolute inset-0 opacity-[0.025]"
        style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '60px 60px' }} />
    </div>
    <div className="relative w-full max-w-md animate-fade-up">
      <div className="flex justify-center mb-8">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center shadow-glow-gold">
            <Receipt className="w-6 h-6 text-void-950" />
          </div>
          <div>
            <p className="font-display text-xl font-bold text-white">GSTMate</p>
            <p className="text-[10px] text-void-500 uppercase tracking-widest font-semibold">Invoice Pro</p>
          </div>
        </div>
      </div>
      <div className="bg-void-900/90 border border-void-700/50 rounded-2xl p-8 shadow-[0_24px_80px_rgba(0,0,0,0.5)] backdrop-blur-sm relative overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />
        <div className="relative">
          <h1 className="font-display text-2xl font-semibold text-white mb-1">{title}</h1>
          <p className="text-sm text-void-400 mb-7">{subtitle}</p>
          {children}
          <p className="text-xs text-void-500 text-center mt-6">{footer}</p>
        </div>
      </div>
    </div>
  </div>
);
