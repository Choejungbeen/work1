/*
AVL Tree implementation in JavaScript
Operations: insert, delete, search, inorder, preorder, postorder, levelOrder, height
*/

class AVLNode {
  constructor(key, value = null) {
    this.key = key;
    this.value = value;
    this.left = null;
    this.right = null;
    this.height = 1; // height of node starting at 1 for leaf
  }
}

export class AVLTree {
  constructor(compareFn = (a, b) => (a < b ? -1 : a > b ? 1 : 0)) {
    this.root = null;
    this.compare = compareFn;
    this._size = 0;
  }

  size() {
    return this._size;
  }

  height() {
    return this._getHeight(this.root);
  }

  // Public APIs
  insert(key, value = null) {
    this.root = this._insert(this.root, key, value);
  }

  delete(key) {
    const before = this._size;
    this.root = this._delete(this.root, key);
    return this._size !== before;
  }

  search(key) {
    let node = this.root;
    while (node) {
      const cmp = this.compare(key, node.key);
      if (cmp === 0) return node.value ?? node.key;
      if (cmp < 0) node = node.left; else node = node.right;
    }
    return null;
  }

  has(key) {
    let node = this.root;
    while (node) {
      const cmp = this.compare(key, node.key);
      if (cmp === 0) return true;
      if (cmp < 0) node = node.left; else node = node.right;
    }
    return false;
  }

  min() {
    const node = this._minNode(this.root);
    return node ? node.key : null;
  }

  max() {
    const node = this._maxNode(this.root);
    return node ? node.key : null;
  }

  clear() {
    this.root = null;
    this._size = 0;
  }

  // Traversals
  inorder() {
    const result = [];
    this._inorder(this.root, result);
    return result;
  }

  preorder() {
    const result = [];
    this._preorder(this.root, result);
    return result;
  }

  postorder() {
    const result = [];
    this._postorder(this.root, result);
    return result;
  }

  levelOrder() {
    const result = [];
    const q = [];
    if (this.root) q.push(this.root);
    while (q.length) {
      const n = q.shift();
      result.push(n.key);
      if (n.left) q.push(n.left);
      if (n.right) q.push(n.right);
    }
    return result;
  }

  // Internal methods
  _getHeight(node) {
    return node ? node.height : 0;
  }

  _getBalance(node) {
    return node ? this._getHeight(node.left) - this._getHeight(node.right) : 0;
  }

  _updateHeight(node) {
    node.height = 1 + Math.max(this._getHeight(node.left), this._getHeight(node.right));
  }

  _rotateRight(y) {
    const x = y.left;
    const T2 = x.right;

    // rotation
    x.right = y;
    y.left = T2;

    // update heights
    this._updateHeight(y);
    this._updateHeight(x);

    return x;
  }

  _rotateLeft(x) {
    const y = x.right;
    const T2 = y.left;

    // rotation
    y.left = x;
    x.right = T2;

    // update heights
    this._updateHeight(x);
    this._updateHeight(y);

    return y;
  }

  _rebalance(node, key) {
    this._updateHeight(node);
    const balance = this._getBalance(node);

    if (balance > 1) {
      // left heavy
      if (this.compare(key, node.left.key) > 0) {
        // LR case
        node.left = this._rotateLeft(node.left);
      }
      // LL case
      return this._rotateRight(node);
    }

    if (balance < -1) {
      // right heavy
      if (this.compare(key, node.right.key) < 0) {
        // RL case
        node.right = this._rotateRight(node.right);
      }
      // RR case
      return this._rotateLeft(node);
    }

    return node;
  }

  _insert(node, key, value) {
    if (!node) {
      this._size += 1;
      return new AVLNode(key, value);
    }
    const cmp = this.compare(key, node.key);
    if (cmp < 0) node.left = this._insert(node.left, key, value);
    else if (cmp > 0) node.right = this._insert(node.right, key, value);
    else {
      // update value on duplicate key
      node.value = value;
      return node;
    }

    return this._rebalance(node, key);
  }

  _delete(node, key) {
    if (!node) return null;

    const cmp = this.compare(key, node.key);
    if (cmp < 0) node.left = this._delete(node.left, key);
    else if (cmp > 0) node.right = this._delete(node.right, key);
    else {
      // node to be deleted
      if (!node.left || !node.right) {
        const temp = node.left ? node.left : node.right;
        if (!temp) {
          // no child
          node = null;
          this._size -= 1;
        } else {
          // one child
          node = temp;
          this._size -= 1;
        }
      } else {
        // two children: get inorder successor (smallest in right subtree)
        const succ = this._minNode(node.right);
        node.key = succ.key;
        node.value = succ.value;
        node.right = this._delete(node.right, succ.key);
      }
    }

    if (!node) return null;

    this._updateHeight(node);
    const balance = this._getBalance(node);

    // Left heavy
    if (balance > 1) {
      if (this._getBalance(node.left) >= 0) {
        return this._rotateRight(node);
      } else {
        node.left = this._rotateLeft(node.left);
        return this._rotateRight(node);
      }
    }

    // Right heavy
    if (balance < -1) {
      if (this._getBalance(node.right) <= 0) {
        return this._rotateLeft(node);
      } else {
        node.right = this._rotateRight(node.right);
        return this._rotateLeft(node);
      }
    }

    return node;
  }

  _minNode(node) {
    if (!node) return null;
    while (node.left) node = node.left;
    return node;
  }

  _maxNode(node) {
    if (!node) return null;
    while (node.right) node = node.right;
    return node;
  }
}

// UMD support: attach to window if available
try {
  if (typeof window !== 'undefined') {
    window.AVLTree = AVLTree;
  }
} catch (_) {}
