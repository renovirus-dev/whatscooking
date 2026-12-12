import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildWhatsAppOrderUrl, whatsappNumber } from '../src/utils/whatsappOrder.js';

test('requires a valid international WhatsApp number', () => {
  assert.equal(whatsappNumber('+1 (876) 555-1234'), '18765551234');
  assert.equal(whatsappNumber('876'), null);
  assert.equal(whatsappNumber('18765551234'), null);
  assert.equal(whatsappNumber('0018765551234'), null);
  assert.equal(whatsappNumber('18765551234 ext 2'), null);
});

test('builds a multi-item request with notes and Whats Cooking attribution', () => {
  const url = buildWhatsAppOrderUrl('+1 876 555 1234', "Mama's", [
    { name: 'Rice & peas', price: 4.5, quantity: 2 },
    { name: 'Chicken', price: 10, quantity: 1 },
  ], 'No gravy on rice & peas');
  const parsed = new URL(url);
  assert.equal(parsed.pathname, '/18765551234');
  assert.equal(parsed.searchParams.get('text'), [
    "Order request from What's Cooking for Mama's",
    '',
    '2 x Rice & peas - $9.00',
    '1 x Chicken - $10.00',
    '',
    'Estimated total: $19.00',
    '',
    'Special instructions: No gravy on rice & peas',
    '',
    'Please confirm availability and the final total.',
  ].join('\n'));
});

test('rejects missing recipients and empty orders; omits blank instructions', () => {
  const item = { name: 'Rice', price: 2, quantity: 1 };
  assert.equal(buildWhatsAppOrderUrl('', 'Restaurant', [item], ''), null);
  assert.equal(buildWhatsAppOrderUrl('+18765551234', 'Restaurant', [], ''), null);
  const message = new URL(buildWhatsAppOrderUrl('+18765551234', 'Restaurant', [item], '  '))
    .searchParams.get('text');
  assert.doesNotMatch(message, /Special instructions/);
});
