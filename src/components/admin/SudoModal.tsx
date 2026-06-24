'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  Button,
  Input,
  Label
} from '@/components/ui';
import { ShieldAlert, Lock, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

interface SudoModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export function SudoModal({ isOpen, onOpenChange, onSuccess }: SudoModalProps) {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/sudo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });

      const data = await res.json();
      if (data.success) {
        toast.success('Elevated privileges granted');
        onSuccess();
        onOpenChange(false);
        setPassword('');
      } else {
        toast.error(data.error || 'Verification failed');
      }
    } catch (err) {
      toast.error('Network security error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[#090909] border-white/10 text-white rounded-[32px] sm:max-w-[400px]">
        <DialogHeader>
          <div className="w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-4 mx-auto">
            <ShieldAlert className="w-6 h-6 text-primary" />
          </div>
          <DialogTitle className="text-2xl font-black uppercase tracking-tight italic text-center">
            Sudo Mode Required
          </DialogTitle>
          <DialogDescription className="text-white/40 font-medium text-center">
            Please re-authenticate to perform this privileged operation.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleVerify} className="space-y-6 py-4">
          <div className="space-y-2">
            <Label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-1">Admin Password</Label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
              <Input
                type="password"
                placeholder="••••••••"
                className="pl-12 h-14 bg-white/5 border-white/10 rounded-2xl focus:ring-primary/20 transition-all"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
              />
            </div>
          </div>

          <Button
            type="submit"
            className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 font-black uppercase tracking-widest text-[12px] shadow-[0_0_20px_rgba(255,6,10,0.3)]"
            disabled={loading || !password}
          >
            {loading ? <RefreshCw className="w-5 h-5 animate-spin mr-2" /> : null}
            Verify Identity
          </Button>

          <p className="text-[9px] text-center text-white/20 font-bold uppercase tracking-tighter">
            Elevated session expires in 5 minutes
          </p>
        </form>
      </DialogContent>
    </Dialog>
  );
}
