import type { Graph } from './structures';

export type SortStep = { values: number[]; compared: number[]; swapped: boolean };
export function selectionSort(input: readonly number[]): number[] {
  const a = [...input];
  for (let i = 0; i < a.length - 1; i++) {
    let min = i;
    for (let j = i + 1; j < a.length; j++) if (a[j] < a[min]) min = j;
    if (min !== i) [a[i], a[min]] = [a[min], a[i]];
  }
  return a;
}
export function insertionSort(input: readonly number[]): number[] {
  const a = [...input];
  for (let i = 1; i < a.length; i++) {
    const value = a[i]; let j = i - 1;
    while (j >= 0 && a[j] > value) { a[j + 1] = a[j]; j--; }
    a[j + 1] = value;
  }
  return a;
}
export function mergeSort(input: readonly number[]): number[] {
  if (input.length <= 1) return [...input];
  const middle = Math.floor(input.length / 2);
  const left = mergeSort(input.slice(0, middle));
  const right = mergeSort(input.slice(middle));
  const out: number[] = []; let i = 0; let j = 0;
  while (i < left.length && j < right.length) out.push(left[i] <= right[j] ? left[i++] : right[j++]);
  return out.concat(left.slice(i), right.slice(j));
}
export function bubbleSortSteps(input: readonly number[]): SortStep[] {
  const a = [...input]; const steps: SortStep[] = [{ values: [...a], compared: [], swapped: false }];
  for (let i = 0; i < a.length - 1; i++) {
    let changed = false;
    for (let j = 0; j < a.length - 1 - i; j++) {
      const swapped = a[j] > a[j + 1];
      if (swapped) { [a[j], a[j + 1]] = [a[j + 1], a[j]]; changed = true; }
      steps.push({ values: [...a], compared: [j, j + 1], swapped });
    }
    if (!changed) break;
  }
  return steps;
}
export function linearSearch<T>(values: readonly T[], target: T): number {
  return values.findIndex(value => value === target);
}
export function depthFirstSearch(graph: Graph, start: string, target?: string): string[] {
  if (!(start in graph)) return [];
  const visited = new Set<string>(); const order: string[] = [];
  const visit = (node: string) => {
    if (visited.has(node)) return;
    visited.add(node); order.push(node);
    if (node === target) return;
    for (const next of graph[node] ?? []) { if (target && visited.has(target)) break; visit(next); }
  };
  visit(start); return order;
}
export function shortestPath(graph: Graph, start: string, target: string): string[] {
  if (!(start in graph) || !(target in graph)) return [];
  const queue = [start]; const previous = new Map<string, string | null>([[start, null]]);
  while (queue.length) {
    const node = queue.shift()!;
    if (node === target) break;
    for (const next of graph[node] ?? []) if (!previous.has(next)) { previous.set(next, node); queue.push(next); }
  }
  if (!previous.has(target)) return [];
  const path: string[] = [];
  for (let node: string | null = target; node !== null; node = previous.get(node) ?? null) path.unshift(node);
  return path;
}
