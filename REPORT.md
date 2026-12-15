# Stall Turn

Community operations · Product report · Version 0.2.0 · 15 December 2026

**Reassign market stalls after cancellations while preserving vendors’ site needs and rotating access to prominent locations.**

## Who would open it

A market manager has a vacant entrance stall and two vendors who fit. One has already spent four weeks near the entrance and the other has spent none. Prior rotation can settle the choice while preserving confirmed placements.

## Check for a fuller aisle

A flexible vendor with fewer previous premium weeks can take the only shaded stall while an ordinary stall remains empty. Stall Turn explains why that first choice won, but the manager still cannot tell whether moving one or more provisional vendors could accommodate the person left waiting.

Added a maximum-occupancy layout that honors locked stalls and every width and amenity requirement.

Select `occupancyComparison` in **Results**. Compare placed vendors, adjacent repeats and previous premium weeks across the two layouts. Read occupancyLayout to identify each move and change in premium access.

**Worked example** — With a shaded entrance and one plain stall, move a flexible entrance vendor to the plain stall to fit a vendor requiring shade. A fixed entrance placement blocks the move.

## Research and comparison

* [Squamish Farmers Market · Stall allocation guidelines](https://static1.squarespace.com/static/62a7c86b0306054b6ffb2d56/t/685c3cfa13f8b83809d2e657/1750875387587/SFM_Guidelines_Regualtions_2025.docx%2B%284%29.pdf#page=4) — The manager considers stall size and location, including requests for electricity or shade in particular rows. A proposed move must still meet the vendor’s physical requirements.

* [NetworkX · Maximum bipartite matching](https://networkx.org/documentation/stable/reference/algorithms/generated/networkx.algorithms.bipartite.matching.maximum_matching.html) — A maximum-cardinality matching pairs as many vertices on opposite sides as possible. Vendors and compatible stalls supply those two sides when confirmed placements are removed.

The current ranking gives access history and neighboring categories a role in each decision. Maximum matching instead measures the most vendors the available aisle can accommodate. Comparing the plans makes the cost of giving placement priority to rotation visible.

## Design and verification for version 0.2

Show a second layout maximizing occupancy while preserving fixed stalls. Identify each reassignment, newly placed vendors, changes in premium access and the resulting number of adjacent category repeats.

Start from the rotation layout. Exclude fixed vendors and their stalls. From an unplaced vendor search compatible stalls in aisle order, passing through their provisional occupants to other suitable stalls. Reverse a shortest path ending in a vacancy. Repeat until no such path remains. Each successful path adds one vendor, with at most one success per stall. Recompute neighbors on the finished aisle.

**Check this case** — With one shaded premium stall and one plain stall, a flexible vendor with zero prior weeks may beat a shade-only vendor with four. Move the flexible vendor to the plain space to place both. If the flexible vendor is fixed at the entrance, leave the shade request open.

The first maximum layout can move extra vendors. The second keeps every originally placed vendor and minimizes moves at the same headcount using a minimum-cost assignment. Both layouts can worsen category spacing and premium rotation.

**Implementation limits** — The first full layout can move more vendors than necessary. Compare stableLayout before changing the map. Neither calculation optimizes premium history or neighboring categories.

## Follow-up review

Added a maximum-occupancy layout that minimizes stall moves for already placed vendors while retaining every previously placed vendor and every locked stall assignment.

Read movesSaved in moveComparison and check stableLayout for the assignments requiring the fewest map changes. Review adjacentRepeats and premiumPriorWeeks before choosing.

**Regression case** — A five-stall aisle can place all five vendors with two moves where the first full layout needs three. Vendor 0 keeps stall A.

New placements do not count as moves. The minimum-move tie-break does not optimize neighboring categories or premium rotation.

## Alternate example · Gate gains ten centimeters

A new measurement gives Gate 250 cm, enough for Studio. Studio ties Grove on prior premium weeks and avoids a second plant stall beside Rose, so Grove waits.

Choose **Compare examples** in the app. It sets the built-in example as a baseline, loads the alternate inputs and selects the `placements` result. Review the changed rows. Use Undo to return to the previous input or Restore example to start over.

**Review tip** — Read the adjacent counts at the time of the choice alongside the final neighbor list. Later placements can add a match that did not affect the original decision.

## Why build a separate tool

Keep confirmed placements, check size and amenity requirements, and rank compatible moves using prior premium weeks while measuring adjacent category repeats.

Try that task with [ShinoHanamiya/marche_booth_map](https://github.com/ShinoHanamiya/marche_booth_map) or your existing workflow as a benchmark. Include preparation time in the comparison. The specific question is whether the resulting decision is useful enough to repeat.

The GitHub screen used two queries. [`market booth assignment stars:>=1000`](https://github.com/search?type=repositories&q=market+booth+assignment+stars%3A%3E%3D1000) returned 0 of up to 12 leads. [`market booth assignment in:name,description,topics stars:1..999`](https://github.com/search?type=repositories&q=market+booth+assignment+in%3Aname%2Cdescription%2Ctopics+stars%3A1..999) returned 0 of up to 5 leads. The counts include unrelated results and may change. The comparison project was selected separately. Similar work may exist elsewhere.

## What to bring

* **`stalls`** — Use one row per stall code in physical order along a single aisle. Enter width in whole centimeters, amenities as labels separated by | or blank and premium as a boolean.

* **`vendors`** — Use a unique vendor alias, category, width needed in centimeters, needs as required amenities separated by | or blank, prior as previous premium weeks and fixed as a confirmed stall code or blank.

Start with one small case that you can check by hand. Keep identifiers as text where the example uses text, including leading zeroes. Use consistent units throughout a case. Replace sample tables together so that references stay meaningful. Use aliases for personal records. When possible, work on copies with sensitive columns removed.

## How the decision works

Validate and lock confirmed placements first. Visit remaining premium stalls in aisle order, then ordinary stalls. Require sufficient width and every requested amenity. On premium stalls prefer fewer prior weeks. Break remaining ties by fewer adjacent same-category vendors, then fewer compatible open stalls, then vendor order. Count repeats again after final placement.

## What to do with the result

Review placements with vendors and inspect unplaced for unmet needs, vacancies for free stalls and neighbors for repeated categories. Try removing a cancellation or adjusting one confirmed position with consent.

Keep a baseline before changing assumptions. Compare the rows affected by a single change and retain the original input with the decision. A reviewer should be able to reproduce the conclusion and point to the records behind it.

## Data reference

Input headers and cell types follow the bundled example.

* **`stalls`** — `stall` (string), `width` (number), `amenities` (string), `premium` (boolean)

* **`vendors`** — `vendor` (string), `category` (string), `width` (number), `needs` (string), `prior` (number), `fixed` (string)

The counts below compare the original example with the alternate case, in that order. Columns are those observed in the two runs. Other inputs can reveal additional diagnostics.

* **`placements`** · 3 → 3 rows. `stall`, `vendor`, `category`, `premium`, `prior`, `fixed`, `decidedBy`, `adjacentAtChoice`, `compatibleAtChoice`, `runnerUp`, `runnerPrior`, `runnerAdjacent`, `runnerCompatible`.

* **`unplaced`** · 1 → 1 rows. `vendor`, `width`, `needs`, `reason`.

* **`vacancies`** · 0 → 0 rows. Empty in both examples.

* **`neighbors`** · 2 → 1 rows. `left`, `right`, `category`, `first`, `second`.

* **`occupancyComparison`** · 2 → 2 rows. `plan`, `placed`, `waiting`, `vacant`, `moves`, `adjacentRepeats`, `premiumPriorWeeks`.

* **`occupancyLayout`** · 4 → 4 rows. `vendor`, `category`, `fixed`, `prior`, `rotationStall`, `revisedStall`, `wasPremium`, `nowPremium`, `action`.

* **`moveComparison`** · 1 → 1 rows. `placed`, `firstLayoutMoves`, `fewestMoves`, `movesSaved`, `adjacentRepeats`, `premiumPriorWeeks`.

* **`stableLayout`** · 4 → 4 rows. `vendor`, `fixed`, `rotationStall`, `stableStall`, `premium`, `action`.

## Components and data flow

1. **Workspace.** An offline page opens with editable sample data. The table editor handles adding, duplicating and removing records. Whole-workspace JSON preserves data types and supports a repeatable handoff. Load a table from a matching CSV or paste cells copied from a spreadsheet. Use Match columns to map renamed headers, semicolon exports or tab-delimited data and skip unused columns. When pasting without a header, follow the displayed column order.
2. **Input checks.** The example defines table names, required columns and cell types. A shared validator rejects malformed records before the product rules run. The decision engine applies the domain rules above. Errors must leave the input available for correction.
3. **Calculation.** A standalone JavaScript module consumes the supplied records. It makes no calls to remote services. The same calculation powers the command line and the browser edition so the example can become an automated regression check.
4. **Review.** Output tables retain detail for inspection. Filter the rows to investigate a particular case. Select a result header to sort, reverse or reset its order. Set a baseline and review the added and removed rows before acting. An empty table may mean no matching evidence, so interpret it alongside the other results and the stated limitations.
5. **Handoff.** Save the source workspace separately from the result. JSON preserves the calculated values. A CSV supplies a single result table for a spreadsheet. Direct printing includes all result tables together, up to 10,000 rows, 60,000 cells and four million text characters. Larger cases need a file export. The plain-text and static HTML reports include every current output table with the limitations. HTML export supports up to 50,000 rows and 24 million characters of table body markup. Anyone receiving those files can read their contents.
6. **Recovery.** The browser works in memory. An explicit workspace download provides a checkpoint that survives closing the page. A file must fit within 8 MB in UTF-8. Oversized saves are blocked. Results have a separate conservative budget of 64 million UTF-16 code units for indented JSON, with a limit of eight million per value. Split calculations that exceed it. Store it privately. Edits to the working copy do not change the external source files.

## Boundaries and failure modes

The greedy rotation can strand a vendor with unusual needs. A single aisle cannot capture opposite stalls, foot traffic or physical obstructions.

## Acceptance cases

An eligible vendor with zero prior weeks wins the example tie. A missing required amenity blocks placement, and conflicting fixed bookings stop the plan.

Also check a malformed import, compare a repeated run with identical data and verify the saved result independently of screen formatting. Treat the cases above as a test specification. The automated test files define the checks actually run.

Product checks in `engine.test.mjs` include the following cases.

* Prior weeks determine the premium stall before adjacency
* A missing amenity prevents placement
* Conflicting locked stalls stop allocation
* Changing rotation history changes the offer
* Replaying an exported workspace preserves the original rows and result
* Premium ties explain which neighbors were already present when choosing
* An alternating move frees shade for the otherwise stranded vendor
* A fixed entrance is never traversed by an occupancy repair
* Occupancy matches exhaustive layouts across every two-vendor compatibility graph
* A full aisle can be kept with two map changes instead of three
* Fewest moves matches all assignments on three stalls with four vendors

## Pilot before broader release

Replay a cancellation day and compare unplaced vendors, neighboring category repeats and prior premium weeks among those given prominent stalls.

Record setup time as well as time spent interpreting results. Ask a second person to work from the export without coaching. If the incumbent catches the same issues faster or the preparation cost exceeds the benefit, revisit the workflow before promotion. No pilot, adoption figure or future star count is implied.
