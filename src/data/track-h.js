/** 轨道 H · 算法进阶 */

export const H1 = {
  id: 'algo-array',
  track: 'H',
  num: 'H1',
  title: '数组与字符串',
  kicker: '双指针 · 滑动窗口 · 前缀和',
  sub: '一半的算法题，都是「怎么在数组上少扫一遍」',
  scene: 'algarr',
  altScenes: [{ id: 'binary', label: '二分边界' }],
  status: 'ready',
  freq: '必考',
  intuition:
    '数组题的暴力解几乎都是 O(n²)，优化的方向只有三个：<em>用双指针把两层循环压成一层</em>、<em>用前缀和把区间查询变成 O(1)</em>、<em>用哈希把查找变成 O(1)</em>。',
  numbers: [
    { v: 'O(n)', l: '双指针 / 滑窗' },
    { v: 'O(1)', l: '前缀和区间查询' },
    { v: 'O(n+m)', l: 'KMP' },
    { v: 'O(1)', l: '原地交换' },
  ],
  mechanism: [
    '双指针：相向（有序两数之和、盛水容器）、快慢（去重、找环）、同向（合并两个有序数组）。',
    '滑动窗口：右指针扩张、左指针收缩，维护窗口内状态；适用于「最长/最短满足条件的连续子数组」。',
    '前缀和：<code>pre[i] = pre[i-1] + a[i]</code>，区间和 O(1)；差分数组用于区间加减。',
    '字符串：字符计数（异位词）、KMP 的 next 数组记录「最长相等前后缀」、回文用中心扩展或 Manacher。',
    '原地修改：荷兰国旗三路划分、快慢指针覆盖、下标当哈希（把值放到对应位置）。',
    '区间问题：按左端点排序后合并；会议室问题用最小堆维护结束时间。',
    '二分边界：统一左闭右开 [l,r)，循环 l<r，mid=l+(r-l)/2；找第一个 ≥target 用 r=mid，找最后一个 ≤target 用 l=mid+1，先把这三行写对再填逻辑。',
    '滑动窗口的「窗口内维护什么」决定写法：计数用数组/哈希、最值用单调队列、区间和用前缀和；维护量选错就会退化成 O(n²)。',
    '字符串题先看字符集：小写字母用 int[26]，Unicode 用 HashMap；KMP 的 next 求值均摊 O(m)，别在循环里反复 substring。',
  ],
  qa: [
    {
      q: '滑动窗口什么时候适用？',
      tag: '必答',
      a: '问题要求「连续子数组/子串」且满足某种单调性（窗口扩大条件变差、缩小条件变好）时适用。右指针扩张、左指针在不满足条件时收缩，每个元素最多进出各一次，O(n)。',
      follow: [
        { q: '为什么不能用滑动窗口求「子序列」？', a: '子序列不连续，窗口无法表达「跳过某些元素」的状态。' },
        { q: '窗口内状态怎么维护？', a: '用计数数组/哈希记录窗口内元素频次，扩张时加、收缩时减。' },
      ],
    },
    {
      q: '前缀和解决什么问题？',
      tag: '高频',
      a: '把「区间和」从 O(n) 降到 O(1)：<code>sum(l..r) = pre[r+1] - pre[l]</code>。配合哈希可以求「和为 K 的子数组个数」；二维前缀和求子矩阵和；差分数组做区间加减。',
      follow: [
        { q: '前缀和数组为什么多一位？', a: 'pre[0]=0 让 l=0 的区间也能统一用 pre[r+1]-pre[l]。' },
      ],
    },
    {
      q: 'KMP 的 next 数组是什么？',
      tag: '高频',
      a: 'next[i] 表示模式串前 i 个字符中「最长相等前后缀」的长度。匹配失败时模式串回退到 next[i-1] 而不是从头开始，把复杂度从 O(nm) 降到 O(n+m)。',
      follow: [
        { q: '为什么能回退？', a: '已匹配的前缀里，前后缀相等说明这段可以复用，不用重新比较。' },
      ],
    },
  ],
  code: {
    label: '滑动窗口 + 前缀和模板',
    src: `// 最长无重复子串
int lengthOfLongestSubstring(String s) {
    int[] last = new int[128];
    Arrays.fill(last, -1);
    int l = 0, ans = 0;
    for (int r = 0; r < s.length(); r++) {
        l = Math.max(l, last[s.charAt(r)] + 1);   // 左指针只能右移
        last[s.charAt(r)] = r;
        ans = Math.max(ans, r - l + 1);
    }
    return ans;
}

// 和为 K 的子数组个数：前缀和 + 哈希
int subarraySum(int[] nums, int k) {
    Map<Integer, Integer> cnt = new HashMap<>();
    cnt.put(0, 1);
    int sum = 0, ans = 0;
    for (int x : nums) {
        sum += x;
        ans += cnt.getOrDefault(sum - k, 0);
        cnt.merge(sum, 1, Integer::sum);
    }
    return ans;
}`,
  },
  traps: [
    '滑动窗口不满足单调性时硬套，结果漏解。',
    '前缀和用 int 溢出，长数组要 long。',
    'KMP 的 next 数组边界写错（next[0] 应为 -1 或 0，取决于实现）。',
  ],
  links: [
    { t: 'LeetCode · 滑动窗口专题', y: '2024', url: 'https://leetcode.cn/tag/sliding-window/' },
    { t: 'Hello 算法 · 数组与链表', y: '2024', url: 'https://www.hello-algo.com/chapter_array_and_linkedlist/' },
  ],
  quiz: [
    {
      q: '「最长无重复子串」最适合用？',
      options: ['动态规划', '滑动窗口', '二分', '并查集'],
      answer: 1,
      why: '连续子串 + 窗口扩大/缩小有单调性，滑窗 O(n)。',
    },
    {
      q: '前缀和数组 pre 的长度通常是？',
      options: ['n', 'n+1', 'n-1', '2n'],
      answer: 1,
      why: '多一位 pre[0]=0，方便统一处理从 0 开始的区间。',
    },
    {
      q: 'KMP 的时间复杂度是？',
      options: ['O(nm)', 'O(n+m)', 'O(n log m)', 'O(m²)'],
      answer: 1,
      why: '主串指针不回退，模式串按 next 回退，总比较次数线性。',
    },
  ],
};

