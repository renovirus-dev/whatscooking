export const whatsappNumber = (value) => {
  const input = (value || '').trim();
  if (!/^\+[\d\s().-]+$/.test(input)) return null;
  const digits = input.replace(/\D/g, '');
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
};

export const getOrderAccountName = (user, profile) => {
  if (!user || user.isAnonymous) return '';
  const matchingProfile = !profile?.uid || profile.uid === user.uid ? profile : null;
  return [matchingProfile?.firstName, matchingProfile?.lastName]
    .filter(part => typeof part === 'string' && part.trim())
    .map(part => part.trim())
    .join(' ') || user.displayName?.trim() || '';
};

export const buildWhatsAppOrderUrl = (number, restaurantName, items, notes, customerName) => {
  const phone = whatsappNumber(number);
  const name = customerName?.trim();
  if (!phone || items.length === 0 || !name) return null;
  const lines = [
    `Order request from What's Cooking for ${restaurantName}`,
    `Customer: ${name}`,
    '',
    ...items.map(item => `${item.quantity} x ${item.name} - $${(item.price * item.quantity).toFixed(2)}`),
    '',
    `Estimated total: $${items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}`,
  ];
  if (notes.trim()) lines.push('', `Special instructions: ${notes.trim()}`);
  lines.push('', 'Please confirm availability and the final total.');
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
};
