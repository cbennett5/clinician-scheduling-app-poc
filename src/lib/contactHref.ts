// Native-handler helpers for phone and address.
// `tel:` opens the platform's phone/FaceTime/Skype app.
// Google Maps https URL is the most universal — opens in browser, intercepted by Maps app on iOS/Android.

export function phoneHref(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, '');
  return `tel:${digits}`;
}

export function addressHref(address: string): string {
  return `https://maps.google.com/?q=${encodeURIComponent(address)}`;
}
