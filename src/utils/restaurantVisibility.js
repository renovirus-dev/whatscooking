const GRACE_PERIOD_MS = 48 * 60 * 60 * 1000;

export const getRestaurantVisibilityDeadline = (restaurant) => {
  const subscription = restaurant?.subscription;
  const expiry = subscription?.plan === 'free_trial'
    ? subscription.trialEndsAt
    : subscription?.plan
      ? subscription.expiresAt
      : subscription?.expiresAt || subscription?.trialEndsAt;
  if (!expiry) return null;

  const date = typeof expiry.toDate === 'function' ? expiry.toDate() : new Date(expiry);
  const time = date.getTime();
  if (!Number.isFinite(time)) {
    console.warn('Invalid subscription expiry for restaurant:', restaurant?.id);
    return null;
  }
  return time + GRACE_PERIOD_MS;
};

export const isRestaurantVisible = (restaurant, now = Date.now()) => {
  if (!restaurant || restaurant.isActive === false || restaurant.isSuspended || restaurant.isBanned) {
    return false;
  }
  const deadline = getRestaurantVisibilityDeadline(restaurant);
  return deadline === null || now < deadline;
};
