import {
  ReceiptTextIcon,
  StoreIcon,
  UsersIcon,
  UtensilsCrossedIcon,
  type LucideIcon
} from 'lucide-react';
import type { Role } from '@/types';

export interface NavItem {
  to: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
}

export const navigation: Record<Role, NavItem[]> = {
  kasir: [
    { to: '/kasir', label: 'Kasir', shortLabel: 'Kasir', icon: StoreIcon },
    { to: '/riwayat', label: 'Riwayat Transaksi', shortLabel: 'Riwayat', icon: ReceiptTextIcon }
  ],
  owner: [
    { to: '/master-menu', label: 'Master Menu', shortLabel: 'Menu', icon: UtensilsCrossedIcon },
    { to: '/akun-kasir', label: 'Akun Kasir', shortLabel: 'Akun', icon: UsersIcon },
    { to: '/riwayat', label: 'Riwayat Transaksi', shortLabel: 'Riwayat', icon: ReceiptTextIcon }
  ]
};
