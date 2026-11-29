import { test } from "node:test";
import assert from "node:assert/strict";
import { planGroupCount, previewGroupSizes } from "./groupSplit";

test("teams per group: never goes over the size, stays even", () => {
  assert.deepEqual(previewGroupSizes(16, { groupSize: 4 }), [4, 4, 4, 4]);
  assert.deepEqual(previewGroupSizes(18, { groupSize: 4 }), [4, 4, 4, 3, 3]);
  assert.deepEqual(previewGroupSizes(20, { groupSize: 5 }), [5, 5, 5, 5]);
  assert.deepEqual(previewGroupSizes(64, { groupSize: 4 }).length, 16);
  for (const n of [7, 9, 13, 22, 31]) {
    for (const size of [3, 4, 5, 6]) {
      const sizes = previewGroupSizes(n, { groupSize: size });
      assert.ok(Math.max(...sizes) <= size, `${n} in ${size}s: ${sizes}`);
      assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1);
      assert.equal(sizes.reduce((a, b) => a + b, 0), n);
    }
  }
});

test("size wins over count; count still works alone", () => {
  assert.equal(planGroupCount(16, { groupCount: 2, groupSize: 4 }), 4);
  assert.equal(planGroupCount(16, { groupCount: 2 }), 2);
  assert.equal(planGroupCount(16, {}), 4);
});

test("every group keeps at least two teams", () => {
  assert.equal(planGroupCount(7, { groupSize: 2 }), 3);
});
