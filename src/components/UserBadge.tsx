'use client';

import { useState, useEffect } from 'react';
import { UserCircle2, User2, Smile, Crown, Shield, Settings, LogOut, Sparkles, Trophy } from 'lucide-react';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface User {
  id: string;
  email: string;
  username?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  gender?: 'MALE' | 'FEMALE' | 'OTHER' | null;
  profilePicture?: string | null;
  role: 'USER' | 'AUTHOR' | 'EDITOR' | 'MODERATOR' | 'ADMIN' | 'SUPERADMIN' | 'SYSTEM';
}

interface UserBadgeProps {
  user: User;
  onLogout?: () => void;
  className?: string;
  variant?: 'default' | 'compact' | 'mobile';
}

export default function UserBadge({ user, onLogout, className, variant = 'default' }: UserBadgeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [xp, setXp] = useState<number | null>(null);
  const [level, setLevel] = useState<number | null>(null);

  const getDisplayName = () => user.username || `${user.firstName} ${user.lastName}`.trim() || user.email.split('@')[0];
  const getInitials = () => (user.firstName?.[0] || '') + (user.lastName?.[0] || '') || user.username?.[0] || user.email[0] || 'U';

  const getRoleInfo = () => {
    switch (user.role) {
      case 'SUPERADMIN': return { icon: Crown, color: 'text-primary', bg: 'bg-primary/10', label: 'Super Admin' };
      case 'ADMIN': return { icon: Shield, color: 'text-destructive', bg: 'bg-destructive/10', label: 'Administrator' };
      default: return { icon: User2, color: 'text-muted-foreground', bg: 'bg-secondary', label: 'User' };
    }
  };

  const roleInfo = getRoleInfo();
  const displayName = getDisplayName();
  const initials = getInitials().toUpperCase();

  useEffect(() => {
    if (isOpen) {
      fetch(`/api/user/profile/${user.id}`)
        .then(res => res.ok ? res.json() : Promise.reject('Failed to fetch'))
        .then(profile => {
          setXp(profile.experiencePoints ?? 0);
          setLevel(profile.level ?? 1);
        })
        .catch(() => {
          setXp(null);
          setLevel(null);
        });
    }
  }, [isOpen, user.id]);

  if (variant === 'compact') {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button variant="ghost" size="icon" className={cn('h-9 w-9 rounded-full', className)}>
              <Avatar className="h-9 w-9">
                <AvatarImage src={user.profilePicture || undefined} alt={displayName} />
                <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">{initials}</AvatarFallback>
              </Avatar>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom"><p>{displayName}</p></TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className={cn('flex items-center gap-3 px-3 py-2 rounded-md', className)}>
          <Avatar className="h-8 w-8">
            <AvatarImage src={user.profilePicture || undefined} alt={displayName} />
            <AvatarFallback className="bg-primary text-primary-foreground text-sm font-semibold">{initials}</AvatarFallback>
          </Avatar>
          <div className="hidden sm:flex flex-col items-start">
            <span className="text-foreground font-medium text-sm leading-tight">{displayName}</span>
            <span className="text-muted-foreground text-xs">{roleInfo.label}</span>
          </div>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="p-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={user.profilePicture || undefined} alt={displayName} />
              <AvatarFallback className="bg-primary text-primary-foreground font-semibold">{initials}</AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold truncate">{displayName}</p>
              <p className="text-muted-foreground text-sm truncate">{user.email}</p>
            </div>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <div className="px-3 py-2 text-sm">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-muted-foreground"><Crown className="w-4 h-4 text-primary" /> Level</span>
            <span className="font-semibold">{level ?? '--'}</span>
          </div>
          <div className="flex items-center justify-between mt-1">
            <span className="flex items-center gap-2 text-muted-foreground"><Sparkles className="w-4 h-4 text-primary" /> XP</span>
            <span className="font-semibold">{xp?.toLocaleString() ?? '--'}</span>
          </div>
        </div>

        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link href="/leaderboard" className="cursor-pointer"><Trophy className="w-4 h-4 mr-2" />Leaderboard</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link href="/user/settings" className="cursor-pointer"><Settings className="w-4 h-4 mr-2" />Settings</Link></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout} className="text-destructive focus:text-destructive-foreground focus:bg-destructive">
          <LogOut className="w-4 h-4 mr-2" />Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
