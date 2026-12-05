export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number = 10,
): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysLate = Math.max(
    0,
    Math.ceil((returnDate.getTime() - dueDate.getTime()) / msPerDay),
  );
  return daysLate * ratePerDay;
}