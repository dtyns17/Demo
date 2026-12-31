export class Stack<T> {
  private items: T[] = [];
  constructor(readonly capacity = Number.POSITIVE_INFINITY) { if (!(capacity > 0)) throw new RangeError('Sức chứa phải lớn hơn 0'); }
  push(value: T): void { if (this.items.length >= this.capacity) throw new RangeError('Stack đã đầy'); this.items.push(value); }
  pop(): T | undefined { return this.items.pop(); }
  peek(): T | undefined { return this.items.at(-1); }
  get size(): number { return this.items.length; }
  get values(): T[] { return [...this.items]; }
}
export class Queue<T> {
  private items: T[] = []; private head = 0;
  enqueue(value: T): void { this.items.push(value); }
  dequeue(): T | undefined {
    if (this.head >= this.items.length) return undefined;
    const value = this.items[this.head++];
    if (this.head > 32 && this.head * 2 > this.items.length) { this.items = this.items.slice(this.head); this.head = 0; }
    return value;
  }
  peek(): T | undefined { return this.items[this.head]; }
  get size(): number { return this.items.length - this.head; }
  get values(): T[] { return this.items.slice(this.head); }
}
export interface ListNode<T> { value: T; next: ListNode<T> | null }
export class LinkedList<T> {
  head: ListNode<T> | null = null;
  get size(): number { let count = 0; for (let node = this.head; node; node = node.next) count++; return count; }
  insert(index: number, value: T): void {
    if (!Number.isInteger(index) || index < 0 || index > this.size) throw new RangeError('Vị trí không hợp lệ');
    if (index === 0) { this.head = { value, next: this.head }; return; }
    let current = this.head!; for (let i = 0; i < index - 1; i++) current = current.next!;
    current.next = { value, next: current.next };
  }
  remove(index: number): T | undefined {
    if (!Number.isInteger(index) || index < 0 || index >= this.size) return undefined;
    if (index === 0) { const value = this.head!.value; this.head = this.head!.next; return value; }
    let current = this.head!; for (let i = 0; i < index - 1; i++) current = current.next!;
    const removed = current.next!; current.next = removed.next; return removed.value;
  }
  reverse(): void { let previous: ListNode<T> | null = null; let current = this.head; while (current) { const next = current.next; current.next = previous; previous = current; current = next; } this.head = previous; }
  find(value: T): number { let index = 0; for (let node = this.head; node; node = node.next) { if (node.value === value) return index; index++; } return -1; }
  get values(): T[] { const values: T[] = []; for (let node = this.head; node; node = node.next) values.push(node.value); return values; }
}
export interface DoublyNode<T> { value: T; next: DoublyNode<T> | null; previous: DoublyNode<T> | null }
export class DoublyLinkedList<T> {
  head: DoublyNode<T> | null = null; tail: DoublyNode<T> | null = null; size = 0;
  insert(index: number, value: T): void {
    if (!Number.isInteger(index) || index < 0 || index > this.size) throw new RangeError('Vị trí không hợp lệ');
    const node: DoublyNode<T> = { value, next: null, previous: null };
    if (this.size === 0) this.head = this.tail = node;
    else if (index === 0) { node.next = this.head; this.head!.previous = node; this.head = node; }
    else if (index === this.size) { node.previous = this.tail; this.tail!.next = node; this.tail = node; }
    else { let current = this.head!; for (let i = 0; i < index; i++) current = current.next!; node.next = current; node.previous = current.previous; current.previous!.next = node; current.previous = node; }
    this.size++;
  }
  remove(index: number): T | undefined {
    if (!Number.isInteger(index) || index < 0 || index >= this.size) return undefined;
    let node = this.head!; for (let i = 0; i < index; i++) node = node.next!;
    if (node.previous) node.previous.next = node.next; else this.head = node.next;
    if (node.next) node.next.previous = node.previous; else this.tail = node.previous;
    this.size--; return node.value;
  }
  get values(): T[] { const values: T[] = []; for (let node = this.head; node; node = node.next) values.push(node.value); return values; }
  get reverseValues(): T[] { const values: T[] = []; for (let node = this.tail; node; node = node.previous) values.push(node.value); return values; }
}
export interface TreeNode { value: number; left: TreeNode | null; right: TreeNode | null }
export class BinarySearchTree {
  root: TreeNode | null = null;
  insert(value: number): boolean {
    if (!Number.isFinite(value)) throw new TypeError('Giá trị node phải là số hữu hạn');
    const node: TreeNode = { value, left: null, right: null };
    if (!this.root) { this.root = node; return true; }
    let current = this.root;
    while (true) {
      if (value === current.value) return false;
      if (value < current.value) { if (!current.left) { current.left = node; return true; } current = current.left; }
      else { if (!current.right) { current.right = node; return true; } current = current.right; }
    }
  }
  find(value: number): boolean { let current = this.root; while (current) { if (current.value === value) return true; current = value < current.value ? current.left : current.right; } return false; }
  private traverse(order: 'preorder' | 'inorder' | 'postorder'): number[] {
    const values: number[] = [];
    const visit = (node: TreeNode | null): void => { if (!node) return; if (order === 'preorder') values.push(node.value); visit(node.left); if (order === 'inorder') values.push(node.value); visit(node.right); if (order === 'postorder') values.push(node.value); };
    visit(this.root); return values;
  }
  preorder(): number[] { return this.traverse('preorder'); }
  inorder(): number[] { return this.traverse('inorder'); }
  postorder(): number[] { return this.traverse('postorder'); }
  get min(): number | undefined { let node = this.root; if (!node) return undefined; while (node.left) node = node.left; return node.value; }
  get max(): number | undefined { let node = this.root; if (!node) return undefined; while (node.right) node = node.right; return node.value; }
}
export type Graph = Record<string, string[]>;
export function bfs(graph: Graph, start: string, target?: string): string[] {
  if (!(start in graph)) return [];
  const queue = [start]; const seen = new Set([start]); const order: string[] = [];
  for (let i = 0; i < queue.length; i++) { const node = queue[i]; order.push(node); if (node === target) break; for (const next of graph[node] ?? []) if (!seen.has(next)) { seen.add(next); queue.push(next); } }
  return order;
}
export class HashTable {
  private buckets: number[][]; readonly capacity: number;
  constructor(capacity = 10) { if (!Number.isInteger(capacity) || capacity < 1) throw new RangeError('Capacity phải >= 1'); this.capacity = capacity; this.buckets = Array.from({ length: capacity }, () => []); }
  hash(key: number): number { if (!Number.isFinite(key)) throw new TypeError('Khóa phải là số hữu hạn'); return ((Math.trunc(key) % this.capacity) + this.capacity) % this.capacity; }
  insert(key: number): boolean { const bucket = this.buckets[this.hash(key)]; if (bucket.includes(key)) return false; bucket.push(key); return true; }
  contains(key: number): boolean { return this.buckets[this.hash(key)].includes(key); }
  delete(key: number): boolean { const bucket = this.buckets[this.hash(key)]; const index = bucket.indexOf(key); if (index < 0) return false; bucket.splice(index, 1); return true; }
  get values(): number[][] { return this.buckets.map(bucket => [...bucket]); }
}
export function bubbleSort(input: readonly number[]): number[] { const values = [...input]; for (let i = 0; i < values.length - 1; i++) { let swapped = false; for (let j = 0; j < values.length - 1 - i; j++) if (values[j] > values[j + 1]) { [values[j], values[j + 1]] = [values[j + 1], values[j]]; swapped = true; } if (!swapped) break; } return values; }
export function binarySearch(values: readonly number[], target: number): number { let left = 0; let right = values.length - 1; while (left <= right) { const middle = Math.floor((left + right) / 2); if (values[middle] === target) return middle; if (values[middle] < target) left = middle + 1; else right = middle - 1; } return -1; }
