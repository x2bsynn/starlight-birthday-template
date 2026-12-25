import { config, offsetMs } from "./config.js";
export const greetings = Object.fromEntries(
  config.events.map(({ date, ...item }) => [date, item]),
);
export function localDate(ms) {
  return new Date(ms + offsetMs).toISOString().slice(0, 10);
}
export function nextLocalMidnight(ms) {
  return (Math.floor((ms + offsetMs) / 86400000) + 1) * 86400000 - offsetMs;
}
export function greetingAt(ms) {
  const date = localDate(ms),
    item = greetings[date];
  if (!item) return null;
  return {
    ...item,
    date,
    starts: Date.parse(date + "T00:00:00" + config.utcOffset),
    ends: nextLocalMidnight(ms),
  };
}
