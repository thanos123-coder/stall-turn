function ok(test, message) {
  if (!test) throw new Error(message);
}
function label(value, field) {
  ok(
    typeof value === "string" &&
      value.trim() === value &&
      value.length > 0 &&
      value.length <= 120 &&
      !/[|\u0000-\u001f]/.test(value),
    field + " must be a nonblank label of at most 120 characters, without edge spaces or pipes",
  );
}
function whole(value, field, min = 0, max = 1000000) {
  ok(
    Number.isSafeInteger(value) && value >= min && value <= max,
    field + " must be a whole number between " + min + " and " + max,
  );
}
function rows(data, table, fields, max, min = 0) {
  ok(
    Array.isArray(data) && data.length >= min && data.length <= max,
    table + " requires " + min + " to " + max + " rows",
  );
  let seen = new Set();
  for (const line of data) {
    for (const name of fields) label(line[name], table + "." + name);
    const id = fields.map((f) => line[f]).join("|");
    ok(!seen.has(id), "Duplicate " + table + " key " + id);
    seen.add(id);
  }
}
function list(text, field, optional = false, max = 100) {
  if (optional && text === "") return [];
  ok(typeof text === "string" && text.length <= max * 124, field + " list is too long");
  const tokens = text.split("|").map((x) => x.trim());
  ok(tokens.length <= max, field + " allows " + max + " entries");
  for (const token of tokens) label(token, field);
  ok(new Set(tokens).size === tokens.length, "Duplicate entry in " + field);
  return tokens;
}
function bool(value, field) {
  ok(typeof value === "boolean", field + " must be true or false");
}

// Rectangular Hungarian assignment. Each row is a stall and each column
// represents a vendor or an allowed vacancy. The first column is a sentinel.
function assign(cost) {
  const n = cost.length,
    m = cost[0].length;
  const rowPrice = new Int32Array(n + 1),
    columnPrice = new Int32Array(m + 1);
  const match = new Int32Array(m + 1),
    parent = new Int32Array(m + 1);
  for (let i = 1; i <= n; i++) {
    match[0] = i;
    const visited = new Uint8Array(m + 1),
      slack = new Float64Array(m + 1).fill(Infinity);
    let at = 0;
    do {
      visited[at] = 1;
      const row = match[at];
      let delta = Infinity,
        next = 0;
      for (let j = 1; j <= m; j++) {
        if (visited[j]) continue;
        const reduced = cost[row - 1][j - 1] - rowPrice[row] - columnPrice[j];
        if (reduced < slack[j]) {
          slack[j] = reduced;
          parent[j] = at;
        }
        if (slack[j] < delta) {
          delta = slack[j];
          next = j;
        }
      }
      for (let j = 0; j <= m; j++) {
        if (visited[j]) {
          rowPrice[match[j]] += delta;
          columnPrice[j] -= delta;
        } else slack[j] -= delta;
      }
      at = next;
    } while (match[at]);
    while (at) {
      match[at] = match[parent[at]];
      at = parent[at];
    }
  }
  return match.slice(1);
}

