/** 计算机与信息技术专业英语句子（本项目原创整理） */
export const SENTENCES_RAW = `
A compiler translates high-level source code into machine instructions that the processor can execute directly. | 编译器把高级源代码翻译成处理器可直接执行的机器指令。 | 编程基础 | 1 | compiler; instruction
Recursion solves a problem by reducing it to smaller instances of the same problem until a base case is reached. | 递归通过把问题化简为同类更小的实例来求解，直到抵达基准情形。 | 算法 | 2 | recursion; base case
Dynamic programming stores intermediate results so that overlapping subproblems are computed only once. | 动态规划保存中间结果，使重叠的子问题只被计算一次。 | 算法 | 2 | dynamic programming; memoization
A greedy algorithm repeatedly makes the locally optimal choice and never reconsiders earlier decisions. | 贪心算法反复做出局部最优选择，从不重新考虑此前的决定。 | 算法 | 2 | greedy; optimal
Binary search requires the input array to be sorted and halves the search range at each step. | 二分查找要求输入数组有序，并在每一步把搜索范围减半。 | 算法 | 1 | binary search; sorted
The time complexity of merge sort remains O(n log n) even in the worst case. | 归并排序的时间复杂度在最坏情况下仍为 O(n log n)。 | 算法 | 2 | complexity; merge sort
Memoization trades additional memory for faster execution by caching the return values of expensive function calls. | 记忆化通过缓存开销大的函数调用的返回值，用额外内存换取更快的执行。 | 算法 | 2 | memoization; cache
Refactoring improves the internal structure of code without changing its observable external behavior. | 重构改善代码的内部结构，而不改变其可观察的外部行为。 | 编程基础 | 1 | refactoring; behavior
A closure captures variables from its enclosing scope and keeps them alive after that scope has exited. | 闭包捕获其外围作用域中的变量，并在该作用域退出后仍让这些变量保持存活。 | 编程基础 | 2 | closure; scope
Unit tests should be isolated, deterministic, and fast enough to run on every commit. | 单元测试应当相互隔离、结果确定，并且快到可以在每次提交时运行。 | 测试 | 1 | unit test; deterministic
A linked list stores elements in nodes that reference the next node through pointers, allowing efficient insertions. | 链表把元素存放在节点中，节点通过指针引用下一个节点，从而支持高效插入。 | 数据结构 | 2 | linked list; pointer
A hash table maps keys to values and resolves collisions with chaining or open addressing. | 哈希表把键映射到值，并用链地址法或开放寻址法处理冲突。 | 数据结构 | 2 | hash table; collision
A balanced binary search tree keeps its height logarithmic so that lookups stay fast under frequent updates. | 平衡二叉搜索树保持高度为对数级，使频繁更新下查找依然快速。 | 数据结构 | 3 | balanced tree; height
A stack follows the last-in first-out order, while a queue processes items in first-in first-out order. | 栈遵循后进先出顺序，而队列按先进先出顺序处理元素。 | 数据结构 | 1 | stack; queue
A heap maintains the smallest or largest element at the root and supports efficient priority queue operations. | 堆把最小或最大的元素保持在根节点，并支持高效的优先队列操作。 | 数据结构 | 2 | heap; priority queue
An adjacency list represents a graph compactly by storing neighbors only for vertices that actually have edges. | 邻接表只为真正有边的顶点存储邻居，从而紧凑地表示图。 | 数据结构 | 2 | graph; adjacency list
Trie structures store strings character by character and enable fast prefix searches for autocomplete features. | 字典树逐字符存储字符串，为自动补全功能提供快速的前缀搜索。 | 数据结构 | 3 | trie; prefix
A circular buffer reuses a fixed block of memory, which is useful for streaming data and logging. | 环形缓冲区复用固定内存块，对流式数据处理和日志记录很有用。 | 数据结构 | 2 | circular buffer; streaming
Immutable data structures create new versions instead of modifying existing values, which simplifies concurrent access. | 不可变数据结构创建新版本而不是修改现有值，因而简化了并发访问。 | 数据结构 | 3 | immutable; versioning
Choosing the right data structure often matters more than micro-optimizing the loops that traverse it. | 选择合适的数据结构往往比微优化遍历它的循环更重要。 | 数据结构 | 2 | data structure; tradeoff
The operating system schedules processes on available cores and switches context when a time slice expires. | 操作系统把进程调度到可用核心上，并在时间片用完时切换上下文。 | 操作系统 | 2 | scheduler; context switch
Virtual memory lets each process believe that it owns a large contiguous address space. | 虚拟内存让每个进程以为自己拥有一大片连续的地址空间。 | 操作系统 | 2 | virtual memory; address space
A deadlock occurs when several processes each hold a resource and wait for another held by a peer. | 死锁发生在多个进程各持一种资源、又等待同伴持有的另一种资源时。 | 操作系统 | 3 | deadlock; resource
System calls provide the controlled interface through which user programs request services from the kernel. | 系统调用提供受控接口，用户程序通过它向内核请求服务。 | 操作系统 | 2 | system call; kernel
Page faults trigger the operating system to load the requested memory page from disk into physical memory. | 缺页触发操作系统把所需内存页从磁盘加载到物理内存。 | 操作系统 | 2 | page fault; paging
Threads within the same process share the heap and file descriptors but keep separate stacks. | 同一进程内的线程共享堆和文件描述符，但各自保留独立的栈。 | 操作系统 | 2 | thread; process
A mutex prevents multiple threads from entering a critical section at the same time. | 互斥锁阻止多个线程同时进入临界区。 | 操作系统 | 1 | mutex; critical section
Interrupts allow hardware devices to notify the processor that they require immediate attention. | 中断允许硬件设备通知处理器它们需要立即处理。 | 操作系统 | 2 | interrupt; hardware
File systems organize data into directories and track which blocks on disk belong to each file. | 文件系统把数据组织进目录，并记录磁盘上哪些块属于每个文件。 | 操作系统 | 1 | file system; directory
Process isolation protects programs from accidentally overwriting each other's memory regions. | 进程隔离保护程序不意外覆盖彼此的内存区域。 | 操作系统 | 2 | isolation; protection
The transmission control protocol guarantees ordered and reliable delivery of bytes across an unreliable network. | 传输控制协议在不可靠的网络上保证字节的有序可靠传输。 | 网络与安全 | 2 | TCP; reliability
A domain name system resolver translates human-readable host names into numeric IP addresses. | 域名系统解析器把便于人阅读的主机名转换为数字 IP 地址。 | 网络与安全 | 1 | DNS; resolver
Encryption protects data in transit, while authentication verifies the identity of the communicating parties. | 加密保护传输中的数据，而身份认证验证通信双方的身份。 | 网络与安全 | 2 | encryption; authentication
A firewall filters incoming and outgoing packets according to a configured set of security rules. | 防火墙依据配置的安全规则过滤进出的数据包。 | 网络与安全 | 1 | firewall; packet
Cross-site scripting attacks inject malicious scripts into pages viewed by other users. | 跨站脚本攻击把恶意脚本注入其他用户浏览的页面。 | 网络与安全 | 2 | XSS; injection
A digital certificate binds a public key to an identity and is signed by a trusted authority. | 数字证书把公钥绑定到身份上，并由受信任的机构签名。 | 网络与安全 | 2 | certificate; public key
Rate limiting helps defend an API against brute-force attempts and abusive traffic patterns. | 限流有助于保护 API 免受暴力尝试和滥用流量的攻击。 | 网络与安全 | 2 | rate limiting; abuse
Transport layer security establishes a shared secret through a handshake before any application data flows. | 传输层安全在应用数据流动之前通过握手建立共享密钥。 | 网络与安全 | 3 | TLS; handshake
Hashing passwords with a unique salt makes precomputed rainbow table attacks impractical. | 用唯一的盐值对密码做哈希，使预计算的彩虹表攻击变得不切实际。 | 网络与安全 | 2 | hashing; salt
Packet loss and jitter are common on wireless links and require careful retransmission policies. | 丢包和抖动在无线链路上很常见，需要谨慎的重传策略。 | 网络与安全 | 2 | packet loss; jitter
A relational database enforces consistency through transactions that either commit entirely or roll back. | 关系数据库通过要么全部提交、要么回滚的事务来保证一致性。 | 数据库 | 2 | transaction; consistency
Indexes speed up read queries but add write overhead because every insert must update the index. | 索引加快读取查询，但带来写入开销，因为每次插入都必须更新索引。 | 数据库 | 1 | index; overhead
Normalization reduces redundancy by organizing columns and tables according to functional dependencies. | 规范化依据函数依赖组织列和表，从而减少冗余。 | 数据库 | 2 | normalization; redundancy
A query optimizer chooses an execution plan based on statistics about table sizes and value distribution. | 查询优化器依据表大小和取值分布的统计信息选择执行计划。 | 数据库 | 3 | query optimizer; execution plan
A join combines rows from two tables whenever the values in the specified columns satisfy the condition. | 当指定列中的值满足条件时，连接操作把两张表的行组合起来。 | 数据库 | 1 | join; condition
NoSQL stores trade some consistency guarantees for horizontal scalability and flexible schemas. | NoSQL 存储以部分一致性保证换取水平扩展能力和灵活的模式。 | 数据库 | 2 | NoSQL; scalability
A write-ahead log records changes before they are applied so that recovery can replay them. | 预写日志在改动被应用前先记录它们，以便恢复时重放。 | 数据库 | 3 | WAL; recovery
Sharding distributes rows across multiple machines, which reduces the load on any single database server. | 分片把行分散到多台机器上，减轻任何单个数据库服务器的负载。 | 数据库 | 2 | sharding; partitioning
Foreign keys prevent orphaned records by requiring referenced rows to exist in the parent table. | 外键要求被引用的行存在于父表中，从而防止出现孤立记录。 | 数据库 | 1 | foreign key; constraint
Optimistic locking detects conflicts at commit time instead of blocking readers during the whole transaction. | 乐观锁在提交时检测冲突，而不是在整个事务期间阻塞读取者。 | 数据库 | 3 | optimistic locking; conflict
Supervised learning trains a model on labeled examples so that it can predict outcomes for unseen inputs. | 监督学习在有标注样本上训练模型，使其能对未见输入预测结果。 | 人工智能 | 2 | supervised learning; label
Gradient descent iteratively adjusts model parameters in the direction that reduces the loss function. | 梯度下降沿减小损失函数的方向迭代调整模型参数。 | 人工智能 | 2 | gradient descent; loss
Overfitting happens when a model memorizes training noise and performs poorly on new data. | 过拟合发生在模型记住训练噪声、在新数据上表现很差的时候。 | 人工智能 | 2 | overfitting; generalization
Regularization penalizes overly complex models and encourages simpler solutions that generalize better. | 正则化惩罚过于复杂的模型，鼓励泛化更好的简单解。 | 人工智能 | 2 | regularization; complexity
Convolutional networks share weights across spatial positions, which makes them efficient for image recognition. | 卷积网络在空间位置上共享权重，使其在图像识别中很高效。 | 人工智能 | 2 | convolution; weight sharing
Attention mechanisms let a model weigh the relevance of each input token when producing an output. | 注意力机制让模型在生成输出时权衡每个输入词元的相关性。 | 人工智能 | 3 | attention; token
Cross validation estimates how well a model will perform on data it has never seen. | 交叉验证估计模型在从未见过的数据上会有多好的表现。 | 人工智能 | 1 | cross validation; evaluation
Feature engineering transforms raw observations into representations that make the learning task easier. | 特征工程把原始观测转换为让学习任务更容易的表示。 | 人工智能 | 2 | feature engineering; representation
Precision measures how many predicted positives are correct, while recall measures how many true positives were found. | 精确率衡量预测为正的样本中正确的比例，召回率则衡量找到了多少真正例。 | 人工智能 | 3 | precision; recall
Transfer learning reuses knowledge from a related task, which reduces the amount of labeled data required. | 迁移学习复用相关任务的知识，从而减少所需的标注数据量。 | 人工智能 | 2 | transfer learning; pretraining
Continuous integration runs automated checks on every push so that integration problems surface early. | 持续集成为每次推送运行自动化检查，使集成问题尽早暴露。 | 软件工程 | 1 | CI; automation
Code review catches design flaws and knowledge gaps that automated tests alone cannot detect. | 代码评审能发现仅靠自动化测试无法察觉的设计缺陷和知识缺口。 | 软件工程 | 1 | code review; defect
A regression test confirms that a recent change has not broken previously working functionality. | 回归测试确认最近的改动没有破坏此前正常工作的功能。 | 软件工程 | 1 | regression; functionality
Test-driven development asks developers to write a failing test before implementing the corresponding behavior. | 测试驱动开发要求开发者先写一个失败的测试，再实现相应的行为。 | 软件工程 | 2 | TDD; behavior
Semantic versioning communicates the compatibility of a release through major, minor, and patch numbers. | 语义化版本通过主版本、次版本和补丁号传达发布的兼容性。 | 软件工程 | 2 | versioning; compatibility
A design pattern names a reusable solution to a problem that recurs in a particular context. | 设计模式为特定语境中反复出现的问题命名一种可复用的解决方案。 | 软件工程 | 2 | design pattern; reuse
Technical debt accumulates when shortcuts are taken now and cleanup is postponed indefinitely. | 当现在走捷径而无期限推迟清理时，技术债就会不断累积。 | 软件工程 | 2 | technical debt; refactoring
Integration tests verify that separately developed modules cooperate correctly through their documented interfaces. | 集成测试验证分别开发的模块能通过其文档化接口正确协作。 | 软件工程 | 2 | integration; interface
Refactoring before adding a feature often reduces the risk of introducing subtle defects. | 在添加功能前先重构，常能降低引入隐蔽缺陷的风险。 | 软件工程 | 1 | refactoring; risk
A pull request lets teammates discuss a proposed change before it is merged into the main branch. | 拉取请求让队友在被合并进主分支之前讨论提议的改动。 | 软件工程 | 1 | pull request; review
Containers package an application with its dependencies so that it runs consistently across environments. | 容器把应用及其依赖一起打包，使其在不同环境中一致运行。 | 云计算 | 2 | container; dependency
A load balancer distributes incoming requests across several servers to avoid overloading any single instance. | 负载均衡器把到来的请求分散到多台服务器，避免任何单实例过载。 | 云计算 | 1 | load balancer; request
Infrastructure as code lets teams version, review, and reproduce their environments from text files. | 基础设施即代码让团队用文本文件对环境进行版本管理、评审和复现。 | 云计算 | 2 | infrastructure as code; versioning
Horizontal scaling adds more machines, whereas vertical scaling increases the capacity of a single machine. | 水平扩展增加更多机器，而垂直扩展提升单台机器的容量。 | 云计算 | 2 | horizontal scaling; capacity
Monitoring collects metrics and logs so that operators can detect anomalies before users notice them. | 监控收集指标和日志，使运维人员能在用户察觉之前发现异常。 | 云计算 | 1 | monitoring; anomaly
A canary release exposes a new version to a small fraction of users before the full rollout. | 金丝雀发布在全面推广前先把新版本暴露给一小部分用户。 | 云计算 | 2 | canary release; rollout
Autoscaling adjusts the number of running instances according to current demand and configured thresholds. | 自动伸缩根据当前需求和配置的阈值调整运行实例的数量。 | 云计算 | 2 | autoscaling; threshold
Immutable servers are replaced rather than patched, which makes deployments more predictable and repeatable. | 不可变服务器是被替换而不是打补丁，这使部署更可预测、更可重复。 | 云计算 | 3 | immutable; deployment
Distributed tracing follows a single request across services and reveals where latency accumulates. | 分布式追踪跟踪单个请求穿越各服务的过程，揭示延迟在何处累积。 | 云计算 | 3 | tracing; latency
Secrets management keeps credentials out of source code and rotates them on a regular schedule. | 密钥管理把凭证排除在源代码之外，并按固定周期轮换它们。 | 云计算 | 2 | secret management; rotation
Could you walk us through the trade-offs you considered before choosing this architecture? | 你能带我们过一遍你在选择这个架构前考虑的权衡吗？ | 会议沟通 | 1 | trade-off; architecture
I would like to clarify the requirement before we commit to an implementation timeline. | 在我们确定实施时间表之前，我想先澄清这项需求。 | 会议沟通 | 1 | requirement; timeline
Let us park this discussion and revisit it once the performance benchmark results are available. | 我们先搁置这个讨论，等性能基准结果出来后再回来处理。 | 会议沟通 | 2 | benchmark; revisit
The proposal has a clear owner, a measurable goal, and a deadline everyone has agreed on. | 该提案有明确的负责人、可度量的目标，以及大家都同意的截止日期。 | 会议沟通 | 1 | owner; deadline
I am not sure that I follow, so could you restate the risk in one sentence? | 我不太确定是否理解了，你能用一句话重述这个风险吗？ | 会议沟通 | 1 | clarify; risk
We should record the decision and its rationale so that future teammates understand why we chose it. | 我们应当记录决定及其理由，让未来的同事了解我们为何这样选择。 | 会议沟通 | 1 | decision; rationale
Before we estimate, let us break the feature into smaller tasks with clear acceptance criteria. | 在估算之前，我们把功能拆成具有明确验收标准的小任务吧。 | 会议沟通 | 2 | estimate; acceptance criteria
My main concern is that the migration plan underestimates the downtime our customers would experience. | 我主要的担忧是迁移计划低估了客户将会经历的服务中断时间。 | 会议沟通 | 2 | migration; downtime
Can we schedule a follow-up to review the prototype once the design review is finished? | 我们能在设计评审结束后安排一次后续会议来评审原型吗？ | 会议沟通 | 1 | follow-up; prototype
The team agreed to defer the optional feature and focus on stabilizing the core workflow first. | 团队同意推迟可选功能，先专注于稳定核心工作流。 | 会议沟通 | 2 | scope; stability
When a function grows too long, extracting smaller helpers usually improves readability and testability. | 当一个函数变得过长时，抽取更小的辅助函数通常能提升可读性和可测试性。 | 编程基础 | 2 | refactoring; readability
Understanding the difference between value and reference semantics prevents many surprising bugs. | 理解值语义与引用语义的区别可以避免许多令人意外的缺陷。 | 编程基础 | 3 | semantics; reference
An algorithm's worst-case bound matters when inputs may be adversarial rather than random. | 当输入可能是对抗性的而非随机的时候，算法的最坏情况界很重要。 | 算法 | 3 | worst case; complexity
Profiling shows where a program actually spends its time, which is often not where developers expect. | 性能剖析显示程序真正把时间花在哪里，而这往往并非开发者所预料的地方。 | 算法 | 2 | profiling; performance
Tail recursion can be optimized into a loop, which avoids unnecessary growth of the call stack. | 尾递归可以被优化成循环，从而避免调用栈不必要的增长。 | 算法 | 3 | tail recursion; call stack
Bit manipulation solves many low-level problems efficiently by operating directly on integer representations. | 位运算直接作用于整数表示，能高效解决许多底层问题。 | 算法 | 2 | bitwise; representation
Amortized analysis explains why occasional expensive operations still yield good average performance. | 摊还分析解释了为何偶发的昂贵操作仍能带来良好的平均性能。 | 数据结构 | 3 | amortized; analysis
Sparse matrices save memory by storing only nonzero entries together with their coordinates. | 稀疏矩阵只存储非零元素及其坐标，从而节省内存。 | 数据结构 | 2 | sparse matrix; memory
A bloom filter answers membership queries quickly but may occasionally report false positives. | 布隆过滤器能快速回答成员查询，但偶尔会报告误判为正。 | 数据结构 | 3 | bloom filter; false positive
Union-find tracks disjoint sets and answers connectivity questions in nearly constant time. | 并查集维护互不相交的集合，并以近似常数时间回答连通性问题。 | 数据结构 | 3 | union-find; connectivity
Memory-mapped files let a program access disk contents through ordinary load and store instructions. | 内存映射文件让程序通过普通的加载和存储指令访问磁盘内容。 | 操作系统 | 2 | memory mapping; instruction
Preemptive scheduling interrupts a running task so that a higher-priority task can use the processor. | 抢占式调度中断正在运行的任务，让优先级更高的任务使用处理器。 | 操作系统 | 2 | preemption; priority
Zombie processes linger in the process table until their parent collects the exit status. | 僵尸进程会一直留在进程表中，直到父进程回收其退出状态。 | 操作系统 | 2 | zombie; process table
A content delivery network caches static assets at edge locations close to end users. | 内容分发网络把静态资源缓存在靠近终端用户的边缘节点。 | 网络与安全 | 1 | CDN; edge caching
Round-trip latency depends on physical distance as well as on congestion along the path. | 往返延迟既取决于物理距离，也取决于路径上的拥塞。 | 网络与安全 | 2 | latency; congestion
Message queues decouple producers from consumers and absorb temporary spikes in traffic. | 消息队列把生产者与消费者解耦，并吸收流量的暂时峰值。 | 网络与安全 | 2 | message queue; decoupling
Transactions follow the ACID properties so that failures never leave data in a half-written state. | 事务遵循 ACID 特性，使故障永远不会让数据停留在半写状态。 | 数据库 | 2 | ACID; transaction
Read replicas offload reporting queries from the primary node and improve overall throughput. | 只读副本把报表查询从主节点分担出去，并提升整体吞吐量。 | 数据库 | 2 | replica; throughput
Materialized views precompute expensive aggregations and refresh them on a defined schedule. | 物化视图预先计算昂贵的聚合，并按既定计划刷新它们。 | 数据库 | 3 | materialized view; aggregation
Data leakage during training produces unrealistically high scores that collapse in production. | 训练期间的数据泄漏会产生不切实际的高分，而这些分数在生产中会崩塌。 | 人工智能 | 2 | data leakage; production
Few-shot prompting supplies a handful of examples so the model can imitate the desired format. | 少样本提示提供少量示例，使模型能够模仿期望的格式。 | 人工智能 | 2 | prompting; example
Evaluation datasets should be kept separate from training data to measure true generalization. | 评估数据集应与训练数据分开保存，以衡量真正的泛化能力。 | 人工智能 | 1 | evaluation; generalization
Hyperparameter tuning searches over learning rates and regularization strengths to improve validation accuracy. | 超参数调优在学习率和正则化强度上搜索，以提升验证准确率。 | 人工智能 | 3 | hyperparameter; validation
Feature flags let teams release code without immediately exposing it to all users. | 功能开关让团队发布代码而不必立即对全部用户开放。 | 软件工程 | 1 | feature flag; rollout
A postmortem documents what happened during an incident and which safeguards should change. | 事后复盘记录事件期间发生了什么，以及哪些防护措施应当改变。 | 软件工程 | 2 | postmortem; incident
Writing a clear commit message helps reviewers understand the intent behind each change. | 写好清晰的提交信息有助于评审者理解每项改动背后的意图。 | 软件工程 | 1 | commit; intent
Pair programming spreads knowledge across the team and catches mistakes while they are still cheap. | 结对编程在团队中传播知识，并在错误的代价尚低时将其发现。 | 软件工程 | 2 | pair programming; knowledge
Rolling deployments replace instances gradually so that the service stays available throughout the update. | 滚动部署逐步替换实例，使服务在整个更新期间保持可用。 | 云计算 | 2 | rolling deployment; availability
Alert fatigue sets in when thresholds are tuned too tightly and notifications become noise. | 当阈值设置得过紧、通知沦为噪声时，告警疲劳就会出现。 | 云计算 | 2 | alerting; threshold
Backups must be tested through actual restores, not merely counted as files on disk. | 备份必须通过实际恢复来检验，而不仅仅是作为磁盘上的文件来计数。 | 云计算 | 2 | backup; restore
`
