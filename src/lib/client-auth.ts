type RouterLike = {
  replace: (href: string) => void;
  refresh: () => void;
};

export async function forceLogoutAndRedirect(router: RouterLike) {
  try {
    await fetch('/api/auth/logout', { method: 'POST' });
  } catch {
    // Abaikan kegagalan jaringan; cookie akan kedaluwarsa sendiri.
  }
  router.replace('/login');
  router.refresh();
}
