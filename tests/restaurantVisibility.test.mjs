import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getRestaurantVisibilityDeadline, isRestaurantVisible } from '../src/utils/restaurantVisibility.js';

const expiry = Date.parse('2026-12-01T10:00:00Z');
const day = 24 * 60 * 60 * 1000;
const restaurant = subscription => ({ isActive: true, subscription });

test('paid and trial listings stay visible for exactly 48 hours after expiry', () => {
  for (const subscription of [
    { plan: 'basic', expiresAt: new Date(expiry).toISOString(), status: 'active' },
    { plan: 'free_trial', trialEndsAt: { toDate: () => new Date(expiry) }, status: 'expired' },
  ]) {
    const item = restaurant(subscription);
    assert.equal(getRestaurantVisibilityDeadline(item), expiry + 2 * day);
    assert.equal(isRestaurantVisible(item, expiry - 1), true);
    assert.equal(isRestaurantVisible(item, expiry + 2 * day - 1), true);
    assert.equal(isRestaurantVisible(item, expiry + 2 * day), false);
  }
});

test('a renewed subscription becomes visible and a missing expiry stays visible', () => {
  assert.equal(isRestaurantVisible(restaurant({ expiresAt: new Date(expiry).toISOString() }), expiry + 3 * day), false);
  assert.equal(isRestaurantVisible(restaurant({ expiresAt: new Date(expiry + 30 * day).toISOString() }), expiry + 3 * day), true);
  assert.equal(isRestaurantVisible(restaurant({ plan: 'basic' }), expiry + 3 * day), true);
  assert.equal(isRestaurantVisible(restaurant({ plan: 'basic', trialEndsAt: new Date(expiry).toISOString() }), expiry + 3 * day), true);
});

test('admin suspension is never overridden by the grace period', () => {
  const subscription = { expiresAt: new Date(expiry + day).toISOString() };
  assert.equal(isRestaurantVisible({ isActive: false, subscription }, expiry), false);
  assert.equal(isRestaurantVisible({ isActive: true, isSuspended: true, subscription }, expiry), false);
});
