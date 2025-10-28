"use node";

export function getCurrentWeek() {
  const now = new Date();
  const year = now.getFullYear();
  // ISO week number
  const onejan = new Date(now.getFullYear(),0,1);
  const millisecsInDay = 86400000;
  const days = Math.floor((now.getTime() - onejan.getTime()) / millisecsInDay);
  const week = Math.ceil((days + onejan.getDay() + 1) / 7);
  return `${year}-W${week}`;
}

export function getCurrentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}`;
}

