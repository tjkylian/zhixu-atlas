# Python 基础：变量与数据类型

## 一、Variables and Types

Python 是动态类型语言，变量本身没有类型，变量指向的对象才有类型。用 `type()` 可以查看对象的类型，用 `isinstance()` 可以做类型判断。

- `int`：整数，例如 `count = 3`
- `float`：浮点数，例如 `ratio = 0.75`
- `str`：字符串，例如 `name = "张三"`
- `bool`：布尔值，只有 `True` 和 `False`
- `NoneType`：空值，表示「还没有值」

> Dynamic typing does not mean no types. 它只意味着类型检查发生在运行时。

## 二、变量命名

变量名只能包含字母、数字和下划线，不能以数字开头，区分大小写。推荐使用 `snake_case`，例如 `user_name`、`total_score`，不要用 `UserName` 这种驼峰写法。

关键词不能作为变量名，例如 `class`、`def`、`return`、`import`。查看关键词可以用：

```python
import keyword

print(keyword.kwlist)
```

## 三、字符串

### 3.1 创建与拼接

单引号、双引号、三引号都可以创建字符串。三引号适合写多行文本。拼接字符串可以用 `+`，但更推荐 f-string。

```python
first_name = "Li"
last_name = "Ming"
full_name = f"{first_name} {last_name}"
print(full_name)
```

### 3.2 常用方法

- `strip()` 去掉首尾空白
- `split()` 按分隔符切分
- `join()` 把列表拼成一个字符串
- `replace()` 替换子串
- `startswith()` / `endswith()` 判断前后缀

### 3.3 编码

Python 3 的字符串默认是 Unicode，中英文可以混排。文件读写时建议显式指定 `encoding="utf-8"`，避免在 Windows 上出现乱码。

## 四、列表与字典

### 4.1 列表 list

列表是有序可变序列，用方括号创建。索引从 0 开始，`-1` 表示最后一个元素。切片 `scores[1:3]` 取下标 1 和 2，不包含 3。

```python
scores = [88, 92, 79, 95]
scores.append(100)
average = sum(scores) / len(scores)
print(f"平均分：{average:.1f}")
```

### 4.2 字典 dict

字典保存键值对，键必须是不可变对象。读取不存在的键会抛出 `KeyError`，可以用 `get()` 提供默认值。

```python
student = {"name": "王小明", "score": 92}
print(student.get("email", "未填写"))
```

## 五、条件与循环

### 5.1 条件判断

```python
def grade(score: int) -> str:
    if score >= 90:
        return "优秀"
    elif score >= 60:
        return "及格"
    else:
        return "不及格"
```

### 5.2 循环

`for` 用于遍历可迭代对象，`while` 用于条件循环。需要下标时可以用 `enumerate()`，同时遍历两个列表可以用 `zip()`。

- 不要在遍历列表的同时删除元素
- 需要提前结束循环时用 `break`
- 跳过本次循环用 `continue`
- `else` 可以配合循环使用，表示「没有被 break 打断」

## 六、函数

### 6.1 定义与调用

```python
def normalize_scores(raw_scores: list[int]) -> list[int]:
    """把分数限制在 0 到 100 之间。"""
    normalized = []
    for score in raw_scores:
        normalized.append(max(0, min(100, score)))
    return normalized
```

上面的 `normalize_scores` 展示了三个要点：类型标注只是提示，不强制检查；`max` 与 `min` 可以组合完成区间限制；函数应当只做一件事。

### 6.2 参数

位置参数、默认参数、关键字参数和可变参数是四种常见形式。默认参数不要使用可变对象，否则会在多次调用之间共享状态。

> 默认参数在函数定义时求值，而不是每次调用时求值。

## 七、常见错误

| 错误 | 现象 | 修正方式 |
| --- | --- | --- |
| 缩进不一致 | IndentationError | 统一使用 4 个空格 |
| 变量名拼写错误 | NameError | 检查大小写与下划线 |
| 类型不匹配 | TypeError | 转换类型或检查输入 |
| 键不存在 | KeyError | 使用 get() 或先判断 |

## 八、本节小结

变量是对象的引用，类型属于对象而不属于变量名。字符串、列表和字典是最常用的三种容器，掌握它们的常用方法就可以完成大部分课堂练习。写函数时保持单一职责，并给关键参数加上类型标注，代码会更易读。

课后练习：写一个函数，接收学生姓名字符串和分数列表，返回「姓名：平均分」的格式化结果，并处理空列表的情况。
