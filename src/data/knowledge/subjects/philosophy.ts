/**
 * 内置知识库：哲学门类
 * --------------------
 * 哲学基础、逻辑学、伦理学各 18 个概念。
 * 介绍主要立场与论证，不把有争议的观点写成定论，并注明不同理论的分歧。
 */

import type { SubjectContent } from '../types'

export const CONTENT: SubjectContent[] = [
  {
    subject: '哲学基础',
    concepts: [
      {
        key: 'phil-philosophical-question',
        name: '哲学问题',
        english: 'Philosophical Question',
        subject: '哲学基础',
        definition:
          '关于存在、知识、价值、理性与语言等根本问题的探究，通常具有概念性、反思性与持续争议的特点。',
        plain:
          '那些很难有标准答案、需要不断追问和论证的大问题，比如世界是什么、我们怎么知道。',
        pitfalls:
          '哲学问题不等于无意义或无解的问题，它往往通过澄清概念和检验论证来推进。',
        related: ['形而上学', '认识论', '哲学论证'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/',
      },
      {
        key: 'phil-metaphysics',
        name: '形而上学',
        english: 'Metaphysics',
        aliases: ['形上学'],
        subject: '哲学基础',
        definition:
          '哲学中研究存在本身、实在的基本结构与最普遍范畴的分支，讨论如实体、属性、因果与必然性等问题。',
        plain:
          '研究世界最根本的东西是什么、事物背后有哪些普遍结构的哲学分支。',
        pitfalls:
          '形而上学与本体论常被混用，但本体论更侧重「何物存在」，二者范围不完全相同。',
        confusions: ['本体论'],
        related: ['本体论', '认识论', '存在'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/metaphysics/',
      },
      {
        key: 'phil-epistemology',
        name: '认识论',
        english: 'Epistemology',
        aliases: ['知识论'],
        subject: '哲学基础',
        definition:
          '研究知识的来源、范围、结构与辩护的哲学分支，核心问题包括我们如何知道、什么才算知识。',
        plain:
          '研究人是怎么获得知识的、知识是否可靠以及知识有哪些类型的一门哲学分支。',
        related: ['形而上学', '理性主义', '经验主义'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/epistemology/',
      },
      {
        key: 'phil-ontology',
        name: '本体论',
        english: 'Ontology',
        aliases: ['存有论'],
        subject: '哲学基础',
        definition:
          '哲学中研究「何物存在」以及存在有哪些基本范畴与层次的分支，与形而上学关系密切但侧重不同。',
        plain:
          '专门讨论世界上到底有哪些东西真实存在、它们又如何分类的哲学分支。',
        confusions: ['形而上学'],
        related: ['形而上学', '存在', '因果性'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/logic-ontology/',
      },
      {
        key: 'phil-existence',
        name: '存在',
        english: 'Existence',
        subject: '哲学基础',
        definition:
          '哲学中表示「有」或「实存」的基本范畴；不同哲学传统对存在的含义、层次与判断标准有不同理解。',
        plain:
          '哲学里说的「存在」，就是问什么东西算真正「有」、以什么方式有。',
        conditions:
          '「存在」在日常语言与哲学中用法不同，讨论时需说明是存在论意义还是日常意义。',
        related: ['本体论', '形而上学', '存在主义'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/existence/',
      },
      {
        key: 'phil-causality',
        name: '因果性',
        english: 'Causality',
        subject: '哲学基础',
        definition:
          '事件之间引起与被引起的关系；关于因果的本质，存在规律性、反事实依赖、机制等多种理论。',
        plain:
          '一件事导致另一件事发生的那种联系，比如下雨会使地面变湿，或者吸烟会增加患病风险。',
        pitfalls: '相关不等于因果，这是理解因果性时最常见的混淆。',
        related: ['形而上学', '自由意志', '哲学问题'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/causation-metaphysics/',
      },
      {
        key: 'phil-free-will',
        name: '自由意志',
        english: 'Free Will',
        aliases: ['意志自由'],
        subject: '哲学基础',
        definition:
          '关于人是否以及在何种程度上能够自主选择与行动的问题，与决定论和道德责任密切相关，学界立场存在争议。',
        plain:
          '人到底能不能自己做主、自由选择，还是说一切其实早就被决定了，这是长期争论的问题。',
        related: ['因果性', '身心问题', '存在主义'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/freewill/',
      },
      {
        key: 'phil-mind-body',
        name: '身心问题',
        english: 'Mind-Body Problem',
        aliases: ['心身问题'],
        subject: '哲学基础',
        definition:
          '关于心灵（心理现象）与身体（物理现象）之间关系的哲学问题，二元论、物理主义与功能主义等立场长期争论。',
        plain:
          '我们的想法、感受和大脑、身体到底是什么关系，这是哲学上的老问题。',
        related: ['自由意志', '形而上学', '现象学'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/dualism/',
      },
      {
        key: 'phil-rationalism',
        name: '理性主义',
        english: 'Rationalism',
        subject: '哲学基础',
        definition:
          '强调理性是知识主要来源、并主张存在不依赖经验的先验知识的哲学立场，代表有笛卡尔、斯宾诺莎与莱布尼茨。',
        plain:
          '认为人主要靠思考和推理来认识世界，不必事事都依赖感官经验，理性比感觉更可靠。',
        pitfalls:
          '理性主义并不否认经验的作用，只是强调理性的优先地位，不宜简化为「只讲理性、不要经验」。',
        confusions: ['经验主义'],
        related: ['经验主义', '先验', '认识论'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/rationalism-empiricism/',
      },
      {
        key: 'phil-empiricism',
        name: '经验主义',
        english: 'Empiricism',
        subject: '哲学基础',
        definition:
          '强调感觉经验与观察是知识主要来源的哲学立场，代表有洛克、贝克莱与休谟，与理性主义形成对照。',
        plain:
          '认为知识主要来自看、听、摸等感官经验，而不是仅靠头脑中的凭空推理。',
        pitfalls: '经验主义不等于反对理性，它反对的是脱离经验的先天知识主张。',
        confusions: ['理性主义'],
        related: ['理性主义', '先验', '哲学怀疑论'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/rationalism-empiricism/',
      },
      {
        key: 'phil-a-priori',
        name: '先验',
        english: 'A Priori',
        subject: '哲学基础',
        definition:
          '指不依赖特定经验即可成立或可被认识的知识与命题，如数学和逻辑中的一些命题；先验与后验的划界存在不同解释。',
        plain:
          '不用去做实验、看世界，光靠推理就能知道对错的知识，比如数学题。',
        related: ['理性主义', '经验主义', '认识论'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/apriori/',
      },
      {
        key: 'phil-dialectics',
        name: '辩证法',
        english: 'Dialectics',
        subject: '哲学基础',
        definition:
          '通过对立面的矛盾、运动与转化来把握事物发展的思维方法，黑格尔与马克思的用法有重要差异。',
        plain:
          '一种强调事物有矛盾、会变化发展的思考方法，不是「怎么说都有理」。',
        pitfalls:
          '辩证法常被误解为可以随意颠倒说法，其实它有自己的论证结构与历史语境。',
        related: ['形而上学', '现象学', '哲学论证'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/hegel-dialectics/',
      },
      {
        key: 'phil-phenomenology',
        name: '现象学',
        english: 'Phenomenology',
        subject: '哲学基础',
        definition:
          '20世纪的重要哲学运动，主张「回到事情本身」，通过描述意识经验的结构来研究世界如何向我们显现，胡塞尔为奠基者。',
        plain:
          '研究我们直接感受到的世界是什么样子，先把理论成见放一边，仔细描述经验本身。',
        related: ['存在主义', '身心问题', '认识论'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/phenomenology/',
      },
      {
        key: 'phil-existentialism',
        name: '存在主义',
        english: 'Existentialism',
        aliases: ['实存主义'],
        subject: '哲学基础',
        definition:
          '强调个体存在、自由与选择先于本质的哲学思潮，代表有萨特、加缪等；海德格尔是否属于存在主义存在争议。',
        plain:
          '认为人先存在、再通过选择决定自己成为什么样的人，要为自己的选择负责。',
        related: ['现象学', '存在', '自由意志'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/existentialism/',
      },
      {
        key: 'phil-linguistic-turn',
        name: '语言转向',
        english: 'Linguistic Turn',
        subject: '哲学基础',
        definition:
          '20世纪哲学把关注点从意识与观念转向语言分析的总体趋势，在分析哲学与欧陆哲学中都有体现。',
        plain:
          '很多现代哲学家不再只研究人脑子里想什么，转而研究我们使用的语言。',
        related: ['现象学', '哲学论证', '哲学问题'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/',
      },
      {
        key: 'phil-argument',
        name: '哲学论证',
        english: 'Philosophical Argument',
        subject: '哲学基础',
        definition:
          '由前提推出结论、以理由支持主张的推理结构；哲学主张需要通过论证而非单纯断言来辩护。',
        plain:
          '用理由和推理去支持一个观点，而不是只凭感觉说「我觉得就是这样」。',
        related: ['思想实验', '哲学问题', '辩证法'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/',
      },
      {
        key: 'phil-thought-experiment',
        name: '思想实验',
        english: 'Thought Experiment',
        aliases: ['思维实验'],
        subject: '哲学基础',
        definition:
          '通过设想假想情境来检验概念、直觉与理论是否自洽的哲学方法，常见例子有电车难题与缸中之脑。',
        plain:
          '在脑子里假设一个不真实的情形，看看我们的直觉和理论会得出什么结论。',
        related: ['哲学论证', '哲学问题', '自由意志'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/thought-experiment/',
      },
      {
        key: 'phil-skepticism',
        name: '哲学怀疑论',
        english: 'Philosophical Skepticism',
        aliases: ['怀疑论'],
        subject: '哲学基础',
        definition:
          '对知识是否可能、我们能否确定外部世界存在等提出根本质疑的哲学立场，如笛卡尔式怀疑与外部世界怀疑论。',
        plain:
          '怀疑我们到底能不能真正知道任何事情，甚至怀疑世界是否真实存在。',
        pitfalls: '哲学怀疑论是一种理论立场，不等于日常生活中的多疑或不负责任。',
        confusions: ['经验主义'],
        related: ['认识论', '经验主义', '哲学问题'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/skepticism/',
      },
    ],
  },
  {
    subject: '逻辑学',
    concepts: [
      {
        key: 'logic-proposition',
        name: '命题',
        english: 'Proposition',
        subject: '逻辑学',
        definition:
          '有真假可言的陈述所表达的内容，是命题逻辑的基本单位；疑问句、祈使句通常不构成命题。',
        plain:
          '一句能够判断真假的话，比如「今天下雨了」，在逻辑里就叫命题。',
        related: ['真值', '联结词', '推理'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/propositions/',
      },
      {
        key: 'logic-inference',
        name: '推理',
        english: 'Inference',
        subject: '逻辑学',
        definition:
          '由若干前提推出结论的思维过程，是逻辑学研究的核心对象，可依据结论的必然性分为演绎与归纳等类型。',
        plain:
          '从一个或几个已知判断出发，按照一定规则推出一个新判断的思维过程。',
        related: ['演绎', '归纳', '有效性'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/',
      },
      {
        key: 'logic-deduction',
        name: '演绎',
        english: 'Deduction',
        aliases: ['演绎推理'],
        subject: '逻辑学',
        definition:
          '从一般性前提推出必然结论的推理；在形式有效的前提下，只要前提为真，结论就必然为真。',
        plain:
          '从一般道理推出具体结论，只要前提正确、推理正确，结论就一定正确。',
        confusions: ['归纳'],
        related: ['归纳', '有效性', '三段论'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/logic-classical/',
      },
      {
        key: 'logic-induction',
        name: '归纳',
        english: 'Induction',
        aliases: ['归纳推理'],
        subject: '逻辑学',
        definition:
          '从个别或有限的观察推出一般性结论的推理，结论只具有或然性，不能保证必然为真，需要进一步检验。',
        plain:
          '根据看到的一些例子总结出普遍规律，结论可能对，也可能被新例子推翻。',
        confusions: ['演绎'],
        related: ['演绎', '推理', '反例'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/logic-inductive/',
      },
      {
        key: 'logic-validity',
        name: '有效性',
        english: 'Validity',
        subject: '逻辑学',
        definition:
          '论证的一种形式性质：如果前提为真，结论不可能为假；有效性只关乎推理形式，不保证前提真实。',
        plain:
          '推理形式靠不靠得住：只要前提是真的，结论就不可能出现假的情况。',
        confusions: ['可靠性'],
        related: ['可靠性', '演绎', '真值表'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/logical-consequence/',
      },
      {
        key: 'logic-soundness',
        name: '可靠性',
        english: 'Soundness',
        subject: '逻辑学',
        definition:
          '论证既在形式上有效、其前提又全部为真；可靠论证的结论必然为真，是比有效性更强的要求。',
        plain:
          '推理形式正确，并且所有前提也确实为真，这样的论证才真正可靠。',
        confusions: ['有效性'],
        related: ['有效性', '演绎', '命题'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/',
      },
      {
        key: 'logic-truth-value',
        name: '真值',
        english: 'Truth Value',
        aliases: ['真假值'],
        subject: '逻辑学',
        definition:
          '命题为真或为假所取的逻辑值；经典命题逻辑采用真、假二值，非经典逻辑则可能引入更多真值。',
        plain:
          '一个命题究竟是真的还是假的，在逻辑中就被称为这个命题的真值。',
        related: ['命题', '真值表', '联结词'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/truth-values/',
      },
      {
        key: 'logic-connectives',
        name: '联结词',
        english: 'Logical Connectives',
        aliases: ['逻辑联结词'],
        subject: '逻辑学',
        definition:
          '用于把简单命题组合成复合命题的逻辑算子，常见的有否定、合取、析取、蕴含与等值等。',
        plain:
          '逻辑里的「并且」「或者」「如果……那么」这类把句子连起来的词。',
        related: ['命题', '真值表', '条件句'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/',
      },
      {
        key: 'logic-truth-table',
        name: '真值表',
        english: 'Truth Table',
        subject: '逻辑学',
        definition:
          '列出命题变元所有真值组合，并计算复合命题相应真值的表格，可用于判定重言式与论证有效性。',
        plain:
          '把所有真假组合都列出来，逐个算出复合命题的真假，用来看推理是否成立。',
        related: ['真值', '联结词', '有效性'],
        sourceName: '互联网哲学百科全书（Internet Encyclopedia of Philosophy）',
        sourceUrl: 'https://iep.utm.edu/propositional-logic/',
        modelId: 'logic-truth-table',
      },
      {
        key: 'logic-conditionals',
        name: '条件句',
        english: 'Conditional',
        aliases: ['条件命题'],
        subject: '逻辑学',
        definition:
          '形如「如果 P 那么 Q」的命题；逻辑中的实质蕴含与日常语言的条件句在含义上存在差异。',
        plain:
          '「如果……就……」这样的句子，逻辑学家对它的真假有专门而严格的处理。',
        related: ['充分条件', '必要条件', '联结词'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/conditionals/',
      },
      {
        key: 'logic-sufficient-condition',
        name: '充分条件',
        english: 'Sufficient Condition',
        subject: '逻辑学',
        definition:
          '若 P 真则 Q 必真，称 P 是 Q 的充分条件，记作 P→Q；有 P 就足以保证 Q，但 P 未必是唯一途径。',
        plain:
          '有了这个条件就足以保证那个结果出现，这样的条件就叫做充分条件。',
        confusions: ['必要条件'],
        related: ['必要条件', '条件句', '三段论'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/necessary-sufficient/',
        modelId: 'logic-conditions',
      },
      {
        key: 'logic-necessary-condition',
        name: '必要条件',
        english: 'Necessary Condition',
        subject: '逻辑学',
        definition:
          '若 Q 真则 P 必真（无 P 则无 Q），称 P 是 Q 的必要条件，记作 Q→P；P 是 Q 成立不可缺少的条件。',
        plain:
          '少了这个条件，那个结果就不可能发生，这样的条件就是必要条件。',
        confusions: ['充分条件'],
        related: ['充分条件', '条件句', '三段论'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/necessary-sufficient/',
        modelId: 'logic-conditions',
      },
      {
        key: 'logic-syllogism',
        name: '三段论',
        english: 'Syllogism',
        aliases: ['三段论法'],
        subject: '逻辑学',
        definition:
          '由两个前提和一个结论构成的演绎推理形式，亚里士多德系统整理；范畴三段论按中项位置分为不同格与式。',
        plain:
          '最经典的一种推理：大前提、小前提推出结论，比如「人都会死，苏格拉底是人，所以苏格拉底会死」。',
        related: ['演绎', '有效性', '量化'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/aristotle-logic/',
        modelId: 'phil-syllogism',
      },
      {
        key: 'logic-quantification',
        name: '量化',
        english: 'Quantification',
        subject: '逻辑学',
        definition:
          '用「所有」「有些」等量词表达命题涉及范围的方法，逻辑中区分全称量词与存在量词，并规定其推理规则。',
        plain:
          '处理「所有」「有些」这类说法的逻辑方法，用来表达一句话讲的是全部还是部分。',
        related: ['谓词逻辑', '三段论', '命题'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/quantification/',
      },
      {
        key: 'logic-predicate',
        name: '谓词逻辑',
        english: 'Predicate Logic',
        aliases: ['一阶逻辑'],
        subject: '逻辑学',
        definition:
          '把命题分析为谓词、个体词并引入量词的逻辑系统，又称一阶逻辑，表达力强于命题逻辑。',
        plain:
          '比命题逻辑更细的一种逻辑，能分析「所有人都会死」这类句子的内部结构。',
        related: ['量化', '命题', '演绎'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/logic-classical/',
      },
      {
        key: 'logic-fallacy',
        name: '谬误',
        english: 'Fallacy',
        aliases: ['逻辑谬误'],
        subject: '逻辑学',
        definition:
          '论证中出现的错误，包括形式谬误（推理形式无效）与非形式谬误（如偷换概念、诉诸人身）。',
        plain:
          '推理或论证中犯的错误，有的错在推理形式，有的错在内容或语言表达。',
        related: ['反例', '有效性', '推理'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/fallacies/',
      },
      {
        key: 'logic-counterexample',
        name: '反例',
        english: 'Counterexample',
        subject: '逻辑学',
        definition:
          '用以反驳某个全称命题或论证形式的实例，通常表现为相关前提成立、结论却不成立的情形。',
        plain:
          '一个具体的例子，只要它成立，就能说明某个普遍说法或推理其实不成立。',
        related: ['谬误', '归纳', '有效性'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/',
      },
      {
        key: 'logic-formalization',
        name: '形式化',
        english: 'Formalization',
        aliases: ['符号化'],
        subject: '逻辑学',
        definition:
          '把自然语言中的概念与论证转换为符号语言，以便精确检验其形式结构的方法；形式化会抽象掉部分语义内容。',
        plain:
          '把日常语言翻译成符号，让推理的结构看得更清楚，也更容易检验。',
        related: ['命题', '谓词逻辑', '真值表'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/',
      },
    ],
  },
  {
    subject: '伦理学',
    concepts: [
      {
        key: 'eth-normative',
        name: '规范伦理',
        english: 'Normative Ethics',
        aliases: ['规范伦理学'],
        subject: '伦理学',
        definition:
          '研究何种行为、规则或品格在道德上应当的伦理学分支，试图提出判断行为对错的一般原则。',
        plain:
          '研究人应该怎么做才对、什么样的行为在道德上值得肯定的哲学分支。',
        confusions: ['元伦理'],
        related: ['元伦理', '应用伦理', '功利主义'],
        sourceName: '互联网哲学百科全书（Internet Encyclopedia of Philosophy）',
        sourceUrl: 'https://iep.utm.edu/ethics/',
      },
      {
        key: 'eth-meta',
        name: '元伦理',
        english: 'Metaethics',
        aliases: ['元伦理学'],
        subject: '伦理学',
        definition:
          '研究道德语言、道德判断的性质以及道德知识是否可能的伦理学分支，核心问题包括道德是否客观。',
        plain:
          '不直接告诉你该怎么做，而是研究「道德」本身是什么意思、有没有客观标准。',
        confusions: ['规范伦理'],
        related: ['规范伦理', '道德实在论', '道德相对主义'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/metaethics/',
      },
      {
        key: 'eth-applied',
        name: '应用伦理',
        english: 'Applied Ethics',
        aliases: ['应用伦理学'],
        subject: '伦理学',
        definition:
          '把伦理学理论应用于医疗、环境、商业与科技等具体实践领域，以分析和解决现实道德问题的分支。',
        plain:
          '把道德理论用到现实问题上，比如看病、做生意、保护环境时该怎么办。',
        related: ['规范伦理', '生命伦理', '环境伦理', '商业伦理'],
        sourceName: '互联网哲学百科全书（Internet Encyclopedia of Philosophy）',
        sourceUrl: 'https://iep.utm.edu/applied-ethics/',
      },
      {
        key: 'eth-utilitarianism',
        name: '功利主义',
        english: 'Utilitarianism',
        subject: '伦理学',
        definition:
          '以行为后果带来的整体幸福或效用最大化为道德标准的理论，代表有边沁与密尔，内部又有行为功利主义与规则功利主义等区分。',
        plain:
          '判断一件事对不对，主要看它能不能让尽可能多的人获得最大的好处。',
        confusions: ['后果主义'],
        related: ['后果主义', '义务论', '德性伦理'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/utilitarianism-history/',
      },
      {
        key: 'eth-deontology',
        name: '义务论',
        english: 'Deontology',
        aliases: ['道义论'],
        subject: '伦理学',
        definition:
          '强调行为本身是否符合道德规则或义务、而不只是看后果的伦理学理论，康德是其中重要代表。',
        plain:
          '认为有些事本身就不该做，不能因为结果好就去做，关键是守规则、尽义务。',
        confusions: ['功利主义'],
        related: ['功利主义', '德性伦理', '义务'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/ethics-deontological/',
      },
      {
        key: 'eth-virtue',
        name: '德性伦理',
        english: 'Virtue Ethics',
        aliases: ['美德伦理'],
        subject: '伦理学',
        definition:
          '以行为者的品格与德性为核心、追问「应当成为什么样的人」的伦理学传统，源于亚里士多德。',
        plain:
          '不太问「这件事该不该做」，而问「我应该成为什么样的人」，重视品格培养。',
        related: ['义务论', '功利主义', '关怀伦理'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/ethics-virtue/',
      },
      {
        key: 'eth-consequentialism',
        name: '后果主义',
        english: 'Consequentialism',
        subject: '伦理学',
        definition:
          '以行为产生的后果作为评价行为对错主要依据的伦理理论族，功利主义是其中最著名的一种。',
        plain:
          '看一个行为对不对，主要看它造成了什么样的结果，而不是只看动机或规则。',
        confusions: ['功利主义'],
        related: ['功利主义', '义务论', '正义'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/consequentialism/',
      },
      {
        key: 'eth-justice',
        name: '正义',
        english: 'Justice',
        subject: '伦理学',
        definition:
          '关于资源、权利与负担应当如何公平分配的价值与原则，罗尔斯、诺齐克等提出了不同理论。',
        plain:
          '社会上的好处和负担应该怎样分配才算公平，这是正义理论要回答的问题。',
        related: ['权利', '平等', '后果主义'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/justice/',
      },
      {
        key: 'eth-rights',
        name: '权利',
        english: 'Rights',
        subject: '伦理学',
        definition:
          '个体或群体应受保障的正当要求或资格，如生命权、自由权与财产权；权利常与义务相对应。',
        plain:
          '一个人或一群人理应得到、别人不能随意侵犯的东西或待遇，比如生命和安全。',
        related: ['义务', '正义', '自由'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/rights/',
      },
      {
        key: 'eth-obligation',
        name: '义务',
        english: 'Obligation',
        subject: '伦理学',
        definition:
          '主体在道德或法律上应当履行的要求；伦理学中它与「应当」、责任和道德约束密切相关。',
        plain:
          '一个人应该去做、不能推卸的事情，比如守信、照顾家人或不伤害别人。',
        related: ['权利', '义务论', '正义'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/',
      },
      {
        key: 'eth-freedom',
        name: '自由',
        english: 'Freedom',
        subject: '伦理学',
        definition:
          '伦理学语境下指主体自主选择与行动的正当空间与能力，常区分消极自由（不受干涉）与积极自由（自我实现）。',
        plain:
          '在道德和政治讨论里，自由指人能不能按自己的意愿行动、不被随意干涉。',
        confusions: ['权利'],
        related: ['权利', '平等', '正义'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/liberty-positive-negative/',
      },
      {
        key: 'eth-equality',
        name: '平等',
        english: 'Equality',
        subject: '伦理学',
        definition:
          '关于人们在道德地位、机会或资源上应被同等对待的价值原则，其根据与适用范围存在争论。',
        plain:
          '认为每个人在道德上地位相同、应得到差不多的对待，但「差不多」怎么算有争议。',
        related: ['正义', '自由', '权利'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/equality/',
      },
      {
        key: 'eth-relativism',
        name: '道德相对主义',
        english: 'Moral Relativism',
        aliases: ['伦理相对主义'],
        subject: '伦理学',
        definition:
          '认为道德判断的真值相对于文化、社会或个人立场的元伦理观点，可分为描述性相对主义与规范性相对主义。',
        plain:
          '认为对错没有绝对统一的标准，而是取决于不同社会或文化的看法。',
        related: ['道德实在论', '元伦理', '规范伦理'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/moral-relativism/',
      },
      {
        key: 'eth-realism',
        name: '道德实在论',
        english: 'Moral Realism',
        aliases: ['伦理实在论'],
        subject: '伦理学',
        definition:
          '认为存在独立于个人态度与约定的道德事实或道德真理的元伦理立场，与道德反实在论相对。',
        plain:
          '认为道德上的对错是客观存在的，不因某个人的看法或约定而改变。',
        related: ['道德相对主义', '元伦理', '规范伦理'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/moral-realism/',
      },
      {
        key: 'eth-care',
        name: '关怀伦理',
        english: 'Care Ethics',
        aliases: ['关怀伦理学'],
        subject: '伦理学',
        definition:
          '强调人际关系、关怀与具体情境的伦理学取向，源于女性主义伦理学，代表有吉利根与诺丁斯。',
        plain:
          '重视人与人之间的关心和照顾，认为道德不只是讲规则，还要看具体关系和情感。',
        related: ['德性伦理', '正义', '生命伦理'],
        sourceName: '互联网哲学百科全书（Internet Encyclopedia of Philosophy）',
        sourceUrl: 'https://iep.utm.edu/care-ethics/',
      },
      {
        key: 'eth-bioethics',
        name: '生命伦理',
        english: 'Bioethics',
        aliases: ['生命伦理学'],
        subject: '伦理学',
        definition:
          '研究医疗、生物技术与生命相关道德问题的应用伦理领域，如知情同意、安乐死与基因编辑。',
        plain:
          '处理看病、生死、基因技术等与生命有关的道德难题的应用伦理领域。',
        related: ['应用伦理', '环境伦理', '关怀伦理'],
        sourceName: '互联网哲学百科全书（Internet Encyclopedia of Philosophy）',
        sourceUrl: 'https://iep.utm.edu/bioeth/',
      },
      {
        key: 'eth-environmental',
        name: '环境伦理',
        english: 'Environmental Ethics',
        aliases: ['环境伦理学'],
        subject: '伦理学',
        definition:
          '研究人与自然关系的道德地位、自然是否具有内在价值以及人类对后代承担何种责任的应用伦理领域。',
        plain:
          '讨论人类应该怎样对待自然、动物和后代，环境问题背后的道德学问。',
        related: ['应用伦理', '生命伦理', '关怀伦理'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/ethics-environmental/',
      },
      {
        key: 'eth-business',
        name: '商业伦理',
        english: 'Business Ethics',
        aliases: ['企业伦理'],
        subject: '伦理学',
        definition:
          '研究商业活动中的道德规范与责任的应用伦理领域，涉及诚信、公平交易、消费者保护与企业社会责任。',
        plain:
          '做生意也要讲道德，比如不欺骗顾客、公平竞争，并承担一定的社会责任。',
        related: ['应用伦理', '规范伦理', '正义'],
        sourceName: '斯坦福哲学百科全书（Stanford Encyclopedia of Philosophy）',
        sourceUrl: 'https://plato.stanford.edu/entries/ethics-business/',
      },
    ],
  },
]
