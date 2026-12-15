# Changes

## 0.2.0 · 15 December 2026

Added a maximum-occupancy layout that honors locked stalls and every width and amenity requirement.

With a shaded entrance and one plain stall, move a flexible entrance vendor to the plain stall to fit a vendor requiring shade. A fixed entrance placement blocks the move.

Added a maximum-occupancy layout that minimizes stall moves for already placed vendors while retaining every previously placed vendor and every locked stall assignment.

A five-stall aisle can place all five vendors with two moves where the first full layout needs three. Vendor 0 keeps stall A.

Added file column mapping, row-level comparisons, redo, sortable results, static HTML reports and CLI comparisons. The original workspace schema is unchanged.

## 0.1.0 · Initial local edition

Reassign market stalls after cancellations while preserving vendors’ site needs and rotating access to prominent locations. Includes offline editing, example inputs, CLI, result exports and automated checks.
