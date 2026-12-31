# Architecture

## Layers

- **UI** — `src/App.tsx`, `src/components/StructureView.tsx`, `src/styles.css`. Renders screens, input controls and live data.
- **Game data** — `src/data/levels.ts` and `src/data/modules.ts`. Defines mission setup, goals, hints, Big O and learning notes.
- **Game progression** — `src/game/progress.ts`. Loads/saves local progress, awards XP and stars.
- **Data structure engine** — `src/engine/structures.ts`. Stack, Queue, Singly/Doubly Linked List, BST and Hash Table.
- **Algorithm engine** — `src/engine/algorithms.ts`. DFS, shortest path, Selection/Insertion/Merge Sort, Bubble Sort trace and Linear Search.

## Runtime flow

1. The campaign map checks sequential unlock conditions.
2. Selecting a level initializes its declared input dataset.
3. UI actions call real TypeScript data structure or algorithm implementations.
4. The game compares the resulting sequence/state against the level's expected result.
5. Correct completion awards stars and XP; localStorage persists the result.
6. Learning panel shows the concept, time/space complexity and a practical use case.

## Persistence

The current MVP uses `localStorage` under key `the-last-algorithm-progress-v1`. No personal data or account credentials are collected. A future backend can replace this adapter without moving data structure logic into UI components.
