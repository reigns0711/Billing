export function formatAmount(amount) {
  return amount.toFixed(2);
//   return amount % 1 === 0 ? amount.toFixed(0) : amount.toFixed(1);
}
