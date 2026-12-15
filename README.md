# Stall Turn

Reassign market stalls after cancellations while preserving vendors’ site needs and rotating access to prominent locations.

A market manager has a vacant entrance stall and two vendors who fit. One has already spent four weeks near the entrance and the other has spent none. Prior rotation can settle the choice while preserving confirmed placements.

## Check for a fuller aisle

Added a maximum-occupancy layout that honors locked stalls and every width and amenity requirement. With a shaded entrance and one plain stall, move a flexible entrance vendor to the plain stall to fit a vendor requiring shade. A fixed entrance placement blocks the move.

Added a maximum-occupancy layout that minimizes stall moves for already placed vendors while retaining every previously placed vendor and every locked stall assignment.

![Stall Turn offline decision workspace](preview.png)

## Try it locally

Download and extract the source. Open [index.html](index.html) directly in a modern desktop browser. The example runs immediately. It needs no account, server or package installation.

1. Choose **Set baseline** below the inputs. Change one value in the sample and press **Calculate**. Compare the rows in each result tab.
2. Use **Open JSON** for a whole case, or replace individual tables with **Import CSV**. Choose **Paste cells** for tab-separated rows copied from a spreadsheet. Use the displayed headers or uncheck the header box and keep the exact order. The arrow buttons move rows when sequence or tie-breaking matters. Export CSV headers from the selected input tab. Match the displayed column names and the example’s cell types. Boolean fields use true or false. An imported table replaces the whole active table.
3. If your headers differ, choose **Match columns**. Load a comma, tab or semicolon file. Assign each field once using the preview of the first row. Extra columns are ignored. Press **Replace table** to apply the mapping. Undo and Redo step through up to twelve edits.
4. Save a workspace before closing the page. A results download contains computed tables only. Use JSON for exact values, or filter a table and export matches as CSV. Formula-like text in CSV receives a protective apostrophe. Direct printing includes all result tables up to 10,000 rows, 60,000 cells and four million text characters. Use a file export for larger runs.

## Read the decision

Select `occupancyComparison` in Results. Compare placed vendors, adjacent repeats and previous premium weeks across the two layouts. Read occupancyLayout to identify each move and change in premium access.

Read movesSaved in moveComparison and check stableLayout for the assignments requiring the fewest map changes. Review adjacentRepeats and premiumPriorWeeks before choosing.

The first full layout can move more vendors than necessary. Compare stableLayout before changing the map. Neither calculation optimizes premium history or neighboring categories. New placements do not count as moves. The minimum-move tie-break does not optimize neighboring categories or premium rotation.

Click a result header once to sort, again to reverse, and a third time to restore the calculated order. With a baseline set, use the row menu to inspect additions, removals or the previous table. CSV exports follow the selected view and include matches across all pages. **Save HTML report** writes a script-free, printable copy of the complete current results, up to 50,000 rows and 24 million characters of table body markup. Results can contain private values. Check the report before sharing.

## Compare two cases

**Gate gains ten centimeters** — A new measurement gives Gate 250 cm, enough for Studio. Studio ties Grove on prior premium weeks and avoids a second plant stall beside Rose, so Grove waits.

Choose **Compare examples** to load the second case and inspect `placements`. The [scenario file](scenario.json) includes the changed input and expected rows. **Undo** brings your previous input back. **Start blank** clears all tables and removes the baseline. For a printable handoff choose **Save text report**. The report includes all results and limits. It can contain private information.

Read the adjacent counts at the time of the choice alongside the final neighbor list. Later placements can add a match that did not affect the original decision.

## Input reference

- **`stalls`** · Use one row per stall code in physical order along a single aisle. Enter width in whole centimeters, amenities as labels separated by | or blank and premium as a boolean.
  
  Headers — `stall`, `width`, `amenities`, `premium`
- **`vendors`** · Use a unique vendor alias, category, width needed in centimeters, needs as required amenities separated by | or blank, prior as previous premium weeks and fixed as a confirmed stall code or blank.
  
  Headers — `vendor`, `category`, `width`, `needs`, `prior`, `fixed`

The shared reader accepts up to 20,000 rows per table and 20,000 characters per text field. Imports and saved workspaces are limited to 8,000,000 bytes in UTF-8. Use a smaller case if a save fails. Results have a separate conservative limit of 64 million UTF-16 code units of indented JSON, with up to eight million per value. Product limits may be tighter. Start from [example.json](example.json). Keep personal data outside this repository.

## Example result

- `placements` · 3 sample rows
- `unplaced` · 1 sample rows
- `vacancies` · 0 sample rows
- `neighbors` · 2 sample rows
- `occupancyComparison` · 2 sample rows
- `occupancyLayout` · 4 sample rows
- `moveComparison` · 1 sample rows
- `stableLayout` · 4 sample rows

First row of `occupancyComparison` from the included example

```json
{
  "plan": "Rotation",
  "placed": 3,
  "waiting": 1,
  "vacant": 0,
  "moves": 0,
  "adjacentRepeats": 2,
  "premiumPriorWeeks": 0
}
```

Review placements with vendors and inspect unplaced for unmet needs, vacancies for free stalls and neighbors for repeated categories. Try removing a cancellation or adjusting one confirmed position with consent.

## Command line

Node.js 22 or newer is sufficient. There are no package dependencies.

```sh
node cli.mjs example.json
node cli.mjs --scenario --text
node cli.mjs --demo --csv occupancyComparison
node cli.mjs --scenario --compare --demo
node cli.mjs --demo --html > results.html
node cli.mjs --example > my-case.json
node cli.mjs my-case.json --replace stalls=records.csv
npm test
```

Use `node cli.mjs revised.json --compare original.json` for row differences between saved cases. The last data command expects your own matching CSV file. Substitute `-` for the workspace path to read JSON from standard input. Use `--scenario --input` for the alternate workspace. Add `--input` to save a type-checked combined input instead of the results. For an optional local command, run `npm install --global .` in a trusted, extracted copy and use `stall-turn --demo`. Remove it with `npm uninstall --global stall-turn`.

## Method and limits

Validate and lock confirmed placements first. Visit remaining premium stalls in aisle order, then ordinary stalls. Require sufficient width and every requested amenity. On premium stalls prefer fewer prior weeks. Break remaining ties by fewer adjacent same-category vendors, then fewer compatible open stalls, then vendor order. Count repeats again after final placement.

The greedy rotation can strand a vendor with unusual needs. A single aisle cannot capture opposite stalls, foot traffic or physical obstructions.

Read the [product report](REPORT.md) for examples, adjacent projects and acceptance cases. This is an early local release. Validate recommendations independently.

## Development

Edit the decision logic in engine.mjs. The workspace module handles types, CSV and result validation. The CLI and standalone page share that calculation. Regenerate index.html and example.json with `npm run build`. The tests check generated artifacts and calculation behavior.

[Contributing](CONTRIBUTING.md) · [Conduct](CODE_OF_CONDUCT.md) · [Security](SECURITY.md) · [Support](SUPPORT.md) · [MIT license](LICENSE)
