/**
 * Round-robin fixtures by the circle method: one team stays put and the rest
 * rotate round it, so every round is a full set of pairings and, over all
 * rounds, everyone meets everyone exactly once. An odd field gets a blank
 * slot; whoever draws it sits that round out.
 */
export interface Pairing<T> {
  stage: number;
  team1: T;
  team2: T;
}

export function circleRoundRobin<T>(
  teams: T[],
  returnLeg: boolean,
): Pairing<T>[] {
  const rotation: (T | null)[] = [...teams];
  if (rotation.length % 2 === 1) rotation.push(null);

  const n = rotation.length;
  const rounds = n - 1;
  const half = n / 2;
  const firstHalf: Pairing<T>[] = [];

  for (let round = 0; round < rounds; round++) {
    for (let i = 0; i < half; i++) {
      const home = rotation[i];
      const away = rotation[n - 1 - i];
      if (!home || !away) continue;
      firstHalf.push({ stage: round + 1, team1: home, team2: away });
    }
    const last = rotation.pop();
    if (last !== undefined) rotation.splice(1, 0, last);
  }

  if (!returnLeg) return firstHalf;

  return [
    ...firstHalf,
    ...firstHalf.map((pair) => ({
      stage: pair.stage + rounds,
      team1: pair.team2,
      team2: pair.team1,
    })),
  ];
}

/**
 * A league phase where each team plays a set number of different opponents
 * rather than the whole field (the Champions League plays 8 of 35).
 *
 * Takes the first `matchesPerTeam` rounds of the circle method. Each round is
 * a full set of pairings, so nobody meets the same opponent twice and, with an
 * even field, every team plays exactly `matchesPerTeam` matches. With an odd
 * field one team sits out each round, so that many teams play one fewer.
 *
 * 0, or a number at least as big as a full round robin, means everyone plays
 * everyone (with the return leg if asked for).
 */
export function leaguePhasePairings<T>(
  teams: T[],
  matchesPerTeam: number,
  returnLeg: boolean,
): Pairing<T>[] {
  const fullRounds = teams.length % 2 === 0 ? teams.length - 1 : teams.length;
  if (matchesPerTeam <= 0 || matchesPerTeam >= fullRounds) {
    return circleRoundRobin(teams, returnLeg);
  }
  return circleRoundRobin(teams, false).filter(
    (pair) => pair.stage <= matchesPerTeam,
  );
}
