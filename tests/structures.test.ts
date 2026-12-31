import { describe, it, expect } from 'vitest';
import { Stack, Queue, LinkedList, DoublyLinkedList, BinarySearchTree, bfs, HashTable, bubbleSort, binarySearch } from '../src/engine/structures';
import { bubbleSortSteps, depthFirstSearch, insertionSort, linearSearch, mergeSort, selectionSort, shortestPath } from '../src/engine/algorithms';
import { awardLevel, EMPTY_PROGRESS } from '../src/game/progress';

describe('Stack', () => {
  it('uses LIFO and supports peek', () => { const stack = new Stack<number>(); stack.push(1); stack.push(2); expect(stack.pop()).toBe(2); expect(stack.peek()).toBe(1); expect(stack.size).toBe(1); });
  it('handles empty pop and capacity overflow', () => { expect(new Stack().pop()).toBeUndefined(); const stack = new Stack<number>(1); stack.push(1); expect(() => stack.push(2)).toThrow(RangeError); });
});
describe('Queue', () => {
  it('uses FIFO and handles empty queue', () => { const queue = new Queue<string>(); queue.enqueue('A'); queue.enqueue('B'); expect(queue.dequeue()).toBe('A'); expect(queue.peek()).toBe('B'); expect(queue.values).toEqual(['B']); expect(queue.dequeue()).toBe('B'); expect(queue.dequeue()).toBeUndefined(); });
});
describe('Linked Lists', () => {
  it('inserts, removes and reverses a singly linked list', () => { const list = new LinkedList<number>(); list.insert(0, 10); list.insert(1, 30); list.insert(1, 20); expect(list.values).toEqual([10,20,30]); expect(list.remove(1)).toBe(20); list.reverse(); expect(list.values).toEqual([30,10]); });
  it('rejects invalid insertion positions', () => { const list = new LinkedList<number>(); expect(() => list.insert(1, 2)).toThrow(RangeError); expect(list.remove(0)).toBeUndefined(); });
  it('keeps previous and next links in a doubly linked list', () => { const list = new DoublyLinkedList<number>(); list.insert(0, 2); list.insert(0, 1); list.insert(2, 3); expect(list.values).toEqual([1,2,3]); expect(list.reverseValues).toEqual([3,2,1]); expect(list.remove(1)).toBe(2); expect(list.values).toEqual([1,3]); });
});
describe('Binary Search Tree', () => {
  it('inserts unique keys and provides all traversals', () => { const tree = new BinarySearchTree(); [50,30,70,20,40].forEach(v=>tree.insert(v)); expect(tree.insert(30)).toBe(false); expect(tree.inorder()).toEqual([20,30,40,50,70]); expect(tree.preorder()).toEqual([50,30,20,40,70]); expect(tree.postorder()).toEqual([20,40,30,70,50]); expect(tree.min).toBe(20); expect(tree.max).toBe(70); expect(tree.find(40)).toBe(true); expect(tree.find(99)).toBe(false); });
});
describe('Graph algorithms', () => {
  const graph = { A:['B','C'], B:['D'], C:['E'], D:['F'], E:['F'], F:[] };
  it('traverses breadth-first', () => { expect(bfs(graph,'A')).toEqual(['A','B','C','D','E','F']); });
  it('traverses depth-first', () => { expect(depthFirstSearch(graph,'A')).toEqual(['A','B','D','F','C','E']); });
  it('finds a shortest unweighted path', () => { expect(shortestPath(graph,'A','F')).toEqual(['A','B','D','F']); expect(shortestPath(graph,'F','A')).toEqual([]); });
  it('handles an unknown start node', () => { expect(bfs(graph,'Z')).toEqual([]); expect(depthFirstSearch(graph,'Z')).toEqual([]); });
});
describe('Hash Table', () => {
  it('handles collisions with chaining, lookup and delete', () => { const table = new HashTable(10); [12,22,32].forEach(v=>table.insert(v)); expect(table.values[2]).toEqual([12,22,32]); expect(table.contains(22)).toBe(true); expect(table.delete(22)).toBe(true); expect(table.values[2]).toEqual([12,32]); expect(table.delete(99)).toBe(false); });
  it('supports negative keys and rejects invalid capacity', () => { const table = new HashTable(5); table.insert(-1); expect(table.hash(-1)).toBe(4); expect(table.contains(-1)).toBe(true); expect(()=>new HashTable(0)).toThrow(RangeError); });
});
describe('Sorting and searching', () => {
  const input = [5,2,4,1];
  it('sorts with Bubble, Selection, Insertion and Merge Sort', () => { const expected=[1,2,4,5]; expect(bubbleSort(input)).toEqual(expected); expect(selectionSort(input)).toEqual(expected); expect(insertionSort(input)).toEqual(expected); expect(mergeSort(input)).toEqual(expected); expect(input).toEqual([5,2,4,1]); });
  it('records bubble sort states', () => { const steps=bubbleSortSteps([3,1,2]); expect(steps[0].values).toEqual([3,1,2]); expect(steps.at(-1)?.values).toEqual([1,2,3]); });
  it('searches linearly and with binary search', () => { const sorted=[1,2,4,5,7]; expect(linearSearch(sorted,4)).toBe(2); expect(binarySearch(sorted,4)).toBe(2); expect(binarySearch(sorted,9)).toBe(-1); });
});
describe('Progress scoring', () => {
  it('awards XP and stores stars only once for a new clear', () => { const next=awardLevel(EMPTY_PROGRESS,'level-1',3,4,0,0); expect(next.totalXp).toBe(125); expect(next.completed['level-1'].stars).toBe(3); });
  it('does not downgrade a previous best result', () => { const first=awardLevel(EMPTY_PROGRESS,'level-1',3,4,0,0); const replay=awardLevel(first,'level-1',1,2,1,1); expect(replay.completed['level-1'].stars).toBe(3); });
});
