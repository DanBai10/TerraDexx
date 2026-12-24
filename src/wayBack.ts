// An animal page opened from here leads back here: its back button uses this address and name.
export function rememberWayBack(address: string, name: string) {
  try {
    sessionStorage.setItem('terradex:back', address);
    sessionStorage.setItem('terradex:backName', name);
  } catch { /* private mode */ }
}