export const H2 = {
  id: 'algo-tree',
  track: 'H',
  num: 'H2',
  title: '树与图',
  kicker: '遍历 · 拓扑 · 并查集 · 最短路',
  sub: '树是递归，图是「访问标记 + 队列/栈」',
  scene: 'algtree',
  altScenes: [{ id: 'unionfind', label: '并查集' }],
  status: 'ready',
  freq: '必考',
  intuition:
    '树题几乎都能用递归模板解决；图题的核心只有两件事：<em>怎么表示（邻接表）</em>和<em>怎么不重复访问（visited）</em>。剩下的拓扑排序、并查集、最短路，都是在这两点上加结构。',
  numbers: [
    { v: '3', l: '遍历：前/中/后 + 层序' },
    { v: 'O(V+E)', l: 'BFS / DFS' },
    { v: 'α(n)', l: '并查集近似 O(1)' },
    { v: 'O(E log V)', l: 'Dijkstra 堆优化' },
  ],
  mechanism: [
    '二叉树：前中后序是 DFS（递归/显式栈），层序是 BFS（队列）；Morris 遍历可 O(1) 空间。',
    'BST：中序遍历有序；查找/插入/删除 O(h)；平衡树保证 h=log n。',
    '最近公共祖先：后序递归，左右子树各找到一个就返回当前节点。',
    '图表示：邻接表省空间、邻接矩阵 O(1) 判边；稠密图用矩阵，稀疏图用表。',
    '拓扑排序：Kahn（入度为 0 入队）或 DFS 后序反转；能排序说明无环。',
    '并查集：路径压缩 + 按秩合并，近似 O(1)；用于连通性、朋友圈、冗余连接。',
    '最短路：Dijkstra（非负权，堆优化）、Bellman-Ford（可负权，判负环）、Floyd（多源，O(n³)）。',
    '递归转迭代：显式栈 + 访问标记（或按「根右左」入栈再反转），避免深树爆栈；Morris 用空指针做到 O(1) 空间，但会临时改树。',
    'BST 的中序有序，所以第 k 小、范围查询、验证 BST 都用中序；删除节点分三种情况，有两个孩子时用后继替换。',
    '图算法先问三件事：有向/无向、有无权、是否负权；再选 BFS / Dijkstra / Bellman-Ford / Floyd，拓扑排序只适用于 DAG。',
  ],
  qa: [
    {
      q: '递归遍历和迭代遍历怎么选？',
      tag: '高频',
      a: '递归代码短、易读，但深度大时栈溢出；迭代用显式栈，安全但代码复杂。面试先写递归，再被追问时给迭代版本。',
      follow: [
        { q: '层序遍历怎么写？', a: '队列 + 每层记录 size，循环弹出当前层所有节点并压入子节点。' },
        { q: 'Morris 遍历的原理？', a: '用叶子节点的空右指针指向中序后继，遍历后恢复，空间 O(1)。' },
      ],
    },
    {
      q: '拓扑排序的两种实现？',
      tag: '必答',
      a: 'Kahn：统计入度，入度 0 入队，出队时把邻居入度减 1，减到 0 再入队；队列空时若还有节点说明有环。DFS：后序把节点压栈，最后反转。',
      follow: [
        { q: '怎么检测环？', a: 'Kahn 结束时计数小于节点数即有环；DFS 用三色标记（白/灰/黑）。' },
      ],
    },
    {
      q: 'Dijkstra 为什么不能处理负权？',
      tag: '高频',
      a: 'Dijkstra 基于贪心：一旦节点出堆就认为最短路径已确定。负权边可能让「已经确定的节点」被更短的路径更新，贪心前提被破坏。负权用 Bellman-Ford 或 SPFA。',
      follow: [
        { q: '并查集怎么优化？', a: '路径压缩（find 时把节点直接挂到根）+ 按秩/按大小合并。' },
      ],
    },
  ],
  code: {
    label: '层序遍历 + 拓扑排序 + 并查集',
    src: `// 层序遍历
List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>();
    if (root == null) return res;
    Deque<TreeNode> q = new ArrayDeque<>();
    q.offer(root);
    while (!q.isEmpty()) {
        int n = q.size();
        List<Integer> level = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            TreeNode cur = q.poll();
            level.add(cur.val);
            if (cur.left != null) q.offer(cur.left);
            if (cur.right != null) q.offer(cur.right);
        }
        res.add(level);
    }
    return res;
}

// 拓扑排序（Kahn）
boolean canFinish(int n, int[][] edges) {
    List<List<Integer>> g = new ArrayList<>();
    for (int i = 0; i < n; i++) g.add(new ArrayList<>());
    int[] indeg = new int[n];
    for (int[] e : edges) { g.get(e[1]).add(e[0]); indeg[e[0]]++; }
    Deque<Integer> q = new ArrayDeque<>();
    for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
    int seen = 0;
    while (!q.isEmpty()) {
        int u = q.poll(); seen++;
        for (int v : g.get(u)) if (--indeg[v] == 0) q.offer(v);
    }
    return seen == n;
}`,
  },
  traps: [
    '图的 DFS 忘记 visited，无限递归。',
    '拓扑排序只处理入度 0 的节点，忘了环的检测。',
    '并查集 find 不压缩路径，退化成链表。',
  ],
  links: [
    { t: 'Hello 算法 · 图', y: '2024', url: 'https://www.hello-algo.com/chapter_graph/' },
    { t: 'Visualgo · 图遍历可视化', y: '2024', url: 'https://visualgo.net/zh/graphds' },
  ],
  quiz: [
    {
      q: 'BST 的中序遍历结果是？',
      options: ['随机的', '有序的', '逆序的', '层序的'],
      answer: 1,
      why: '二叉搜索树左小右大，中序（左根右）得到升序序列。',
    },
    {
      q: 'Dijkstra 不能处理负权，应该用？',
      options: ['Floyd', 'Bellman-Ford', 'Kruskal', 'Prim'],
      answer: 1,
      why: 'Bellman-Ford 支持负权并能检测负环。',
    },
    {
      q: '并查集的路径压缩把复杂度降到？',
      options: ['O(n)', 'O(log n)', '近似 O(1)', 'O(n²)'],
      answer: 2,
      why: '路径压缩 + 按秩合并后均摊接近常数。',
    },
  ],
};

