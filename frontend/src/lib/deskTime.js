export function deskTime(date = new Date()) {
  const hour = date.getHours();
  if (hour < 6) return "late";
  if (hour < 10) return "morning";
  if (hour < 16) return "day";
  if (hour < 18) return "sunset";
  return "evening";
}
