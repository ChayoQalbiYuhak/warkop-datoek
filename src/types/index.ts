export type Role = 'owner' | 'kasir';

export type MenuCategory = 'Kopi' | 'Non-Kopi' | 'Makanan' | 'Snack';

export interface SessionUser {
  id: string;
  nama: string;
  username: string;
  role: Role;
}

export interface MenuItem {
  id: string;
  namaMenu: string;
  kategori: MenuCategory;
  harga: number;
  fotoUrl: string | null;
  isActive: boolean;
}

export interface MenuPayload {
  namaMenu: string;
  kategori: MenuCategory;
  harga: number;
  fotoUrl?: string | null;
  isActive?: boolean;
}

export interface CashierAccount {
  id: string;
  nama: string;
  username: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface CashierPayload {
  nama: string;
  username: string;
  password?: string;
  isActive?: boolean;
}

export const MENU_CATEGORIES: MenuCategory[] = ['Kopi', 'Non-Kopi', 'Makanan', 'Snack'];

export const ROLE_HOME: Record<Role, string> = {
  owner: '/master-menu',
  kasir: '/kasir'
};
