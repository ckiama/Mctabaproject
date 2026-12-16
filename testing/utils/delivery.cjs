function calculateDeliveryFee(distanceKm) {
  if (distanceKm <= 0) throw new Error('Distance must be positive');
  if (distanceKm <= 5) return 150;
  if (distanceKm <= 15) return 300;
  if (distanceKm <= 30) return 500;
  return 800;
}

function formatCurrency(amount) {
  return `KES ${amount.toLocaleString()}`;
}

module.exports = { calculateDeliveryFee, formatCurrency };

