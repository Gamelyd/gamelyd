/**
 * How many groups a draw makes.
 *
 * A host can ask for a number of groups or for a number of teams per group.
 * Teams per group wins when both are set: the draw makes as many groups as it
 * takes so that none is bigger than the size asked for, then deals teams out
 * one at a time so the groups stay as even as possible. 18 teams in groups of
 * 4 is five groups of 4, 4, 4, 3, 3 -- never a lone group of 2.
 *
 * Every group keeps at least two teams, and there are never more groups than
 * there are letters to name them.
 */
export const MAX_GROUPS = 26;

export function planGroupCount(
  teamCount: number,
  opts: { groupCount?: number; groupSize?: number },
): number {
  const most = Math.max(2, Math.min(MAX_GROUPS, Math.floor(teamCount / 2)));
  let count: number;
  if (opts.groupSize && opts.groupSize > 0) {
    count = Math.ceil(teamCount / Math.max(2, opts.groupSize));
  } else if (opts.groupCount && opts.groupCount > 0) {
    count = opts.groupCount;
  } else {
    // Auto: about four teams per group.
    count = Math.ceil(teamCount / 4);
  }
  return Math.min(Math.max(2, count), most);
}

/** Deals items into `count` groups in turn, so sizes differ by at most one. */
export function dealIntoGroups<T>(items: T[], count: number): T[][] {
  const groups: T[][] = Array.from({ length: count }, () => []);
  items.forEach((item, index) => groups[index % count].push(item));
  return groups;
}

/** Group sizes a draw would produce, for previews ("4 groups: 4, 4, 3, 3"). */
export function previewGroupSizes(
  teamCount: number,
  opts: { groupCount?: number; groupSize?: number },
): number[] {
  if (teamCount < 4) return [];
  const count = planGroupCount(teamCount, opts);
  return dealIntoGroups(
    Array.from({ length: teamCount }, (_, i) => i),
    count,
  ).map((g) => g.length);
}

/** The single group a league phase plays in. */
export const LEAGUE_PHASE_GROUP = "League phase";

/** How a groups event will split, in words: "4 groups", "4 teams per group". */
export function groupSplitLabel(t: {
  GroupCount?: number;
  GroupSize?: number;
}): string {
  if (t.GroupSize && t.GroupSize > 0) return `${t.GroupSize} teams per group`;
  if (t.GroupCount && t.GroupCount > 0) return `${t.GroupCount} groups`;
  return "Auto (about four teams each)";
}
