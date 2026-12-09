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

/** Tanggal hari ini dalam format input date (YYYY-MM-DD), zona WIB. */
export function todayInputValue(): string {
  return new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: JAKARTA
  }).format(new Date());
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