export const H3 = {
  id: 'algo-dp',
  track: 'H',
  num: 'H3',
  title: '动态规划与回溯',
  kicker: '状态 · 转移 · 剪枝',
  sub: 'DP 的难点从来不是代码，是「状态怎么定义」',
  scene: 'algdp',
  altScenes: [{ id: 'backtrack', label: '回溯' }],
  status: 'ready',
  freq: '必考',
  intuition:
    'DP 的本质是<em>把重复子问题的解存下来</em>：定义状态 → 写转移 → 初始化 → 定遍历顺序。回溯则是<em>枚举所有可能 + 及时剪枝</em>。两者的共同点是「先画决策树，再决定要不要记忆化」。',
  numbers: [
    { v: '4', l: 'DP 四步' },
    { v: 'O(nW)', l: '背包' },
    { v: 'O(n²)', l: 'LIS / 编辑距离' },
    { v: 'O(n!)', l: '回溯最坏' },
  ],
  mechanism: [
    'DP 四步：定义状态（dp[i] 表示什么）、转移方程、初始化、遍历顺序（保证依赖先算）。',
    '01 背包：一维数组倒序遍历容量，保证每件物品只用一次；完全背包正序遍历。',
    'LIS：dp[i] 以 i 结尾的最长上升子序列 O(n²)；贪心 + 二分 O(n log n)。',
    '编辑距离：dp[i][j] 表示 word1 前 i 个变成 word2 前 j 个的最少操作，三种转移取最小。',
    '区间 DP：dp[i][j] 由更小区间转移，按长度枚举；石子合并、最长回文子序列。',
    '回溯模板：选择 → 递归 → 撤销；排列用 used 数组，组合用 start 去重，子集每个节点都收集。',
    '剪枝：排序后跳过重复元素、提前判断可行性、记忆化（自顶向下 DP）。',
    '状态定义先回答「最后一步是什么」再决定维度；有后效性就加维度（股票题加「是否持有」「交易次数」），别硬凑一维。',
    '遍历顺序由依赖决定：01 背包容量倒序、完全背包正序、区间 DP 按长度枚举；顺序错了答案会悄悄错，不会报错。',
    '空间优化只改遍历方向、不改语义；需要输出方案时要额外记转移来源，一维滚动会丢掉决策信息。',
  ],
  qa: [
    {
      q: '怎么定义 DP 状态？',
      tag: '必答',
      a: '先问「最后一步是什么」，把原问题拆成规模更小的同类问题；状态要能唯一描述子问题且无后效性。比如打家劫舍 dp[i] 表示前 i 间房的最大金额，转移是「偷 i 或不偷 i」。',
      follow: [
        { q: '状态有后效性怎么办？', a: '增加维度（比如股票题加「是否持有」「交易次数」），把影响未来的信息放进状态。' },
        { q: '什么时候用记忆化搜索？', a: '转移依赖不直观、状态稀疏时，自顶向下更好写；否则递推更省空间。' },
      ],
    },
    {
      q: '01 背包为什么容量要倒序？',
      tag: '必答',
      a: '一维数组压缩后，正序会让同一件物品被重复使用（变成完全背包）。倒序时 dp[j] 依赖的是「上一轮」的 dp[j-w]，保证每件物品只选一次。',
      follow: [
        { q: '完全背包为什么正序？', a: '正序时 dp[j] 用的是本轮已更新的值，相当于可以重复选。' },
      ],
    },
    {
      q: '回溯怎么去重？',
      tag: '高频',
      a: '先排序，同一层里跳过相同元素（<code>i>start && a[i]==a[i-1]</code>）；排列题用 used 数组，跳过已用且同层重复的元素。关键是「同层去重」而不是「同枝去重」。',
      follow: [
        { q: '组合和排列的区别？', a: '组合用 start 控制顺序，排列用 used 标记；组合不关心顺序，排列关心。' },
      ],
    },
  ],
  code: {
    label: '背包 + LIS + 回溯模板',
    src: `// 01 背包：容量倒序
int knapsack(int[] w, int[] v, int W) {
    int[] dp = new int[W + 1];
    for (int i = 0; i < w.length; i++)
        for (int j = W; j >= w[i]; j--)
            dp[j] = Math.max(dp[j], dp[j - w[i]] + v[i]);
    return dp[W];
}

// LIS：贪心 + 二分
int lis(int[] a) {
    int[] tails = new int[a.length];
    int len = 0;
    for (int x : a) {
        int i = Arrays.binarySearch(tails, 0, len, x);
        if (i < 0) i = -(i + 1);
        tails[i] = x;
        if (i == len) len++;
    }
    return len;
}

// 回溯：组合（同层去重）
void dfs(int[] a, int start, List<Integer> path, List<List<Integer>> res) {
    res.add(new ArrayList<>(path));
    for (int i = start; i < a.length; i++) {
        if (i > start && a[i] == a[i - 1]) continue;   // 同层去重
        path.add(a[i]);
        dfs(a, i + 1, path, res);
        path.remove(path.size() - 1);
    }
}`,
  },
  traps: [
    '状态定义漏维度，导致后效性。',
    '背包正序/倒序写反，01 变完全。',
    '回溯去重条件写成 i>0，把同枝也剪了。',
  ],
  links: [
    { t: 'LeetCode · 动态规划专题', y: '2024', url: 'https://leetcode.cn/tag/dynamic-programming/' },
    { t: 'Hello 算法 · 动态规划', y: '2024', url: 'https://www.hello-algo.com/chapter_dynamic_programming/' },
  ],
  quiz: [
    {
      q: '01 背包一维数组的遍历顺序是？',
      options: ['容量正序', '容量倒序', '物品倒序', '任意'],
      answer: 1,
      why: '倒序保证每件物品只被选一次。',
    },
    {
      q: 'LIS 的 O(n log n) 解法用了？',
      options: ['堆', '二分 + 贪心', '并查集', '拓扑排序'],
      answer: 1,
      why: '维护 tails 数组，二分找到替换位置。',
    },
    {
      q: '回溯「同层去重」的条件是？',
      options: ['i > start', 'i > 0', 'used[i]', '总是去重'],
      answer: 0,
      why: '只在当前层的候选里跳过重复，不能影响更深层。',
    },
  ],
};

