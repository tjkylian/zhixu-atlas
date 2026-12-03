/**
 * 内置知识库：计算机与 Python 基础
 * --------------------------------
 * 只提供定义、公式、模型映射与可核查来源，不计入用户学习数据。
 */

import type { KnowledgeConcept } from './types'

export const PYTHON_CONCEPTS: KnowledgeConcept[] = [
  {
    key: 'py-assignment',
    name: '变量与赋值',
    english: 'variable and assignment',
    aliases: ['赋值语句'],
    subject: '计算机与Python基础',
    definition:
      '变量是指向对象的名称。赋值语句把右侧对象绑定到左侧名称，变量本身不存放值也不声明类型，重新赋值只是改变名字的指向。',
    formula: 'name = value',
    pitfalls:
      '赋值不复制对象：a = b 让两个名字指向同一对象，若对象可变，通过任一名修改都会互相影响。',
    related: ['整数类型', '浮点数类型', '类型转换'],
    sourceName: 'Python 官方教程《An Informal Introduction to Python》',
    sourceUrl: 'https://docs.python.org/3/tutorial/introduction.html',
    modelId: 'py-assignment',
  },
  {
    key: 'py-int',
    name: '整数类型',
    english: 'integer',
    aliases: ['int', '整型'],
    subject: '计算机与Python基础',
    definition:
      '表示不带小数部分的整数值，支持任意精度，不会像 C 语言那样发生溢出；可用十进制及二、八、十六进制字面量书写。',
    formula: 'x = 42  # 42 == 0b101010 == 0o52 == 0x2A',
    pitfalls:
      '整除 // 向负无穷取整（-7 // 2 得 -4），而 int() 截断小数时向零取整（int(-3.7) 得 -3）。',
    related: ['浮点数类型', '布尔类型', '类型转换'],
    sourceName: 'Python 标准库参考《Built-in Types》',
    sourceUrl: 'https://docs.python.org/3/library/stdtypes.html',
  },
  {
    key: 'py-float',
    name: '浮点数类型',
    english: 'floating point number',
    aliases: ['float', '浮点型'],
    subject: '计算机与Python基础',
    definition:
      '按 IEEE 754 双精度二进制格式存储的实数类型，可写小数或指数形式；由于二进制表示限制，多数十进制小数不能被精确存储。',
    formula: 'x = 3.14  # 1.5e-3',
    pitfalls:
      '0.1 + 0.2 == 0.3 结果为 False；比较浮点数应使用 math.isclose 或给定误差范围，不能直接用 ==。',
    related: ['整数类型', '算术运算符'],
    sourceName: 'Python 官方教程《Floating Point Arithmetic: Issues and Limitations》',
    sourceUrl: 'https://docs.python.org/3/tutorial/floatingpoint.html',
  },
  {
    key: 'py-str',
    name: '字符串类型',
    english: 'string',
    aliases: ['str', '字符串'],
    subject: '计算机与Python基础',
    definition:
      '由 Unicode 字符组成的不可变序列，可用单引号、双引号或三引号包围；创建后不能就地修改，任何“修改”都会产生新字符串。',
    formula: "s = 'hello'  # 也可写作 \"hello\"",
    pitfalls:
      "字符串不可变，s[0] = 'H' 会抛 TypeError；大量拼接应使用 join，而不是在循环中用 + 累积。",
    related: ['字符串格式化', '字符串方法', '转义字符'],
    sourceName: 'Python 标准库参考《Text Sequence Type — str》',
    sourceUrl: 'https://docs.python.org/3/library/stdtypes.html#text-sequence-type-str',
  },
  {
    key: 'py-bool',
    name: '布尔类型',
    english: 'boolean',
    aliases: ['bool', '布尔值'],
    subject: '计算机与Python基础',
    definition:
      '只有 True 与 False 两个取值，是整数类型的子类（True 等于 1，False 等于 0），主要用于条件判断与逻辑运算的结果。',
    formula: 'flag = True  # True == 1, False == 0',
    related: ['真值测试', '比较运算符', '逻辑运算符'],
    sourceName: 'Python 标准库参考《Built-in Types》',
    sourceUrl: 'https://docs.python.org/3/library/stdtypes.html#boolean-type-bool',
  },
  {
    key: 'py-type-conversion',
    name: '类型转换',
    english: 'type conversion',
    aliases: ['强制类型转换'],
    subject: '计算机与Python基础',
    definition:
      '用 int()、float()、str()、bool() 等构造器把值转换成另一种类型的操作，属于显式转换；Python 不会在不兼容类型之间自动隐式转换。',
    formula: "int('42'), float('3.5'), str(7)",
    pitfalls:
      "int('3.5') 会抛 ValueError，因为该字符串不是合法整数表示，应先 float 再 int；int(3.9) 得 3 而非 4。",
    related: ['整数类型', '浮点数类型', '字符串类型'],
    sourceName: 'Python 标准库参考《Built-in Functions》',
    sourceUrl: 'https://docs.python.org/3/library/functions.html',
  },
  {
    key: 'py-arithmetic-operators',
    name: '算术运算符',
    english: 'arithmetic operators',
    subject: '计算机与Python基础',
    definition:
      '对数值执行加、减、乘、除、整除、取余与幂运算的运算符；结果类型由参与运算的对象决定，整数与浮点混合运算得浮点数。',
    formula: '+  -  *  /  //  %  **',
    pitfalls:
      '/ 的商总是浮点数；// 对负数向下取整；** 优先级高于一元负号，因此 -2 ** 2 等于 -4。',
    related: ['整数类型', '浮点数类型', '比较运算符'],
    sourceName: 'Python 语言参考《Arithmetic conversions》',
    sourceUrl: 'https://docs.python.org/3/reference/expressions.html#arithmetic-conversions',
  },
  {
    key: 'py-comparison-operators',
    name: '比较运算符',
    english: 'comparison operators',
    subject: '计算机与Python基础',
    definition:
      '比较两个值并返回布尔值的运算符，包括 ==、!=、<、<=、>、>=；连续书写时按链式比较理解，等价于多个比较取逻辑与。',
    formula: 'a == b, a != b, a < b, 1 < x < 10',
    pitfalls:
      '== 比较值是否相等，is 比较是否为同一对象；判断 None 应使用 is None 而不是 == None。',
    related: ['布尔类型', '逻辑运算符', '条件分支'],
    sourceName: 'Python 语言参考《Comparisons》',
    sourceUrl: 'https://docs.python.org/3/reference/expressions.html#comparisons',
  },
  {
    key: 'py-logical-operators',
    name: '逻辑运算符',
    english: 'logical operators',
    aliases: ['布尔运算符'],
    subject: '计算机与Python基础',
    definition:
      'and、or、not 三个运算符，前两者短路求值：and 遇到首个假值即停止，or 遇到首个真值即停止，结果返回操作数本身而非布尔值。',
    formula: 'a and b, a or b, not a',
    pitfalls:
      "and/or 返回的是操作数本身，如 0 or 'x' 得 'x'，因此不能假定结果一定是 True 或 False。",
    related: ['布尔类型', '真值测试', '比较运算符'],
    sourceName: 'Python 语言参考《Boolean operations》',
    sourceUrl: 'https://docs.python.org/3/reference/expressions.html#boolean-operations',
  },
  {
    key: 'py-branch',
    name: '条件分支',
    english: 'conditional statements',
    aliases: ['if 语句', '分支结构'],
    subject: '计算机与Python基础',
    definition:
      '按条件真假选择执行路径的语句结构，由 if、可选的 elif 与 else 组成，自上而下执行第一个条件为真的分支，用缩进划分代码块。',
    formula: 'if cond: … elif cond2: … else: …',
    pitfalls:
      '条件后必须写冒号，代码块靠缩进而非花括号界定；缩进不一致会引发 IndentationError。',
    related: ['比较运算符', '真值测试', '条件表达式'],
    sourceName: 'Python 官方教程《More Control Flow Tools》',
    sourceUrl: 'https://docs.python.org/3/tutorial/controlflow.html#if-statements',
    modelId: 'py-branch',
  },
  {
    key: 'py-truthiness',
    name: '真值测试',
    english: 'truth value testing',
    subject: '计算机与Python基础',
    definition:
      '任何对象都可在条件中判定真假：None、False、数值 0、空字符串与空容器为假，其余对象默认为真，可通过 __bool__ 自定义。',
    formula: 'if obj: …',
    pitfalls:
      '空容器为假，因此 if lst: 只判断列表是否非空，不能用来判断该名字是否已定义。',
    related: ['布尔类型', '条件分支', '逻辑运算符'],
    sourceName: 'Python 标准库参考《Truth Value Testing》',
    sourceUrl: 'https://docs.python.org/3/library/stdtypes.html#truth-value-testing',
  },
  {
    key: 'py-conditional-expression',
    name: '条件表达式',
    english: 'conditional expression',
    aliases: ['三元表达式'],
    subject: '计算机与Python基础',
    definition:
      '在一个表达式中根据条件从两个值里选一个，形如“值1 if 条件 else 值2”，是把最简单的 if/else 取值写在一行的形式。',
    formula: 'x if cond else y',
    pitfalls:
      '条件写在两个值之间，顺序不能调换；它只能用来取值，不能替代含多条语句的分支结构。',
    related: ['条件分支', '真值测试'],
    sourceName: 'Python 语言参考《Conditional expressions》',
    sourceUrl: 'https://docs.python.org/3/reference/expressions.html#conditional-expressions',
  },
  {
    key: 'py-for-loop',
    name: 'for 循环',
    english: 'for loop',
    subject: '计算机与Python基础',
    definition:
      '依次取出可迭代对象（列表、字符串、range 等）中的每个元素并执行循环体的语句，无需手动维护下标与终止条件。',
    formula: 'for item in iterable: …',
    pitfalls:
      '遍历列表的同时增删元素会跳过或重复处理某些元素，应先复制一份或用推导式生成新列表。',
    related: ['range 函数', 'break 与 continue', 'while 循环', '推导式'],
    sourceName: 'Python 官方教程《for Statements》',
    sourceUrl: 'https://docs.python.org/3/tutorial/controlflow.html#for-statements',
    modelId: 'py-loop',
  },
  {
    key: 'py-while-loop',
    name: 'while 循环',
    english: 'while loop',
    subject: '计算机与Python基础',
    definition:
      '在条件为真期间反复执行循环体的语句，每次迭代前重新求值条件，适用于循环次数事先无法确定的场景。',
    formula: 'while cond: …',
    pitfalls: '若循环体内没有改变影响条件的变量，就会陷入死循环，需要在循环体中推进状态。',
    related: ['for 循环', 'break 与 continue', '条件分支'],
    sourceName: 'Python 语言参考《The while statement》',
    sourceUrl: 'https://docs.python.org/3/reference/compound_stmts.html#the-while-statement',
  },
  {
    key: 'py-range',
    name: 'range 函数',
    english: 'range function',
    subject: '计算机与Python基础',
    definition:
      '生成等差数列的可迭代对象，接受 start、stop、step 三个整数参数，包含起点不含终点，按需计算而不在内存中展开整个序列。',
    formula: 'range(stop) / range(start, stop[, step])',
    conditions: 'step 为不等于 0 的整数，stop 是开区间端点。',
    pitfalls:
      'range(5) 产生 0 到 4；range 对象不是列表，倒序遍历可用 range(n-1, -1, -1) 或 reversed()。',
    related: ['for 循环', '列表索引与切片'],
    sourceName: 'Python 标准库参考《range》',
    sourceUrl: 'https://docs.python.org/3/library/stdtypes.html#range',
  },
  {
    key: 'py-break-continue',
    name: 'break 与 continue',
    english: 'break and continue',
    subject: '计算机与Python基础',
    definition:
      'break 立即结束当前最内层循环，continue 跳过本次迭代剩余语句直接开始下一次迭代；两者都只作用于最内层循环。',
    formula: 'break / continue',
    pitfalls:
      '两者都不会结束整个函数；循环因 break 退出时，循环的 else 子句不会执行。',
    related: ['for 循环', 'while 循环', '条件分支'],
    sourceName: 'Python 官方教程《break and continue Statements》',
    sourceUrl:
      'https://docs.python.org/3/tutorial/controlflow.html#break-and-continue-statements-and-else-clauses-on-loops',
  },
  {
    key: 'py-function-definition',
    name: '函数定义',
    english: 'function definition',
    aliases: ['def 语句'],
    subject: '计算机与Python基础',
    definition:
      '用 def 语句把一段代码封装成可重复调用的函数并绑定名称；函数体只在被调用时执行，首行可写文档字符串说明用途。',
    formula: 'def name(params): …',
    pitfalls:
      '定义只是创建函数对象，不会执行函数体；忘记在 def 行末加冒号或缩进不一致都会报语法错误。',
    related: ['参数与实参', '返回值', '默认参数'],
    sourceName: 'Python 官方教程《Defining Functions》',
    sourceUrl: 'https://docs.python.org/3/tutorial/controlflow.html#defining-functions',
  },
  {
    key: 'py-parameters-arguments',
    name: '参数与实参',
    english: 'parameters and arguments',
    aliases: ['形参与实参'],
    subject: '计算机与Python基础',
    definition:
      '函数定义时括号内的变量称为参数（形参），调用时传入的具体值称为实参；实参可按位置或按关键字名称传给对应的形参。',
    formula: 'def f(a, b): …  # f(1, 2) 或 f(b=2, a=1)',
    pitfalls: '位置实参与关键字实参混用时，关键字实参必须写在所有位置实参之后。',
    related: ['函数定义', '默认参数', '可变参数'],
    sourceName: 'Python 官方教程《More on Defining Functions》',
    sourceUrl: 'https://docs.python.org/3/tutorial/controlflow.html#more-on-defining-functions',
  },
  {
    key: 'py-default-parameter',
    name: '默认参数',
    english: 'default argument',
    subject: '计算机与Python基础',
    definition:
      '在函数定义时为形参指定默认值，调用时若未传入该实参就使用默认值；带默认值的参数必须排在不带默认值的参数之后。',
    formula: 'def f(a, b=1): …',
    pitfalls:
      '默认值只在定义时求值一次，因此不要用 [] 等可变对象作默认值，否则多次调用会共享同一个对象。',
    related: ['参数与实参', '可变参数', '函数定义'],
    sourceName: 'Python 官方教程《Default Argument Values》',
    sourceUrl: 'https://docs.python.org/3/tutorial/controlflow.html#default-argument-values',
  },
  {
    key: 'py-varargs',
    name: '可变参数',
    english: 'variadic parameters',
    aliases: ['*args', '**kwargs'],
    subject: '计算机与Python基础',
    definition:
      '在形参名前加 * 把多余的按位置传入的实参收集为元组，加 ** 把多余的关键字实参收集为字典，使函数可接受任意数量的实参。',
    formula: 'def f(*args, **kwargs): …',
    pitfalls:
      'args 与 kwargs 只是约定名称；调用处的 *、** 表示解包序列或字典，与定义处收集的含义正好相反。',
    related: ['参数与实参', '默认参数', '函数定义'],
    sourceName: 'Python 官方教程《Arbitrary Argument Lists》',
    sourceUrl: 'https://docs.python.org/3/tutorial/controlflow.html#arbitrary-argument-lists',
  },
  {
    key: 'py-return',
    name: '返回值',
    english: 'return value',
    aliases: ['return 语句'],
    subject: '计算机与Python基础',
    definition:
      'return 语句把表达式的值交回调用处并立即结束函数执行；若函数没有 return 语句或只写裸 return，则返回 None。',
    formula: 'return expr',
    pitfalls:
      '函数不会自动返回最后一条语句的值；把函数当作过程使用时，调用结果实际上是 None。',
    related: ['函数定义', '参数与实参', '递归'],
    sourceName: 'Python 官方教程《Defining Functions》',
    sourceUrl: 'https://docs.python.org/3/tutorial/controlflow.html#defining-functions',
  },
  {
    key: 'py-list',
    name: '列表',
    english: 'list',
    subject: '计算机与Python基础',
    definition:
      '有序、可变、元素类型不限且允许重复的序列，用方括号书写，支持索引访问、切片、增删元素以及原地排序。',
    formula: 'nums = [1, 2, 3]',
    pitfalls:
      'b = a 只复制引用，改 b 会同时改变 a；需要独立副本应使用 a.copy() 或 a[:]。',
    related: ['列表索引与切片', '元组', '可变对象与不可变对象', '推导式'],
    sourceName: 'Python 官方教程《Data Structures》',
    sourceUrl: 'https://docs.python.org/3/tutorial/datastructures.html',
    modelId: 'py-list-index',
  },
  {
    key: 'py-list-indexing',
    name: '列表索引与切片',
    english: 'indexing and slicing',
    subject: '计算机与Python基础',
    definition:
      '用下标取序列中的单个元素，下标从 0 开始、负数表示从末尾倒数；用 [start:stop:step] 截取子序列，stop 位置不包含在内。',
    formula: 'seq[i], seq[start:stop:step]',
    pitfalls:
      '索引越界抛 IndexError，但切片越界不报错，会自动截断到有效边界；切片返回的是新对象。',
    related: ['列表', '字符串类型', 'range 函数'],
    sourceName: 'Python 官方教程《An Informal Introduction to Python》',
    sourceUrl: 'https://docs.python.org/3/tutorial/introduction.html#strings',
  },
  {
    key: 'py-tuple',
    name: '元组',
    english: 'tuple',
    subject: '计算机与Python基础',
    definition:
      '有序但不可变的序列，用圆括号或逗号书写，创建后不能增删改元素，因此可作字典的键或集合的元素。',
    formula: 'point = (1, 2)  # 单元素写作 (1,)',
    pitfalls: '只有一个元素时必须带逗号：(1) 是整数，只有 (1,) 才是元组。',
    related: ['列表', '可变对象与不可变对象', '字典'],
    sourceName: 'Python 官方教程《Tuples and Sequences》',
    sourceUrl: 'https://docs.python.org/3/tutorial/datastructures.html#tuples-and-sequences',
  },
  {
    key: 'py-dict',
    name: '字典',
    english: 'dictionary',
    aliases: ['dict', '字典类型'],
    subject: '计算机与Python基础',
    definition:
      '保存键值对的可变映射类型，键必须可哈希且唯一，自 Python 3.7 起保持插入顺序，按键访问的平均时间复杂度为 O(1)。',
    formula: "d = {'a': 1}; d[key]",
    pitfalls:
      "用不存在的键索引会抛 KeyError，取默认值应使用 d.get(key, default)；列表等不可哈希对象不能作键。",
    related: ['集合', '列表', '元组'],
    sourceName: 'Python 官方教程《Dictionaries》',
    sourceUrl: 'https://docs.python.org/3/tutorial/datastructures.html#dictionaries',
  },
  {
    key: 'py-set',
    name: '集合',
    english: 'set',
    subject: '计算机与Python基础',
    definition:
      '元素唯一、无序且可变的容器，基于哈希实现，主要用于去重与并、交、差等集合运算；元素必须可哈希。',
    formula: '{1, 2, 3};  a | b, a & b, a - b, a ^ b',
    pitfalls: '{} 创建的是空字典而非空集合，空集合须写 set()；集合无序，不能用下标访问。',
    related: ['字典', '列表', '推导式'],
    sourceName: 'Python 官方教程《Sets》',
    sourceUrl: 'https://docs.python.org/3/tutorial/datastructures.html#sets',
  },
  {
    key: 'py-mutability',
    name: '可变对象与不可变对象',
    english: 'mutable and immutable objects',
    subject: '计算机与Python基础',
    definition:
      '对象创建后内部状态可被修改的称为可变对象（如列表、字典、集合），不可修改的称为不可变对象（如整数、字符串、元组）。',
    formula: 'id(obj)  # 查看对象标识',
    pitfalls:
      '不可变对象执行 += 会生成新对象；把可变对象传给函数后，函数内的修改会影响调用方看到的内容。',
    related: ['列表', '元组', '字典', '字符串类型'],
    sourceName: 'Python 语言参考《Objects, values and types》',
    sourceUrl: 'https://docs.python.org/3/reference/datamodel.html',
  },
  {
    key: 'py-string-formatting',
    name: '字符串格式化',
    english: 'string formatting',
    aliases: ['f-string', '格式化字符串'],
    subject: '计算机与Python基础',
    definition:
      '把变量或表达式插入字符串模板以生成新字符串的方式；现代写法是 f-string，在引号前加 f，用花括号嵌入表达式并可指定格式。',
    formula: 'f"{name}: {value:.2f}"',
    pitfalls:
      'f-string 在运行时求值；要在结果中输出花括号本身，须写成 {{ 与 }}。',
    related: ['字符串方法', '字符串类型', '转义字符'],
    sourceName: 'Python 官方教程《Formatted String Literals》',
    sourceUrl: 'https://docs.python.org/3/tutorial/inputoutput.html#formatted-string-literals',
  },
  {
    key: 'py-string-methods',
    name: '字符串方法',
    english: 'string methods',
    subject: '计算机与Python基础',
    definition:
      '字符串对象内置的操作，如 split、join、strip、replace、find、lower、startswith 等；它们都不修改原串而是返回新字符串。',
    formula: "s.strip().lower().split(',')",
    pitfalls:
      'join 的调用者是分隔符而不是列表本身；忽略返回值（如直接写 s.strip()）不会改变 s。',
    related: ['字符串格式化', '字符串类型', '列表'],
    sourceName: 'Python 标准库参考《String Methods》',
    sourceUrl: 'https://docs.python.org/3/library/stdtypes.html#string-methods',
  },
  {
    key: 'py-escape-sequence',
    name: '转义字符',
    english: 'escape sequence',
    aliases: ['转义序列'],
    subject: '计算机与Python基础',
    definition:
      '以反斜杠开头、用来表示特殊字符的字符组合，如 \\n 表示换行、\\t 表示制表符；加上前缀 r 的原始字符串中反斜杠不再起转义作用。',
    formula: "'\\n', '\\t', r'C:\\path'",
    pitfalls:
      'Windows 路径直接写会被当作转义，应使用原始字符串 r"…" 或把每个反斜杠写成两个。',
    related: ['字符串类型', '字符串格式化'],
    sourceName: 'Python 语言参考《String and Bytes literals》',
    sourceUrl:
      'https://docs.python.org/3/reference/lexical_analysis.html#string-and-bytes-literals',
  },
  {
    key: 'py-file-io',
    name: '文件读写',
    english: 'file input and output',
    aliases: ['文件操作'],
    subject: '计算机与Python基础',
    definition:
      '用内置 open() 按模式（r 读、w 写、a 追加、b 二进制）打开文件得到文件对象，再调用 read、write 等方法读写，用完必须关闭。',
    formula: "with open('data.txt', 'r', encoding='utf-8') as f: text = f.read()",
    pitfalls:
      "'w' 模式会立即清空已有文件；不关闭文件可能导致缓冲内容未写入磁盘，应使用 with 自动关闭。",
    related: ['with 语句', '异常处理', '字符串方法'],
    sourceName: 'Python 官方教程《Reading and Writing Files》',
    sourceUrl: 'https://docs.python.org/3/tutorial/inputoutput.html#reading-and-writing-files',
  },
  {
    key: 'py-exception-handling',
    name: '异常处理',
    english: 'exception handling',
    aliases: ['try-except'],
    subject: '计算机与Python基础',
    definition:
      '用 try 包住可能出错的代码，用 except 捕获指定类型的异常并处理；可选 else 在无异常时执行，finally 无论是否异常都会执行。',
    formula: 'try: … except ValueError as e: … finally: …',
    pitfalls:
      '裸 except 会吞掉包括 KeyboardInterrupt 在内的所有异常，应捕获具体类型；异常被处理后程序继续向下运行。',
    related: ['文件读写', 'with 语句', '函数定义'],
    sourceName: 'Python 官方教程《Errors and Exceptions》',
    sourceUrl: 'https://docs.python.org/3/tutorial/errors.html',
  },
  {
    key: 'py-with-statement',
    name: 'with 语句',
    english: 'with statement',
    aliases: ['上下文管理器'],
    subject: '计算机与Python基础',
    definition:
      '上下文管理协议的语法：进入语句块时调用对象的 __enter__，离开时（无论是否发生异常）调用 __exit__，常用于自动释放资源。',
    formula: 'with open(...) as f: …',
    pitfalls:
      'with 并不吞掉异常，异常仍会向外传播，它只保证退出时的清理代码一定被执行。',
    related: ['文件读写', '异常处理'],
    sourceName: 'Python 语言参考《The with statement》',
    sourceUrl: 'https://docs.python.org/3/reference/compound_stmts.html#the-with-statement',
  },
  {
    key: 'py-module',
    name: '模块',
    english: 'module',
    subject: '计算机与Python基础',
    definition:
      '一个 .py 文件就是一个模块，用 import 导入后可访问其中定义的函数、类与变量；模块在首次被导入时执行一次。',
    formula: 'import math;  from math import sqrt',
    pitfalls:
      '重复 import 不会重复执行模块代码；模块级语句只在首次导入时运行，结果可被后续导入复用。',
    related: ['包', '函数定义'],
    sourceName: 'Python 官方教程《Modules》',
    sourceUrl: 'https://docs.python.org/3/tutorial/modules.html',
  },
  {
    key: 'py-package',
    name: '包',
    english: 'package',
    subject: '计算机与Python基础',
    definition:
      '由含 __init__.py 的目录（或命名空间包）组织起来的一组模块，用点号分层导入子模块，如 import numpy.linalg。',
    formula: 'import package.module;  from package import module',
    pitfalls:
      '第三方包需先用 pip 安装才能导入；包与模块的关键区别在于是否含有子模块层级。',
    related: ['模块'],
    sourceName: 'Python 官方教程《Packages》',
    sourceUrl: 'https://docs.python.org/3/tutorial/modules.html#packages',
  },
  {
    key: 'py-time-complexity',
    name: '时间复杂度',
    english: 'time complexity',
    aliases: ['渐进时间复杂度', '大O表示法'],
    subject: '计算机与Python基础',
    definition:
      '用基本操作执行次数随输入规模 n 增长的数量级来刻画算法耗时，记作 O(f(n))，只保留最高阶项并忽略常数因子。',
    formula: 'T(n) = O(f(n))',
    pitfalls:
      'O 描述的是增长趋势与上界而非精确耗时；常数很小的 O(n²) 算法在小规模输入下可能比 O(n log n) 更快。',
    related: ['空间复杂度', '排序算法', 'for 循环'],
    sourceName: 'MIT OCW 6.0001 Introduction to Computer Science and Programming in Python',
    sourceUrl:
      'https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/',
  },
  {
    key: 'py-space-complexity',
    name: '空间复杂度',
    english: 'space complexity',
    subject: '计算机与Python基础',
    definition:
      '算法运行过程中除输入数据外额外占用的存储空间随输入规模增长的数量级，递归调用占用的栈空间也计入其中。',
    formula: 'S(n) = O(g(n))',
    pitfalls:
      '通常只统计辅助空间而不含输入本身；递归的空间开销与最大递归深度成正比，而非与调用总次数成正比。',
    related: ['时间复杂度', '递归', '排序算法'],
    sourceName: 'MIT OCW 6.0001 Introduction to Computer Science and Programming in Python',
    sourceUrl:
      'https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/',
  },
  {
    key: 'py-sorting',
    name: '排序算法',
    english: 'sorting algorithm',
    subject: '计算机与Python基础',
    definition:
      '把序列按指定顺序重新排列的算法族，如冒泡、插入、归并、快速排序；只靠两两比较的排序算法时间复杂度下界为 O(n log n)。',
    formula: 'sorted(iterable, key=…, reverse=…) / list.sort()',
    pitfalls:
      'list.sort() 原地排序并返回 None，sorted() 返回新列表；把 sort() 的返回值赋给变量只会得到 None。',
    related: ['时间复杂度', '空间复杂度', '列表'],
    sourceName: 'Python 官方教程《Sorting HOW TO》',
    sourceUrl: 'https://docs.python.org/3/howto/sorting.html',
    modelId: 'py-sorting',
  },
  {
    key: 'py-recursion',
    name: '递归',
    english: 'recursion',
    subject: '计算机与Python基础',
    definition:
      '函数直接或间接调用自身的求解方式；必须有终止条件（基准情形），且每次调用应使问题规模缩小，否则会无限递归。',
    formula: 'def f(n): return 1 if n == 0 else n * f(n - 1)',
    pitfalls:
      'Python 默认递归深度约为 1000 层，超出会抛 RecursionError；递归通常比等价的循环占用更多栈空间。',
    related: ['函数定义', '返回值', '空间复杂度'],
    sourceName: 'OpenStax《Introduction to Python Programming》',
    sourceUrl: 'https://openstax.org/details/books/introduction-python-programming',
  },
  {
    key: 'py-comprehension',
    name: '推导式',
    english: 'comprehension',
    aliases: ['列表推导式'],
    subject: '计算机与Python基础',
    definition:
      '由可迭代对象按“表达式 + 条件”快速构造列表、集合或字典的紧凑语法，功能等价于对应的 for 循环，但写法更简洁。',
    formula: '[expr for x in iterable if cond]',
    pitfalls:
      '推导式会立即生成完整容器，数据量很大时应改用生成器表达式以节省内存；逻辑复杂时普通循环更易读。',
    related: ['列表', 'for 循环', '集合'],
    sourceName: 'Python 官方教程《List Comprehensions》',
    sourceUrl: 'https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions',
  },
]
