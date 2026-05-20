# SeatCraft Studio

SeatCraft Studio is a polished, browser-only seating chart builder for teachers. It helps plan classroom layouts, import rosters, manage accommodations, define relationship rules, generate practical seating arrangements, and print or export clean seating charts without requiring a backend, login, or paid service.

## Features

- Multiple class/period projects with local storage persistence
- Bulk student import from pasted lists, comma-separated names, or spreadsheet-style rows
- Editable student roster with notes and accommodation chips
- Accommodation-aware seating generator
- Relationship rules using roster names:
  - Do not sit near
  - Prefer near
  - Keep apart group
  - Support pair
  - Exclude from table
- Interactive classroom canvas with draggable objects
- Desk, rectangle, circle, triangle, trapezoid, kidney, horseshoe, teacher desk, board, door, rug, shelf, and empty zone presets
- Rotatable, color-coded, labelable, duplicatable, lockable classroom objects
- Manual drag-and-drop student assignment
- Seat locking and unavailable-seat marking
- Grid, snap-to-grid, and zoom controls
- Conflict and seating summary panel
- Print-friendly seating chart output
- JSON export/import for backups or sharing
- Optional teacher notes on printout, off by default for student privacy

## Tech Stack

- React
- Vite
- TypeScript
- Plain CSS
- Browser local storage

No Firebase, Supabase, database, login system, or external server is required.

## Project Structure

```text
seating-chart-builder/
├── public/
├── src/
│   ├── components/
│   │   ├── Canvas/
│   │   ├── ExportPanel/
│   │   ├── SeatingRules/
│   │   ├── Sidebar/
│   │   ├── StudentRoster/
│   │   └── Toolbar/
│   ├── data/
│   ├── hooks/
│   ├── logic/
│   ├── styles/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   └── main.tsx
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Install

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Open the local URL shown in the terminal.

## Build

```bash
npm run build
```

The production files are generated in `dist/`.

## Deploy to GitHub Pages

This project uses `base: './'` in `vite.config.ts`, so it can be deployed from a GitHub Pages subpath.

The repository includes a GitHub Actions workflow at `.github/workflows/deploy.yml`.

1. Create a GitHub repository.
2. Push this project to the repository.
3. In GitHub, open **Settings > Pages**.
4. Set **Build and deployment** to **GitHub Actions**.
5. Push to the `main` branch and wait for the deploy workflow to finish.

Your app will be available at:

```text
https://YOUR-GITHUB-USERNAME.github.io/seating-chart-builder/
```

If your repository has a different name, replace `seating-chart-builder` with that repository name.

You can also deploy manually by running `npm run build` and publishing the `dist/` folder.

Example with `gh-pages`:

```bash
npm install --save-dev gh-pages
```

Add this script to `package.json`:

```json
"deploy": "npm run build && gh-pages -d dist"
```

Then run:

```bash
npm run deploy
```

## How to Use

1. Choose or create a class from the top toolbar.
2. Paste student names into the roster import box, then click away to import them.
3. Add or edit accommodations from each student detail panel.
4. Add classroom objects from the canvas toolbar.
5. Drag objects to arrange the room.
6. Drag student chips onto seats.
7. Add seating rules in the right sidebar.
8. Click Generate to create an accommodation-aware arrangement.
9. Manually adjust any placement after generation.
10. Print the seating chart or export JSON for backup.

Tips:

- Shift-click a seat to lock or unlock a placement.
- Alt-click a seat to mark it unavailable.
- Use the grid and snap controls in the bottom status bar for precise layout work.

## Data Privacy

SeatCraft Studio stores data only in the browser's local storage for version 1. No student data is sent to a server by this app. Exported JSON files may contain student names, notes, accommodations, and rules, so treat exports as private classroom records.

Teacher notes are not included in printouts unless the "Show teacher notes on printout" option is enabled.

## QA Checklist

- Import newline-separated names
- Import comma-separated names
- Add, edit, and delete a student
- Add accommodation chips to a student
- Add each classroom object type
- Drag objects on the canvas
- Rotate and recolor an object
- Drag a student onto a seat
- Swap or move a student to another seat
- Lock a placement with Shift-click
- Mark a seat unavailable with Alt-click
- Add a do-not-sit-near rule
- Generate a seating chart
- Confirm warnings appear for conflicts
- Print preview shows chart without private notes by default
- Export JSON and import it back
- Switch between multiple classes without losing data
- Build with `npm run build`

## Future Upgrade Ideas

- True undo/redo history
- Keyboard shortcuts for duplication, deletion, and alignment
- Richer chart image export using a canvas renderer
- Seating history snapshots
- Advanced optimization scoring
- Searchable student dropdowns for very large rosters
- Dark mode
- More printable templates, including substitute-friendly versions
- Cloud sync as an optional add-on
