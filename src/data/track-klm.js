/** 轨道 K 语言 / L 工程与行为 / M AI */

export const K1 = {
  id: 'go',
  track: 'J',
  num: 'J1',
  title: 'Go 语言',
  kicker: 'GMP · channel · 三色 GC',
  sub: 'Go 的题，一半在调度器，一半在 channel',
  scene: 'go',
  altScenes: [{ id: 'gmp', label: 'GMP' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'Go 的并发模型可以一句话概括：<em>goroutine 是用户态协程，GMP 负责把它们调度到有限的 OS 线程上，channel 是 goroutine 之间最惯用的同步通道（此外还有 mutex、atomic 等）</em>。记住这句话，GMP、channel、select、context 都能推出来。',
  numbers: [
    { v: 'G/M/P', l: '协程 / 线程 / 处理器' },
    { v: '2KB', l: 'goroutine 初始栈' },
    { v: 'M:N', l: '协程映射到线程' },
    { v: '三色', l: '并发标记 + 混合写屏障' },
  ],
  mechanism: [
    'GMP：G 是 goroutine，M 是 OS 线程，P 是逻辑处理器（默认 = CPU 核数）；P 持有本地运行队列，M 必须绑定 P 才能执行 G。',
    '调度：本地队列 → 全局队列 → 从其他 P 偷（work stealing）；阻塞系统调用时 M 与 P 解绑，P 交给其他 M。',
    'channel：底层 hchan 有环形缓冲区、sendq/recvq 等待队列；无缓冲 channel 是「接力」，有缓冲是「队列」。',
    'select：多路复用，随机选一个就绪的 case；配合 default 做非阻塞。',
    'context：取消/超时/传值；用 WithCancel/WithTimeout 派生，靠 Done() 通知。',
    'GC：三色并发标记 + 混合写屏障（插入 + 删除），STW 只在开始和结束的短暂阶段。',
    '逃逸分析：能栈上分配就不放堆，减少 GC 压力；返回局部变量指针会逃逸。',
  ],
  qa: [
    {
      q: 'GMP 是怎么调度的？',
      tag: '必答',
      a: '每个 P 有本地 G 队列，M 绑定 P 执行 G。本地队列空了先从全局队列拿，再偷其他 P 的。G 阻塞在系统调用时，M 和 P 解绑，P 被其他 M 接管，保证并行度。',
      follow: [
        { q: '为什么需要 P？', a: 'P 持有 G 的运行上下文与本地队列，减少全局锁竞争；M 数量可以远大于核数。' },
        { q: 'goroutine 泄漏怎么发现？', a: 'pprof goroutine profile 看堆积；常见是 channel 阻塞、context 没取消。' },
      ],
    },
    {
      q: 'channel 的底层结构？',
      tag: '高频',
      a: 'hchan：环形缓冲区（buf）、sendx/recvx 下标、sendq/recvq 等待的 goroutine 队列、锁。发送时缓冲满就进 sendq 阻塞；接收时缓冲空就进 recvq。',
      follow: [
        { q: '无缓冲 channel 怎么同步？', a: '发送方直接把数据交给接收方并唤醒，相当于一次会合（rendezvous）。' },
        { q: '关闭 channel 会怎样？', a: '再发送会 panic，接收返回零值 + ok=false；不要从接收端关闭。' },
      ],
    },
    {
      q: 'Go 的 GC 和 Java 有什么区别？',
      tag: '高频',
      a: 'Go 用并发三色标记 + 混合写屏障，目标是低停顿（亚毫秒），没有分代；Java 有分代、多种收集器（G1/ZGC），吞吐与停顿可调。Go 的堆通常更小，GC 压力靠逃逸分析控制。',
      follow: [
        { q: 'Go 为什么不分代？', a: '分代需要写屏障记录跨代引用，复杂且收益在 Go 的对象生命周期分布下不明显。' },
      ],
    },
  ],
  code: {
    label: 'goroutine + channel + context',
    src: `func worker(ctx context.Context, jobs <-chan int, out chan<- int) {
    for {
        select {
        case <-ctx.Done():
            return                       // 取消信号
        case j, ok := <-jobs:
            if !ok { return }            // channel 关闭
            out <- j * 2
        }
    }
}

func main() {
    ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
    defer cancel()

    jobs := make(chan int, 100)
    out := make(chan int, 100)
    for i := 0; i < 4; i++ { go worker(ctx, jobs, out) }

    go func() { for i := 0; i < 10; i++ { jobs <- i }; close(jobs) }()
    for i := 0; i < 10; i++ { fmt.Println(<-out) }
}`,
  },
  traps: [
    '把 G 说成「轻量级线程」，讲不出 P 的作用。',
    '从接收端关闭 channel，导致发送方 panic。',
    'goroutine 里忘了 context/退出条件，造成泄漏。',
  ],
  links: [
    { t: 'Go · The Go Memory Model', y: '1.22', url: 'https://go.dev/ref/mem' },
    { t: 'Go Blog · Go Scheduler', y: '2018', url: 'https://go.dev/blog/ismmkeynote' },
  ],
  quiz: [
    {
      q: 'P 的作用是？',
      options: ['操作系统线程', '逻辑处理器，持有 G 队列', '内存分配器', '网络轮询器'],
      answer: 1,
      why: 'P 让 M 有本地队列可跑，减少全局竞争。',
    },
    {
      q: '无缓冲 channel 的发送会？',
      options: ['立即返回', '阻塞直到有接收方', 'panic', '丢弃'],
      answer: 1,
      why: '无缓冲必须收发配对，相当于会合。',
    },
    {
      q: 'Go GC 的写屏障是？',
      options: ['增量更新', '混合写屏障（插入+删除）', '读屏障', '没有'],
      answer: 1,
      why: 'Go 用混合写屏障兼顾标记正确性与性能。',
    },
  ],
};

export const K2 = {
  id: 'cpp-py',
  track: 'J',
  num: 'J2',
  title: 'C++ 与 Python',
  kicker: 'RAII · 虚表 · GIL',
  sub: '语言对比题，考的是「内存与并发模型」',
  scene: 'cpppy',
  altScenes: [{ id: 'cppmem', label: '内存/GIL' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'C++ 的关键词是<em>确定性</em>：谁分配谁释放、析构时机、对象布局都由你控制。Python 的关键词是<em>解释执行 + GIL</em>：多线程不能并行跑 CPU，但 IO 可以。对比着答，比单背语法得分高。',
  numbers: [
    { v: 'RAII', l: '资源即对象' },
    { v: 'vtable', l: '虚函数表' },
    { v: 'GIL', l: 'Python 全局解释器锁' },
    { v: 'refcount', l: '引用计数 + 分代 GC' },
  ],
  mechanism: [
    'C++ 内存：栈/堆/静态区；new/delete 配对；RAII 用对象生命周期管理资源，析构自动释放。',
    '智能指针：unique_ptr 独占、shared_ptr 引用计数、weak_ptr 打破循环引用。',
    '移动语义：右值引用 + 移动构造，把资源「偷」过来，避免深拷贝。',
    '多态：虚函数表 vtable + 虚表指针 vptr，运行时动态绑定；虚析构保证派生类析构被调用。',
    'Python：解释执行 + 字节码；引用计数为主、分代 GC 处理循环引用；GIL 让同一时刻只有一个线程执行字节码（指默认构建；3.13 起有可选的 free-threaded 构建）。',
    'Python 并发：IO 密集用线程/asyncio，CPU 密集用多进程；C 扩展可释放 GIL。',
    '性能对比：C++ 编译执行、零成本抽象；Python 开发快、运行慢，热点用 C/Rust 扩展。',
  ],
  qa: [
    {
      q: '虚函数表是什么？',
      tag: '必答',
      a: '每个含虚函数的类有一张 vtable，存虚函数地址；对象里有一个 vptr 指向它。调用虚函数时通过 vptr 查表，实现运行时多态。派生类重写会替换表中的地址。',
      follow: [
        { q: '为什么基类析构要 virtual？', a: '否则 delete 基类指针时只调基类析构，派生类资源泄漏。' },
        { q: '虚函数能内联吗？', a: '编译期能确定类型时可以去虚化内联，否则不能。' },
      ],
    },
    {
      q: 'shared_ptr 循环引用会怎样？',
      tag: '高频',
      a: '两个对象互相持有 shared_ptr，引用计数永远不为 0，内存泄漏。用 weak_ptr 打破其中一条边：weak_ptr 不增加计数，使用时 lock() 提升为 shared_ptr。',
      follow: [
        { q: 'shared_ptr 线程安全吗？', a: '引用计数的增减是原子的，但指向的对象本身不是线程安全的。' },
      ],
    },
    {
      q: 'GIL 是什么？影响什么？',
      tag: '必答',
      a: 'CPython 的全局解释器锁，保证同一时刻只有一个线程执行 Python 字节码。影响：CPU 密集多线程无法并行；IO 密集在阻塞时会释放 GIL，所以仍有效。CPU 密集用多进程或 C 扩展。',
      follow: [
        { q: '为什么要有 GIL？', a: '简化引用计数内存管理与 C 扩展的线程安全；PEP 703 的 free-threaded 构建 3.13 起可选（实验）、3.14 起官方支持，默认构建仍是 GIL。' },
      ],
    },
  ],
  code: {
    label: 'RAII + 智能指针 vs Python 引用计数',
    src: `// C++：RAII，析构自动释放
class File {
    FILE* f_;
public:
    explicit File(const char* p) : f_(fopen(p, "r")) {}
    ~File() { if (f_) fclose(f_); }
    File(const File&) = delete;
    File& operator=(const File&) = delete;
};

// 智能指针
auto p = std::make_unique<File>("a.txt");     // 独占
auto s = std::make_shared<File>("b.txt");     // 引用计数
std::weak_ptr<File> w = s;                    // 不增加计数

// Python：引用计数 + 分代 GC
import sys
a = []
b = [a]
a.append(b)        # 循环引用，引用计数无法回收
del a, b           # 由分代 GC 处理

# CPU 密集用多进程
from multiprocessing import Pool
with Pool(8) as p:
    p.map(heavy, data)`,
  },
  traps: [
    '说「Python 多线程完全没用」，忽略 IO 密集场景。',
    'shared_ptr 循环引用说成「不会泄漏」。',
    '虚函数表说成「每个对象一张表」，实际是每个类一张。',
  ],
  links: [
    { t: 'cppreference · RAII', y: 'C++23', url: 'https://en.cppreference.com/w/cpp/language/raii' },
    { t: 'Python · GIL Wiki', y: '3.12', url: 'https://wiki.python.org/moin/GlobalInterpreterLock' },
  ],
  quiz: [
    {
      q: '虚函数表是每个？',
      options: ['对象一张', '类一张', '线程一张', '进程一张'],
      answer: 1,
      why: '同类对象共享一张 vtable，对象里存 vptr。',
    },
    {
      q: '打破 shared_ptr 循环引用用？',
      options: ['unique_ptr', 'weak_ptr', '裸指针', '引用'],
      answer: 1,
      why: 'weak_ptr 不增加引用计数。',
    },
    {
      q: 'GIL 对哪种任务影响最大？',
      options: ['IO 密集', 'CPU 密集多线程', '单线程', '网络请求'],
      answer: 1,
      why: '同一时刻只有一个线程执行字节码，CPU 密集无法并行。',
    },
  ],
};

export const L1 = {
  id: 'testing',
  track: 'K',
  num: 'K1',
  title: '测试与代码质量',
  kicker: '单测 · TDD · Code Review',
  sub: '资深岗会问：你怎么保证改动不炸',
  scene: 'testing',
  altScenes: [{ id: 'testpyramid', label: '测试金字塔' }],
  status: 'ready',
  freq: '高频',
  intuition:
    '测试题考的是<em>工程判断</em>：单测覆盖逻辑、集成测试覆盖交互、契约测试覆盖服务边界；覆盖率是手段不是目标。再配上 Code Review 和静态检查，才是一套「改动不炸」的体系。',
  numbers: [
    { v: '70/20/10', l: '测试金字塔' },
    { v: 'FIRST', l: '单测五原则' },
    { v: '1', l: '一个测试一个断言主题' },
    { v: 'CI', l: '每次提交都跑' },
  ],
  mechanism: [
    '测试金字塔：大量单测（快、稳定）、少量集成测试（真实依赖）、极少量端到端（慢、脆）。',
    '单测 FIRST：Fast、Independent、Repeatable、Self-validating、Timely。',
    'Mock 的边界：只 mock 外部依赖（DB/HTTP/时钟），不要 mock 被测逻辑本身。',
    '覆盖率陷阱：行覆盖高不代表分支覆盖；核心链路要覆盖异常与边界。',
    '集成测试：Testcontainers 起真实 MySQL/Redis；契约测试保证服务间接口兼容。',
    'Code Review：看正确性、边界、并发、可读性、测试；小 PR、明确描述、自动化检查兜底。',
    '质量门禁：CI 跑单测 + 静态分析（SpotBugs/Sonar）+ 依赖漏洞扫描；不通过不合并。',
  ],
  qa: [
    {
      q: '单元测试怎么写才有价值？',
      tag: '必答',
      a: '一个测试只验证一个行为，命名写清「场景 + 预期」；用 given-when-then 结构；只 mock 外部依赖；覆盖正常、边界、异常三类。测试要能独立运行、可重复、执行快。',
      follow: [
        { q: '私有方法要测吗？', a: '通过公有方法间接覆盖；如果私有方法复杂到必须单测，说明该拆类了。' },
        { q: '怎么测时间/随机？', a: '注入 Clock、Random 的抽象，测试时固定。' },
      ],
    },
    {
      q: '覆盖率越高越好吗？',
      tag: '高频',
      a: '不是。覆盖率只说明「代码被执行过」，不说明断言有效。盲目追 100% 会写出大量无意义断言。核心链路、异常分支、边界条件优先，覆盖率作为参考指标。',
      follow: [
        { q: '分支覆盖和行覆盖的区别？', a: '行覆盖看每行是否执行；分支覆盖看每个 if/else 是否都走到。' },
      ],
    },
    {
      q: 'Code Review 重点看什么？',
      tag: '高频',
      a: '正确性（边界/空值/并发）、安全性（注入/越权）、可读性（命名/复杂度）、测试是否覆盖、是否有性能隐患。风格问题交给工具，人只看逻辑。',
      follow: [
        { q: '大 PR 怎么处理？', a: '拆小、按层提交；评审者可以只看核心 diff，其余靠自动化。' },
      ],
    },
  ],
  code: {
    label: '一个合格的单元测试',
    src: `@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock OrderRepository repo;
    @Mock PaymentClient payment;
    @InjectMocks OrderService service;

    @Test
    void should_throw_when_stock_insufficient() {
        // given
        when(repo.stockOf(1L)).thenReturn(0);

        // when / then
        assertThatThrownBy(() -> service.create(1L, 2))
            .isInstanceOf(BizException.class)
            .hasMessageContaining("库存不足");

        verify(payment, never()).charge(any());
    }

    @Test
    void should_create_order_and_charge() {
        when(repo.stockOf(1L)).thenReturn(10);
        when(payment.charge(any())).thenReturn(PayResult.ok());

        Order o = service.create(1L, 2);

        assertThat(o.getStatus()).isEqualTo(CREATED);
        verify(repo).save(any(Order.class));
    }
}`,
  },
  traps: [
    '只讲「写单测」，讲不出测试金字塔与边界。',
    '把覆盖率当 KPI。',
    'mock 了被测类自己的方法，测试失去意义。',
  ],
  links: [
    { t: 'Martin Fowler · Test Pyramid', y: '2012', url: 'https://martinfowler.com/bliki/TestPyramid.html' },
    { t: 'Google Testing Blog', y: '2024', url: 'https://testing.googleblog.com/' },
  ],
  quiz: [
    {
      q: '测试金字塔的底层是？',
      options: ['端到端', '集成测试', '单元测试', '手工测试'],
      answer: 2,
      why: '单测最多、最快、最稳定，是金字塔底座。',
    },
    {
      q: '单元测试不应该？',
      options: ['独立运行', '依赖真实 DB', '快速执行', '可重复'],
      answer: 1,
      why: '单测要隔离外部依赖，真实 DB 属于集成测试。',
    },
    {
      q: '覆盖率的正确用法是？',
      options: ['当 KPI 追 100%', '作为参考，重点看核心与异常分支', '完全不用', '只看行覆盖'],
      answer: 1,
      why: '覆盖率是参考，断言质量与分支覆盖更重要。',
    },
  ],
};

export const L2 = {
  id: 'behavior',
  track: 'K',
  num: 'K2',
  title: '行为面试与项目',
  kicker: 'STAR · 取舍 · 复盘',
  sub: '技术过了之后，决定 offer 的是这一轮',
  scene: 'behavior',
  altScenes: [{ id: 'star', label: 'STAR' }],
  status: 'ready',
  freq: '必考',
  intuition:
    '行为面试不是「聊天」，是<em>用结构化故事证明能力</em>：背景（S）→ 任务（T）→ 行动（A）→ 结果（R）。面试官在听三件事：你做了什么、为什么这么做、结果怎么衡量。',
  numbers: [
    { v: 'STAR', l: '四段式故事' },
    { v: '3', l: '每类故事准备 2-3 个' },
    { v: '数字', l: '结果要可量化' },
    { v: '5min', l: '单个故事时长' },
  ],
  mechanism: [
    'STAR：Situation 背景、Task 目标、Action 动作（你做了什么，不是团队）、Result 结果（量化）。',
    '故事库：高光项目、技术难题、线上故障、跨团队协作、冲突、失败复盘，每类 2-3 个。',
    '讲取舍：为什么选 A 不选 B，代价是什么，后来验证如何——这是资深岗的区分点。',
    '讲影响：不只讲「我写了」，讲「带来了什么变化」（延迟、成本、稳定性、效率）。',
    '冲突题：对事不对人，先理解对方目标，再找共同指标，最后落地验证。',
    '失败题：真实失败 + 根因 + 改进 + 后来验证，不要甩锅。',
    '反问：问团队目标、技术挑战、决策方式，不问薪资福利。',
  ],
  qa: [
    {
      q: '讲一个你最有挑战的项目。',
      tag: '必答',
      a: '按 STAR：一句话背景（什么业务、什么规模）→ 你的目标与约束（时间/人力/一致性）→ 关键动作（你做的 2-3 个决策与取舍）→ 量化结果（延迟/成本/稳定性）+ 复盘（如果重来会改什么）。',
      follow: [
        { q: '面试官追问「你具体做了什么」？', a: '用「我负责…我决定…我推动…」而不是「我们」；说清边界与贡献。' },
        { q: '没有亮眼数据怎么办？', a: '用相对值（提升 30%）、对比基线、或稳定性/效率的定性变化。' },
      ],
    },
    {
      q: '和同事/产品有冲突怎么处理？',
      tag: '高频',
      a: '先对齐目标（我们要解决什么问题），再摆事实（数据/成本/风险），给出可选方案与代价，最后用数据或小范围试验决定。全程对事不对人。',
      follow: [
        { q: '如果对方是上级？', a: '先执行但保留意见，用数据在小范围验证，再找机会复盘。' },
      ],
    },
    {
      q: '讲一次失败经历。',
      tag: '高频',
      a: '选真实、有代价、但你从中提炼出方法论的失败。结构：背景 → 我的判断错在哪 → 造成的后果 → 如何止损 → 之后怎么避免（机制/流程）。',
      follow: [
        { q: '不能说「我太追求完美」这类假失败。', a: '面试官一听就知道；要选有具体后果的技术/协作失败。' },
      ],
    },
  ],
  code: {
    label: 'STAR 故事卡模板',
    src: `S 背景：订单服务大促期间 P99 从 200ms 涨到 2s，影响支付转化
T 目标：两周内把 P99 压回 300ms 以内，且不改业务逻辑
A 行动：
  1. 用链路追踪定位到「库存查询」占 70% 耗时
  2. 发现是循环查 DB（N+1），改成批量查询 + 本地缓存
  3. 加超时与降级，防止下游抖动再次拖垮
R 结果：P99 降到 180ms，大促零故障；沉淀了「批量查询 + 缓存」规范
复盘：如果重来，会先做容量评估，提前压测而不是等告警

// 面试口述控制在 3-5 分钟，数字优先，少讲背景多讲决策`,
  },
  traps: [
    '全程说「我们」，听不出你做了什么。',
    '只讲过程不讲结果，或结果没有数字。',
    '失败题甩锅给队友/环境。',
  ],
  links: [
    { t: 'Amazon Leadership Principles', y: '2024', url: 'https://www.amazon.jobs/content/en/our-workplace/leadership-principles' },
    { t: 'STAR Method · 说明', y: '2024', url: 'https://en.wikipedia.org/wiki/Situation%2C_task%2C_action%2C_result' },
  ],
  quiz: [
    {
      q: 'STAR 的 A 指的是？',
      options: ['Answer', 'Action', 'Analysis', 'Ability'],
      answer: 1,
      why: 'Situation、Task、Action、Result。',
    },
    {
      q: '行为面试最忌讳？',
      options: ['讲数字', '讲取舍', '全程说「我们」', '讲复盘'],
      answer: 2,
      why: '面试官要判断你的个人贡献，必须说清「我」。',
    },
    {
      q: '失败题的关键是？',
      options: ['选一个假失败', '甩锅', '真实失败 + 根因 + 改进机制', '只说结果'],
      answer: 2,
      why: '考官看的是反思与改进能力。',
    },
  ],
};

export const M1 = {
  id: 'llm',
  track: 'L',
  num: 'L1',
  title: 'LLM 基础',
  kicker: 'Transformer · KV Cache · 幻觉',
  sub: '2025 之后，后端面试也开始问大模型',
  scene: 'llm',
  altScenes: [{ id: 'transformer', label: 'Transformer' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'LLM 的工程题只需要理解四件事：<em>token 怎么来、attention 在算什么、推理为什么贵、幻觉为什么难免</em>。不需要会推公式，但要能解释「上下文长度、KV cache、温度、RAG」这些词背后的代价。<br><span class="ai-crosslink">AI 专题的完整图解见 <a href="https://norwinyu.github.io/ai-relearn-3d/" target="_blank" rel="noopener">AI 复习站</a>。</span>',
  numbers: [
    { v: 'O(n²)', l: 'attention 计算量' },
    { v: 'KV Cache', l: '推理加速的核心' },
    { v: '~4 字符', l: '≈ 1 token（中文更少）' },
    { v: 'temperature', l: '采样随机性' },
  ],
  mechanism: [
    'Tokenizer：文本切成 token（子词），token 查 embedding 表变成向量；中文一个 token 大约 1-2 个字；主流 BPE 按相邻字节对出现频次迭代合并。',
    'Transformer：多头 self-attention 让每个 token 聚合上下文，FFN 做非线性变换，残差 + LayerNorm 稳定训练；位置编码（主流 RoPE）注入顺序信息，直接关系长上下文外推。',
    '预训练（下一 token 预测）→ SFT（指令微调）→ RLHF/DPO（对齐人类偏好）。',
    '推理：prefill 阶段并行处理 prompt，decode 阶段逐 token 生成；KV cache 缓存历史 K/V，避免重复计算。',
    '上下文窗口：越大显存占用越高（KV cache 线性增长）；长上下文还要处理「中间遗忘」。',
    '采样：temperature 控制随机性、top-p/top-k 截断；温度过低会复读，过高会跑题。',
    '幻觉：模型在「预测下一个 token」，不是查数据库；事实性要靠 RAG、工具调用、约束解码来兜。',
  ],
  qa: [
    {
      q: 'Attention 在算什么？',
      tag: '必答',
      a: '每个 token 生成 Q、K、V 三个向量，用 Q 和所有 token 的 K 点积得到相关性分数，softmax 归一化后对 V 加权求和。本质是「每个 token 按相关性从上下文搬运信息」。',
      follow: [
        { q: '为什么是 O(n²)？', a: '每个 token 都要和所有 token 算分数，n 个 token 就是 n² 次。' },
        { q: '多头的作用？', a: '多个子空间并行关注不同关系（语法/指代/位置），再拼接。' },
      ],
    },
    {
      q: 'KV Cache 是什么？为什么能加速？',
      tag: '必答',
      a: '自回归生成时，历史 token 的 K/V 不变，缓存起来就不用每步重算。代价是显存：长度 × 层数 × 头数 × 维度。长上下文推理贵，主要贵在 KV cache。',
      follow: [
        { q: '怎么省显存？', a: 'GQA/MQA 减少 KV 头数、量化 KV cache、分页管理（PagedAttention）。' },
      ],
    },
    {
      q: '幻觉是怎么产生的？怎么缓解？',
      tag: '高频',
      a: '模型目标是「生成像样的下一个 token」，不是「说真话」；训练数据里的错误、上下文缺失、采样随机性都会导致幻觉。缓解：RAG 提供依据、工具调用查事实、要求引用、降低温度、输出校验。',
      follow: [
        { q: 'RAG 能完全消除幻觉吗？', a: '不能，但能显著降低；检索不到或召回错误时仍会编。' },
      ],
    },
  ],
  code: {
    label: '一次推理的伪代码',
    src: `# prefill：并行处理 prompt
hidden = model.embed(tokens)            # [n, d]
for layer in layers:
    q, k, v = layer.qkv(hidden)         # 多头
    attn = softmax(q @ k.T / sqrt(d)) @ v
    hidden = layer.ffn(hidden + attn)
logits = model.lm_head(hidden[:, -1])   # 最后一个 token 的分布

# decode：逐 token，KV cache 复用历史
for step in range(max_new_tokens):
    next_id = sample(logits, temperature=0.7, top_p=0.9)
    k_cache.append(...); v_cache.append(...)   # 只算新 token 的 K/V
    logits = model.step(next_id, k_cache, v_cache)`,
  },
  traps: [
    '把 token 说成「字」，忽略中英文差异。',
    '认为上下文越长越好，忽略 KV cache 成本与中间遗忘。',
    '说「RAG 能消除幻觉」。',
  ],
  links: [
    { t: 'Attention Is All You Need', y: '2017', url: 'https://arxiv.org/abs/1706.03762' },
    { t: 'Hugging Face · LLM Course', y: '2024', url: 'https://huggingface.co/learn/llm-course' },
  ],
  quiz: [
    {
      q: 'Attention 的计算复杂度是？',
      options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(1)'],
      answer: 2,
      why: '每个 token 与所有 token 计算相关性。',
    },
    {
      q: 'KV Cache 主要省的是？',
      options: ['显存', '重复计算历史 K/V', '带宽', '训练时间'],
      answer: 1,
      why: '缓存历史 K/V，decode 时只算新 token。',
    },
    {
      q: '降低幻觉最直接的手段是？',
      options: ['提高温度', 'RAG + 引用 + 工具校验', '加长 prompt', '换更大模型'],
      answer: 1,
      why: '让模型基于可核查的资料回答。',
    },
  ],
};

export const M2 = {
  id: 'rag-agent',
  track: 'L',
  num: 'L2',
  title: 'RAG 与 Agent',
  kicker: '切块 · 检索 · 工具 · 评估',
  sub: '大模型应用的工程，80% 在上下文和工具',
  scene: 'rag',
  altScenes: [{ id: 'ragflow', label: 'RAG 链路' }, { id: 'agentflow', label: 'Agent 编排' }],
  status: 'ready',
  freq: '高频',
  intuition:
    'RAG 解决「模型不知道你的数据」，Agent 解决「模型不能做事」。两者的工程难点都不是模型，而是<em>上下文预算、检索质量、工具边界、评估闭环</em>。<br><span class="ai-crosslink">AI 专题的完整图解见 <a href="https://norwinyu.github.io/ai-relearn-3d/" target="_blank" rel="noopener">AI 复习站</a>。</span>',
  numbers: [
    { v: '3', l: 'RAG：切块/检索/重排' },
    { v: 'top-k', l: '召回 5-20 条' },
    { v: 'ReAct', l: '思考-行动-观察' },
    { v: '评估', l: '召回率 + 答案质量' },
  ],
  mechanism: [
    'RAG 链路：文档切块 → embedding → 向量库 → 检索（向量 + BM25 混合）→ rerank → 拼上下文 → 生成 + 引用。',
    '切块：按语义/标题切，带重叠；块太大噪声多、太小丢上下文；表格/代码要特殊处理。',
    '检索：混合检索（向量 + 关键词）比单一向量稳，多路结果常用 RRF 按名次融合；BM25 是带词频饱和与长度归一的 TF-IDF 变体；rerank 用交叉编码器提升精度。',
    'Agent：LLM 决定调哪个工具、传什么参数；工具结果作为观察写回上下文；循环直到给出答案或超步数。',
    '工具设计：描述清晰、参数校验、超时与重试、错误也作为观察返回；危险操作要人工确认。',
    '记忆：短期用上下文，长期用摘要/向量库；上下文超限时做压缩与裁剪。',
    '评估：检索看召回率/命中率，生成看忠实度/相关性；建黄金集 + 人工抽检 + 线上反馈。',
  ],
  qa: [
    {
      q: '怎么减少 RAG 的幻觉？',
      tag: '必答',
      a: '三件事：① 检索质量——混合检索 + rerank，确保资料真的相关；② 提示约束——只根据资料回答、给引用编号、允许说「不知道」；③ 输出校验——答案里的引用要能对上原文，对不上就重试或降级。',
      follow: [
        { q: '检索不到怎么办？', a: '明确告知用户、触发澄清问题、或转人工；不要硬编。' },
        { q: '怎么评估检索？', a: '构造问题-文档对，算 Recall@k / MRR；线上看点击与追问率。' },
      ],
    },
    {
      q: 'Agent 怎么防止死循环？',
      tag: '高频',
      a: '设最大步数、总 token/时间预算；工具失败要退避并改变策略；检测重复调用同一工具同一参数；关键操作需人工确认；记录轨迹便于复盘。',
      follow: [
        { q: '工具报错怎么处理？', a: '把错误作为 Observation 写回上下文，模型才有机会换参数/换路径。' },
      ],
    },
    {
      q: '怎么评估一个 RAG/Agent 系统？',
      tag: '高频',
      a: '离线：黄金集（问题+标准答案+相关文档），看检索召回、答案忠实度、引用准确率。在线：采纳率、追问率、人工兜底率、延迟与成本。上线前做对抗测试（注入、越权、无答案）。',
      follow: [
        { q: 'LLM 当裁判靠谱吗？', a: '可以做初筛，但要和人工标注对齐、定期校准，别完全替代人。' },
      ],
    },
  ],
  code: {
    label: '最小 RAG + Agent 循环',
    src: `# RAG
chunks = split(docs, size=600, overlap=80)
index = [embed(c) for c in chunks]
hits = hybrid_search(query, index, k=12)
hits = rerank(query, hits)[:5]
ctx = "\\n\\n".join(f"[{i}] {h.text}" for i, h in enumerate(hits))
answer = llm(f"仅根据资料回答并标注引用：\\n{ctx}\\n\\nQ: {query}")

# Agent（ReAct）
messages = [system, user]
for step in range(MAX_STEPS):
    msg = llm(messages, tools=TOOLS)
    if not msg.tool_calls:
        return msg.content
    for call in msg.tool_calls:
        try:
            result = TOOLS[call.name](**call.args)
        except Exception as e:
            result = f"ERROR: {e}"          # 错误也是观察
        messages.append(tool_result(call.id, result))
raise BudgetExceeded()`,
  },
  traps: [
    '只讲「接个向量库」，讲不出切块与 rerank。',
    'Agent 不设步数/预算，死循环烧钱。',
    '不做评估，靠体感判断效果。',
  ],
  links: [
    { t: 'RAG · 原始论文', y: '2020', url: 'https://arxiv.org/abs/2005.11401' },
    { t: 'ReAct · 论文', y: '2022', url: 'https://arxiv.org/abs/2210.03629' },
  ],
  quiz: [
    {
      q: 'RAG 里 rerank 的作用是？',
      options: ['加速检索', '对召回结果重新排序提升精度', '压缩上下文', '生成 embedding'],
      answer: 1,
      why: '交叉编码器对 query-doc 对打分，精度高于向量相似度。',
    },
    {
      q: 'Agent 防死循环的关键是？',
      options: ['更大的模型', '步数/预算上限 + 重复检测', '更多工具', '更高温度'],
      answer: 1,
      why: '预算与检测能兜住失控的循环。',
    },
    {
      q: 'RAG 评估里「忠实度」指？',
      options: ['回答是否流畅', '回答是否基于检索到的资料', '检索速度', '上下文长度'],
      answer: 1,
      why: '忠实度衡量答案是否被资料支持，是幻觉的反面。',
    },
  ],
};
