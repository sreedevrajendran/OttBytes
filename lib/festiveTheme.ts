export function isNewYearWindow(date: Date = new Date()): boolean {
  const month = date.getMonth(); // 0-indexed: 0 = Jan, 11 = Dec
  const day = date.getDate();
  return (month === 11 && day >= 27) || (month === 0 && day === 1);
}

export function getNewYearTargetYear(date: Date = new Date()): number {
  return date.getMonth() === 11 ? date.getFullYear() + 1 : date.getFullYear();
}
