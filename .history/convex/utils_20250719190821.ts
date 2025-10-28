"use node";

export function getCurrentWeek() {
  const now = new Date();
  const year = now.getFullYear();
  
  // Get the first day of the year
  const firstDayOfYear = new Date(year, 0, 1);
  
  // Get the first Monday of the year (ISO week starts on Monday)
  const firstMondayOfYear = new Date(firstDayOfYear);
  const dayOfWeek = firstDayOfYear.getDay();
  const daysToAdd = dayOfWeek === 0 ? 1 : 8 - dayOfWeek; // If Sunday, add 1 day; otherwise, add days to next Monday
  firstMondayOfYear.setDate(firstDayOfYear.getDate() + daysToAdd);
  
  // Calculate the week number
  const timeDiff = now.getTime() - firstMondayOfYear.getTime();
  const weekDiff = Math.floor(timeDiff / (7 * 24 * 60 * 60 * 1000));
  const week = weekDiff + 1;
  
  return `${year}-W${week.toString().padStart(2, '0')}`;
}

export function getCurrentMonth() {
  const now = new Date();
  const month = (now.getMonth() + 1).toString().padStart(2, '0');
  return `${now.getFullYear()}-${month}`;
}

