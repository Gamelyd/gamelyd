import { test } from "node:test";
import assert from "node:assert/strict";
import { circleRoundRobin, leaguePhasePairings } from "./roundRobin";

const teams = (n: number) => Array.from({ length: n }, (_, i) => `T${i + 1}`);
const key = (a: string, b: string) => [a, b].sort().join("|");

function opponents(pairs: { team1: string; team2: string }[]) {
  const map = new Map<string, string[]>();
  for (const p of pairs) {
    map.set(p.team1, [...(map.get(p.team1) ?? []), p.team2]);
    map.set(p.team2, [...(map.get(p.team2) ?? []), p.team1]);
  }
  return map;
}

for (const n of [2, 3, 4, 7, 10, 20]) {
  test(`league of ${n}: everyone plays everyone exactly once`, () => {
    const pairs = circleRoundRobin(teams(n), false);
    assert.equal(pairs.length, (n * (n - 1)) / 2);
    assert.equal(new Set(pairs.map((p) => key(p.team1, p.team2))).size, pairs.length);
    for (const [, opp] of opponents(pairs)) assert.equal(opp.length, n - 1);
  });
}

test("return leg plays every pairing twice with sides swapped", () => {
  const pairs = circleRoundRobin(teams(6), true);
  assert.equal(pairs.length, 30);
  const sided = new Set(pairs.map((p) => `${p.team1}>${p.team2}`));
  assert.equal(sided.size, 30);
});

test("nobody plays twice in one matchday", () => {
  const pairs = circleRoundRobin(teams(9), false);
  const byStage = new Map<number, string[]>();
  for (const p of pairs) {
    byStage.set(p.stage, [...(byStage.get(p.stage) ?? []), p.team1, p.team2]);
  }
  for (const [, names] of byStage) assert.equal(new Set(names).size, names.length);
});

test("league phase: 36 teams, 8 matches each, all different opponents", () => {
  const pairs = leaguePhasePairings(teams(36), 8, false);
  assert.equal(pairs.length, (36 * 8) / 2);
  for (const [, opp] of opponents(pairs)) {
    assert.equal(opp.length, 8);
    assert.equal(new Set(opp).size, 8);
  }
  assert.equal(Math.max(...pairs.map((p) => p.stage)), 8);
});

test("league phase: odd field, nobody plays more than asked", () => {
  const pairs = leaguePhasePairings(teams(9), 4, false);
  for (const [, opp] of opponents(pairs)) {
    assert.ok(opp.length === 4 || opp.length === 3);
    assert.equal(new Set(opp).size, opp.length);
  }
});

test("league phase: 0 or too many matches means a full round robin", () => {
  assert.equal(leaguePhasePairings(teams(6), 0, false).length, 15);
  assert.equal(leaguePhasePairings(teams(6), 5, false).length, 15);
  assert.equal(leaguePhasePairings(teams(6), 0, true).length, 30);
});