export const example = {
  stalls: [
    { stall: "Gate", width: 240, amenities: "Shade|Display rail", premium: true },
    { stall: "Lane 2", width: 200, amenities: "Shade", premium: false },
    { stall: "Lane 3", width: 220, amenities: "", premium: false },
  ],
  vendors: [
    { vendor: "Leaf", category: "Plants", width: 180, needs: "", prior: 4, fixed: "" },
    { vendor: "Grove", category: "Plants", width: 175, needs: "Shade", prior: 0, fixed: "" },
    { vendor: "Rose", category: "Plants", width: 160, needs: "Shade", prior: 1, fixed: "Lane 2" },
    { vendor: "Studio", category: "Cards", width: 250, needs: "Display rail", prior: 0, fixed: "" },
  ],
};
export function analyze({ stalls, vendors }) {
  rows(stalls, "stalls", ["stall"], 300, 1);
  rows(vendors, "vendors", ["vendor"], 500);
  const aisle = stalls.map((s, index) => {
    whole(s.width, "stall width", 1);
    bool(s.premium, "premium");
    return { ...s, index, features: new Set(list(s.amenities, "amenities", true)) };
  });
  const booked = new Map(),
    placed = new Set();
  const pool = vendors.map((v) => {
    label(v.category, "category");
    whole(v.width, "vendor width", 1);
    whole(v.prior, "prior");
    const needs = list(v.needs, "needs", true);
    const fits = new Set(aisle.filter((s) => s.width >= v.width && needs.every((t) => s.features.has(t))));
    if (v.fixed) {
      const s = aisle.find((x) => x.stall === v.fixed);
      ok(s, "Unknown fixed stall " + v.fixed);
      ok(!booked.has(s.index), "Duplicate fixed stall " + v.fixed);
      ok(fits.has(s), "Fixed placement incompatible for " + v.vendor);
      booked.set(s.index, v);
      placed.add(v);
    }
    return { v, fits };
  });
  for (const p of pool) p.open = [...p.fits].filter((s) => !booked.has(s.index)).length;
  const decisions = new Map();
  const candidates = aisle
    .filter((s) => !booked.has(s.index))
    .sort((a, b) => Number(b.premium) - Number(a.premium));
  for (const s of candidates) {
    const choices = [];
    for (const p of pool) {
      if (placed.has(p.v) || !p.fits.has(s)) continue;
      const adjacent = [s.index - 1, s.index + 1].filter(
        (i) => booked.get(i)?.category === p.v.category,
      ).length;
      choices.push({ p, adjacent });
    }
    choices.sort(
      (a, b) => (s.premium ? a.p.v.prior - b.p.v.prior : 0) || a.adjacent - b.adjacent || a.p.open - b.p.open,
    );
    if (choices.length) {
      const [winner, runner] = choices;
      const pick = winner.p.v;
      const decidedBy = !runner
        ? "Only eligible vendor"
        : s.premium && pick.prior !== runner.p.v.prior
          ? "Fewer prior premium weeks"
          : winner.adjacent !== runner.adjacent
            ? "Fewer adjacent category matches"
            : winner.p.open !== runner.p.open
              ? "Fewer compatible stalls"
              : "Vendor order";
      decisions.set(s.index, {
        decidedBy,
        adjacentAtChoice: winner.adjacent,
        compatibleAtChoice: winner.p.open,
        runnerUp: runner?.p.v.vendor ?? "",
        runnerPrior: runner?.p.v.prior ?? "",
        runnerAdjacent: runner?.adjacent ?? "",
        runnerCompatible: runner?.p.open ?? "",
      });
      booked.set(s.index, pick);
      placed.add(pick);
      for (const x of choices) x.p.open--;
    }
  }
  const placements = [],
    unplaced = [],
    vacancies = [],
    neighbors = [];
  for (const s of aisle) {
    const v = booked.get(s.index);
    if (!v) {
      vacancies.push({ stall: s.stall, width: s.width, amenities: s.amenities, premium: s.premium });
      continue;
    }
    placements.push({
      stall: s.stall,
      vendor: v.vendor,
      category: v.category,
      premium: s.premium,
      prior: v.prior,
      fixed: !!v.fixed,
      ...(decisions.get(s.index) ?? { decidedBy: "Fixed assignment" }),
    });
    const left = booked.get(s.index - 1);
    if (left?.category === v.category)
      neighbors.push({
        left: aisle[s.index - 1].stall,
        right: s.stall,
        category: v.category,
        first: left.vendor,
        second: v.vendor,
      });
  }
  for (const { v, fits } of pool)
    if (!placed.has(v))
      unplaced.push({
        vendor: v.vendor,
        width: v.width,
        needs: v.needs,
        reason: fits.size ? "Compatible stalls occupied" : "No width and amenity match",
      });
  // Multi-source alternating paths use only provisional placements. Stop
  // precisely when no unmatched vendor can reach an unoccupied stall.
  const layout = new Map(booked),
    current = new Map([...booked].map(([i, v]) => [v, aisle[i]]));
  const original = new Map(current),
    fitsByVendor = new Map(pool.map((p) => [p.v, p.fits]));
  while (layout.size < aisle.length) {
    const waiting = pool.filter((p) => !current.has(p.v)).map((p) => p.v);
    const visited = new Set(waiting),
      predecessor = new Map();
    let vacancy;
    search: for (const v of waiting)
      for (const s of fitsByVendor.get(v)) {
        if (predecessor.has(s)) continue;
        const occupant = layout.get(s.index);
        if (occupant?.fixed) continue;
        predecessor.set(s, v);
        if (!occupant) {
          vacancy = s;
          break search;
        }
        if (!visited.has(occupant)) {
          visited.add(occupant);
          waiting.push(occupant);
        }
      }
    if (!vacancy) break;
    while (vacancy) {
      const v = predecessor.get(vacancy),
        previous = current.get(v);
      current.set(v, vacancy);
      layout.set(vacancy.index, v);
      vacancy = previous;
    }
  }
  const occupancyLayout = pool.map(({ v }) => {
    const a = original.get(v),
      b = current.get(v);
    return {
      vendor: v.vendor,
      category: v.category,
      fixed: !!v.fixed,
      prior: v.prior,
      rotationStall: a?.stall ?? "",
      revisedStall: b?.stall ?? "",
      wasPremium: !!a?.premium,
      nowPremium: !!b?.premium,
      action: !b ? "Waiting" : !a ? "New placement" : a === b ? "Keep" : "Move",
    };
  });
  const occupancyComparison = [booked, layout].map((plan, i) => {
    let adjacentRepeats = 0,
      premiumPriorWeeks = 0;
    for (const [j, v] of plan) {
      if (plan.get(j - 1)?.category === v.category) adjacentRepeats++;
      if (aisle[j].premium) premiumPriorWeeks += v.prior;
    }
    return {
      plan: i ? "Maximum occupancy" : "Rotation",
      placed: plan.size,
      waiting: vendors.length - plan.size,
      vacant: aisle.length - plan.size,
      moves: i ? occupancyLayout.filter((r) => r.action === "Move").length : 0,
      adjacentRepeats,
      premiumPriorWeeks,
    };
  });
  // Keep the first maximum layout for comparison. Reserve exactly the number
  // of vacancies proved necessary above. Paying n+1 for each newcomer makes
  // dropping an original placement cost more than moving every incumbent.
  const stable = new Map(current);
  const movable = pool.filter((p) => !p.v.fixed);
  const open = aisle.filter((s) => !booked.get(s.index)?.fixed);
  const n = open.length,
    vacant = aisle.length - layout.size;
  if (occupancyComparison[1].moves > 0) {
    const prices = open.map((s) => {
      const row = new Int32Array(movable.length + vacant);
      for (const [j, { v, fits }] of movable.entries())
        row[j] = !fits.has(s) ? (n + 1) ** 2 : !original.has(v) ? n + 1 : original.get(v) === s ? 0 : 1;
      return row;
    });
    const assigned = assign(prices);
    const candidate = new Map();
    for (const { v } of pool) if (v.fixed) candidate.set(v, original.get(v));
    for (const [i, p] of movable.entries()) if (assigned[i]) candidate.set(p.v, open[assigned[i] - 1]);
    const moves = [...original].filter(([v, s]) => candidate.get(v) !== s).length;
    if (moves < occupancyComparison[1].moves) {
      stable.clear();
      for (const [v, s] of candidate) stable.set(v, s);
    }
  }
  const stableLayout = pool.map(({ v }) => {
    const a = original.get(v),
      b = stable.get(v);
    return {
      vendor: v.vendor,
      fixed: !!v.fixed,
      rotationStall: a?.stall ?? "",
      stableStall: b?.stall ?? "",
      premium: !!b?.premium,
      action: !b ? "Waiting" : !a ? "New placement" : a === b ? "Keep" : "Move",
    };
  });
  const stableByIndex = new Map([...stable].map(([v, s]) => [s.index, v]));
  const fewestMoves = stableLayout.filter((r) => r.action === "Move").length;
  let adjacentRepeats = 0,
    premiumPriorWeeks = 0;
  for (const [i, v] of stableByIndex) {
    if (stableByIndex.get(i - 1)?.category === v.category) adjacentRepeats++;
    if (aisle[i].premium) premiumPriorWeeks += v.prior;
  }
  const moveComparison = [
    {
      placed: stable.size,
      firstLayoutMoves: occupancyComparison[1].moves,
      fewestMoves,
      movesSaved: occupancyComparison[1].moves - fewestMoves,
      adjacentRepeats,
      premiumPriorWeeks,
    },
  ];
  return {
    placements,
    unplaced,
    vacancies,
    neighbors,
    occupancyComparison,
    occupancyLayout,
    moveComparison,
    stableLayout,
  };
}
