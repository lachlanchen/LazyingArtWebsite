// One bit per toss, starting at the left of the ticket. A 1 gives it to you.
export const size = 8;
export const total = 2 ** size;
export const tickets = Array.from({ length: total }, (_, id) => {
  const bits = id.toString(2).padStart(size, '0');
  return {bits, yours: bits.split('1').length - 1};
});
export const counts = Array(size + 1).fill(0);
for (const {yours} of tickets) counts[yours]++;

export function tally(yours) {
  if (!Number.isInteger(yours) || yours < 0 || yours > size) {
    throw new RangeError('Invalid number of dumplings');
  }
  const mine = size - yours;
  const named = counts[yours];
  return {yours, mine, named, either: named + (yours === mine ? 0 : counts[mine])};
}

export const rounds = [tally(5).named, tally(5).either].map(other => ({
  ways: [tally(4).named, other],
  winner: tally(4).named > other ? 0 : 1
}));

export function place(id, position) {
  if (!Number.isInteger(id) || id < 0 || id >= total ||
      !Number.isInteger(position) || position < 0 || position >= size) {
    throw new RangeError('Invalid ticket');
  }
  return id ^ (1 << (size - position - 1));
}
