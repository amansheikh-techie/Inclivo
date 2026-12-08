# Place Data Collection Guide (Hyderabad)

Use [`data/places_template.csv`](../data/places_template.csv) as the starting template when collecting **30 real places in Hyderabad** (for example cafes, hospitals, metro stations, malls, and public offices) and save your completed dataset as `data/places.csv`.

Do **not** copy sample rows, invent places, or guess coordinates.

## 1. CSV Columns & Format

| Column | Required | Allowed Values / Format |
| --- | --- | --- |
| `name` | Yes | Official name of the place |
| `category` | Yes | Place type (e.g. `Hospital`, `Metro Station`, `Mall`, `Cafe`, `Government Office`, `Park`) |
| `address` | Yes | Street/area landmark in Hyderabad |
| `latitude` | Yes | Decimal degrees (e.g. `17.3850`, between `-90` and `90`) |
| `longitude` | Yes | Decimal degrees (e.g. `78.4867`, between `-180` and `180`) |
| `has_ramp` | Yes | `true` or `false` |
| `has_lift` | Yes | `true` or `false` |
| `has_accessible_parking` | Yes | `true` or `false` |
| `wheelchair_friendly` | Yes | `true` or `false` |
| `notes` | No | Short factual details (e.g. which gate has the ramp, lift floor coverage) |
| `source` | Yes | Where the record came from (e.g. `in-person visit by team`, `official venue website`) |
| `verified_by_visit` | Yes | `true` or `false` (see strict rule below) |

## 2. How to Check Each Accessibility Feature in Person

1. **`has_ramp` (+30 pts in accessibility score):**
   - Look for a permanent, step-free ramp at the main or marked accessible entrance (not a loose wooden plank).
   - Check that the slope is usable without steep drops or high un-beveled thresholds, and note any handrails or guard edges in `notes`.
2. **`has_lift` (+25 pts):**
   - Verify there is a working passenger elevator reachable from the entrance **without climbing stairs**.
   - Check that the door is wide enough for a wheelchair, buttons are within seated reach, and the lift is operational at the time of your check.
3. **`has_accessible_parking` (+20 pts):**
   - Check for dedicated accessible parking bays (wider space with clear side aisle and signage/markings) close to an accessible entrance or kerb cut.
4. **`wheelchair_friendly` (+25 pts):**
   - Confirm step-free entry through a doorway wide enough for a standard wheelchair, plus smooth, unobstructed movement inside to key customer/visitor areas (counters, seating, or service desks).

## 3. How to Get Accurate `latitude` and `longitude`

1. **In person (recommended):** Stand near the accessible entrance, open Google Maps or OpenStreetMap on your phone, long-press the exact entrance pin, and copy the decimal coordinates (`lat, lng`).
2. **From desktop OpenStreetMap / Google Maps:** Search the exact Hyderabad venue, zoom in to verify the building and main entrance, right-click the entrance pin, and copy the two decimal numbers.
3. **Double-check order:** In Hyderabad, `latitude` is around `17.2`–`17.6` and `longitude` is around `78.2`–`78.7`. Never swap `latitude` and `longitude`.

## 4. When `verified_by_visit` May Be Set to `true`

- Set `verified_by_visit` to **`true` ONLY if you (or a teammate) physically visited and inspected the venue in person** and observed the features recorded in that row.
- Set `verified_by_visit` to **`false`** for any entry based only on phone calls, websites, maps, or prior memory. Never mark an unvisited place as `verified_by_visit=true`.

## 5. Next Step After Collecting 30 Places

Once `data/places.csv` is filled with 30 real entries:

```bash
git add data/places.csv
git commit -m "data: add 30 Hyderabad places"
git push origin main
```
