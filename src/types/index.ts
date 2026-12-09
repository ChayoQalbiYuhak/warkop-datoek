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

export type PaymentMethod = 'cash' | 'qris';

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cash: 'Tunai',
  qris: 'QRIS'
};

export interface CartItem {
  menuId: string;
  namaMenu: string;
  harga: number;
  fotoUrl: string | null;
  kuantitas: number;
}

export interface TransactionLine {
  id: string;
  menuId: string;
  namaMenu: string;
  hargaSatuan: number;
  kuantitas: number;
  subtotal: number;
}

export interface TransactionRecord {
  id: string;
  code: string;
  tanggalTransaksi: string;
  totalHarga: number;
  metodePembayaran: PaymentMethod;
  jumlahBayar: number;
  kembalian: number;
  kasir: {
    id: string;
    nama: string;
    username: string;
  };
  items: TransactionLine[];
}

export interface TransactionPayload {
  items: Array<{ menuId: string; kuantitas: number }>;
  metodePembayaran: PaymentMethod;
  jumlahBayar?: number;
}

export const MENU_CATEGORIES: MenuCategory[] = ['Kopi', 'Non-Kopi', 'Makanan', 'Snack'];

export const ROLE_HOME: Record<Role, string> = {
  owner: '/master-menu',
  kasir: '/kasir'
};
