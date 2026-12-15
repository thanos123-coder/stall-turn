import { test } from "node:test";
import assert from "node:assert/strict";
import { example, analyze } from "./engine.mjs";

test("prior weeks determine the premium stall before adjacency", () => {
  const r = analyze(example);
  assert.equal(r.placements[0].vendor, "Grove");
  assert.equal(r.neighbors.length, 2);
  assert.equal(r.unplaced[0].vendor, "Studio");
});
test("a missing amenity prevents placement", () => {
  const x = structuredClone(example);
  x.stalls[0].amenities = "Display rail";
  const r = analyze(x);
  assert.equal(r.placements[0].vendor, "Leaf");
  assert.ok(r.unplaced.some((x) => x.vendor === "Grove"));
});
test("conflicting locked stalls stop allocation", () => {
  const x = structuredClone(example);
  x.vendors[0].fixed = "Lane 2";
  assert.throws(() => analyze(x), /Duplicate fixed/);
});
test("changing rotation history changes the offer", () => {
  const x = structuredClone(example);
  x.vendors[0].prior = 0;
  x.vendors[1].prior = 4;
  assert.equal(analyze(x).placements[0].vendor, "Leaf");
});

test("replaying an exported workspace preserves the original rows and result", () => {
  const copy = structuredClone(example);
  const first = analyze(copy);
  assert.deepEqual(copy, example);
  assert.deepEqual(analyze(JSON.parse(JSON.stringify(copy))), JSON.parse(JSON.stringify(first)));
});

test("Premium ties explain which neighbors were already present when choosing", () => {
  const x = structuredClone(example);
  x.stalls[0].width = 250;
  const [gate, lane] = analyze(x).placements;
  assert.equal(gate.vendor, "Studio");
  assert.equal(gate.runnerUp, "Grove");
  assert.equal(gate.decidedBy, "Fewer adjacent category matches");
  assert.deepEqual([gate.adjacentAtChoice, gate.runnerAdjacent], [0, 1]);
  assert.equal(lane.decidedBy, "Fixed assignment");
});

function shadeCase() {
  const x = structuredClone(example);
  x.stalls = [x.stalls[0], x.stalls[2]];
  x.vendors = x.vendors.slice(0, 2);
  x.vendors[0].prior = 0;
  x.vendors[1].prior = 4;
  return x;
}
test("An alternating move frees shade for the otherwise stranded vendor", () => {
  const r = analyze(shadeCase());
  assert.deepEqual(
    r.occupancyComparison.map((p) => [p.placed, p.moves, p.premiumPriorWeeks]),
    [
      [1, 0, 0],
      [2, 1, 4],
    ],
  );
  assert.deepEqual(
    r.occupancyLayout.map((v) => [v.revisedStall, v.action]),
    [
      ["Lane 3", "Move"],
      ["Gate", "New placement"],
    ],
  );
});
test("A fixed entrance is never traversed by an occupancy repair", () => {
  const x = shadeCase();
  x.vendors[0].fixed = "Gate";
  const r = analyze(x);
  assert.deepEqual(
    r.occupancyLayout.map((p) => p.action),
    ["Keep", "Waiting"],
  );
  assert.equal(r.occupancyComparison[1].vacant, 1);
});
test("Occupancy matches exhaustive layouts across every two-vendor compatibility graph", () => {
  for (let mask = 0; mask < 16; mask++) {
    const x = shadeCase();
    x.vendors.forEach((v, i) => (v.needs = "F" + i));
    x.stalls.forEach(
      (s, j) => (s.amenities = ["F0", "F1"].filter((_, i) => mask & (1 << (2 * j + i))).join("|")),
    );
    const r = analyze(x);
    const full = (mask & 9) === 9 || (mask & 6) === 6;
    assert.equal(r.occupancyComparison[1].placed, full ? 2 : mask ? 1 : 0);
  }
});

test("A full aisle can be kept with two map changes instead of three", () => {
  const stalls = ["0|3", "1|2|3", "2|4", "0|2", "1"].map((amenities, i) => ({
    stall: "ABCDE"[i],
    width: 1,
    premium: true,
    amenities,
  }));
  const vendors = Array.from("01234", (vendor) => ({
    vendor,
    needs: vendor,
    width: 1,
    category: "X",
    prior: +vendor,
    fixed: "",
  }));
  const out = analyze({ stalls, vendors });
  const m = out.moveComparison[0];
  assert.deepEqual([m.placed, m.firstLayoutMoves, m.fewestMoves, m.movesSaved], [5, 3, 2, 1]);
  assert.deepEqual(
    out.stableLayout.map((t) => t.stableStall),
    ["A", "E", "D", "B", "C"],
  );
  vendors[0].fixed = "A";
  assert.equal(analyze({ stalls, vendors }).stableLayout[0].stableStall, "A");
});
test("Fewest moves matches all assignments on three stalls with four vendors", () => {
  for (let mask = 0; mask < 4096; mask += 13) {
    const vendors = Array.from("0123", (vendor) => ({
      vendor,
      needs: vendor,
      width: 1,
      category: "X",
      prior: +vendor,
      fixed: "",
    }));
    const stalls = Array.from("ABC", (stall, i) => ({
      stall,
      width: 1,
      premium: true,
      amenities: vendors
        .filter((_, j) => mask & (1 << (4 * i + j)))
        .map((v) => v.vendor)
        .join("|"),
    }));
    const r = analyze({ vendors, stalls });
    let best = Infinity;
    function enumerate(i, remaining, moves) {
      if (i === vendors.length) {
        if (stalls.length - remaining.length === r.occupancyComparison[1].placed)
          best = Math.min(best, moves);
        return;
      }
      const orig = r.occupancyLayout[i].rotationStall;
      if (!orig) enumerate(i + 1, remaining, moves);
      for (const s of remaining)
        if (s.amenities.includes(vendors[i].needs))
          enumerate(
            i + 1,
            remaining.filter((t) => s !== t),
            moves + (orig && orig !== s.stall ? 1 : 0),
          );
    }
    enumerate(0, stalls, 0);
    assert.equal(r.moveComparison[0].fewestMoves, best);
    assert.ok(r.stableLayout.every((t) => !t.rotationStall || t.stableStall));
  }
});
