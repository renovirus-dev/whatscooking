export const whatsappNumber = (value) => {
  const input = (value || '').trim();
  if (!/^\+[\d\s().-]+$/.test(input)) return null;
  const digits = input.replace(/\D/g, '');
  return /^[1-9]\d{7,14}$/.test(digits) ? digits : null;
};

export const buildWhatsAppOrderUrl = (number, restaurantName, items, notes) => {
  const phone = whatsappNumber(number);
  if (!phone || items.length === 0) return null;
  const lines = [
    `Order request from What's Cooking for ${restaurantName}`,
    '',
    ...items.map(item => `${item.quantity} x ${item.name} - $${(item.price * item.quantity).toFixed(2)}`),
    '',
    `Estimated total: $${items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)}`,
  ];
  if (notes.trim()) lines.push('', `Special instructions: ${notes.trim()}`);
  lines.push('', 'Please confirm availability and the final total.');
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
};
