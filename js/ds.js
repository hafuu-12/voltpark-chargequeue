// Hand-written data structures (no library containers).
export class LinkedList {
  head = null;
  search(id) { for (let t = this.head; t; t = t.next) if (t.id === id) return true; return false; }
  insert(id, status) {
    const node = { id, status, next: null };
    if (!this.head) { this.head = node; return; }
    let t = this.head;
    while (t.next) t = t.next;
    t.next = node;
  }
  updateStatus(id, status) { for (let t = this.head; t; t = t.next) if (t.id === id) { t.status = status; return; } }
  remove(id) {
    for (let t = this.head, prev = null; t; prev = t, t = t.next)
      if (t.id === id) { if (prev) prev.next = t.next; else this.head = t.next; return; }
  }
  forEach(fn) { for (let t = this.head; t; t = t.next) fn(t); }
}
export class Queue {                 // FIFO, linked nodes
  front = null; rear = null; length = 0;
  push(value) {
    const node = { value, next: null };
    if (this.rear) this.rear.next = node; else this.front = node;
    this.rear = node; this.length++;
  }
  pop() {
    if (!this.front) return null;
    const { value } = this.front;
    this.front = this.front.next;
    if (!this.front) this.rear = null;
    this.length--;
    return value;
  }
  forEach(fn) { for (let t = this.front; t; t = t.next) fn(t.value); }
}
export class Stack {                 // LIFO, linked nodes
  top = null;
  push(value) { this.top = { value, next: this.top }; }
  forEach(fn) { for (let t = this.top; t; t = t.next) fn(t.value); } // latest first
}
export class MaintenanceBST {
  root = null;
  insert(date, task) { this.root = this.#insert(this.root, date, task); }
  #insert(node, date, task) {
    if (!node) return { date, task, left: null, right: null };
    if (date < node.date) node.left = this.#insert(node.left, date, task);
    else node.right = this.#insert(node.right, date, task);
    return node;
  }
  inorder(fn, n = this.root) { if (n) { this.inorder(fn, n.left); fn(n); this.inorder(fn, n.right); } }
  preorder(fn, n = this.root) { if (n) { fn(n); this.preorder(fn, n.left); this.preorder(fn, n.right); } }
}
