export const CS_WORDS_RAW = `
array	əˈreɪ	n.	数组；阵列	sparse array; array index	We store the students in a fixed size array.	我们把学生数据存放在一个固定大小的数组中。
linked list	lɪŋkt lɪst	n.	链表	singly linked list; doubly linked list	A linked list allows fast insertion and deletion.	链表支持快速的插入和删除操作。
stack	stæk	n.	栈；堆栈	call stack; stack overflow	The function pushes a new frame onto the stack.	该函数将一个新的栈帧压入栈中。
queue	kjuː	n.	队列	message queue; priority queue	The printer reads jobs from a queue in order.	打印机按顺序从队列中读取任务。
deque	dek	n.	双端队列	push to the front of the deque	You can add elements to either end of a deque.	你可以在双端队列的任意一端添加元素。
heap	hiːp	n.	堆；堆内存	min heap; max heap	The smallest element is always at the root of a min heap.	最小堆的根节点始终是最小元素。
tree	triː	n.	树；树形结构	syntax tree; tree traversal	Each node in the tree holds a pointer to its children.	树中的每个节点都保存指向其子节点的指针。
binary tree	ˈbaɪnəri triː	n.	二叉树	full binary tree; binary tree traversal	A binary tree node has at most two children.	二叉树节点最多有两个子节点。
binary search tree	ˈbaɪnəri sɜːrtʃ triː	n.	二叉搜索树	balanced binary search tree	In a binary search tree, the left subtree holds smaller keys.	在二叉搜索树中，左子树存放较小的键。
trie	traɪ	n.	字典树；前缀树	insert a word into the trie	A trie stores strings by sharing their common prefixes.	字典树通过共享公共前缀来存储字符串。
graph	ɡræf	n.	图；图形	directed graph; weighted graph	We model the city roads as a weighted graph.	我们将城市道路建模为加权图。
hash table	hæʃ ˈteɪbl	n.	哈希表	hash table lookup	The hash table returns the value in constant time.	哈希表以常数时间返回对应的值。
hash function	hæʃ ˈfʌŋkʃn	n.	哈希函数	cryptographic hash function	A good hash function distributes keys evenly across buckets.	好的哈希函数将键均匀分布到各个桶中。
collision	kəˈlɪʒn	n.	冲突；碰撞	hash collision; handle a collision	The table uses chaining to resolve a hash collision.	该表使用链地址法来解决哈希冲突。
priority queue	praɪˈɔːrəti kjuː	n.	优先队列	pop from the priority queue	Dijkstra's algorithm relies on a fast priority queue.	Dijkstra 算法依赖一个高效的优先队列。
segment tree	ˈseɡmənt triː	n.	线段树	build a segment tree	A segment tree answers range queries in logarithmic time.	线段树以对数时间回答区间查询。
adjacency list	əˈdʒeɪsnsi lɪst	n.	邻接表	represent a graph with an adjacency list	Sparse graphs are usually stored as an adjacency list.	稀疏图通常用邻接表存储。
adjacency matrix	əˈdʒeɪsnsi ˈmeɪtrɪks	n.	邻接矩阵	store the graph as an adjacency matrix	An adjacency matrix uses a two-dimensional array of booleans.	邻接矩阵使用一个二维布尔数组表示。
red-black tree	red blæk triː	n.	红黑树	insert into a red-black tree	A red-black tree keeps the tree height logarithmic after updates.	红黑树在更新后保持树高为对数级别。
B-tree	ˈbiː triː	n.	B 树	B-tree index; B-tree node	Databases often store indexes in a B-tree structure.	数据库通常以 B 树结构存储索引。
skip list	skɪp lɪst	n.	跳表	search in a skip list	A skip list provides fast search without complex rebalancing.	跳表无需复杂的再平衡即可提供快速查找。
union-find	ˈjuːniən faɪnd	n.	并查集	union-find with path compression	Kruskal's algorithm uses union-find to detect cycles.	Kruskal 算法使用并查集检测环。
circular buffer	ˈsɜːrkjələr ˈbʌfər	n.	环形缓冲区	overwrite a circular buffer	A circular buffer reuses space once it reaches the end.	环形缓冲区到达末尾后会重新利用空间。
sparse matrix	spɑːrs ˈmeɪtrɪks	n.	稀疏矩阵	sparse matrix storage	A sparse matrix stores only its nonzero entries.	稀疏矩阵只存储非零元素。
directed graph	dəˈrektɪd ɡræf	n.	有向图	directed acyclic graph	A directed graph has edges with a fixed direction.	有向图的边具有固定方向。
compile	kəmˈpaɪl	v.	编译；汇编	compile the source code; compile-time error	The compiler will compile the module into bytecode.	编译器会将该模块编译为字节码。
compiler	kəmˈpaɪlər	n.	编译器	optimizing compiler	A compiler translates source code into machine instructions.	编译器将源代码转换为机器指令。
interpreter	ɪnˈtɜːrprɪtər	n.	解释器	Python interpreter	An interpreter executes the program line by line.	解释器逐行执行程序。
syntax	ˈsɪntæks	n.	语法；句法	syntax error; syntax highlighting	A syntax error prevents the program from running.	语法错误会导致程序无法运行。
variable	ˈveriəbl	n.	变量	local variable; global variable	You must declare the variable before using it.	使用该变量之前必须先声明它。
constant	ˈkɑːnstənt	n.	常量；常数	define a constant	You cannot reassign a constant after its definition.	常量一经定义就不能被重新赋值。
function	ˈfʌŋkʃn	n.	函数；功能	callback function; pure function	The function returns the sum of two numbers.	该函数返回两个数之和。
parameter	prəˈræmɪtər	n.	参数；形参	default parameter	The function takes an optional parameter for the timeout.	该函数接受一个可选的超时参数。
argument	ˈɑːrɡjumənt	n.	实参；参数	pass an argument	We passed the file path as the first argument.	我们将文件路径作为第一个实参传入。
recursion	rɪˈkɜːrʒn	n.	递归	tail recursion	Recursion solves the problem by calling itself on smaller inputs.	递归通过在小规模输入上调用自身来解决问题。
iteration	ˌɪtəˈreɪʃn	n.	迭代；循环	loop iteration	Each iteration processes one element of the list.	每次迭代处理列表中的一个元素。
loop	luːp	n.	循环；回路	infinite loop; for loop	The loop stops when the counter reaches ten.	当计数器达到十时循环停止。
pointer	ˈpɔɪntər	n.	指针	null pointer; function pointer	A null pointer does not refer to any valid object.	空指针不指向任何有效对象。
reference	ˈrefrəns	n.	引用；参考	pass by reference	The function modifies the object through a reference.	该函数通过引用修改对象。
object	ˈɑːbdʒekt	n.	对象	object-oriented; object reference	Each object exposes methods to access its internal state.	每个对象都提供方法来访问其内部状态。
class	klæs	n.	类；类别	base class; derived class	The class defines the fields and methods of an entity.	类定义了一个实体的字段和方法。
inheritance	ɪnˈherɪtəns	n.	继承	multiple inheritance	Inheritance lets a subclass reuse the behavior of its parent.	继承让子类复用父类的行为。
polymorphism	ˌpɑːliˈmɔːrfɪzəm	n.	多态	subtype polymorphism	Polymorphism lets one interface serve several concrete types.	多态让一个接口服务多种具体类型。
encapsulation	ɪnˌkæpsjuˈleɪʃn	n.	封装	data encapsulation	Encapsulation hides internal details behind a public interface.	封装把内部细节隐藏在公开接口之后。
interface	ˈɪntərfeɪs	n.	接口；界面	application programming interface; user interface	The interface declares methods without providing implementations.	接口声明方法但不提供实现。
generic	dʒəˈnerɪk	adj.	泛型的；通用的	generic type; generic function	A generic class works with any specified element type.	泛型类可适用于任意指定的元素类型。
closure	ˈkloʊʒər	n.	闭包	function closure	A closure captures variables from its surrounding scope.	闭包捕获其外围作用域中的变量。
lambda	ˈlæmdə	n.	匿名函数；lambda 表达式	lambda expression	We sort the list using a lambda comparator.	我们使用一个 lambda 比较器对列表排序。
exception	ɪkˈsepʃn	n.	异常	throw an exception; catch an exception	The program throws an exception when the file is missing.	当文件缺失时程序会抛出异常。
debugging	ˌdiːˈbʌɡɪŋ	n.	调试；排错	debugging session	Debugging reveals why the test keeps failing.	调试揭示了测试持续失败的原因。
breakpoint	ˈbreɪkpɔɪnt	n.	断点	set a breakpoint	We set a breakpoint at the start of the loop.	我们在循环开始处设置了一个断点。
refactor	ˌriːˈfæktər	v.	重构	refactor the legacy code	We refactored the module to reduce duplication.	我们重构了该模块以减少重复。
unit test	ˈjuːnɪt test	n.	单元测试	write a unit test	Every unit test verifies one small piece of behavior.	每个单元测试只验证一小块行为。
assertion	əˈsɜːrʃn	n.	断言	static assertion	The assertion fails when the input is negative.	当输入为负数时断言失败。
dependency	ɪˈpendənsi	n.	依赖；依赖项	circular dependency; external dependency	The project lists each dependency in the manifest file.	该项目在清单文件中列出每个依赖项。
library	ˈlaɪbreri	n.	库；函数库	standard library	The library provides utilities for parsing JSON data.	该库提供解析 JSON 数据的工具。
framework	frəˈmɜːrk	n.	框架	web framework	The framework handles routing and request parsing for you.	该框架为你处理路由和请求解析。
runtime	ˈrʌntaɪm	n.	运行时；运行环境	runtime error	Runtime errors appear only after the program starts.	运行时错误只在程序启动后才出现。
garbage collection	ˈɡɑːrbɪdʒ kəˈlekʃn	n.	垃圾回收	garbage collection cycle	Garbage collection frees memory that is no longer reachable.	垃圾回收释放不再可达的内存。
memory leak	ˈmeməri liːk	n.	内存泄漏	fix a memory leak	A memory leak slowly consumes all available memory.	内存泄漏会慢慢耗尽所有可用内存。
stack overflow	stæk ˈoʊvərfloʊ	n.	栈溢出	trigger a stack overflow	Infinite recursion usually causes a stack overflow.	无限递归通常会导致栈溢出。
buffer overflow	ˈbʌfər ˈoʊvərfloʊ	n.	缓冲区溢出	prevent a buffer overflow	A buffer overflow can crash the process or expose data.	缓冲区溢出可能导致进程崩溃或数据泄露。
concurrency	kənˈkɜːrənsi	n.	并发；并发性	concurrency control; high concurrency	Concurrency lets several tasks make progress at once.	并发让多个任务同时取得进展。
thread	θred	n.	线程	main thread; worker thread	Each thread has its own call stack.	每个线程都有自己的调用栈。
deadlock	ˈdedlɑːk	n.	死锁	avoid deadlock	Two threads waiting for each other create a deadlock.	两个互相等待的线程形成了死锁。
mutex	ˈmjuːteks	n.	互斥锁	acquire a mutex	A mutex ensures only one thread enters the section.	互斥锁确保只有一个线程进入该区段。
async	eɪˈsɪŋk	adj.	异步的	async function	An async function returns a promise immediately.	异步函数会立即返回一个 Promise 对象。
callback	ˈkɔːlbæk	n.	回调；回调函数	register a callback	The library calls your callback when the download finishes.	下载完成后该库会调用你的回调函数。
promise	ˈprɑːmɪs	n.	Promise 对象；承诺	await a promise	A promise represents a value that may arrive later.	Promise 表示一个可能稍后才到达的值。
event loop	ɪˈvent luːp	n.	事件循环	block the event loop	The event loop processes queued callbacks one at a time.	事件循环一次处理一个已排队的回调。
algorithm	ˈælɡərɪðəm	n.	算法；计算步骤	sorting algorithm; search algorithm	The algorithm sorts the list in linear time.	该算法以线性时间对列表排序。
complexity	kəmˈpleksəti	n.	复杂度	time complexity; space complexity	We analyze the complexity of the algorithm before optimizing it.	我们在优化之前先分析该算法的复杂度。
time complexity	taɪm kəmˈpleksəti	n.	时间复杂度	linear time complexity	A binary search has logarithmic time complexity.	二分查找具有对数时间复杂度。
space complexity	speɪs kəmˈpleksəti	n.	空间复杂度	reduce space complexity	Merge sort needs extra memory, which raises its space complexity.	归并排序需要额外内存，这增加了其空间复杂度。
big O notation	bɪɡ oʊ noʊˈteɪʃn	n.	大 O 表示法	analyze with big O notation	Big O notation describes how runtime grows with input size.	大 O 表示法描述了运行时间如何随输入规模增长。
sorting	ˈsɔːrtɪŋ	n.	排序	sorting algorithm; sorting network	Sorting arranges the records in ascending key order.	排序按键的升序排列记录。
quicksort	ˈkwɪksɔːrt	n.	快速排序	implement quicksort	Quicksort partitions the array around a chosen pivot.	快速排序围绕选定的基准对数组进行划分。
merge sort	mɜːrdʒ sɔːrt	n.	归并排序	stable merge sort	Merge sort splits the array and then merges sorted halves.	归并排序拆分数组，然后合并有序的两半。
binary search	ˈbaɪnəri sɜːrtʃ	n.	二分查找	binary search on a sorted array	Binary search halves the search range at every step.	二分查找在每一步都将搜索范围减半。
dynamic programming	daɪˈnæmɪk ˈproʊɡræmɪŋ	n.	动态规划	dynamic programming table	Dynamic programming avoids recomputation by storing intermediate results.	动态规划通过保存中间结果避免重复计算。
greedy algorithm	ˈɡriːdi ˈælɡərɪðəm	n.	贪心算法	greedy algorithm for scheduling	A greedy algorithm picks the best local option at each step.	贪心算法在每一步选择局部最优的选项。
backtracking	ˈbæktrækɪŋ	n.	回溯；回溯法	backtracking search	Backtracking abandons a partial solution once it becomes invalid.	回溯法在部分解失效时将其放弃。
divide and conquer	dɪˈvaɪd ənd ˈkɑːŋkər	n.	分治；分治法	divide and conquer strategy	Divide and conquer splits a problem into independent subproblems.	分治法将一个问题拆分为相互独立的子问题。
traversal	trəˈvɜːrsl	n.	遍历；周游	tree traversal; graph traversal	An in-order traversal visits the nodes in sorted order.	中序遍历按有序顺序访问节点。
breadth-first search	bredθ fɜːrst sɜːrtʃ	n.	广度优先搜索	breadth-first search on a graph	Breadth-first search explores all neighbors before going deeper.	广度优先搜索在深入之前先探索所有邻居。
depth-first search	depth fɜːrst sɜːrtʃ	n.	深度优先搜索	recursive depth-first search	Depth-first search uses a stack to track the frontier.	深度优先搜索使用栈来跟踪待访问节点。
shortest path	ˈʃɔːrtɪst pæθ	n.	最短路径	shortest path algorithm; single-source shortest path	The shortest path between two cities may cross several hubs.	两座城市之间的最短路径可能经过多个枢纽。
minimum spanning tree	ˈmɪnɪməm ˈspænɪŋ triː	n.	最小生成树	build a minimum spanning tree	Prim's algorithm builds a minimum spanning tree edge by edge.	Prim 算法逐个边地构造最小生成树。
topological sort	ˌtɑːpəˈlɑːdʒɪkl sɔːrt	n.	拓扑排序	topological sort of a dependency graph	Topological sort orders tasks so that dependencies come first.	拓扑排序对任务排序，使依赖项排在前面。
heuristic	hjuˈrɪstɪk	n.	启发式；启发式方法	admissible heuristic	A good heuristic helps the search find a solution faster.	好的启发式方法帮助搜索更快找到解。
brute force	bruːt fɔːrs	n.	暴力法；穷举法	brute force search	Brute force tries every candidate and keeps the best.	暴力法尝试每个候选并保留最好的一个。
memoization	ˌmeməɪˈzeɪʃn	n.	记忆化	memoization table	Memoization caches function results to avoid repeated work.	记忆化缓存函数结果以避免重复计算。
hashing	ˈhæʃɪŋ	n.	哈希；散列	consistent hashing	Hashing maps arbitrary keys to a fixed set of buckets.	哈希将任意键映射到一组固定的桶。
randomized algorithm	ˈrændəmaɪzd ˈælɡərɪðəm	n.	随机化算法	randomized algorithm with high probability	The randomized algorithm finishes quickly with high probability.	该随机化算法以高概率快速完成。
approximation algorithm	əˌprɑːksɪˈmeɪʃn ˈælɡərɪðəm	n.	近似算法	approximation algorithm with a guarantee	An approximation algorithm returns a near-optimal answer efficiently.	近似算法以高效方式返回接近最优的答案。
protocol	ˈproʊtəkɔːl	n.	协议	communication protocol; network protocol	Both machines must agree on the same protocol.	两台机器必须就同一协议达成一致。
packet	ˈpækɪt	n.	数据包；分组	packet loss; data packet	The router forwards each packet to the next hop.	路由器将每个数据包转发到下一跳。
bandwidth	ˈbændwɪdθ	n.	带宽	network bandwidth; high bandwidth	Streaming video needs more bandwidth than sending text.	流式视频比发送文本需要更多带宽。
latency	ˈleɪtnsi	n.	延迟；时延	network latency; low latency	High latency makes real-time chat feel sluggish.	高延迟让实时聊天显得迟钝。
throughput	ˈθruːpʊt	n.	吞吐量	high throughput	The server's throughput dropped when the traffic spiked.	流量激增时服务器的吞吐量下降了。
socket	ˈsɑːkɪt	n.	套接字	socket connection	The client opens a socket to the remote host.	客户端向远程主机打开一个套接字。
TCP	ˌtiː siː ˈpiː	n.	传输控制协议	TCP connection	TCP guarantees that bytes arrive in the correct order.	TCP 保证字节按正确顺序到达。
UDP	ˌjuː diː ˈpiː	n.	用户数据报协议	UDP packet	UDP trades reliability for lower latency.	UDP 以可靠性换取更低的延迟。
IP address	ˌaɪ ˈpiː əˈdres	n.	IP 地址	static IP address; IPv4 address	Every host on the network has a unique IP address.	网络上的每台主机都有唯一的 IP 地址。
subnet	ˈsʌbnet	n.	子网	subnet mask	The office network is split into several smaller subnets.	办公网络被划分为若干更小的子网。
DNS	ˌdiː en ˈes	n.	域名系统	DNS lookup	DNS translates a domain name into an IP address.	DNS 将域名转换为 IP 地址。
HTTP	ˌeɪtʃ tiː tiː ˈpiː	n.	超文本传输协议	HTTP request; HTTP status code	HTTP defines how browsers and servers exchange messages.	HTTP 定义了浏览器与服务器交换消息的方式。
HTTPS	ˌeɪtʃ tiː tiː piː ˈes	n.	安全超文本传输协议	HTTPS certificate; HTTPS connection	HTTPS encrypts traffic between the browser and the server.	HTTPS 加密浏览器与服务器之间的流量。
request	rɪˈkwest	n.	请求	HTTP request; send a request	The client sends a request and waits for a reply.	客户端发送一个请求并等待回复。
response	rɪˈspɑːns	n.	响应；应答	server response; error response	The server returns a JSON response within milliseconds.	服务器在毫秒内返回一个 JSON 响应。
header	ˈhedər	n.	首部；报文头	HTTP header; request header	The header carries metadata such as the content type.	首部携带诸如内容类型之类的元数据。
payload	ˈpeɪloʊd	n.	有效载荷；负载	request payload	The payload contains the user data in JSON format.	负载以 JSON 格式包含用户数据。
firewall	ˈfaɪərwɔːl	n.	防火墙	configure a firewall	A firewall blocks unauthorized traffic on the network.	防火墙阻止网络上的未授权流量。
proxy	ˈprɑːksi	n.	代理；代理服务器	reverse proxy; forward proxy	The proxy caches responses and hides the origin server.	代理缓存响应并隐藏源服务器。
load balancing	loʊd ˈbælənsɪŋ	n.	负载均衡	load balancing algorithm	Load balancing spreads incoming traffic across several servers.	负载均衡将传入流量分配到多台服务器。
routing	ˈruːtɪŋ	n.	路由	packet routing; dynamic routing	Routing decides which path a packet should take.	路由决定数据包应该走哪条路径。
handshake	ˈhændʃeɪk	n.	握手	TCP handshake	A TCP handshake establishes a connection before any data flows.	TCP 握手在数据传输之前建立连接。
encryption	ɪnˈkrɪpʃn	n.	加密	symmetric encryption; public key encryption	Encryption keeps the message unreadable to anyone without the key.	加密使没有密钥的人无法读懂该消息。
decryption	diːˈkrɪpʃn	n.	解密	decryption key	Decryption restores the original text from the ciphertext.	解密从密文恢复出原始文本。
certificate	sərˈtɪfɪkət	n.	证书	digital certificate; SSL certificate	The browser checks the server certificate before connecting.	浏览器在连接前会检查服务器证书。
API	ˌeɪ piː ˈaɪ	n.	应用程序编程接口	API endpoint; REST API	The API accepts a user ID and returns the profile.	该 API 接受用户 ID 并返回个人资料。
endpoint	ˈendpɔɪnt	n.	端点；接口端点	API endpoint	Each endpoint handles one kind of resource request.	每个端点处理一种资源请求。
webhook	ˈwebhʊk	n.	网络钩子	register a webhook	A webhook pushes events to your server in real time.	网络钩子将事件实时推送到你的服务器。
database	ˈdeɪtəbeɪs	n.	数据库	relational database; database schema	The database stores millions of customer records.	该数据库存储数百万条客户记录。
schema	ˈskiːmə	n.	模式；架构	database schema; JSON schema	The schema defines the tables and their columns.	模式定义了各个表及其列。
table	ˈteɪbl	n.	表；数据表	create a table; table name	Each table holds rows of related records.	每个表存放相关的记录行。
row	roʊ	n.	行；数据行	table row	Each row represents one complete record.	每一行代表一条完整记录。
column	ˈkɑːləm	n.	列；字段	column name; column type	The column stores a timestamp for each event.	该列存储每个事件的时间戳。
primary key	ˈpraɪmeri kiː	n.	主键	define a primary key	The primary key uniquely identifies each row in the table.	主键唯一标识表中的每一行。
foreign key	ˈfɔːrən kiː	n.	外键	foreign key constraint	A foreign key links a row to the parent table.	外键将一行链接到父表。
index	ˈɪndeks	n.	索引	create an index; unique index	The index speeds up lookups on the email column.	该索引加快了按邮箱列的查找。
query	ˈkwɪri	n.	查询；询问	run a query; slow query	The query returns all orders placed last week.	该查询返回上周下的所有订单。
transaction	trænˈzækʃn	n.	事务；交易	atomic transaction; begin a transaction	The transaction either commits fully or rolls back entirely.	事务要么全部提交，要么全部回滚。
commit	kəˈmɪt	v.	提交；提交事务	commit the transaction	We commit the transaction only after every check passes.	只有在所有检查通过后我们才提交事务。
rollback	ˈroʊlbæk	n.	回滚	perform a rollback	A rollback undoes every change made by the failed transaction.	回滚撤销失败事务所做的所有更改。
normalization	ˌnɔːrmələˈzeɪʃn	n.	规范化；范式化	database normalization	Normalization removes redundant data by splitting tables.	规范化通过拆分表来消除冗余数据。
join	dʒɔɪn	n.	连接；联表查询	inner join; outer join	The join combines rows from two related tables.	连接操作将两个相关表中的行组合起来。
aggregation	ˌæɡrɪˈɡeɪʃn	n.	聚合；汇总	data aggregation	Aggregation groups records and computes summary values.	聚合对记录分组并计算汇总值。
SQL	ˌes kjuː ˈel	n.	结构化查询语言	SQL query; SQL statement	SQL lets you query and modify relational data.	SQL 让你查询和修改关系型数据。
NoSQL	ˌnoʊ ˈes kjuː ˈel	n.	非关系型数据库	NoSQL database	NoSQL databases trade strict schemas for flexible scaling.	NoSQL 数据库以严格模式换取灵活的扩展性。
replication	ˌreplɪˈkeɪʃn	n.	复制；副本同步	database replication; master-slave replication	Replication keeps a backup copy on another server.	复制在另一台服务器上保留一份备份。
sharding	ˈʃɑːrdɪŋ	n.	分片	horizontal sharding	Sharding splits a large table across multiple machines.	分片将一张大表拆分到多台机器上。
isolation level	ˌaɪsəˈleɪʃn ˈlevl	n.	隔离级别	transaction isolation level	A higher isolation level prevents more concurrency anomalies.	更高的隔离级别能防止更多并发异常。
lock	lɑːk	n.	锁；锁定	acquire a lock; table lock	The writer holds a lock until the transaction ends.	写者持有锁直到事务结束。
data warehouse	ˈdeɪtə ˈwerhaʊs	n.	数据仓库	data warehouse query	The data warehouse collects data from many source systems.	数据仓库从许多源系统收集数据。
cache	kæʃ	n.	缓存；高速缓存	cache hit; cache miss	A cache stores recently used data for faster access.	缓存存放最近使用的数据以便更快访问。
key-value store	kiː ˈvæljuː stɔːr	n.	键值存储	distributed key-value store	A key-value store maps each key to a single value.	键值存储将每个键映射到单个值。
stored procedure	stɔːrd prəˈsiːdʒər	n.	存储过程	call a stored procedure	The stored procedure validates and inserts the order.	该存储过程校验并插入订单。
operating system	ˈɑːpəreɪtɪŋ ˈsɪstəm	n.	操作系统	operating system kernel	The operating system manages memory and schedules processes.	操作系统管理内存并调度进程。
process	ˈprɑːses	n.	进程；处理过程	child process; process ID	Each process has its own isolated address space.	每个进程都有自己独立的地址空间。
kernel	ˈkɜːrnl	n.	内核	operating system kernel	The kernel controls access to hardware devices.	内核控制对硬件设备的访问。
virtual memory	ˈvɜːrtʃuəl ˈmeməri	n.	虚拟内存	virtual memory address	Virtual memory lets programs use more space than physical RAM.	虚拟内存使程序能使用比物理内存更大的空间。
paging	ˈpeɪdʒɪŋ	n.	分页	memory paging	Paging moves inactive pages from memory to disk.	分页将不活跃的页从内存移到磁盘。
scheduling	ˈskedʒuːlɪŋ	n.	调度；调度算法	task scheduling; process scheduling	Scheduling decides which process runs next on the CPU.	调度决定哪个进程接下来在 CPU 上运行。
file system	faɪl ˈsɪstəm	n.	文件系统	distributed file system	The file system organizes data into directories and files.	文件系统将数据组织为目录和文件。
shell	ʃel	n.	命令行解释器；壳层	command shell; shell script	The shell passes your command to the operating system.	命令行解释器将你的命令传递给操作系统。
container	kənˈteɪnər	n.	容器	container image; container orchestration	A container packages an application with its dependencies.	容器将应用与其依赖打包在一起。
machine learning	məˈʃiːn ˈlɜːrnɪŋ	n.	机器学习	machine learning model	Machine learning finds patterns in data without explicit rules.	机器学习在没有显式规则的情况下从数据中发现模式。
supervised learning	ˈsuːpərvaɪzd ˈlɜːrnɪŋ	n.	监督学习	supervised learning task	Supervised learning trains on labeled examples to predict targets.	监督学习在带标签的样本上训练以预测目标。
unsupervised learning	ˌʌnsuːpərvaɪzd ˈlɜːrnɪŋ	n.	无监督学习	unsupervised learning algorithm	Unsupervised learning groups data without any labels.	无监督学习在没有任何标签的情况下对数据分组。
reinforcement learning	ˌriːɪnˈfɔːrsmənt ˈlɜːrnɪŋ	n.	强化学习	reinforcement learning agent	Reinforcement learning improves a policy through trial and reward.	强化学习通过试错和奖励来改进策略。
dataset	ˈdeɪtəset	n.	数据集	training dataset; test dataset	The dataset contains a thousand labeled images.	该数据集包含一千张带标签的图像。
feature	ˈfiːtʃər	n.	特征；特性	input feature; feature extraction	Each feature describes one measurable property of the data.	每个特征描述数据的一个可度量属性。
label	ˈleɪbl	n.	标签；标注	ground truth label	The label tells the model the correct class.	标签告诉模型正确的类别。
training	ˈtreɪnɪŋ	n.	训练	training set; training loop	Training updates the weights to reduce the loss.	训练更新权重以降低损失。
validation	ˌvælɪˈdeɪʃn	n.	验证；校验	validation set; cross-validation	The validation set estimates how well the model generalizes.	验证集估计模型的泛化效果。
overfitting	ˌoʊvərˈfɪtɪŋ	n.	过拟合	reduce overfitting	An overfitted model memorizes noise instead of learning patterns.	过拟合的模型记住的是噪声而非模式。
underfitting	ˌʌndərˈfɪtɪŋ	n.	欠拟合	avoid underfitting	Underfitting means the model is too simple for the task.	欠拟合意味着模型对任务而言过于简单。
regularization	ˌreɡjələrəˈzeɪʃn	n.	正则化	L2 regularization	Regularization penalizes large weights to reduce overfitting.	正则化惩罚大权重以减少过拟合。
bias	ˈbaɪəs	n.	偏差；偏置	bias term; inductive bias	High bias makes the model too simple to fit the data.	高偏差使模型过于简单而无法拟合数据。
variance	ˈveriəns	n.	方差；离散程度	high variance	High variance makes predictions unstable across different samples.	高方差使预测在不同样本间不稳定。
loss function	lɔːs ˈfʌŋkʃn	n.	损失函数	mean squared error loss function	The loss function measures the gap between prediction and truth.	损失函数衡量预测与真实值之间的差距。
gradient descent	ˈɡreɪdiənt dɪˈsent	n.	梯度下降	stochastic gradient descent	Gradient descent updates parameters along the negative gradient.	梯度下降沿负梯度方向更新参数。
learning rate	ˈlɜːrnɪŋ reɪt	n.	学习率	tune the learning rate	A large learning rate can make training diverge.	过大的学习率可能导致训练发散。
epoch	ˈiːpɑːk	n.	轮次；训练轮	one epoch of training	One epoch means a full pass over the dataset.	一个轮次表示对数据集完整遍历一次。
batch	bætʃ	n.	批次；批	batch size; mini batch	The model processes one batch of samples at a time.	模型一次处理一批样本。
hyperparameter	ˌhaɪpərpəˈræmɪtər	n.	超参数	tune a hyperparameter	A hyperparameter is set before training begins.	超参数在训练开始之前设定。
cross-validation	krɔːs ˌvælɪˈdeɪʃn	n.	交叉验证	five-fold cross-validation	Cross-validation splits the data into several training folds.	交叉验证将数据划分为若干个训练折。
confusion matrix	kənˈfjuːʒn ˈmeɪtrɪks	n.	混淆矩阵	confusion matrix of a classifier	The confusion matrix shows false positives and false negatives.	混淆矩阵显示假阳性和假阴性。
precision	prɪˈsɪʒn	n.	精确率；精度	precision and recall	Precision measures how many predicted positives are correct.	精确率衡量被预测为正的样本中有多少是正确的。
recall	rɪˈkɔːl	n.	召回率	improve recall	Recall measures how many true positives the model finds.	召回率衡量模型找出了多少真正的正例。
F1 score	ˌef wʌn skɔːr	n.	F1 分数	balanced F1 score	The F1 score balances precision and recall in one number.	F1 分数用一个数值平衡精确率和召回率。
regression	rɪˈɡreʃn	n.	回归	linear regression; logistic regression	Regression predicts a continuous value from the input features.	回归根据输入特征预测一个连续值。
classification	ˌklæsɪfɪˈkeɪʃn	n.	分类	image classification	Classification assigns each input to one of several classes.	分类将每个输入分配到若干类别之一。
clustering	ˈklʌstərɪŋ	n.	聚类	k-means clustering	Clustering groups similar points without predefined labels.	聚类在没有预定义标签的情况下对相似点分组。
decision tree	dɪˈsɪʒn triː	n.	决策树	decision tree classifier	Each node of a decision tree tests one feature.	决策树的每个节点检验一个特征。
random forest	ˈrændəm ˈfɔːrɪst	n.	随机森林	random forest model	A random forest averages many decorrelated decision trees.	随机森林对多棵去相关的决策树取平均。
support vector machine	səˈpɔːrt ˈvektər məˈʃiːn	n.	支持向量机	linear support vector machine	A support vector machine finds the widest separating margin.	支持向量机寻找最宽的分隔间隔。
ensemble	ɑːnˈsɑːmbl	n.	集成；集成模型	ensemble method	An ensemble combines several models to improve accuracy.	集成方法组合多个模型以提高准确率。
embedding	ɪmˈbedɪŋ	n.	嵌入；嵌入向量	word embedding; dense embedding	The embedding maps each word to a dense vector.	嵌入将每个词映射为一个稠密向量。
dimensionality reduction	dɪˌmenʃəˈnæləti rɪˈdʌkʃn	n.	降维	dimensionality reduction technique	Dimensionality reduction projects high-dimensional data into fewer dimensions.	降维将高维数据投影到更少的维度。
principal component analysis	ˈprɪnsəpl kəmˈpoʊnənt əˈnæləsɪs	n.	主成分分析	principal component analysis on the data	Principal component analysis finds directions of maximum variance.	主成分分析寻找方差最大的方向。
anomaly detection	əˈnɑːməli dɪˈtekʃn	n.	异常检测	anomaly detection system	Anomaly detection flags events that deviate from normal behavior.	异常检测标记偏离正常行为的事件。
inference	ˈɪnfərəns	n.	推理；模型推理	run inference; real-time inference	Inference applies a trained model to new samples.	推理将训练好的模型应用于新样本。
neural network	ˈnʊrəl ˈnetwɜːrk	n.	神经网络	deep neural network	A neural network learns representations through many layers.	神经网络通过许多层学习表示。
neuron	ˈnʊrɑːn	n.	神经元	artificial neuron	Each neuron computes a weighted sum and an activation.	每个神经元计算一个加权和与激活值。
weight	weɪt	n.	权重；权值	weight decay; weight matrix	Training adjusts each weight to minimize the error.	训练调整每个权重以最小化误差。
activation function	ˌæktɪˈveɪʃn ˈfʌŋkʃn	n.	激活函数	nonlinear activation function	The activation function introduces nonlinearity into the network.	激活函数为网络引入非线性。
backpropagation	ˌbækprɑːpəˈɡeɪʃn	n.	反向传播	backpropagation through time	Backpropagation computes gradients by applying the chain rule.	反向传播通过链式法则计算梯度。
gradient	ˈɡreɪdiənt	n.	梯度	gradient vector; vanishing gradient	The gradient points toward the steepest increase of the loss.	梯度指向损失上升最陡的方向。
tensor	ˈtensər	n.	张量	tensor shape; tensor operation	A tensor is a multidimensional array of numbers.	张量是一个多维数值数组。
convolution	ˌkɑːnvəˈluːʃn	n.	卷积	convolution layer	A convolution slides a filter across the input image.	卷积在输入图像上滑动一个滤波器。
pooling	ˈpuːlɪŋ	n.	池化	max pooling	Pooling reduces the spatial size of feature maps.	池化减小特征图的空间尺寸。
dropout	ˈdrɑːpaʊt	n.	丢弃；随机失活	dropout layer	Dropout randomly disables units to prevent overfitting.	失活机制随机停用单元以防止过拟合。
transformer	trænsˈfɔːrmər	n.	变换器；Transformer 模型	transformer architecture; vision transformer	The transformer models long-range dependencies with self attention.	Transformer 模型通过自注意力建模长距离依赖。
attention	əˈtenʃn	n.	注意力；注意力机制	self attention; attention weight	Attention lets the model focus on relevant input tokens.	注意力机制让模型聚焦于相关的输入词元。
tokenizer	ˈtoʊkənaɪzər	n.	分词器；词元分析器	train a tokenizer	The tokenizer splits text into subword units.	分词器将文本切分为子词单元。
token	ˈtoʊkən	n.	词元；令牌	access token; input token	The model reads one token at a time.	模型一次读取一个词元。
prompt	prɑːmpt	n.	提示词；提示	write a prompt; prompt engineering	A clear prompt helps the model produce a better answer.	清晰的提示词有助于模型给出更好的答案。
hallucination	həˌluːsɪˈneɪʃn	n.	幻觉；模型幻觉	reduce hallucination	A hallucination is a confident but incorrect model output.	幻觉是模型自信但错误的输出。
`;
