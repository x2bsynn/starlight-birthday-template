import { clock, send } from "../src/server/clock.js";
import { greetingAt, nextLocalMidnight } from "../src/server/greetings.js";
export default function time(req, res) {
  const data = clock();
  send(
    req,
    res,
    "application/json",
    JSON.stringify({
      ...data,
      greeting: data.ready ? null : greetingAt(data.now),
      nextMidnight: nextLocalMidnight(data.now),
    }),
  );
}