export const H4 = {
  id: 'algo-mass',
  track: 'H',
  num: 'H4',
  title: '海量数据与位运算',
  kicker: 'TopK · 去重 · 位图 · 分治',
  sub: '内存装不下时，考的是「怎么分而治之」',
  scene: 'algmass',
  altScenes: [{ id: 'topk', label: 'TopK' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '海量数据题的万能框架：<em>能不能用位图（去重/存在性）→ 能不能用堆（TopK）→ 能不能分治（哈希分桶）→ 能不能外排（排序）</em>。面试官想看的是你先问「数据规模、内存上限、是否允许误差」。',
  numbers: [
    { v: '1 bit', l: '位图表示存在性' },
    { v: 'O(k)', l: 'TopK 堆空间' },
    { v: 'O(n/B)', l: '分桶后单桶规模' },
    { v: '~1%', l: '布隆误判率' },
  ],
  mechanism: [
    '先问约束：数据量、可用内存、是否精确、是否允许重复读。不同答案选不同方案。',
    '去重/存在性：位图（整数范围小）、布隆过滤器（允许误判）、哈希分桶后逐个去重。',
    'TopK：大小为 K 的小顶堆，O(n log k)；分布式各节点先算局部 TopK 再归并。',
    '排序：内存不够用外排序（分块排序 + 多路归并）；或按哈希分桶，保证同 key 进同一桶。',
    '找中位数：双堆、分桶计数、或二进制位统计。',
    '位运算技巧：异或找唯一出现一次的数、<code>n & (n-1)</code> 消最低位 1、<code>lowbit = n & -n</code>、状态压缩 DP。',
    '先算内存再选方案：10 亿个 int 约 4GB，位图压到 125MB，布隆按 1% 误判约 1.2 字节/元素；算完才知道内存够不够。',
    '分治两条路：按 hash 分桶（同 key 进同桶、可精确去重），按范围分桶（可求中位数/分位）；无论哪种，分完的单桶都要能进内存。',
    '近似算法要报误差：HyperLogLog 标准误差约 1.04/√m，Count-Min Sketch 只会高估；面试先说清「允许多大误差」。',
  ],
  qa: [
    {
      q: '40 亿个整数，找不在其中的一个数？',
      tag: '必答',
      a: '整数范围约 42 亿，用位图需要 512MB。更省的做法：按区间分桶计数，找到计数不足的桶，再对该桶用位图/排序找缺失值。内存足够时直接位图。',
      follow: [
        { q: '如果内存只有 1MB？', a: '分成若干区间，多次扫描统计每个区间的计数，定位缺失区间后再细找。' },
      ],
    },
    {
      q: '10 亿个 URL 去重怎么做？',
      tag: '高频',
      a: '哈希分桶到多个文件（同一 URL 必进同一桶），逐个文件读进内存用 HashSet 去重；或布隆过滤器做近似去重（允许误判）。精确去重必须落盘分治。',
      follow: [
        { q: '布隆的误判方向？', a: '只会把「不存在」误判为「存在」，不会漏判。' },
      ],
    },
    {
      q: '海量数据求 TopK？',
      tag: '必答',
      a: '单机：小顶堆 O(n log k)。分布式：每个节点算局部 TopK，汇总后再算一次。数据倾斜时先按 key 哈希分片。',
      follow: [
        { q: '求第 K 大呢？', a: '维护大小为 K 的小顶堆，堆顶就是第 K 大；或用快速选择 O(n)。' },
      ],
    },
  ],
  code: {
    label: '位图与位运算技巧',
    src: `// 位图：判断整数是否存在（范围 0..N）
long[] bits = new long[(N >> 6) + 1];
void set(int x)   { bits[x >> 6] |=  1L << (x & 63); }
boolean has(int x){ return (bits[x >> 6] & (1L << (x & 63))) != 0; }

// 异或找唯一出现一次的数（其余出现两次）
int single = 0;
for (int x : nums) single ^= x;

// 消掉最低位的 1 / 取最低位的 1
n & (n - 1);      // 1100 -> 1000
n & -n;           // 1100 -> 0100（lowbit）

// 统计二进制中 1 的个数
int count = 0;
while (n != 0) { n &= n - 1; count++; }`,
  },
  traps: [
    '不问题目约束就直接写位图，范围一大就爆内存。',
    '布隆过滤器说成「精确去重」。',
    'TopK 用了大顶堆，留下的是最小的 K 个。',
  ],
  links: [
    { t: 'Bloom Filter · 原理', y: '2024', url: 'https://en.wikipedia.org/wiki/Bloom_filter' },
    { t: 'LeetCode · 位运算专题', y: '2024', url: 'https://leetcode.cn/tag/bit-manipulation/' },
  ],
  quiz: [
    {
      q: '40 亿整数去重，最省内存的精确方案是？',
      options: ['HashSet', '位图', '布隆过滤器', '排序'],
      answer: 1,
      why: '整数范围有限，位图 512MB 可精确表示存在性。',
    },
    {
      q: '布隆过滤器的误判方向是？',
      options: ['把存在判为不存在', '把不存在判为存在', '双向误判', '不误判'],
      answer: 1,
      why: '全为 1 只说明「可能」，所以只会误判存在。',
    },
    {
      q: 'n & (n-1) 的作用是？',
      options: ['取最低位 1', '消除最低位的 1', '取反', '左移'],
      answer: 1,
      why: '常用于统计 1 的个数、判断 2 的幂。',
    },
  ],
};
