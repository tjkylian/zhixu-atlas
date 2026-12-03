/** 数学与物理专业英语（本项目原创整理，非官方词表） */
export const WORDS_RAW = `
calculus | ˈkælkjələs | n. | 微积分 | differential calculus; integral calculus | Calculus gives us tools to study continuous change. | 微积分提供了研究连续变化的工具。 | 1 | 微积分
derivative | dɪˈrɪvətɪv | n. | 导数 | partial derivative; second derivative | The derivative measures how fast the function changes. | 导数衡量函数变化的快慢。 | 1 | 微积分
integral | ˈɪntɪɡrəl | n. | 积分 | definite integral; line integral | The integral of the velocity over time gives displacement. | 速度对时间的积分给出位移。 | 1 | 微积分
limit | ˈlɪmɪt | n. | 极限 | limit point; take the limit | The limit of the sequence approaches zero. | 该数列的极限趋于零。 | 1 | 微积分
continuity | ˌkɑːntɪˈnuːəti | n. | 连续性 | continuity condition; uniform continuity | Continuity of the function is required for the theorem. | 该定理要求函数具有连续性。 | 2 | 微积分
differentiable | ˌdɪfəˈrenʃəbl | adj. | 可微的 | differentiable function; nowhere differentiable | A differentiable curve has a well defined tangent at every point. | 可微曲线在每一点都有明确定义的切线。 | 2 | 微积分
gradient | ˈɡreɪdiənt | n. | 梯度 | gradient vector; steepest gradient | The gradient points in the direction of fastest increase. | 梯度指向增长最快的方向。 | 2 | 微积分
divergence | daɪˈvɜːrdʒəns | n. | 散度 | divergence theorem; zero divergence | The divergence of a magnetic field vanishes everywhere. | 磁场处处散度为零。 | 3 | 微积分
curl | kɜːrl | n. | 旋度 | curl operator; vanishing curl | A conservative field has zero curl. | 保守场的旋度为零。 | 3 | 微积分
tangent | ˈtændʒənt | n. | 切线 | tangent line; tangent plane | The tangent line touches the circle at exactly one point. | 切线与圆只在一个点接触。 | 1 | 几何
secant | ˈsiːkænt | n. | 割线 | secant line; secant method | The slope of the secant approaches that of the tangent. | 割线的斜率趋近于切线的斜率。 | 2 | 微积分
asymptote | ˈæsɪmptoʊt | n. | 渐近线 | vertical asymptote; horizontal asymptote | The graph approaches the horizontal asymptote as x grows. | 随着 x 增大，图像趋近水平渐近线。 | 2 | 微积分
convergence | kənˈvɜːrdʒəns | n. | 收敛 | uniform convergence; rate of convergence | Convergence of the series depends on the ratio test. | 该级数的收敛性取决于比值判别法。 | 2 | 微积分
sequence | ˈsiːkwəns | n. | 数列 | convergent sequence; monotone sequence | The sequence is bounded and therefore has a convergent subsequence. | 该数列有界，因此存在收敛子列。 | 1 | 微积分
series | ˈsɪriːz | n. | 级数 | power series; geometric series | The power series converges inside a finite radius. | 幂级数在有限半径内收敛。 | 1 | 微积分
expansion | ɪkˈspænʃn | n. | 展开 | series expansion; taylor expansion | The expansion converges for small displacements. | 该展开在小位移下收敛。 | 2 | 微积分
polynomial | ˌpɑːlɪˈnoʊmiəl | n. | 多项式 | characteristic polynomial; polynomial degree | The characteristic polynomial gives the eigenvalues. | 特征多项式给出特征值。 | 2 | 线性代数
matrix | ˈmeɪtrɪks | n. | 矩阵 | identity matrix; matrix multiplication | The matrix maps each vector to a new direction. | 矩阵将每个向量映射到新的方向。 | 1 | 线性代数
determinant | dɪˈtɜːrmɪnənt | n. | 行列式 | determinant value; nonzero determinant | A nonzero determinant means the matrix is invertible. | 行列式非零意味着矩阵可逆。 | 2 | 线性代数
eigenvalue | ˈaɪɡənvæljuː | n. | 特征值 | eigenvalue problem; real eigenvalue | Each eigenvalue corresponds to an eigenvector. | 每个特征值对应一个特征向量。 | 2 | 线性代数
eigenvector | ˈaɪɡənvektər | n. | 特征向量 | eigenvector basis; unit eigenvector | The eigenvector is unchanged in direction by the transformation. | 特征向量在该变换下方向不变。 | 2 | 线性代数
vector | ˈvektər | n. | 向量 | unit vector; vector space | A vector has both magnitude and direction. | 向量既有大小又有方向。 | 1 | 线性代数
scalar | ˈskeɪlər | n. | 标量 | scalar product; scalar field | Multiplying a vector by a scalar changes its length. | 向量乘以标量会改变其长度。 | 2 | 线性代数
norm | nɔːrm | n. | 范数 | euclidean norm; normed space | The norm measures the length of the vector. | 范数衡量向量的长度。 | 2 | 线性代数
span | spæn | n. | 张成空间 | linear span; span the space | Two independent vectors span a plane. | 两个线性无关的向量张成一个平面。 | 2 | 线性代数
basis | ˈbeɪsɪs | n. | 基 | orthonormal basis; basis vector | Every vector can be written in this basis. | 每个向量都可以用这组基表示。 | 2 | 线性代数
dimension | dɪˈmenʃn | n. | 维数 | finite dimension; dimension count | The dimension of the space equals the number of basis vectors. | 空间的维数等于基向量的个数。 | 1 | 线性代数
orthogonal | ɔːrˈθɑːɡənl | adj. | 正交的 | orthogonal vectors; orthogonal projection | Orthogonal vectors have a zero inner product. | 正交向量的内积为零。 | 2 | 线性代数
symmetric | sɪˈmetrɪk | adj. | 对称的 | symmetric matrix; symmetric tensor | A symmetric matrix has real eigenvalues. | 对称矩阵具有实特征值。 | 2 | 线性代数
transpose | trænzˈpoʊz | n. | 转置 | matrix transpose; transpose operation | The transpose swaps rows and columns. | 转置交换行与列。 | 2 | 线性代数
inverse | ˈɪnvɜːrs | n. | 逆 | inverse matrix; inverse function | The inverse of the matrix is easy to compute here. | 该矩阵的逆在此处易于计算。 | 1 | 线性代数
rank | ræŋk | n. | 秩 | matrix rank; full rank | The rank tells how many independent rows the matrix has. | 秩说明矩阵有多少个线性无关的行。 | 2 | 线性代数
linear | ˈlɪniər | adj. | 线性的 | linear map; linear equation | A linear map preserves addition and scaling. | 线性映射保持加法与数乘。 | 1 | 线性代数
nonlinear | ˌnɑːnˈlɪniər | adj. | 非线性的 | nonlinear system; nonlinear dynamics | Nonlinear terms make the equation hard to solve exactly. | 非线性项使方程难以精确求解。 | 2 | 微积分
differential | ˌdɪfəˈrenʃl | adj. | 微分的 | differential equation; differential form | The differential equation describes exponential decay. | 该微分方程描述指数衰减。 | 2 | 微积分
partial | ˈpɑːrʃl | adj. | 偏的 | partial derivative; partial differential | We take the partial derivative with respect to time. | 我们对时间求偏导数。 | 1 | 微积分
simultaneous | ˌsaɪmlˈteɪniəs | adj. | 联立的 | simultaneous equations; simultaneous solution | The simultaneous equations have a single solution. | 该联立方程组只有一个解。 | 2 | 线性代数
constraint | kənˈstreɪnt | n. | 约束 | boundary constraint; constraint equation | The constraint reduces the number of free variables. | 约束减少了自由变量的个数。 | 1 | 线性代数
function | ˈfʌŋkʃn | n. | 函数 | continuous function; function value | The function is smooth on the whole interval. | 该函数在整个区间上光滑。 | 1 | 微积分
domain | doʊˈmeɪn | n. | 定义域 | function domain; domain of definition | The domain of the logarithm excludes zero. | 对数的定义域不包含零。 | 1 | 微积分
range | reɪndʒ | n. | 值域 | function range; range of values | The range of the sine function is bounded. | 正弦函数的值域是有界的。 | 1 | 微积分
maximum | ˈmæksɪməm | n. | 最大值 | local maximum; maximum value | The function reaches a maximum at the critical point. | 函数在临界点取最大值。 | 1 | 微积分
minimum | ˈmɪnɪməm | n. | 最小值 | local minimum; global minimum | The minimum lies on the boundary of the region. | 最小值位于区域边界上。 | 1 | 微积分
antiderivative | ˌæntidɪˈrɪvətɪv | n. | 原函数 | indefinite antiderivative; antiderivative rule | The antiderivative recovers the area under the curve. | 原函数给出曲线下的面积。 | 3 | 微积分
probability | ˌprɑːbəˈbɪləti | n. | 概率 | probability distribution; joint probability | The probability of the event approaches one in the long run. | 该事件在长期中的概率趋近于一。 | 1 | 概率
random | ˈrændəm | adj. | 随机的 | random variable; random sample | A random variable assigns a number to each outcome. | 随机变量为每个结果赋予一个数值。 | 1 | 概率
stochastic | stəˈkæstɪk | adj. | 随机过程的 | stochastic process; stochastic model | The stochastic process describes noise in the signal. | 该随机过程描述信号中的噪声。 | 3 | 概率
distribution | ˌdɪstrɪˈbjuːʃn | n. | 分布 | normal distribution; sampling distribution | The distribution is skewed to the right. | 该分布向右偏斜。 | 1 | 统计
gaussian | ˈɡaʊsiən | adj. | 高斯的 | gaussian noise; gaussian distribution | Gaussian noise has a symmetric bell shape. | 高斯噪声呈对称的钟形。 | 2 | 统计
variance | ˈveriəns | n. | 方差 | sample variance; variance estimate | The variance measures the spread around the mean. | 方差衡量围绕均值的离散程度。 | 1 | 统计
deviation | ˌdiːviˈeɪʃn | n. | 偏差 | standard deviation; mean deviation | The deviation of each point from the mean is squared. | 每个点与均值的偏差被平方。 | 2 | 统计
expectation | ˌekspekˈteɪʃn | n. | 期望 | mathematical expectation; expectation value | The expectation of the sum equals the sum of expectations. | 和的期望等于期望之和。 | 2 | 概率
independent | ˌɪndɪˈpendənt | adj. | 独立的 | independent events; statistically independent | Two independent events multiply in probability. | 两个独立事件的概率相乘。 | 1 | 概率
conditional | kənˈdɪʃənl | adj. | 条件的 | conditional probability; conditional expectation | Conditional probability updates the belief after new evidence. | 条件概率根据新证据更新信念。 | 2 | 概率
prior | ˈpraɪər | n. | 先验 | prior distribution; prior belief | The prior encodes what we know before the experiment. | 先验编码实验前已知的信息。 | 2 | 统计
posterior | poʊˈstɪriər | n. | 后验 | posterior distribution; posterior mean | The posterior combines the prior with the likelihood. | 后验把先验与似然结合起来。 | 3 | 统计
likelihood | ˈlaɪklihʊd | n. | 似然 | maximum likelihood; likelihood function | The likelihood measures how well the model explains the data. | 似然衡量模型对数据的解释程度。 | 2 | 统计
estimator | ɪˈstɪmeɪtər | n. | 估计量 | unbiased estimator; point estimator | An unbiased estimator has zero expected error. | 无偏估计量的期望误差为零。 | 2 | 统计
bias | ˈbaɪəs | n. | 系统偏差 | sampling bias; bias correction | Sampling bias distorts the conclusion of the survey. | 抽样偏差会扭曲调查结论。 | 2 | 统计
confidence | ˈkɑːnfɪdəns | n. | 置信 | confidence interval; confidence level | The confidence interval covers the true value with high probability. | 置信区间以高概率覆盖真值。 | 2 | 统计
hypothesis | haɪˈpɑːθəsɪs | n. | 假设 | null hypothesis; test hypothesis | The null hypothesis assumes no effect. | 原假设假定没有效应。 | 1 | 统计
significance | sɪɡˈnɪfɪkəns | n. | 显著性 | significance level; statistical significance | The result reached significance at the five percent level. | 该结果在百分之五水平上达到显著。 | 2 | 统计
correlation | ˌkɔːrəˈleɪʃn | n. | 相关 | correlation coefficient; positive correlation | Correlation does not imply causation. | 相关并不意味着因果。 | 1 | 统计
regression | rɪˈɡreʃn | n. | 回归 | linear regression; regression coefficient | Linear regression fits a line to the data. | 线性回归用直线拟合数据。 | 2 | 统计
covariance | koʊˈveriəns | n. | 协方差 | sample covariance; covariance matrix | The covariance matrix is symmetric and positive semidefinite. | 协方差矩阵对称且半正定。 | 2 | 统计
moment | ˈmoʊmənt | n. | 矩 | first moment; moment generating | The first moment of the distribution is its mean. | 分布的一阶矩就是均值。 | 2 | 统计
binomial | baɪˈnoʊmiəl | adj. | 二项的 | binomial distribution; binomial coefficient | The binomial distribution counts successes in repeated trials. | 二项分布计算重复试验中的成功次数。 | 2 | 概率
poisson | pwɑːˈsɑːn | adj. | 泊松的 | poisson process; poisson distribution | The poisson process models rare independent events. | 泊松过程建模稀有独立事件。 | 3 | 概率
uniform | ˈjuːnɪfɔːrm | adj. | 均匀的 | uniform distribution; uniform sample | A uniform distribution gives equal weight to each interval. | 均匀分布对每个区间赋予相同权重。 | 1 | 概率
sample | ˈsæmpl | n. | 样本 | random sample; sample size | A larger sample reduces the standard error. | 更大的样本降低标准误。 | 1 | 统计
population | ˌpɑːpjuˈleɪʃn | n. | 总体 | target population; population mean | The population mean is usually unknown. | 总体均值通常是未知的。 | 1 | 统计
parameter | pəˈræmɪtər | n. | 参数 | model parameter; parameter estimation | The parameter controls the width of the curve. | 该参数控制曲线的宽度。 | 1 | 统计
statistic | stəˈtɪstɪk | n. | 统计量 | test statistic; sample statistic | The test statistic follows a known distribution. | 检验统计量服从已知分布。 | 2 | 统计
percentile | pərˈsentaɪl | n. | 百分位数 | percentile rank; ninetieth percentile | The ninetieth percentile marks the top ten percent. | 第九十百分位数标出最高的百分之十。 | 2 | 统计
outlier | ˈaʊtlaɪər | n. | 离群值 | detect outlier; outlier removal | A single outlier can shift the fitted line. | 单个离群值就能移动拟合直线。 | 2 | 统计
simulation | ˌsɪmjuˈleɪʃn | n. | 模拟 | numerical simulation; simulation model | The simulation estimates the integral by random sampling. | 该模拟通过随机抽样估计积分。 | 1 | 统计
median | ˈmiːdiən | n. | 中位数 | sample median; median value | The median is less sensitive to extreme values than the mean. | 中位数比均值更不易受极端值影响。 | 2 | 统计
quartile | ˈkwɔːrtaɪl | n. | 四分位数 | first quartile; quartile range | The first quartile marks the lower quarter of the data. | 第一四分位数标出数据的下四分之一。 | 3 | 统计
probabilistic | ˌprɑːbəbəˈlɪstɪk | adj. | 概率的 | probabilistic model; probabilistic method | The probabilistic method proves existence without construction. | 概率方法不构造即可证明存在性。 | 3 | 概率
scatter | ˈskætər | n. | 散点 | scatter plot; scatter diagram | The scatter plot shows a clear upward trend. | 散点图显示出明显的上升趋势。 | 1 | 统计
discrete | dɪˈskriːt | adj. | 离散的 | discrete mathematics; discrete variable | Discrete models count objects one by one. | 离散模型逐个计数对象。 | 1 | 离散数学
integer | ˈɪntɪdʒər | n. | 整数 | positive integer; integer solution | The equation has no integer solution. | 该方程没有整数解。 | 1 | 离散数学
prime | praɪm | n. | 素数 | prime number; prime factor | Every integer factors into primes uniquely. | 每个整数都唯一地分解为素数。 | 1 | 数论
modulo | ˈmɑːdʒəloʊ | prep. | 模 | modulo operation; modulo arithmetic | Two numbers are equal modulo seven. | 两个数模七相等。 | 3 | 数论
divisor | dɪˈvaɪzər | n. | 除数 | common divisor; greatest divisor | A common divisor divides both numbers. | 公约数同时整除这两个数。 | 2 | 数论
congruence | ˈkɑːŋɡruəns | n. | 同余 | congruence relation; congruence class | The congruence relation partitions the integers. | 同余关系对整数进行划分。 | 3 | 数论
induction | ɪnˈdʌkʃn | n. | 数学归纳法 | mathematical induction; induction step | Induction proves the statement for all natural numbers. | 归纳法对所有自然数证明该命题。 | 2 | 离散数学
contradiction | ˌkɑːntrəˈdɪkʃn | n. | 矛盾 | proof by contradiction; logical contradiction | The proof by contradiction assumes the opposite and derives a falsehood. | 反证法假设相反命题并推出谬误。 | 2 | 逻辑
permutation | ˌpɜːrmjuˈteɪʃn | n. | 排列 | permutation group; random permutation | A permutation rearranges the order of elements. | 排列重新排列元素的顺序。 | 2 | 组合
combination | ˌkɑːmbɪˈneɪʃn | n. | 组合 | linear combination; combination formula | The combination counts subsets without regard to order. | 组合计数不考虑顺序的子集。 | 1 | 组合
factorial | fækˈtɔːriəl | n. | 阶乘 | factorial notation; factorial growth | The factorial grows faster than any power. | 阶乘增长快于任何幂。 | 2 | 组合
graph | ɡræf | n. | 图 | graph theory; directed graph | A graph consists of vertices and edges. | 图由顶点和边组成。 | 1 | 图论
vertex | ˈvɜːrteks | n. | 顶点 | vertex degree; adjacent vertex | Each vertex stores a label. | 每个顶点存储一个标签。 | 2 | 图论
edge | edʒ | n. | 边 | directed edge; edge weight | An edge connects two vertices. | 一条边连接两个顶点。 | 1 | 图论
path | pæθ | n. | 路径 | shortest path; simple path | The shortest path visits every node once. | 最短路径访问每个结点一次。 | 1 | 图论
cycle | ˈsaɪkl | n. | 环 | cycle detection; simple cycle | A cycle returns to its starting vertex. | 环回到起始顶点。 | 2 | 图论
tree | triː | n. | 树 | spanning tree; binary tree | A connected graph without cycles is a tree. | 无环连通图就是树。 | 1 | 图论
connected | kəˈnektɪd | adj. | 连通的 | connected graph; strongly connected | The network stays connected after one edge is removed. | 删除一条边后网络仍然连通。 | 2 | 图论
bipartite | baɪˈpɑːrtaɪt | adj. | 二部的 | bipartite graph; bipartite matching | A bipartite graph splits its vertices into two sets. | 二部图把顶点分成两个集合。 | 3 | 图论
adjacency | əˈdʒeɪsənsi | n. | 邻接 | adjacency matrix; adjacency list | The adjacency matrix records which vertices are linked. | 邻接矩阵记录哪些顶点相连。 | 2 | 图论
degree | dɪˈɡriː | n. | 顶点的度数 | vertex degree; degree sequence | The sum of degrees equals twice the number of edges. | 度数之和等于边数的两倍。 | 2 | 图论
matching | ˈmætʃɪŋ | n. | 匹配 | perfect matching; maximum matching | A perfect matching pairs every vertex. | 完美匹配将每个顶点配对。 | 2 | 图论
coloring | ˈkʌlərɪŋ | n. | 染色 | graph coloring; coloring problem | Graph coloring assigns colors so that neighbors differ. | 图染色使得相邻顶点颜色不同。 | 2 | 图论
traversal | trəˈvɜːrsl | n. | 遍历 | depth first traversal; graph traversal | The traversal visits every node exactly once. | 遍历恰好访问每个结点一次。 | 2 | 图论
queue | kjuː | n. | 队列 | priority queue; empty queue | The algorithm processes nodes from a queue. | 该算法从队列中处理结点。 | 1 | 数据结构
stack | stæk | n. | 栈 | call stack; empty stack | Recursion uses the call stack to remember states. | 递归用调用栈记住状态。 | 1 | 数据结构
algorithm | ˈælɡərɪðəm | n. | 算法 | greedy algorithm; algorithm complexity | The algorithm runs in quadratic time. | 该算法以二次时间运行。 | 1 | 算法
complexity | kəmˈpleksəti | n. | 复杂度 | time complexity; space complexity | Complexity analysis predicts how the runtime grows. | 复杂度分析预测运行时间如何增长。 | 1 | 算法
recursion | rɪˈkɜːrʒn | n. | 递归 | recursion depth; tail recursion | Recursion breaks the problem into smaller copies. | 递归把问题分解成更小的同类问题。 | 2 | 算法
boolean | ˈbuːliən | adj. | 布尔的 | boolean algebra; boolean value | Boolean algebra works with true and false. | 布尔代数只处理真与假。 | 2 | 逻辑
proposition | ˌprɑːpəˈzɪʃn | n. | 命题 | propositional logic; true proposition | A proposition is a statement that is either true or false. | 命题是或真或假的陈述。 | 2 | 逻辑
quantifier | ˈkwɑːntɪfaɪər | n. | 量词 | universal quantifier; existential quantifier | The universal quantifier ranges over all elements. | 全称量词遍历所有元素。 | 3 | 逻辑
geometry | dʒiˈɑːmətri | n. | 几何 | euclidean geometry; analytic geometry | Euclidean geometry rests on five postulates. | 欧几里得几何建立在五条公设上。 | 1 | 几何
euclidean | juːˈklɪdiən | adj. | 欧几里得的 | euclidean space; euclidean distance | Euclidean distance is the length of the straight segment. | 欧氏距离是直线段的长度。 | 2 | 几何
coordinate | koʊˈɔːrdɪnət | n. | 坐标 | coordinate system; cartesian coordinate | A coordinate system labels every point with numbers. | 坐标系用数字标记每个点。 | 1 | 几何
perpendicular | ˌpɜːrpənˈdɪkjələr | adj. | 垂直的 | perpendicular lines; perpendicular bisector | The two axes are perpendicular to each other. | 两条轴彼此垂直。 | 2 | 几何
parallel | ˈpærəlel | adj. | 平行的 | parallel lines; parallel transport | Parallel lines never meet in the plane. | 平行线在平面内永不相交。 | 1 | 几何
polygon | ˈpɑːliɡɑːn | n. | 多边形 | regular polygon; convex polygon | A regular polygon has equal sides and equal angles. | 正多边形的边和角都相等。 | 2 | 几何
triangle | ˈtraɪæŋɡl | n. | 三角形 | right triangle; triangle inequality | The triangle inequality bounds the third side. | 三角不等式给出第三边的界。 | 1 | 几何
hypotenuse | haɪˈpɑːtənuːs | n. | 斜边 | hypotenuse length; right triangle hypotenuse | The hypotenuse is the longest side of a right triangle. | 斜边是直角三角形最长的边。 | 2 | 几何
curvature | ˈkɜːrvətʃər | n. | 曲率 | gaussian curvature; curvature tensor | Curvature measures how a curve bends. | 曲率衡量曲线弯曲的程度。 | 3 | 几何
manifold | ˈmænɪfoʊld | n. | 流形 | smooth manifold; riemannian manifold | A manifold looks locally like euclidean space. | 流形局部看起来像欧氏空间。 | 3 | 拓扑
topology | təˈpɑːlədʒi | n. | 拓扑 | topology space; algebraic topology | Topology studies properties preserved under continuous deformation. | 拓扑研究连续形变下保持不变的性质。 | 3 | 拓扑
compact | kəmˈpækt | adj. | 紧的 | compact set; compact space | A compact set is closed and bounded in euclidean space. | 在欧氏空间中紧集是闭且有界的。 | 3 | 拓扑
open | ˈoʊpən | adj. | 开的 | open set; open ball | An open set contains a small ball around every point. | 开集在每个点周围都包含一个小球。 | 2 | 拓扑
closed | kloʊzd | adj. | 闭的 | closed set; closed interval | The complement of an open set is closed. | 开集的补集是闭集。 | 2 | 拓扑
homeomorphism | ˌhoʊmiəˈmɔːrfɪzəm | n. | 同胚 | homeomorphism class; topological homeomorphism | A homeomorphism preserves topological structure. | 同胚保持拓扑结构。 | 3 | 拓扑
isomorphism | ˌaɪsəˈmɔːrfɪzəm | n. | 同构 | group isomorphism; natural isomorphism | An isomorphism preserves all algebraic relations. | 同构保持所有代数关系。 | 3 | 代数
metric | ˈmetrɪk | n. | 度量 | metric space; metric tensor | A metric defines the distance between points. | 度量定义点与点之间的距离。 | 2 | 几何
sphere | sfɪr | n. | 球面 | unit sphere; sphere surface | The sphere is the set of points at a fixed distance. | 球面是与定点距离相等的点集。 | 1 | 几何
cylinder | ˈsɪlɪndər | n. | 圆柱 | circular cylinder; cylinder surface | A cylinder rolls smoothly on a flat plane. | 圆柱可在平面上平稳滚动。 | 1 | 几何
cone | koʊn | n. | 圆锥 | light cone; cone surface | The cone has a circular base and one vertex. | 圆锥有一个圆形底面和一个顶点。 | 1 | 几何
torus | ˈtɔːrəs | n. | 环面 | flat torus; solid torus | The torus has one hole and genus one. | 环面有一个洞，亏格为一。 | 3 | 拓扑
genus | ˈdʒiːnəs | n. | 亏格 | genus zero; surface genus | The genus counts the number of holes in a surface. | 亏格计数曲面上的洞数。 | 3 | 拓扑
boundary | ˈbaʊndri | n. | 边界 | boundary condition; boundary point | The boundary of a disk is a circle. | 圆盘的边界是一个圆。 | 1 | 拓扑
interior | ɪnˈtɪriər | n. | 内部 | interior point; interior region | The interior of the set excludes its boundary. | 集合的内部不包含边界。 | 2 | 拓扑
neighborhood | ˈneɪbərhʊd | n. | 邻域 | open neighborhood; local neighborhood | Every point has a neighborhood inside the set. | 每个点在集合内都有一个邻域。 | 2 | 拓扑
projection | prəˈdʒekʃn | n. | 投影 | orthogonal projection; stereographic projection | The projection flattens the sphere onto the plane. | 投影把球面压平到平面上。 | 2 | 几何
rotation | roʊˈteɪʃn | n. | 旋转 | rotation matrix; rotation angle | The rotation keeps lengths and angles unchanged. | 旋转保持长度和角度不变。 | 1 | 几何
reflection | rɪˈflekʃn | n. | 反射 | mirror reflection; reflection symmetry | A reflection reverses the orientation of the figure. | 反射改变图形的定向。 | 1 | 几何
translation | trænzˈleɪʃn | n. | 平移 | translation symmetry; rigid translation | A translation shifts every point by the same vector. | 平移把每个点移动相同的向量。 | 1 | 几何
convex | ˈkɑːnveks | adj. | 凸的 | convex set; convex function | A convex set contains every segment between its points. | 凸集包含其点之间的每条线段。 | 2 | 几何
volume | ˈvɑːljuːm | n. | 体积 | volume element; control volume | The volume of the sphere grows as the cube of the radius. | 球的体积随半径的立方增长。 | 1 | 几何
area | ˈeriə | n. | 面积 | surface area; area element | The area under the curve equals the integral. | 曲线下的面积等于积分。 | 1 | 几何
mechanics | məˈkænɪks | n. | 力学 | classical mechanics; quantum mechanics | Classical mechanics predicts motion at everyday speeds. | 经典力学预测日常速度下的运动。 | 1 | 力学
velocity | vəˈlɑːsəti | n. | 速度 | angular velocity; average velocity | Velocity is the rate of change of position. | 速度是位置的变化率。 | 1 | 力学
acceleration | əkˌseləˈreɪʃn | n. | 加速度 | centripetal acceleration; constant acceleration | Acceleration is the rate of change of velocity. | 加速度是速度的变化率。 | 1 | 力学
momentum | moʊˈmentəm | n. | 动量 | angular momentum; conservation of momentum | Total momentum is conserved in a closed system. | 封闭系统中的总动量守恒。 | 1 | 力学
inertia | ɪˈnɜːrʃə | n. | 惯性 | moment of inertia; inertia frame | Inertia resists any change in motion. | 惯性抵抗任何运动变化。 | 2 | 力学
mass | mæs | n. | 质量 | rest mass; center of mass | Mass measures resistance to acceleration. | 质量衡量对加速度的抵抗。 | 1 | 力学
force | fɔːrs | n. | 力 | net force; conservative force | A net force accelerates the body. | 合力使物体加速。 | 1 | 力学
torque | tɔːrk | n. | 力矩 | torque vector; net torque | Torque changes the angular momentum. | 力矩改变角动量。 | 2 | 力学
friction | ˈfrɪkʃn | n. | 摩擦 | kinetic friction; static friction | Friction converts motion into heat. | 摩擦把运动转化为热。 | 1 | 力学
equilibrium | ˌiːkwɪˈlɪbriəm | n. | 平衡 | static equilibrium; thermal equilibrium | The system rests in static equilibrium. | 系统处于静力平衡。 | 2 | 力学
oscillation | ˌɑːsɪˈleɪʃn | n. | 振动 | harmonic oscillation; damped oscillation | The oscillation decays slowly after the push. | 推动后振动缓慢衰减。 | 2 | 力学
harmonic | hɑːrˈmɑːnɪk | adj. | 谐波的 | harmonic oscillator; simple harmonic motion | A harmonic oscillator obeys a linear restoring force. | 谐振子遵循线性回复力。 | 2 | 力学
pendulum | ˈpendʒələm | n. | 单摆 | simple pendulum; pendulum period | The period of a pendulum depends on its length. | 单摆周期取决于其长度。 | 2 | 力学
gravity | ˈɡrævəti | n. | 重力 | center of gravity; gravity field | Gravity pulls every mass toward the earth. | 重力把每个质量拉向地球。 | 1 | 力学
gravitational | ˌɡrævɪˈteɪʃənl | adj. | 引力的 | gravitational field; gravitational wave | The gravitational field weakens with distance. | 引力场随距离减弱。 | 2 | 力学
orbit | ˈɔːrbɪt | n. | 轨道 | circular orbit; orbital period | The satellite stays in a stable orbit. | 卫星保持在稳定轨道上。 | 1 | 力学
trajectory | trəˈdʒektəri | n. | 轨迹 | particle trajectory; trajectory planning | The trajectory of the projectile is a parabola. | 抛射体的轨迹是抛物线。 | 2 | 力学
work | wɜːrk | n. | 功 | work done; work energy | The work done by the force equals the change in energy. | 力做的功等于能量的变化。 | 1 | 力学
energy | ˈenərdʒi | n. | 能量 | kinetic energy; potential energy | Energy is conserved in an isolated system. | 孤立系统中能量守恒。 | 1 | 力学
kinetic | kɪˈnetɪk | adj. | 动力的 | kinetic energy; kinetic theory | Kinetic energy depends on mass and speed. | 动能取决于质量和速率。 | 2 | 力学
potential | pəˈtenʃl | n. | 势 | potential energy; scalar potential | The particle rolls down the potential well. | 粒子沿势阱滚下。 | 2 | 力学
collision | kəˈlɪʒn | n. | 碰撞 | elastic collision; inelastic collision | Momentum is conserved in every collision. | 每次碰撞动量都守恒。 | 1 | 力学
elastic | ɪˈlæstɪk | adj. | 弹性的 | elastic collision; elastic modulus | An elastic collision conserves kinetic energy. | 弹性碰撞保持动能不变。 | 2 | 力学
rigid | ˈrɪdʒɪd | adj. | 刚性的 | rigid body; rigid constraint | A rigid body keeps its shape under force. | 刚体在受力下保持形状。 | 2 | 力学
angular | ˈæŋɡjələr | adj. | 角的 | angular momentum; angular frequency | Angular velocity is measured in radians per second. | 角速度以弧度每秒计。 | 2 | 力学
centripetal | ˌsentrɪˈpiːtl | adj. | 向心的 | centripetal force; centripetal acceleration | Centripetal force keeps the body on a circle. | 向心力使物体沿圆周运动。 | 3 | 力学
lagrangian | ləˈɡrɑːndʒiən | n. | 拉格朗日量 | lagrangian density; lagrangian mechanics | The lagrangian encodes the dynamics of the system. | 拉格朗日量编码系统的动力学。 | 3 | 力学
hamiltonian | ˌhæmɪlˈtoʊniən | n. | 哈密顿量 | hamiltonian operator; hamiltonian system | The hamiltonian equals the total energy here. | 此处哈密顿量等于总能量。 | 3 | 力学
conserved | kənˈsɜːrvd | adj. | 守恒的 | conserved quantity; conserved current | A conserved quantity stays constant in time. | 守恒量随时间保持不变。 | 2 | 力学
dissipation | ˌdɪsɪˈpeɪʃn | n. | 耗散 | energy dissipation; dissipation rate | Dissipation turns ordered motion into heat. | 耗散把有序运动变为热。 | 3 | 力学
damping | ˈdæmpɪŋ | n. | 阻尼 | damping ratio; viscous damping | Damping reduces the amplitude of oscillation. | 阻尼降低振动的幅度。 | 2 | 力学
fluid | ˈfluːɪd | n. | 流体 | ideal fluid; fluid dynamics | A fluid cannot resist shear stress at rest. | 流体静止时不能抵抗剪应力。 | 1 | 流体
viscosity | vɪˈskɑːsəti | n. | 黏度 | dynamic viscosity; viscosity coefficient | Viscosity measures the resistance to flow. | 黏度衡量对流动的阻力。 | 2 | 流体
buoyancy | ˈbɔɪənsi | n. | 浮力 | buoyancy force; thermal buoyancy | Buoyancy lifts the body when it displaces enough fluid. | 物体排开足够流体时浮力将其托起。 | 2 | 流体
streamline | ˈstriːmlaɪn | n. | 流线 | streamline pattern; streamline flow | Fluid flows along streamlines in steady motion. | 流体在定常流动中沿流线运动。 | 2 | 流体
turbulence | ˈtɜːrbjələns | n. | 湍流 | turbulent flow; turbulence model | Turbulence mixes the fluid rapidly. | 湍流使流体迅速混合。 | 2 | 流体
electricity | ɪˌlekˈtrɪsəti | n. | 电 | static electricity; electricity generation | Electricity flows through the copper wire. | 电流通过铜导线。 | 1 | 电磁学
charge | tʃɑːrdʒ | n. | 电荷 | electric charge; point charge | Like charges repel each other. | 同种电荷相互排斥。 | 1 | 电磁学
coulomb | ˈkuːlɑːm | n. | 库仑 | coulomb force; coulomb law | The coulomb force falls off as the inverse square. | 库仑力按平方反比衰减。 | 2 | 电磁学
voltage | ˈvoʊltɪdʒ | n. | 电压 | high voltage; voltage drop | Voltage drives current through the circuit. | 电压驱动电流通过电路。 | 1 | 电磁学
current | ˈkɜːrənt | n. | 电流 | electric current; alternating current | The current doubles when the resistance is halved. | 电阻减半时电流加倍。 | 1 | 电磁学
resistance | rɪˈzɪstəns | n. | 电阻 | electrical resistance; resistance value | Resistance limits the current in the loop. | 电阻限制回路中的电流。 | 1 | 电磁学
conductivity | ˌkɑːndʌkˈtɪvəti | n. | 电导率 | thermal conductivity; electrical conductivity | High conductivity allows charge to flow easily. | 高电导率使电荷容易流动。 | 2 | 电磁学
capacitor | kəˈpæsɪtər | n. | 电容器 | parallel plate capacitor; capacitor charge | The capacitor stores energy in its electric field. | 电容器在电场中储存能量。 | 2 | 电磁学
capacitance | kəˈpæsɪtəns | n. | 电容 | capacitance value; mutual capacitance | Capacitance depends on the plate area and spacing. | 电容取决于极板面积和间距。 | 2 | 电磁学
circuit | ˈsɜːrkɪt | n. | 电路 | electric circuit; circuit diagram | The circuit connects the battery to the resistor. | 电路把电池连接到电阻。 | 1 | 电磁学
inductor | ɪnˈdʌktər | n. | 电感器 | inductor coil; ideal inductor | The inductor opposes changes in current. | 电感器阻碍电流的变化。 | 2 | 电磁学
impedance | ɪmˈpiːdəns | n. | 阻抗 | complex impedance; impedance matching | Impedance combines resistance and reactance. | 阻抗结合了电阻与电抗。 | 3 | 电磁学
dielectric | ˌdaɪɪˈlektrɪk | n. | 电介质 | dielectric constant; dielectric material | A dielectric polarizes in an external field. | 电介质在外场中极化。 | 3 | 电磁学
polarization | ˌpoʊlərəˈzeɪʃn | n. | 极化 | electric polarization; polarization vector | Polarization describes the separation of charge. | 极化描述电荷的分离。 | 2 | 电磁学
magnetic | mæɡˈnetɪk | adj. | 磁的 | magnetic field; magnetic moment | The magnetic field lines form closed loops. | 磁感线形成闭合回路。 | 1 | 电磁学
magnet | ˈmæɡnət | n. | 磁体 | permanent magnet; bar magnet | A magnet attracts iron filings. | 磁体吸引铁屑。 | 1 | 电磁学
inductance | ɪnˈdʌktəns | n. | 电感 | mutual inductance; self inductance | Inductance measures the flux linkage per unit current. | 电感衡量单位电流的磁链。 | 3 | 电磁学
flux | flʌks | n. | 通量 | magnetic flux; electric flux | The flux through the closed surface is proportional to the charge. | 通过闭合曲面的通量正比于电荷。 | 2 | 电磁学
field | fiːld | n. | 场 | electric field; magnetic field | The field exerts a force on the charge. | 场对电荷施加作用力。 | 1 | 电磁学
wave | weɪv | n. | 波 | electromagnetic wave; plane wave | The wave propagates at the speed of light. | 该波以光速传播。 | 1 | 电磁学
wavelength | ˈweɪvleŋθ | n. | 波长 | wavelength shift; short wavelength | The wavelength determines the color of light. | 波长决定光的颜色。 | 1 | 光学
frequency | ˈfriːkwənsi | n. | 频率 | angular frequency; frequency band | The frequency is the inverse of the period. | 频率是周期的倒数。 | 1 | 光学
photon | ˈfoʊtɑːn | n. | 光子 | photon energy; photon emission | A photon carries energy proportional to frequency. | 光子携带与频率成正比的能量。 | 2 | 光学
optics | ˈɑːptɪks | n. | 光学 | wave optics; geometric optics | Optics explains how lenses form images. | 光学解释透镜如何成像。 | 2 | 光学
refraction | rɪˈfrækʃn | n. | 折射 | refraction index; light refraction | Refraction bends light at the interface. | 折射使光在界面处弯折。 | 2 | 光学
diffraction | dɪˈfrækʃn | n. | 衍射 | diffraction pattern; diffraction grating | Diffraction spreads light around obstacles. | 衍射使光绕过障碍物扩散。 | 2 | 光学
interference | ˌɪntərˈfɪrəns | n. | 干涉 | interference pattern; constructive interference | Interference creates bright and dark fringes. | 干涉产生明暗条纹。 | 2 | 光学
coherence | koʊˈhɪrəns | n. | 相干性 | coherence length; phase coherence | Coherence allows stable interference fringes. | 相干性使稳定的干涉条纹成为可能。 | 3 | 光学
electromotive | ɪˌlektroʊˈmoʊtɪv | adj. | 电动势的 | electromotive force; electromotive unit | The electromotive force drives charge around the circuit. | 电动势驱动电荷绕电路运动。 | 3 | 电磁学
ammeter | ˈæmiːtər | n. | 电流表 | digital ammeter; ammeter reading | The ammeter is connected in series. | 电流表串联接入。 | 2 | 实验仪器
voltmeter | ˈvoʊltmiːtər | n. | 电压表 | digital voltmeter; voltmeter reading | The voltmeter is connected in parallel. | 电压表并联接入。 | 2 | 实验仪器
oscilloscope | əˈsɪləskoʊp | n. | 示波器 | digital oscilloscope; oscilloscope trace | The oscilloscope shows the waveform on the screen. | 示波器在屏幕上显示波形。 | 2 | 实验仪器
spectrum | ˈspektrəm | n. | 光谱 | emission spectrum; absorption spectrum | The spectrum reveals which elements are present. | 光谱揭示存在哪些元素。 | 2 | 光学
emission | iˈmɪʃn | n. | 发射 | emission line; spontaneous emission | Emission occurs when an atom drops to a lower level. | 原子跃迁到更低能级时发生发射。 | 2 | 光学
absorption | əbˈzɔːrpʃn | n. | 吸收 | absorption spectrum; light absorption | Absorption removes energy from the beam. | 吸收从光束中移除能量。 | 2 | 光学
dispersion | dɪˈspɜːrʒn | n. | 色散 | dispersion relation; optical dispersion | Dispersion separates white light into colors. | 色散把白光分成多种颜色。 | 3 | 光学
thermodynamics | ˌθɜːrmoʊdaɪˈnæmɪks | n. | 热力学 | classical thermodynamics; laws of thermodynamics | Thermodynamics describes energy exchange between systems. | 热力学描述系统间的能量交换。 | 2 | 热力学
temperature | ˈtemprətʃər | n. | 温度 | absolute temperature; temperature gradient | Temperature measures the average kinetic energy. | 温度衡量平均动能。 | 1 | 热力学
kelvin | ˈkelvɪn | n. | 开尔文 | kelvin scale; kelvin temperature | Absolute temperature is measured in kelvin. | 绝对温度以开尔文计量。 | 2 | 热力学
heat | hiːt | n. | 热 | heat transfer; latent heat | Heat flows from hot to cold spontaneously. | 热自发地从高温流向低温。 | 1 | 热力学
enthalpy | ˈenθælpi | n. | 焓 | enthalpy change; reaction enthalpy | Enthalpy combines internal energy and flow work. | 焓结合了内能与流动功。 | 3 | 热力学
entropy | ˈentrəpi | n. | 熵 | entropy increase; entropy production | Entropy measures the disorder of the system. | 熵衡量系统的无序程度。 | 2 | 热力学
reversible | rɪˈvɜːrsəbl | adj. | 可逆的 | reversible process; reversible reaction | A reversible process can be undone without loss. | 可逆过程可以无损耗地复原。 | 2 | 热力学
adiabatic | ˌædiəˈbætɪk | adj. | 绝热的 | adiabatic process; adiabatic expansion | An adiabatic process exchanges no heat with the surroundings. | 绝热过程与环境不交换热量。 | 3 | 热力学
isothermal | ˌaɪsəˈθɜːrml | adj. | 等温的 | isothermal process; isothermal curve | An isothermal process keeps the temperature constant. | 等温过程保持温度不变。 | 3 | 热力学
isobaric | ˌaɪsəˈbærɪk | adj. | 等压的 | isobaric process; isobaric heating | An isobaric process keeps the pressure constant. | 等压过程保持压强不变。 | 3 | 热力学
efficiency | ɪˈfɪʃnsi | n. | 效率 | thermal efficiency; conversion efficiency | The efficiency of the engine cannot exceed the carnot limit. | 该热机的效率不能超过卡诺极限。 | 2 | 热力学
quasistatic | ˌkweɪzaɪˈstætɪk | adj. | 准静态的 | quasistatic process; quasistatic approximation | A quasistatic process passes through equilibrium states. | 准静态过程经过一系列平衡态。 | 3 | 热力学
pressure | ˈpreʃər | n. | 压强 | partial pressure; critical pressure | Pressure is the force per unit area. | 压强是单位面积上的力。 | 1 | 热力学
compressibility | kəmˌpresəˈbɪləti | n. | 压缩率 | isothermal compressibility; compressibility factor | Compressibility measures how volume responds to pressure. | 压缩率衡量体积对压强的响应。 | 3 | 热力学
thermal | ˈθɜːrml | adj. | 热的 | thermal conductivity; thermal equilibrium | Thermal contact allows heat to flow between bodies. | 热接触使热量在物体间流动。 | 1 | 热力学
conduction | kənˈdʌkʃn | n. | 传导 | heat conduction; thermal conduction | Conduction moves heat through direct contact. | 传导通过直接接触传递热量。 | 2 | 热力学
convection | kənˈvekʃn | n. | 对流 | natural convection; convection current | Convection carries heat through fluid motion. | 对流通过流体运动传递热量。 | 2 | 热力学
radiation | ˌreɪdiˈeɪʃn | n. | 辐射 | thermal radiation; blackbody radiation | Radiation transports energy without a medium. | 辐射无需介质即可传输能量。 | 1 | 热力学
microscopic | ˌmaɪkrəˈskɑːpɪk | adj. | 微观的 | microscopic state; microscopic scale | The microscopic picture explains the bulk behavior. | 微观图像解释宏观行为。 | 2 | 统计物理
macroscopic | ˌmækrəˈskɑːpɪk | adj. | 宏观的 | macroscopic variable; macroscopic scale | Macroscopic variables describe the system as a whole. | 宏观变量描述整个系统。 | 2 | 统计物理
ensemble | ɑːnˈsɑːmbl | n. | 系综 | statistical ensemble; canonical ensemble | The ensemble averages over many possible states. | 系综对许多可能状态取平均。 | 3 | 统计物理
partition | pɑːrˈtɪʃn | n. | 配分 | partition function; partition sum | The partition function sums the boltzmann weights. | 配分函数对玻尔兹曼权重求和。 | 3 | 统计物理
boltzmann | ˈboʊltsmæn | adj. | 玻尔兹曼的 | boltzmann constant; boltzmann factor | The boltzmann factor suppresses high energy states. | 玻尔兹曼因子抑制高能态。 | 3 | 统计物理
microstate | ˈmaɪkroʊsteɪt | n. | 微观态 | number of microstates; microstate energy | Each microstate specifies the exact state of every particle. | 每个微观态指定每个粒子的确切状态。 | 3 | 统计物理
degeneracy | dɪˈdʒenərəsi | n. | 简并度 | energy degeneracy; degeneracy pressure | Degeneracy inflates the count of equally likely states. | 简并度放大了等概率状态的数量。 | 3 | 统计物理
fermi | ˈfermi | adj. | 费米的 | fermi energy; fermi surface | The fermi energy separates filled and empty states. | 费米能分隔填充与空态。 | 3 | 统计物理
boson | ˈboʊsɑːn | n. | 玻色子 | boson gas; elementary boson | Bosons may occupy the same quantum state. | 玻色子可以占据同一量子态。 | 3 | 量子
fermion | ˈfermiɑːn | n. | 费米子 | fermion gas; identical fermion | Fermions obey the exclusion principle. | 费米子服从不相容原理。 | 3 | 量子
diffusion | dɪˈfjuːʒn | n. | 扩散 | thermal diffusion; diffusion equation | Diffusion spreads particles from high to low density. | 扩散使粒子从高密度向低密度移动。 | 2 | 统计物理
fluctuation | ˌflʌktʃuˈeɪʃn | n. | 涨落 | thermal fluctuation; density fluctuation | Thermal fluctuation blurs the sharp transition. | 热涨落使尖锐的相变变得模糊。 | 3 | 统计物理
phase | feɪz | n. | 相 | phase transition; phase diagram | The substance changes phase at the boiling point. | 该物质在沸点发生相变。 | 2 | 热力学
latent | ˈleɪtnt | adj. | 潜热的 | latent heat; latent energy | Latent heat is absorbed without a temperature rise. | 潜热被吸收而温度不升高。 | 3 | 热力学
vacuum | ˈvækjuːm | n. | 真空 | vacuum chamber; high vacuum | The vacuum chamber removes almost all gas. | 真空腔除去几乎全部气体。 | 2 | 实验
cryogenic | ˌkraɪəˈdʒenɪk | adj. | 低温的 | cryogenic temperature; cryogenic system | Cryogenic cooling reduces thermal noise. | 低温冷却降低热噪声。 | 3 | 实验
quantum | ˈkwɑːntəm | n. | 量子 | quantum state; quantum number | A quantum is the smallest unit of energy exchange. | 量子是能量交换的最小单位。 | 1 | 量子
quantized | ˈkwɑːntaɪzd | adj. | 量子化的 | quantized energy; quantized level | Energy is quantized in a bound system. | 束缚系统中能量是量子化的。 | 3 | 量子
wavefunction | ˈweɪvfʌŋkʃn | n. | 波函数 | wavefunction collapse; normalized wavefunction | The wavefunction encodes the probability amplitude. | 波函数编码概率幅。 | 3 | 量子
amplitude | ˈæmplɪtuːd | n. | 振幅 | probability amplitude; wave amplitude | The amplitude squared gives the probability density. | 振幅的平方给出概率密度。 | 2 | 量子
observable | əbˈzɜːrvəbl | n. | 可观测量 | observable quantity; hermitian observable | Each observable corresponds to a hermitian operator. | 每个可观测量对应一个厄米算符。 | 3 | 量子
operator | ˈɑːpəreɪtər | n. | 算符 | linear operator; hermitian operator | The momentum operator involves a spatial derivative. | 动量算符包含空间导数。 | 2 | 量子
commutation | ˌkɑːmjuˈteɪʃn | n. | 对易 | commutation relation; commutation rule | The commutation relation implies an uncertainty bound. | 对易关系蕴含不确定性下限。 | 3 | 量子
uncertainty | ʌnˈsɜːrtnti | n. | 不确定性 | uncertainty principle; uncertainty relation | The uncertainty principle limits joint precision. | 不确定性原理限制了联合精度。 | 2 | 量子
superposition | ˌsuːpərpəˈzɪʃn | n. | 叠加 | quantum superposition; superposition principle | A superposition combines several basis states. | 叠加把若干基态组合起来。 | 3 | 量子
entanglement | ɪnˈtæŋɡlmənt | n. | 纠缠 | quantum entanglement; entangled pair | Entanglement links the outcomes of distant particles. | 纠缠把远处粒子的结果联系起来。 | 3 | 量子
decoherence | ˌdiːkoʊˈhɪrəns | n. | 退相干 | decoherence time; quantum decoherence | Decoherence destroys phase coherence quickly. | 退相干迅速破坏相位相干性。 | 3 | 量子
hermitian | hɜːrˈmɪʃn | adj. | 厄米的 | hermitian matrix; hermitian operator | A hermitian operator has real eigenvalues. | 厄米算符具有实特征值。 | 3 | 量子
spin | spɪn | n. | 自旋 | spin state; spin quantum | Spin is an intrinsic angular momentum. | 自旋是内禀角动量。 | 2 | 量子
orbital | ˈɔːrbɪtl | n. | 原子轨道 | atomic orbital; orbital energy | An electron occupies the lowest available orbital. | 电子占据最低的可用轨道。 | 2 | 量子
excitation | ˌeksaɪˈteɪʃn | n. | 激发 | excitation energy; excited state | Excitation lifts the atom to a higher level. | 激发把原子提升到更高能级。 | 2 | 量子
ground | ɡraʊnd | n. | 基态 | ground state; ground level | The system relaxes to the ground state. | 系统弛豫到基态。 | 1 | 量子
tunneling | ˈtʌnəlɪŋ | n. | 隧穿 | quantum tunneling; tunneling current | Tunneling lets a particle cross a barrier. | 隧穿让粒子穿过势垒。 | 3 | 量子
relativistic | ˌrelətɪˈvɪstɪk | adj. | 相对论的 | relativistic effect; relativistic speed | Relativistic effects grow near the speed of light. | 相对论效应在接近光速时增强。 | 3 | 相对论
relativity | ˌreləˈtɪvəti | n. | 相对论 | special relativity; general relativity | Relativity redefines space and time. | 相对论重新定义了空间与时间。 | 2 | 相对论
invariant | ɪnˈveriənt | n. | 不变量 | lorentz invariant; invariant mass | The invariant is the same in every reference frame. | 该不变量在每个参考系中都相同。 | 3 | 相对论
spacetime | ˈspeɪstaɪm | n. | 时空 | curved spacetime; spacetime interval | Spacetime curvature explains gravity. | 时空弯曲解释引力。 | 2 | 相对论
lorentz | ˈlɔːrənts | adj. | 洛伦兹的 | lorentz transformation; lorentz factor | The lorentz factor grows with relative speed. | 洛伦兹因子随相对速度增大。 | 3 | 相对论
dilation | daɪˈleɪʃn | n. | 时间膨胀 | time dilation; length dilation | Time dilation slows the moving clock. | 时间膨胀使运动时钟变慢。 | 3 | 相对论
geodesic | ˌdʒiːəˈdesɪk | n. | 测地线 | geodesic equation; null geodesic | A freely falling body follows a geodesic. | 自由下落的物体沿测地线运动。 | 3 | 相对论
tensor | ˈtensər | n. | 张量 | metric tensor; tensor field | A tensor transforms in a prescribed way. | 张量按规定的规则变换。 | 3 | 相对论
nucleus | ˈnuːkliəs | n. | 原子核 | atomic nucleus; nucleus mass | The nucleus contains protons and neutrons. | 原子核包含质子和中子。 | 2 | 核物理
neutron | ˈnuːtrɑːn | n. | 中子 | free neutron; neutron star | A neutron has no electric charge. | 中子不带电荷。 | 1 | 核物理
proton | ˈproʊtɑːn | n. | 质子 | proton mass; proton beam | The proton carries a positive charge. | 质子带正电荷。 | 1 | 核物理
electron | ɪˈlektrɑːn | n. | 电子 | free electron; electron beam | An electron is much lighter than a proton. | 电子比质子轻得多。 | 1 | 核物理
radioactivity | ˌreɪdioʊækˈtɪvəti | n. | 放射性 | natural radioactivity; radioactivity decay | Radioactivity decreases with a fixed half life. | 放射性按固定半衰期衰减。 | 2 | 核物理
decay | dɪˈkeɪ | n. | 衰变 | radioactive decay; decay constant | The decay constant sets the half life. | 衰变常数决定半衰期。 | 2 | 核物理
fission | ˈfɪʃn | n. | 裂变 | nuclear fission; fission reaction | Fission releases energy by splitting heavy nuclei. | 裂变通过分裂重核释放能量。 | 2 | 核物理
fusion | ˈfjuːʒn | n. | 聚变 | nuclear fusion; fusion reaction | Fusion powers the core of the sun. | 聚变驱动太阳核心。 | 2 | 核物理
redshift | ˈredʃɪft | n. | 红移 | cosmological redshift; redshift measurement | Redshift tells how fast the source recedes. | 红移说明光源远离得多快。 | 3 | 相对论
experiment | ɪkˈsperɪmənt | n. | 实验 | controlled experiment; experiment design | The experiment tests the prediction directly. | 该实验直接检验该预测。 | 1 | 实验
measurement | ˈmeʒərmənt | n. | 测量 | precise measurement; measurement error | Measurement uncertainty must be reported. | 必须报告测量不确定度。 | 1 | 实验
calibration | ˌkælɪˈbreɪʃn | n. | 校准 | calibration curve; sensor calibration | Calibration removes systematic instrument error. | 校准消除仪器的系统误差。 | 2 | 实验
apparatus | ˌæpəˈrætəs | n. | 装置 | experimental apparatus; vacuum apparatus | The apparatus must be aligned before each run. | 每次运行前装置必须对准。 | 2 | 实验
procedure | prəˈsiːdʒər | n. | 步骤 | experimental procedure; standard procedure | The procedure is repeated to check reproducibility. | 重复该步骤以检验可重复性。 | 1 | 实验
reproducibility | ˌriːprəˌduːsəˈbɪləti | n. | 可重复性 | reproducibility issue; reproducibility check | Reproducibility is the foundation of good science. | 可重复性是良好科学的基础。 | 3 | 实验
precision | prɪˈsɪʒn | n. | 精密度 | high precision; precision limit | Precision describes how close repeated readings are. | 精密度描述重复读数的接近程度。 | 2 | 实验
accuracy | ˈækjərəsi | n. | 准确度 | measurement accuracy; high accuracy | Accuracy describes closeness to the true value. | 准确度描述与真值的接近程度。 | 2 | 实验
resolution | ˌrezəˈluːʃn | n. | 分辨率 | spatial resolution; resolution limit | Better resolution reveals finer structure. | 更高的分辨率揭示更精细的结构。 | 2 | 实验
noise | nɔɪz | n. | 噪声 | background noise; signal to noise | Averaging reduces the random noise. | 平均降低随机噪声。 | 1 | 实验
signal | ˈsɪɡnəl | n. | 信号 | weak signal; signal processing | The signal rises above the background after filtering. | 滤波后信号高于背景。 | 1 | 实验
error | ˈerər | n. | 误差 | systematic error; random error | Random error shrinks as the sample grows. | 随机误差随样本增大而减小。 | 1 | 实验
tolerance | ˈtɑːlərəns | n. | 容差 | tolerance range; fabrication tolerance | The part is machined within a tight tolerance. | 该零件在严格容差内加工。 | 2 | 实验
replicate | ˈreplɪkeɪt | n. | 实验复本 | biological replicate; independent replicate | Each replicate uses a fresh sample. | 每个复本使用新样品。 | 3 | 实验
protocol | ˈproʊtəkɔːl | n. | 方案 | experimental protocol; test protocol | The protocol specifies every step of the run. | 方案规定了运行的每一步。 | 2 | 实验
verify | ˈverɪfaɪ | v. | 验证 | verify result; verify prediction | The team ran a second test to verify the result. | 团队进行第二次测试以验证结果。 | 1 | 论文
derive | dɪˈraɪv | v. | 推导 | derive equation; derive from | We derive the result from the basic axioms. | 我们从基本公理推导出该结果。 | 1 | 论文
theorem | ˈθiːərəm | n. | 定理 | proved theorem; theorem statement | The theorem holds for every finite group. | 该定理对每个有限群成立。 | 2 | 论文
lemma | ˈlemə | n. | 引理 | auxiliary lemma; lemma proof | The lemma provides the key estimate. | 该引理提供关键的估计。 | 3 | 论文
proof | pruːf | n. | 证明 | rigorous proof; proof sketch | The proof relies on a clever substitution. | 证明依赖一个巧妙的代换。 | 1 | 论文
corollary | ˈkɔːrəleri | n. | 推论 | immediate corollary; corollary result | The corollary follows directly from the theorem. | 该推论直接由定理得出。 | 3 | 论文
abstract | ˈæbstrækt | n. | 摘要 | paper abstract; abstract section | The abstract summarizes the main findings in a few lines. | 摘要用几行总结主要发现。 | 1 | 论文
manuscript | ˈmænjuskrɪpt | n. | 稿件 | revised manuscript; manuscript draft | The manuscript was sent to three referees. | 稿件被送给三位审稿人。 | 2 | 论文
referee | ˌrefəˈriː | n. | 审稿人 | referee report; anonymous referee | The referee asked for a clearer derivation. | 审稿人要求更清晰的推导。 | 2 | 论文
revision | rɪˈvɪʒn | n. | 修改稿 | major revision; minor revision | The revision addresses every comment. | 修改稿回应了每一条意见。 | 2 | 论文
citation | saɪˈteɪʃn | n. | 引用 | citation format; citation count | Every claim needs a proper citation. | 每个论断都需要恰当的引用。 | 2 | 论文
bibliography | ˌbɪbliˈɑːɡrəfi | n. | 参考文献 | annotated bibliography; bibliography entry | The bibliography lists all referenced works. | 参考文献列出所有被引用的著作。 | 3 | 论文
appendix | əˈpendɪks | n. | 附录 | technical appendix; appendix table | The long computation is moved to the appendix. | 冗长的计算被移到附录。 | 2 | 论文
figure | ˈfɪɡjər | n. | 插图 | figure caption; figure legend | The figure shows the measured spectrum. | 该图显示测得的谱。 | 1 | 论文
legend | ˈledʒənd | n. | 图例 | figure legend; legend label | The legend explains the meaning of each marker. | 图例解释每个标记的含义。 | 2 | 论文
caption | ˈkæpʃn | n. | 图注 | figure caption; table caption | The caption states the conditions of the run. | 图注说明该次运行的条件。 | 2 | 论文
supplementary | ˌsʌplɪˈmentri | adj. | 补充的 | supplementary material; supplementary data | The supplementary material contains the raw data. | 补充材料包含原始数据。 | 2 | 论文
peer | pɪr | n. | 同行 | peer review; peer reviewer | Peer review filters weak submissions. | 同行评审筛除薄弱的投稿。 | 2 | 论文
journal | ˈdʒɜːrnl | n. | 期刊 | academic journal; journal article | The journal requires a data availability statement. | 该期刊要求数据可得性声明。 | 1 | 论文
preprint | ˈpriːprɪnt | n. | 预印本 | preprint server; preprint version | The preprint appeared months before publication. | 预印本比正式发表早数月出现。 | 3 | 论文
plagiarism | ˈpleɪdʒərɪzəm | n. | 抄袭 | plagiarism check; avoid plagiarism | Plagiarism violates research ethics. | 抄袭违反科研伦理。 | 2 | 论文
`
export const SENTENCES_RAW = `
Let us differentiate the potential with respect to position and set the result to zero. | 让我们对势能关于位置求导并令结果为零。 | 课堂讲解 | 2 | differentiate; potential
This integral converges only when the exponent stays below minus one. | 只有当指数小于负一时，这个积分才收敛。 | 习题讨论 | 2 | integral; converge
The matrix is symmetric, so its eigenvectors can be chosen orthogonal. | 该矩阵是对称的，因此其特征向量可以选为正交的。 | 课堂讲解 | 2 | symmetric; eigenvector
A nonzero determinant guarantees that the linear system has a unique solution. | 行列式非零保证该线性方程组有唯一解。 | 习题讨论 | 1 | determinant; solution
We expand the function around the fixed point and keep terms up to second order. | 我们在不动点附近展开函数并保留到二阶项。 | 课堂讲解 | 2 | expand; fixed point
The gradient vanishes at every local extremum of a smooth function. | 光滑函数的每个局部极值处梯度为零。 | 课堂讲解 | 1 | gradient; extremum
The sequence is bounded but does not converge to any limit. | 该数列有界但不收敛到任何极限。 | 习题讨论 | 1 | sequence; limit
Please compute the rank of the coefficient matrix before you solve the system. | 解方程组前请先计算系数矩阵的秩。 | 作业讲评 | 1 | rank; coefficient
The divergence of the magnetic field is zero because there are no magnetic monopoles. | 由于不存在磁单极子，磁场的散度为零。 | 课堂讲解 | 3 | divergence; monopole
A linear map sends the zero vector to the zero vector by definition. | 按定义，线性映射把零向量映为零向量。 | 课堂讲解 | 1 | linear; zero vector
The sample mean is an unbiased estimator of the population mean. | 样本均值是总体均值的无偏估计量。 | 数据分析 | 2 | mean; estimator
The confidence interval was computed at the ninety five percent level. | 置信区间按百分之九十五的水平计算。 | 数据分析 | 2 | confidence; interval
Correlation between the two variables is strong, but it does not prove causation. | 两个变量之间相关性强，但这不能证明因果。 | 结果讨论 | 2 | correlation; causation
The likelihood function reaches its maximum near the boundary of the parameter space. | 似然函数在参数空间边界附近达到最大。 | 课堂讲解 | 3 | likelihood; parameter
We reject the null hypothesis because the p value falls below zero point zero five. | 因为 p 值低于零点零五，我们拒绝原假设。 | 数据分析 | 2 | hypothesis; p value
The posterior distribution updates the prior with the observed data. | 后验分布用观测数据更新先验。 | 课堂讲解 | 3 | posterior; prior
A single outlier can push the regression line far from the trend. | 单个离群值就能把回归线推离趋势。 | 结果讨论 | 2 | outlier; regression
The variance of the estimator decreases as the sample size grows. | 估计量的方差随样本量增大而减小。 | 数据分析 | 1 | variance; sample
The binomial model assumes a fixed number of independent trials. | 二项模型假设进行固定次数的独立试验。 | 课堂讲解 | 2 | binomial; trial
The simulation draws ten thousand random samples from the target distribution. | 该模拟从目标分布中抽取一万个随机样本。 | 数据分析 | 2 | simulation; distribution
The proof proceeds by induction on the number of vertices. | 证明对顶点数作归纳。 | 课堂讲解 | 2 | induction; vertex
Every connected graph without a cycle is a tree. | 每个无环连通图都是树。 | 课堂讲解 | 1 | connected; tree
The shortest path can be found with a breadth first traversal. | 最短路径可以用广度优先遍历求出。 | 课堂讲解 | 2 | shortest path; traversal
A bipartite graph splits its vertices into two independent sets. | 二部图把顶点分成两个独立集。 | 课堂讲解 | 3 | bipartite; vertex
The adjacency matrix of the network is sparse and almost diagonal. | 该网络的邻接矩阵稀疏且近似对角。 | 数据分析 | 2 | adjacency; matrix
Assume for contradiction that no such integer exists. | 反设不存在这样的整数。 | 课堂讲解 | 2 | contradiction; integer
The algorithm runs in linear time if the input graph is sparse. | 如果输入图是稀疏的，该算法以线性时间运行。 | 结果讨论 | 2 | algorithm; sparse
A perfect matching pairs every vertex exactly once. | 完美匹配把每个顶点恰好配对一次。 | 课堂讲解 | 3 | matching; vertex
We color the map so that adjacent regions never share a color. | 我们给地图染色，使相邻区域不共享同一种颜色。 | 习题讨论 | 2 | coloring; adjacent
The universal quantifier in this formula ranges over all real numbers. | 该公式中的全称量词遍历所有实数。 | 课堂讲解 | 3 | quantifier; formula
The curvature of the surface changes sign along the neck. | 曲面沿颈部改变曲率的符号。 | 课堂讲解 | 3 | curvature; surface
A sphere and a torus are not homeomorphic because they have different genus. | 球面与环面不同胚，因为它们的亏格不同。 | 课堂讲解 | 3 | homeomorphic; genus
The open ball is a typical neighborhood in a metric space. | 开球是度量空间中的典型邻域。 | 课堂讲解 | 2 | neighborhood; metric
Orthogonal projection onto a convex set is unique. | 到凸集上的正交投影是唯一的。 | 习题讨论 | 2 | projection; convex
The rotation matrix preserves both lengths and angles. | 旋转矩阵保持长度和角度不变。 | 课堂讲解 | 1 | rotation; matrix
Gravity acts along the geodesic in a curved spacetime. | 引力沿弯曲时空中的测地线作用。 | 课堂讲解 | 3 | gravity; geodesic
The total momentum of an isolated system stays constant. | 孤立系统的总动量保持不变。 | 课堂讲解 | 1 | momentum; isolated
The pendulum oscillates with a period that depends on its length. | 单摆以取决于其长度的周期振动。 | 实验操作 | 1 | pendulum; period
Kinetic energy is converted into potential energy as the ball rises. | 球上升时动能转化为势能。 | 课堂讲解 | 1 | kinetic; potential
The damping ratio determines how fast the oscillation dies out. | 阻尼比决定振动衰减的快慢。 | 结果讨论 | 2 | damping; oscillation
Internal friction turns part of the mechanical energy into heat. | 内摩擦把部分机械能转化为热。 | 结果讨论 | 2 | friction; energy
The satellite remains in a stable circular orbit around the earth. | 卫星保持在地球周围的稳定圆轨道上。 | 结果讨论 | 1 | orbit; satellite
The lagrangian of the system is the difference between kinetic and potential energy. | 该系统的拉格朗日量是动能与势能之差。 | 课堂讲解 | 3 | lagrangian; energy
Flow along a streamline is steady in the ideal case. | 理想情况下沿流线的流动是定常的。 | 课堂讲解 | 2 | streamline; flow
Turbulence makes the pressure reading fluctuate wildly. | 湍流使压强读数剧烈波动。 | 实验操作 | 2 | turbulence; pressure
The electric field points away from a positive charge. | 电场从正电荷向外指。 | 课堂讲解 | 1 | electric field; charge
The capacitor stores charge until the voltage reaches the supply level. | 电容器储存电荷直到电压达到电源水平。 | 实验操作 | 2 | capacitor; voltage
Resistance doubles when the wire length doubles at fixed cross section. | 横截面固定时，导线长度加倍，电阻也加倍。 | 习题讨论 | 1 | resistance; wire
Alternating current reverses direction many times per second. | 交流电每秒多次改变方向。 | 课堂讲解 | 1 | current; alternating
The impedance of the coil rises with frequency. | 线圈的阻抗随频率升高而增大。 | 结果讨论 | 3 | impedance; frequency
The dielectric slab is inserted between the two plates. | 把电介质板插入两板之间。 | 实验操作 | 2 | dielectric; plate
The magnetic flux through the loop changes as the magnet approaches. | 磁体靠近时通过回路的磁通量发生变化。 | 实验操作 | 2 | flux; magnet
Induction produces a current only while the flux is changing. | 只有在磁通量变化时感应才产生电流。 | 课堂讲解 | 2 | induction; flux
The diffraction pattern shows a bright central maximum. | 衍射图样显示一个明亮的中央极大。 | 实验现象 | 2 | diffraction; pattern
Two coherent beams create stable interference fringes. | 两束相干光产生稳定的干涉条纹。 | 实验现象 | 3 | coherent; interference
The spectrum of the discharge tube contains sharp emission lines. | 放电管的光谱包含锐利的发射线。 | 实验现象 | 2 | spectrum; emission
Refraction at the interface bends the beam toward the normal. | 界面处的折射使光束向法线弯折。 | 课堂讲解 | 2 | refraction; normal
Connect the ammeter in series and the voltmeter in parallel. | 把电流表串联、电压表并联接入。 | 实验操作 | 1 | ammeter; voltmeter
The oscilloscope trace becomes stable once the trigger level is set. | 触发电平设定后示波器波形变得稳定。 | 实验操作 | 2 | oscilloscope; trigger
Heat flows spontaneously from the hotter body to the colder one. | 热自发地从较热的物体流向较冷的物体。 | 课堂讲解 | 1 | heat; spontaneous
The entropy of an isolated system never decreases. | 孤立系统的熵永不减少。 | 课堂讲解 | 2 | entropy; isolated
In an adiabatic expansion the gas does work at the cost of internal energy. | 绝热膨胀中气体消耗内能做功。 | 课堂讲解 | 3 | adiabatic; internal energy
The carnot cycle sets the theoretical limit on heat engine efficiency. | 卡诺循环给出热机效率的理论极限。 | 课堂讲解 | 3 | carnot; efficiency
The partition function sums the boltzmann weight of every microstate. | 配分函数对每个微观态的玻尔兹曼权重求和。 | 课堂讲解 | 3 | partition; microstate
Thermal fluctuations blur the sharp phase transition in a small sample. | 在小样品中热涨落使尖锐的相变变得模糊。 | 结果讨论 | 3 | fluctuation; phase
Conduction and convection both carry heat through the sample. | 传导与对流都通过样品传递热量。 | 课堂讲解 | 2 | conduction; convection
The compressibility of the gas is measured at constant temperature. | 该气体的压缩率在恒温下测量。 | 实验操作 | 3 | compressibility; constant
The kelvin scale starts at absolute zero. | 开尔文温标从绝对零度开始。 | 课堂讲解 | 1 | kelvin; absolute zero
Latent heat is released when the vapor condenses. | 蒸汽凝结时释放潜热。 | 课堂讲解 | 2 | latent; condense
The cryogenic stage keeps the detector near four kelvin. | 低温级使探测器保持在四开尔文附近。 | 实验操作 | 3 | cryogenic; detector
The wavefunction collapses to an eigenstate after the measurement. | 测量后波函数坍缩到某个本征态。 | 课堂讲解 | 3 | wavefunction; eigenstate
Two observables can be measured jointly only if their operators commute. | 只有当相应算符对易时，两个可观测量才能同时测量。 | 课堂讲解 | 3 | observable; commute
The uncertainty relation limits how precisely position and momentum can be known. | 不确定性关系限制了位置与动量能被知晓的精度。 | 课堂讲解 | 2 | uncertainty; momentum
Decoherence explains why macroscopic objects show no interference. | 退相干解释了为什么宏观物体不显示干涉。 | 课堂讲解 | 3 | decoherence; interference
Quantum tunneling allows the particle to pass through the barrier. | 量子隧穿使粒子穿过势垒。 | 课堂讲解 | 3 | tunneling; barrier
The spin of the electron takes only two possible values along an axis. | 电子自旋沿某一轴只取两个可能值。 | 课堂讲解 | 2 | spin; electron
The atom drops to the ground state and emits a photon. | 原子跃迁到基态并发出一个光子。 | 课堂讲解 | 2 | ground state; photon
Relativistic effects become important as the speed approaches the speed of light. | 当速度接近光速时相对论效应变得重要。 | 课堂讲解 | 2 | relativistic; speed
Time dilation makes the moving clock run slower than the lab clock. | 时间膨胀使运动时钟比实验室时钟走得慢。 | 课堂讲解 | 3 | dilation; clock
The invariant interval is the same in every inertial frame. | 不变间隔在每个惯性系中都相同。 | 课堂讲解 | 3 | invariant; frame
Fission of heavy nuclei releases both energy and neutrons. | 重核裂变同时释放能量和中子。 | 课堂讲解 | 2 | fission; neutron
Fusion in the solar core converts hydrogen into helium. | 太阳核心的聚变把氢转化为氦。 | 课堂讲解 | 2 | fusion; hydrogen
The redshift of distant galaxies supports the expansion of the universe. | 遥远星系的红移支持宇宙膨胀。 | 结果讨论 | 3 | redshift; galaxy
The nucleus is held together by the strong force. | 原子核由强力束缚在一起。 | 课堂讲解 | 2 | nucleus; strong force
Radioactivity falls to half its initial value after one half life. | 经过一个半衰期放射性降到初始值的一半。 | 结果讨论 | 2 | radioactivity; decay
Calibrate the sensor with a standard weight before each session. | 每次测量前用标准砝码校准传感器。 | 实验操作 | 1 | calibrate; sensor
The apparatus must be aligned to within a tenth of a millimeter. | 装置必须对准到十分之一毫米以内。 | 实验操作 | 2 | apparatus; align
We repeated the measurement five times to estimate the random error. | 我们重复测量五次以估计随机误差。 | 实验操作 | 2 | measurement; error
The precision is high, but the accuracy is limited by a systematic offset. | 精密度很高，但准确度受系统偏移限制。 | 结果讨论 | 2 | precision; accuracy
Better resolution reveals the fine structure of the spectrum. | 更高的分辨率揭示光谱的精细结构。 | 结果讨论 | 2 | resolution; spectrum
The signal to noise ratio improves after averaging many scans. | 对多次扫描取平均后信噪比提高。 | 数据分析 | 2 | signal; noise
The experimental protocol specifies the temperature and the scan rate. | 实验方案规定了温度和扫描速率。 | 实验操作 | 2 | protocol; scan
The manuscript was accepted after a minor revision. | 稿件在少量修改后被接受。 | 论文写作 | 1 | manuscript; revision
The referee questioned the derivation of equation twelve. | 审稿人对第十二式的推导提出质疑。 | 审稿意见 | 2 | referee; derivation
Add a citation for every claim you borrow from the literature. | 对你从文献借用的每个论断都要加引用。 | 论文写作 | 1 | citation; literature
The supplementary material contains the raw data and the code. | 补充材料包含原始数据和代码。 | 论文写作 | 2 | supplementary; raw data
The figure caption should explain every symbol used in the plot. | 图注应解释图中使用的每个符号。 | 论文写作 | 1 | caption; symbol
Our proof of the lemma relies on a known inequality. | 我们对引理的证明依赖一个已知不等式。 | 课堂讲解 | 3 | lemma; inequality
Peer review delayed the publication by several months. | 同行评审使发表推迟了数月。 | 组会报告 | 2 | peer review; publication
The abstract states the main result in three sentences. | 摘要用三句话陈述主要结果。 | 论文写作 | 1 | abstract; result
`
