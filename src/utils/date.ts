const JAKARTA = 'Asia/Jakarta';

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(new Date(iso));
}

export function formatLongToday(): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date());
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: JAKARTA
  }).format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: JAKARTA
  }).format(new Date(iso));
}

/** Tanggal kalender WIB dalam format YYYY-MM-DD. */
export function jakartaDateKey(value: string | Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: JAKARTA
  }).format(new Date(value));
}

/** Tanggal hari ini dalam format input date (YYYY-MM-DD), zona WIB. */
export function todayInputValue(): string {
  return jakartaDateKey();
}

/** Tambah/kurangi hari dari string YYYY-MM-DD tanpa terpengaruh timezone lokal. */
export function addDaysInput(value: string, days: number): string {
  const date = new Date(`${value}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Awal bulan berjalan (YYYY-MM-01) menurut kalender WIB. */
export function startOfMonthInput(): string {
  return `${todayInputValue().slice(0, 7)}-01`;
}

/** Label tanggal ringkas, mis. "10 Des" atau "10 Des 2026". */
export function formatDateLabel(value: string, withYear = false): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' as const } : {}),
    timeZone: JAKARTA
  }).format(new Date(`${value}T12:00:00+07:00`));
}

/** Rentang tanggal yang mudah dibaca, mis. "1 – 10 Des 2026". */
export function formatDateRange(from: string, to: string): string {
  if (from === to) return formatDateLabel(from, true);
  return `${formatDateLabel(from, true)} – ${formatDateLabel(to, true)}`;
}

/** Waktu relatif sederhana berdasarkan kalender WIB. */
export function formatRelative(iso: string): string {
  const dayDiff = Math.round(
    (new Date(`${todayInputValue()}T00:00:00+07:00`).getTime() -
      new Date(`${jakartaDateKey(iso)}T00:00:00+07:00`).getTime()) /
      86_400_000
  );

  if (dayDiff === 0) return `Hari ini, ${formatTime(iso)}`;
  if (dayDiff === 1) return `Kemarin, ${formatTime(iso)}`;
  return formatDateTime(iso);
}

/** Kode nota yang mudah dibaca, mis. TRX-261210-0001. */
export function transactionCode(id: string, iso: string): string {
  const compactDate = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: JAKARTA
  })
    .format(new Date(iso))
    .slice(2)
    .replace(/-/g, '');

  return `TRX-${compactDate}-${id.padStart(4, '0')}`;
}
