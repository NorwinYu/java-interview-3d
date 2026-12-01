/** F2 树结构实现：红黑树 / B 树 / B+ 树（Java + Python） */
export const TREE_CODE = [
  {
    label: '红黑树（Java）：插入 / 查找',
    src: `import java.util.*;

public class RBTree {
    static class Node {
        int key, val;
        Node left, right, parent;
        boolean red = true;
        Node(int k, int v) { key = k; val = v; }
    }

    private Node root;
    private boolean isRed(Node x) { return x != null && x.red; }

    private void rotateLeft(Node x) {
        Node y = x.right;
        x.right = y.left;
        if (y.left != null) y.left.parent = x;
        y.parent = x.parent;
        if (x.parent == null) root = y;
        else if (x == x.parent.left) x.parent.left = y;
        else x.parent.right = y;
        y.left = x;
        x.parent = y;
    }

    private void rotateRight(Node x) {
        Node y = x.left;
        x.left = y.right;
        if (y.right != null) y.right.parent = x;
        y.parent = x.parent;
        if (x.parent == null) root = y;
        else if (x == x.parent.right) x.parent.right = y;
        else x.parent.left = y;
        y.right = x;
        x.parent = y;
    }

    public void insert(int key, int val) {
        Node z = new Node(key, val), y = null, x = root;
        while (x != null) {
            y = x;
            if (key < x.key) x = x.left;
            else if (key > x.key) x = x.right;
            else { x.val = val; return; }
        }
        z.parent = y;
        if (y == null) root = z;
        else if (key < y.key) y.left = z;
        else y.right = z;
        fixInsert(z);
    }

    private void fixInsert(Node z) {
        while (z.parent != null && z.parent.red) {
            if (z.parent == z.parent.parent.left) {
                Node y = z.parent.parent.right;
                if (isRed(y)) {
                    z.parent.red = false;
                    y.red = false;
                    z.parent.parent.red = true;
                    z = z.parent.parent;
                } else {
                    if (z == z.parent.right) {
                        z = z.parent;
                        rotateLeft(z);
                    }
                    z.parent.red = false;
                    z.parent.parent.red = true;
                    rotateRight(z.parent.parent);
                }
            } else {
                Node y = z.parent.parent.left;
                if (isRed(y)) {
                    z.parent.red = false;
                    y.red = false;
                    z.parent.parent.red = true;
                    z = z.parent.parent;
                } else {
                    if (z == z.parent.left) {
                        z = z.parent;
                        rotateRight(z);
                    }
                    z.parent.red = false;
                    z.parent.parent.red = true;
                    rotateLeft(z.parent.parent);
                }
            }
        }
        root.red = false;
    }

    public Integer find(int key) {
        Node x = root;
        while (x != null) {
            if (key == x.key) return x.val;
            x = key < x.key ? x.left : x.right;
        }
        return null;
    }
}`,
  },
  {
    label: 'B 树（Java）：插入 / 查找 / 分裂',
    src: `public class BTree {
    static class Node {
        int[] keys;
        Node[] children;
        int n;
        boolean leaf;
        Node(boolean leaf, int t) {
            this.leaf = leaf;
            keys = new int[2 * t - 1];
            children = new Node[2 * t];
        }
    }

    private final int t;
    private Node root;

    public BTree(int t) {
        this.t = t;
        root = new Node(true, t);
    }

    public boolean search(int key) { return search(root, key); }

    private boolean search(Node x, int key) {
        int i = 0;
        while (i < x.n && key > x.keys[i]) i++;
        if (i < x.n && key == x.keys[i]) return true;
        if (x.leaf) return false;
        return search(x.children[i], key);
    }

    public void insert(int key) {
        Node r = root;
        if (r.n == 2 * t - 1) {
            Node s = new Node(false, t);
            s.children[0] = r;
            root = s;
            splitChild(s, 0);
            insertNonFull(s, key);
        } else {
            insertNonFull(r, key);
        }
    }

    private void splitChild(Node parent, int i) {
        Node y = parent.children[i];
        Node z = new Node(y.leaf, t);
        z.n = t - 1;
        for (int j = 0; j < t - 1; j++) z.keys[j] = y.keys[j + t];
        if (!y.leaf) {
            for (int j = 0; j < t; j++) z.children[j] = y.children[j + t];
        }
        y.n = t - 1;

        for (int j = parent.n; j > i; j--) parent.children[j + 1] = parent.children[j];
        parent.children[i + 1] = z;
        for (int j = parent.n - 1; j >= i; j--) parent.keys[j + 1] = parent.keys[j];
        parent.keys[i] = y.keys[t - 1];
        parent.n++;
    }

    private void insertNonFull(Node x, int key) {
        int i = x.n - 1;
        if (x.leaf) {
            while (i >= 0 && key < x.keys[i]) {
                x.keys[i + 1] = x.keys[i];
                i--;
            }
            x.keys[i + 1] = key;
            x.n++;
        } else {
            while (i >= 0 && key < x.keys[i]) i--;
            i++;
            if (x.children[i].n == 2 * t - 1) {
                splitChild(x, i);
                if (key > x.keys[i]) i++;
            }
            insertNonFull(x.children[i], key);
        }
    }
}`,
  },
  {
    label: 'B+ 树（Java）：插入 / 查找 / 范围',
    src: `import java.util.*;

public class BPlusTree {
    static class Node {
        boolean leaf;
        List<Integer> keys = new ArrayList<>();
        List<Integer> vals = new ArrayList<>();
        List<Node> children = new ArrayList<>();
        Node next, parent;
        Node(boolean leaf) { this.leaf = leaf; }
    }

    private final int maxKeys;
    private Node root;

    public BPlusTree(int m) {
        maxKeys = m - 1;
        root = new Node(true);
    }

    private Node findLeaf(int key) {
        Node x = root;
        while (!x.leaf) {
            int i = 0;
            while (i < x.keys.size() && key >= x.keys.get(i)) i++;
            x = x.children.get(i);
        }
        return x;
    }

    public Integer search(int key) {
        Node x = findLeaf(key);
        int i = 0;
        while (i < x.keys.size() && key > x.keys.get(i)) i++;
        return i < x.keys.size() && x.keys.get(i) == key ? x.vals.get(i) : null;
    }

    public void insert(int key, int val) {
        Node x = findLeaf(key);
        int i = 0;
        while (i < x.keys.size() && key > x.keys.get(i)) i++;
        if (i < x.keys.size() && x.keys.get(i) == key) {
            x.vals.set(i, val);
            return;
        }
        x.keys.add(i, key);
        x.vals.add(i, val);
        if (x.keys.size() <= maxKeys) return;
        Split s = splitLeaf(x);
        insertParent(x, s.key, s.right);
    }

    private static class Split {
        int key;
        Node right;
        Split(int key, Node right) { this.key = key; this.right = right; }
    }

    private Split splitLeaf(Node x) {
        int mid = x.keys.size() / 2;
        Node y = new Node(true);
        y.keys.addAll(x.keys.subList(mid, x.keys.size()));
        y.vals.addAll(x.vals.subList(mid, x.vals.size()));
        x.keys.subList(mid, x.keys.size()).clear();
        x.vals.subList(mid, x.vals.size()).clear();
        y.next = x.next;
        x.next = y;
        y.parent = x.parent;
        return new Split(y.keys.get(0), y);
    }

    private Split splitInternal(Node x) {
        int mid = x.keys.size() / 2;
        int up = x.keys.get(mid);
        Node y = new Node(false);
        y.keys.addAll(x.keys.subList(mid + 1, x.keys.size()));
        y.children.addAll(x.children.subList(mid + 1, x.children.size()));
        for (Node c : y.children) c.parent = y;
        x.keys.subList(mid, x.keys.size()).clear();
        x.children.subList(mid + 1, x.children.size()).clear();
        y.parent = x.parent;
        return new Split(up, y);
    }

    private void insertParent(Node left, int key, Node right) {
        if (left == root) {
            Node nr = new Node(false);
            nr.keys.add(key);
            nr.children.add(left);
            nr.children.add(right);
            left.parent = nr;
            right.parent = nr;
            root = nr;
            return;
        }
        Node p = left.parent;
        int i = p.children.indexOf(left);
        p.keys.add(i, key);
        p.children.add(i + 1, right);
        right.parent = p;
        if (p.keys.size() <= maxKeys) return;
        Split s = splitInternal(p);
        insertParent(p, s.key, s.right);
    }

    public List<Integer> range(int lo, int hi) {
        List<Integer> out = new ArrayList<>();
        Node x = findLeaf(lo);
        while (x != null) {
            for (int i = 0; i < x.keys.size(); i++) {
                int k = x.keys.get(i);
                if (k > hi) return out;
                if (k >= lo) out.add(k);
            }
            x = x.next;
        }
        return out;
    }
}`,
  },
  {
    label: 'Python 版：红黑树 / B 树 / B+ 树',
    src: `class RBTree:
    class Node:
        __slots__ = ("k", "v", "l", "r", "p", "red")
        def __init__(self, k, v):
            self.k, self.v = k, v
            self.l = self.r = self.p = None
            self.red = True

    def __init__(self):
        self.root = None

    @staticmethod
    def _red(x):
        return x is not None and x.red

    def _rot_l(self, x):
        y = x.r
        x.r = y.l
        if y.l: y.l.p = x
        y.p = x.p
        if not x.p: self.root = y
        elif x is x.p.l: x.p.l = y
        else: x.p.r = y
        y.l, x.p = x, y

    def _rot_r(self, x):
        y = x.l
        x.l = y.r
        if y.r: y.r.p = x
        y.p = x.p
        if not x.p: self.root = y
        elif x is x.p.r: x.p.r = y
        else: x.p.l = y
        y.r, x.p = x, y

    def insert(self, k, v):
        z = self.Node(k, v)
        y = None
        x = self.root
        while x:
            y = x
            if k < x.k: x = x.l
            elif k > x.k: x = x.r
            else:
                x.v = v
                return
        z.p = y
        if not y: self.root = z
        elif k < y.k: y.l = z
        else: y.r = z
        self._fix(z)

    def _fix(self, z):
        while z.p and z.p.red:
            if z.p is z.p.p.l:
                y = z.p.p.r
                if self._red(y):
                    z.p.red = y.red = False
                    z.p.p.red = True
                    z = z.p.p
                else:
                    if z is z.p.r:
                        z = z.p
                        self._rot_l(z)
                    z.p.red = False
                    z.p.p.red = True
                    self._rot_r(z.p.p)
            else:
                y = z.p.p.l
                if self._red(y):
                    z.p.red = y.red = False
                    z.p.p.red = True
                    z = z.p.p
                else:
                    if z is z.p.l:
                        z = z.p
                        self._rot_r(z)
                    z.p.red = False
                    z.p.p.red = True
                    self._rot_l(z.p.p)
        self.root.red = False

    def find(self, k):
        x = self.root
        while x:
            if k == x.k: return x.v
            x = x.l if k < x.k else x.r
        return None


class BTree:
    class Node:
        def __init__(self, leaf=False):
            self.leaf = leaf
            self.keys = []
            self.ch = []

    def __init__(self, t=2):
        self.t = t
        self.root = self.Node(True)

    def search(self, k, x=None):
        x = self.root if x is None else x
        i = 0
        while i < len(x.keys) and k > x.keys[i]:
            i += 1
        if i < len(x.keys) and k == x.keys[i]:
            return True
        if x.leaf:
            return False
        return self.search(k, x.ch[i])

    def insert(self, k):
        r = self.root
        if len(r.keys) == 2 * self.t - 1:
            s = self.Node(False)
            s.ch.append(r)
            self.root = s
            self._split(s, 0)
            self._insert_nonfull(s, k)
        else:
            self._insert_nonfull(r, k)

    def _split(self, p, i):
        t = self.t
        y = p.ch[i]
        z = self.Node(y.leaf)
        mid = y.keys[t - 1]
        z.keys = y.keys[t:]
        y.keys = y.keys[:t - 1]
        if not y.leaf:
            z.ch = y.ch[t:]
            y.ch = y.ch[:t]
        p.ch.insert(i + 1, z)
        p.keys.insert(i, mid)

    def _insert_nonfull(self, x, k):
        i = len(x.keys) - 1
        if x.leaf:
            x.keys.append(None)
            while i >= 0 and k < x.keys[i]:
                x.keys[i + 1] = x.keys[i]
                i -= 1
            x.keys[i + 1] = k
        else:
            while i >= 0 and k < x.keys[i]:
                i -= 1
            i += 1
            if len(x.ch[i].keys) == 2 * self.t - 1:
                self._split(x, i)
                if k > x.keys[i]:
                    i += 1
            self._insert_nonfull(x.ch[i], k)


class BPlusTree:
    class Node:
        def __init__(self, leaf=False):
            self.leaf = leaf
            self.keys = []
            self.vals = [] if leaf else None
            self.ch = [] if not leaf else None
            self.next = None
            self.p = None

    def __init__(self, m=4):
        self.max = m - 1
        self.root = self.Node(True)

    def _leaf(self, k):
        x = self.root
        while not x.leaf:
            i = 0
            while i < len(x.keys) and k >= x.keys[i]:
                i += 1
            x = x.ch[i]
        return x

    def search(self, k):
        x = self._leaf(k)
        i = 0
        while i < len(x.keys) and k > x.keys[i]:
            i += 1
        return x.vals[i] if i < len(x.keys) and x.keys[i] == k else None

    def insert(self, k, v):
        leaf = self._leaf(k)
        i = 0
        while i < len(leaf.keys) and k > leaf.keys[i]:
            i += 1
        if i < len(leaf.keys) and leaf.keys[i] == k:
            leaf.vals[i] = v
            return
        leaf.keys.insert(i, k)
        leaf.vals.insert(i, v)
        if len(leaf.keys) <= self.max:
            return
        s = self._split_leaf(leaf)
        self._insert_parent(leaf, s[0], s[1])

    def _split_leaf(self, x):
        mid = len(x.keys) // 2
        y = self.Node(True)
        y.keys = x.keys[mid:]
        y.vals = x.vals[mid:]
        x.keys = x.keys[:mid]
        x.vals = x.vals[:mid]
        y.next = x.next
        x.next = y
        y.p = x.p
        return y.keys[0], y

    def _split_internal(self, x):
        mid = len(x.keys) // 2
        up = x.keys[mid]
        y = self.Node(False)
        y.keys = x.keys[mid + 1:]
        y.ch = x.ch[mid + 1:]
        for c in y.ch:
            c.p = y
        x.keys = x.keys[:mid]
        x.ch = x.ch[:mid + 1]
        y.p = x.p
        return up, y

    def _insert_parent(self, left, key, right):
        if left is self.root:
            nr = self.Node(False)
            nr.keys = [key]
            nr.ch = [left, right]
            left.p = right.p = nr
            self.root = nr
            return
        p = left.p
        i = p.ch.index(left)
        p.keys.insert(i, key)
        p.ch.insert(i + 1, right)
        right.p = p
        if len(p.keys) <= self.max:
            return
        up, y = self._split_internal(p)
        self._insert_parent(p, up, y)

    def range(self, lo, hi):
        out = []
        x = self._leaf(lo)
        while x:
            for k, v in zip(x.keys, x.vals):
                if k > hi:
                    return out
                if k >= lo:
                    out.append((k, v))
            x = x.next
        return out`,
  },
];
