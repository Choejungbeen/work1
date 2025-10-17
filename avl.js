/*
  AVL Tree implementation for browser usage.
  Exposes `window.AVLTree` with insert, delete, search, and traversal methods.
*/
(function () {
  function defaultComparator(a, b) {
    if (a < b) return -1;
    if (a > b) return 1;
    return 0;
  }

  function createNode(key) {
    return {
      key: key,
      left: null,
      right: null,
      height: 1,
      _id: createNode._nextId++,
    };
  }
  createNode._nextId = 1;

  function getHeight(node) {
    return node ? node.height : 0;
  }

  function updateHeight(node) {
    const leftHeight = getHeight(node.left);
    const rightHeight = getHeight(node.right);
    node.height = Math.max(leftHeight, rightHeight) + 1;
  }

  function getBalanceFactor(node) {
    return node ? getHeight(node.left) - getHeight(node.right) : 0;
  }

  function rotateRight(y) {
    const x = y.left;
    const T2 = x.right;

    x.right = y;
    y.left = T2;

    updateHeight(y);
    updateHeight(x);
    return x;
  }

  function rotateLeft(x) {
    const y = x.right;
    const T2 = y.left;

    y.left = x;
    x.right = T2;

    updateHeight(x);
    updateHeight(y);
    return y;
  }

  function minValueNode(node) {
    let current = node;
    while (current.left !== null) current = current.left;
    return current;
  }

  function sizeOf(node) {
    return node ? 1 + sizeOf(node.left) + sizeOf(node.right) : 0;
  }

  function depthOf(node) {
    return node ? 1 + Math.max(depthOf(node.left), depthOf(node.right)) : 0;
  }

  class AVLTree {
    constructor(comparator) {
      this.root = null;
      this.comparator = typeof comparator === 'function' ? comparator : defaultComparator;
    }

    clear() {
      this.root = null;
    }

    isEmpty() {
      return this.root === null;
    }

    insert(key) {
      this.root = this._insertRec(this.root, key);
      return this;
    }

    _insertRec(node, key) {
      if (node === null) return createNode(key);

      const cmp = this.comparator(key, node.key);
      if (cmp < 0) node.left = this._insertRec(node.left, key);
      else if (cmp > 0) node.right = this._insertRec(node.right, key);
      else return node; // ignore duplicates

      updateHeight(node);
      const balance = getBalanceFactor(node);

      // LL
      if (balance > 1 && this.comparator(key, node.left.key) < 0) return rotateRight(node);
      // RR
      if (balance < -1 && this.comparator(key, node.right.key) > 0) return rotateLeft(node);
      // LR
      if (balance > 1 && this.comparator(key, node.left.key) > 0) {
        node.left = rotateLeft(node.left);
        return rotateRight(node);
      }
      // RL
      if (balance < -1 && this.comparator(key, node.right.key) < 0) {
        node.right = rotateRight(node.right);
        return rotateLeft(node);
      }

      return node;
    }

    delete(key) {
      this.root = this._deleteRec(this.root, key);
      return this;
    }

    _deleteRec(node, key) {
      if (node === null) return null;
      const cmp = this.comparator(key, node.key);
      if (cmp < 0) node.left = this._deleteRec(node.left, key);
      else if (cmp > 0) node.right = this._deleteRec(node.right, key);
      else {
        // Node found
        if (node.left === null || node.right === null) {
          const child = node.left ? node.left : node.right;
          node = child; // may be null
        } else {
          const successor = minValueNode(node.right);
          node.key = successor.key;
          node.right = this._deleteRec(node.right, successor.key);
        }
      }

      if (node === null) return null;

      updateHeight(node);
      const balance = getBalanceFactor(node);

      // LL
      if (balance > 1 && getBalanceFactor(node.left) >= 0) return rotateRight(node);
      // LR
      if (balance > 1 && getBalanceFactor(node.left) < 0) {
        node.left = rotateLeft(node.left);
        return rotateRight(node);
      }
      // RR
      if (balance < -1 && getBalanceFactor(node.right) <= 0) return rotateLeft(node);
      // RL
      if (balance < -1 && getBalanceFactor(node.right) > 0) {
        node.right = rotateRight(node.right);
        return rotateLeft(node);
      }

      return node;
    }

    contains(key) {
      return this.find(key) !== null;
    }

    find(key) {
      let current = this.root;
      while (current !== null) {
        const cmp = this.comparator(key, current.key);
        if (cmp === 0) return current;
        current = cmp < 0 ? current.left : current.right;
      }
      return null;
    }

    size() {
      return sizeOf(this.root);
    }

    maxDepth() {
      return depthOf(this.root);
    }

    inOrder() {
      const result = [];
      (function traverse(n) {
        if (!n) return;
        traverse(n.left);
        result.push(n.key);
        traverse(n.right);
      })(this.root);
      return result;
    }

    preOrder() {
      const result = [];
      (function traverse(n) {
        if (!n) return;
        result.push(n.key);
        traverse(n.left);
        traverse(n.right);
      })(this.root);
      return result;
    }

    postOrder() {
      const result = [];
      (function traverse(n) {
        if (!n) return;
        traverse(n.left);
        traverse(n.right);
        result.push(n.key);
      })(this.root);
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

    toObject() {
      function map(n) {
        if (!n) return null;
        return {
          key: n.key,
          height: n.height,
          id: n._id,
          left: map(n.left),
          right: map(n.right),
        };
      }
      return map(this.root);
    }
  }

  window.AVLTree = AVLTree;
})();
