import type { SubjectContent } from '../types'

/**
 * 教育学与心理学门类内容分片
 * --------------------------
 * 教育学原理、普通心理学、教育心理学三个学科，各 18 条。
 * 心理学条目只介绍学术理论，不构成个人心理诊断或对个体行为的精确预测；
 * 对仍有争议的理论在定义与 pitfalls 中注明存在不同观点。
 */

const BRITANNICA = {
  sourceName: 'Encyclopaedia Britannica',
  sourceUrl: 'https://www.britannica.com/',
} as const

const SEP = {
  sourceName: 'Stanford Encyclopedia of Philosophy',
  sourceUrl: 'https://plato.stanford.edu/',
} as const

const OPENSTAX_PSY = {
  sourceName: 'OpenStax, Psychology 2e',
  sourceUrl: 'https://openstax.org/details/books/psychology-2e',
} as const

const APA = {
  sourceName: 'American Psychological Association',
  sourceUrl: 'https://www.apa.org/',
} as const

export const CONTENT: SubjectContent[] = [
  {
    subject: '教育学原理',
    concepts: [
      {
        key: 'edu-aims-of-education',
        name: '教育目的',
        english: 'Aims of Education',
        subject: '教育学原理',
        definition:
          '教育活动预期达成的人才规格与结果，回答“培养什么人”的问题；其确立受社会需要与个人发展双重制约，历史上存在社会本位论与个人本位论之争。',
        plain:
          '教育到底要把人培养成什么样，是整个教育工作的总方向与总要求。',
        related: ['全面发展', '教育的功能'],
        ...BRITANNICA,
      },
      {
        key: 'edu-functions-of-education',
        name: '教育的功能',
        english: 'Functions of Education',
        subject: '教育学原理',
        definition:
          '教育对社会系统（政治、经济、文化）以及个体发展所产生的作用；常分为正向功能与负向功能、显性功能与隐性功能，个体功能与社会功能相互关联。',
        plain:
          '教育对人和对社会分别起什么作用，包括看得见的和潜移默化的影响。',
        pitfalls: '教育并非天然只起正向作用，隐性功能也可能与预期目标相悖。',
        related: ['教育目的', '教育公平'],
        ...BRITANNICA,
      },
      {
        key: 'edu-all-round-development',
        name: '全面发展',
        english: 'All-Round Development',
        aliases: ['人的全面发展'],
        subject: '教育学原理',
        definition:
          '主张受教育者在德、智、体、美、劳等方面协调发展的教育目标，理论渊源为马克思主义关于人的全面发展学说；强调各育有机统一，而非各方面平均发展。',
        plain:
          '希望学生在品德、知识、身体、审美和劳动等方面都得到发展，而不是只读书考试。',
        related: ['素质教育', '教育目的'],
        ...BRITANNICA,
      },
      {
        key: 'edu-quality-education',
        name: '素质教育',
        english: 'Quality-Oriented Education',
        subject: '教育学原理',
        definition:
          '中国20世纪90年代提出的教育理念，主张面向全体学生、促进全面发展与个性发展，重视创新精神与实践能力，针对的是片面追求升学率的应试教育倾向。',
        plain:
          '一种强调“把人培养好”、而不只是“考高分”的教育理念，重视综合素质与实践能力。',
        related: ['全面发展', '教育评价'],
        ...BRITANNICA,
      },
      {
        key: 'edu-curriculum-types',
        name: '课程类型',
        english: 'Curriculum Types',
        subject: '教育学原理',
        definition:
          '按不同标准划分的课程类别：按内容组织分为学科课程与活动课程，按实施要求分为必修课程与选修课程，按管理主体分为国家、地方与校本课程。',
        plain:
          '课程可以按不同方式分类，比如分科教学的课与活动课，以及必修课和选修课。',
        related: ['课程标准', '教学原则'],
        ...BRITANNICA,
      },
      {
        key: 'edu-curriculum-standards',
        name: '课程标准',
        english: 'Curriculum Standards',
        subject: '教育学原理',
        definition:
          '规定课程性质、目标、内容框架与实施建议的纲领性文件，是教材编写、教学实施与考试评价的依据；中国现行称“课程标准”，此前长期使用“教学大纲”。',
        plain:
          '国家规定每门课“教什么、教到什么程度”的官方文件，老师和教材都要照着来。',
        related: ['课程类型', '教育评价'],
        ...BRITANNICA,
      },
      {
        key: 'edu-teaching-principles',
        name: '教学原则',
        english: 'Teaching Principles',
        subject: '教育学原理',
        definition:
          '指导教学工作的基本要求，常见有直观性、启发性、循序渐进、巩固性、因材施教与理论联系实际等，反映教学过程的客观规律。',
        plain:
          '上课要遵守的基本规矩，比如要直观、要启发思考、要由浅入深地推进。',
        related: ['教学方法', '因材施教'],
        ...BRITANNICA,
      },
      {
        key: 'edu-teaching-methods',
        name: '教学方法',
        english: 'Teaching Methods',
        subject: '教育学原理',
        definition:
          '师生为完成教学任务而采用的活动方式，包括讲授法、讨论法、演示法、实验法、练习法与探究法等；方法选择应依据教学目标、内容与学生特点。',
        plain:
          '老师上课用的具体办法，比如讲解、提问讨论、做实验、让学生自己探究。',
        related: ['教学原则', '班级授课制'],
        ...BRITANNICA,
      },
      {
        key: 'edu-class-teaching',
        name: '班级授课制',
        english: 'Class-Based Teaching System',
        aliases: ['班级上课制'],
        subject: '教育学原理',
        definition:
          '按年龄与知识程度编班、以固定课时分科进行教学的组织形式，夸美纽斯在《大教学论》中作了系统论述，后成为现代学校基本的教学组织形式。',
        plain:
          '把学生按年龄分班，老师在固定时间给全班一起上课，这是今天最常见的上课方式。',
        related: ['教学方法', '学校教育制度'],
        ...BRITANNICA,
      },
      {
        key: 'edu-differentiated-instruction',
        name: '因材施教',
        english: 'Teaching According to Aptitude',
        aliases: ['因材施教原则'],
        subject: '教育学原理',
        definition:
          '教学原则之一，指依据学生的个别差异（能力、兴趣、已有基础）采取不同的教学内容、进度与方法，使每个学生都能获得适合自身的发展。',
        plain:
          '根据每个学生的不同情况来教，基础弱的补一补，学得快的多给些挑战。',
        related: ['教学原则', '个体差异'],
        ...BRITANNICA,
      },
      {
        key: 'edu-educational-equity',
        name: '教育公平',
        english: 'Educational Equity',
        subject: '教育学原理',
        definition:
          '教育机会、教育过程与教育结果在不同群体之间的公平状态，包括起点公平、过程公平与结果公平；具体政策取向（如补偿原则）在学界存在争论。',
        plain:
          '每个孩子不论家庭背景，都应该享有公平的受教育机会、过程与条件。',
        related: ['教育的功能', '教育政策'],
        ...SEP,
      },
      {
        key: 'edu-teacher-development',
        name: '教师专业发展',
        english: 'Teacher Professional Development',
        subject: '教育学原理',
        definition:
          '教师在专业知识、教学能力、教育理念与职业道德上的持续成长过程，途径包括反思性实践、教研活动、同伴互助与在职培训。',
        plain:
          '老师并不是一上岗就定型，需要持续学习、反思与改进自己的教学。',
        related: ['教学原则', '教育评价'],
        ...BRITANNICA,
      },
      {
        key: 'edu-evaluation',
        name: '教育评价',
        english: 'Educational Evaluation',
        subject: '教育学原理',
        definition:
          '依据教育目标对教育活动、过程与结果进行系统价值判断的过程，按功能分为诊断性评价、形成性评价与终结性评价。',
        plain:
          '用一定标准判断“教得好不好、学得怎么样”，考试只是其中一种方式。',
        related: ['课程标准', '素质教育', '形成性评价'],
        ...BRITANNICA,
      },
      {
        key: 'edu-lifelong-education',
        name: '终身教育',
        english: 'Lifelong Education',
        subject: '教育学原理',
        definition:
          '教育应贯穿人的一生的理念，强调正规教育、非正规教育与非正式学习的连续与整合；20世纪60年代后经朗格朗等人倡导而广为传播。',
        plain:
          '学习不只在学生时代，工作以后也要不断学习，所谓活到老学到老。',
        related: ['学校教育制度', '教育目的'],
        ...BRITANNICA,
      },
      {
        key: 'edu-school-system',
        name: '学校教育制度',
        english: 'School System',
        aliases: ['学制'],
        subject: '教育学原理',
        definition:
          '一个国家各级各类学校的系统及其衔接关系，包括学制年限、入学条件、学校类型与管理体制，通常简称学制。',
        plain:
          '一个国家从小学到大学怎么分级、各读几年、怎么升学的一整套制度。',
        related: ['班级授课制', '终身教育'],
        ...BRITANNICA,
      },
      {
        key: 'edu-home-school-cooperation',
        name: '家校合作',
        english: 'Home-School Cooperation',
        subject: '教育学原理',
        definition:
          '家庭与学校为促进学生发展而进行的沟通与协作，包括信息交流、家长参与学校活动与共同决策；合作效果受参与方式与家庭资源的影响。',
        plain:
          '家长和老师互相配合、保持沟通，一起关心孩子的学习、行为与成长。',
        related: ['教育的功能', '教师专业发展'],
        ...BRITANNICA,
      },
      {
        key: 'edu-education-policy',
        name: '教育政策',
        english: 'Education Policy',
        subject: '教育学原理',
        definition:
          '政府为解决教育问题、配置教育资源而制定的行动准则与方案，其形成过程涉及价值选择、利益协调与实施评估。',
        plain:
          '政府关于教育“怎么办”的规定和措施，比如招生政策、减负政策。',
        related: ['教育公平', '学校教育制度'],
        ...BRITANNICA,
      },
      {
        key: 'edu-research-methods',
        name: '教育研究方法',
        english: 'Educational Research Methods',
        subject: '教育学原理',
        definition:
          '研究教育现象与问题的系统方法体系，包括量化研究、质性研究与混合研究；强调研究设计、效度与信度，并须遵守知情同意等研究伦理。',
        plain:
          '研究教育问题的一套科学办法，比如做调查、做实验、做访谈，并保证结论可靠。',
        related: ['教育评价', '教育政策'],
        ...BRITANNICA,
      },
    ],
  },
  {
    subject: '普通心理学',
    concepts: [
      {
        key: 'psy-research-methods',
        name: '心理学研究方法',
        english: 'Research Methods in Psychology',
        subject: '普通心理学',
        definition:
          '心理学获取证据的系统方法，包括实验法、相关研究、自然观察、个案研究与调查研究；实验可检验因果关系，相关关系不能直接推断因果。',
        plain:
          '心理学家研究问题的方法，比如做实验、发问卷、长期观察，用来判断结论是否可靠。',
        pitfalls: '两个变量相关并不等于其中一个是另一个的原因，需用实验或追踪设计进一步检验。',
        related: ['感觉', '知觉'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-sensation',
        name: '感觉',
        english: 'Sensation',
        subject: '普通心理学',
        definition:
          '感受器接收外界或体内刺激并将其转换为神经冲动的过程，是知觉的原料；包括视觉、听觉、触觉、味觉、嗅觉与本体感觉等。',
        plain:
          '眼睛、耳朵、皮肤等器官接收外界刺激的第一步，比如看到光、听到声音。',
        confusions: ['知觉'],
        related: ['知觉', '注意'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-perception',
        name: '知觉',
        english: 'Perception',
        subject: '普通心理学',
        definition:
          '对感觉信息进行组织与解释、从而形成有意义整体对象的过程，具有整体性、选择性、理解性与恒常性等特征。',
        plain:
          '大脑把看到、听到的零碎信息组织成“一个东西”，比如认出那是一个人。',
        confusions: ['感觉'],
        related: ['感觉', '注意'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-attention',
        name: '注意',
        english: 'Attention',
        subject: '普通心理学',
        definition:
          '心理活动对一定对象的指向与集中，可分为选择性注意、分配性注意与持续性注意；注意资源有限，会显著影响信息加工的效率。',
        plain:
          '把心思集中到某件事上并忽略其他干扰，比如专心听讲时听不见旁边有人说话。',
        related: ['知觉', '记忆', '工作记忆'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-memory',
        name: '记忆',
        english: 'Memory',
        subject: '普通心理学',
        definition:
          '信息被编码、存储并在需要时提取的过程；按保持时间可分为感觉记忆、短时记忆（与工作记忆密切关联）与长时记忆。',
        plain:
          '把经历过的事情编码记下来、保存起来，并在需要时重新取出的整个过程。',
        related: ['遗忘曲线', '工作记忆', '注意'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-forgetting',
        name: '遗忘曲线',
        english: 'Forgetting Curve',
        aliases: ['艾宾浩斯遗忘曲线'],
        subject: '普通心理学',
        definition:
          '艾宾浩斯以无意义音节为材料进行记忆实验，发现遗忘在学习之后立即开始，且先快后慢，随时间推移遗忘速度逐渐减缓。',
        plain:
          '刚学完忘得最快，之后越忘越慢；所以及时复习比隔很久再复习更有效。',
        pitfalls: '该曲线基于无意义音节的记忆材料，有意义材料的遗忘进程并不完全与此相同。',
        related: ['记忆', '工作记忆'],
        modelId: 'psy-forgetting',
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-working-memory',
        name: '工作记忆',
        english: 'Working Memory',
        subject: '普通心理学',
        definition:
          '巴德利与希奇提出的有限容量系统，用于在短时间内保持并操作信息，包含中央执行系统以及语音环路、视空间画板等子系统。',
        plain:
          '大脑的“临时工作台”，一边记住一边处理信息，比如心算时同时记住中间结果。',
        related: ['记忆', '注意', '思维'],
        modelId: 'psy-working-memory',
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-thinking',
        name: '思维',
        english: 'Thinking',
        subject: '普通心理学',
        definition:
          '对信息进行加工，以形成概念、作出判断和进行推理的认知过程，包括概念形成、问题解决与决策等。',
        plain:
          '动脑筋的过程，比如给事物归类、进行推理、想办法解决一个具体问题。',
        related: ['工作记忆', '语言'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-language',
        name: '语言',
        english: 'Language',
        subject: '普通心理学',
        definition:
          '心理学研究语言的感知、理解与产生过程；儿童语言习得的机制存在行为主义强化说与先天论等不同解释，尚未取得完全一致的结论。',
        plain:
          '人怎么听懂、说出并使用语言，孩子又是怎么一步步学会说话的，这些问题都属于心理学研究。',
        related: ['思维', '记忆'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-motivation',
        name: '动机',
        english: 'Motivation',
        subject: '普通心理学',
        definition:
          '激发、指向并维持个体行为的内部动力，涉及生理需要与心理需要；主要理论有驱力理论、期望—价值理论与自我决定理论。',
        plain:
          '让人“想去做”并坚持下去的内在力量，比如饿了想吃、想考好而努力学习。',
        related: ['情绪', '自我效能感'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-emotion',
        name: '情绪',
        english: 'Emotion',
        subject: '普通心理学',
        definition:
          '由生理唤醒、主观体验与行为表达构成的心理状态；基本情绪如何划分、情绪与认知的先后关系，学界存在不同理论观点。',
        plain:
          '高兴、害怕、愤怒等心理状态，通常伴随明显的身体反应与面部表情。',
        pitfalls: '“基本情绪有几种”并无公认答案，不同理论给出的清单并不相同。',
        related: ['动机', '心理健康'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-ability',
        name: '能力',
        english: 'Ability',
        subject: '普通心理学',
        definition:
          '个体顺利完成某种活动所必需的心理条件之综合，可分为一般能力（如观察力、记忆力、思维力）与特殊能力。',
        plain:
          '把事情做好所需要的心理条件，比如学习能力、音乐能力与动手能力。',
        related: ['智力理论', '人格'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-personality',
        name: '人格',
        english: 'Personality',
        subject: '普通心理学',
        definition:
          '个体在行为与思想上表现出的稳定而独特的心理特征总和，具有整体性、稳定性与独特性；主要理论包括特质论、精神分析与现象学取向。',
        plain:
          '一个人比较稳定的“性格整体”，决定着他待人接物和做事的一贯风格。',
        related: ['气质', '能力'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-temperament',
        name: '气质',
        english: 'Temperament',
        subject: '普通心理学',
        definition:
          '个体与生俱来或早期显现的、表现在心理活动强度、速度与灵活性上的差异；传统四类型（胆汁质、多血质、黏液质、抑郁质）源自古代体液说，现代研究多用维度描述。',
        plain:
          '天生带来的一种“脾气底色”，比如有人急性子、有人慢条斯理、有人容易紧张。',
        pitfalls:
          '四类型说源于古代体液假说，缺乏现代生理学依据；现代研究多以维度而非类型来描述气质差异。',
        confusions: ['人格', '性格'],
        related: ['人格', '能力'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-conditioning',
        name: '经典条件反射',
        english: 'Classical Conditioning',
        aliases: ['巴甫洛夫条件反射'],
        subject: '普通心理学',
        definition:
          '巴甫洛夫发现的学习形式：原本不能引发反应的中性刺激，与能自然引发反应的无条件刺激反复配对后，单独呈现也能引发条件反应。',
        plain:
          '狗本来只对食物流口水，后来听到总在喂食前响起的铃声也流口水，这就是经典条件反射。',
        related: ['操作性条件反射', '记忆'],
        modelId: 'psy-conditioning',
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-operant-conditioning',
        name: '操作性条件反射',
        english: 'Operant Conditioning',
        aliases: ['工具性条件反射'],
        subject: '普通心理学',
        definition:
          '斯金纳系统阐述的学习形式：行为的后果（强化或惩罚）改变该行为再次出现的概率，强化增加行为，惩罚减少行为。',
        plain:
          '做了一件事得到奖励，以后就更可能再做；受到惩罚，就更可能不再做。',
        related: ['经典条件反射', '动机'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-social-cognition',
        name: '社会认知',
        english: 'Social Cognition',
        subject: '普通心理学',
        definition:
          '个体如何加工社会信息、形成对他人与群体的判断，涉及图式、启发式、归因与刻板印象等心理过程。',
        plain:
          '我们怎么“看懂”别人和社会情境，比如凭第一印象快速判断一个人。',
        related: ['归因理论', '人格'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'psy-mental-health',
        name: '心理健康',
        english: 'Mental Health',
        subject: '普通心理学',
        definition:
          '个体在情绪、认知与社会功能上处于良好状态并能应对日常压力的概念，其界定标准因文化与理论取向而异；本条目仅供概念学习，不用于个人诊断。',
        plain:
          '心理状态良好、能正常生活和应对压力的状态。这里只做概念介绍，不能用来判断自己或他人。',
        pitfalls:
          '本条目是概念性说明，不能替代专业评估；任何自我判断或对他人的判断都不应据此作出。',
        related: ['情绪', '人格'],
        ...APA,
      },
    ],
  },
  {
    subject: '教育心理学',
    concepts: [
      {
        key: 'edpsy-learning',
        name: '学习',
        english: 'Learning',
        aliases: ['学习的定义'],
        subject: '教育心理学',
        definition:
          '由经验引起的行为或行为潜能的相对持久的变化；成熟、疲劳、药物等引起的暂时变化一般不属于学习。',
        plain:
          '因为经历和练习而带来的比较持久的改变，比如学会骑车、记住单词。',
        related: ['行为主义学习理论', '认知学习理论', '迁移'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'edpsy-behaviorism',
        name: '行为主义学习理论',
        english: 'Behaviorist Learning Theory',
        subject: '教育心理学',
        definition:
          '以可观察行为为研究对象的理论取向，认为学习是刺激与反应之间联结的建立或行为概率的改变；代表有巴甫洛夫、桑代克与斯金纳。',
        plain:
          '认为学习就是“刺激—反应”的连接，靠强化和反复练习形成习惯。',
        related: ['经典条件反射', '操作性条件反射', '社会学习理论'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'edpsy-cognitive-learning',
        name: '认知学习理论',
        english: 'Cognitive Learning Theory',
        subject: '教育心理学',
        definition:
          '关注学习内部加工过程的理论取向，强调理解、记忆结构与策略的作用；布鲁纳的发现学习、奥苏贝尔的有意义学习等为代表。',
        plain:
          '认为学习不只是记住刺激与反应，而是理解、组织和加工信息的过程。',
        related: ['建构主义', '元认知', '学习策略'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'edpsy-constructivism',
        name: '建构主义',
        english: 'Constructivism',
        subject: '教育心理学',
        definition:
          '认为学习者以原有经验为基础主动建构知识意义，强调情境、协作与社会互动；可分为个体建构主义与社会建构主义等不同取向。',
        plain:
          '认为知识不是老师“灌”进去的，而是学生自己根据经验搭建起来的。',
        related: ['认知学习理论', '最近发展区', '脚手架'],
        ...BRITANNICA,
      },
      {
        key: 'edpsy-social-learning',
        name: '社会学习理论',
        english: 'Social Learning Theory',
        aliases: ['观察学习理论'],
        subject: '教育心理学',
        definition:
          '班杜拉提出的理论：个体通过观察榜样及其行为后果进行学习（观察学习），强调替代强化、自我效能以及个体、行为与环境的交互决定。',
        plain:
          '人会看别人怎么做、结果如何，然后模仿学习，不必事事亲自试错。',
        related: ['行为主义学习理论', '自我效能感'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'edpsy-learning-motivation',
        name: '学习动机',
        english: 'Learning Motivation',
        subject: '教育心理学',
        definition:
          '激发并维持学习活动的内部动力，可分为内在动机与外在动机；主要理论包括期望—价值理论、自我决定理论与成就目标理论。',
        plain:
          '推动学生去学习并坚持下去的力量，可能来自兴趣，也可能来自奖励和压力。',
        related: ['自我效能感', '归因理论', '动机'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'edpsy-self-efficacy',
        name: '自我效能感',
        english: 'Self-Efficacy',
        subject: '教育心理学',
        definition:
          '班杜拉提出的概念：个体对自己能否成功完成特定任务的信念；其形成主要来自亲历成败经验、替代经验、言语说服与生理情绪状态。',
        plain:
          '“我觉得我能行”的信心，会直接影响一个人愿不愿意努力、能坚持多久。',
        related: ['社会学习理论', '学习动机'],
        ...APA,
      },
      {
        key: 'edpsy-attribution',
        name: '归因理论',
        english: 'Attribution Theory',
        subject: '教育心理学',
        definition:
          '韦纳等提出的动机理论：个体对成败原因的解释会影响后续情绪与行为，归因可按内外源、稳定性与可控性三个维度分析。',
        plain:
          '人会把成败归因于不同原因，比如“我不够努力”或“题目太难”，这会影响下次的表现。',
        related: ['学习动机', '自我效能感'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'edpsy-zpd',
        name: '最近发展区',
        english: 'Zone of Proximal Development',
        aliases: ['ZPD'],
        subject: '教育心理学',
        definition:
          '维果茨基提出的概念：儿童独立解决问题的实际发展水平，与在成人指导或同伴合作下所能达到的潜在水平之间的差距。',
        plain:
          '孩子自己还做不到、但有人稍加帮助就能做到的那个“区间”，教学应落在这里。',
        related: ['脚手架', '建构主义'],
        ...BRITANNICA,
      },
      {
        key: 'edpsy-scaffolding',
        name: '脚手架',
        english: 'Scaffolding',
        aliases: ['支架式教学'],
        subject: '教育心理学',
        definition:
          '布鲁纳等提出的教学比喻：在最近发展区内为学生提供暂时性的支持（提示、示范、分解任务），并随能力提高逐步撤除。',
        plain:
          '老师先搭个“梯子”帮学生完成任务，学生熟练后再把梯子逐步撤掉。',
        related: ['最近发展区', '学习策略'],
        ...BRITANNICA,
      },
      {
        key: 'edpsy-transfer',
        name: '迁移',
        english: 'Transfer of Learning',
        aliases: ['学习迁移'],
        subject: '教育心理学',
        definition:
          '一种学习对另一种学习的影响，按方向分为正迁移与负迁移，按距离分为近迁移与远迁移；其发生依赖共同要素与理解的深度。',
        plain:
          '学会一样东西之后，对学习另一样东西会产生促进或者干扰的影响。',
        related: ['学习', '学习策略'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'edpsy-metacognition',
        name: '元认知',
        english: 'Metacognition',
        subject: '教育心理学',
        definition:
          '弗拉维尔提出的概念：个体对自身认知过程的认识与调控，包括元认知知识（知道自己怎么学）与元认知监控（计划、检查、调整）。',
        plain:
          '“对自己怎么学习的觉察”，比如知道自己哪里没懂，并主动换一种方法。',
        related: ['学习策略', '认知学习理论'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'edpsy-learning-strategies',
        name: '学习策略',
        english: 'Learning Strategies',
        subject: '教育心理学',
        definition:
          '学习者用以提高学习效率与效果的认知与调控方法，包括复述策略、精加工策略、组织策略以及计划与监控策略。',
        plain:
          '帮助学得更好的具体办法，比如画思维导图、自我提问、分段复习。',
        related: ['元认知', '迁移'],
        ...OPENSTAX_PSY,
      },
      {
        key: 'edpsy-individual-differences',
        name: '个体差异',
        english: 'Individual Differences',
        subject: '教育心理学',
        definition:
          '学习者在智力、认知风格、人格、动机与已有知识等方面表现出的稳定差异；教学应识别并适应这些差异，而非按单一标准评价所有学生。',
        plain:
          '每个学生在能力、兴趣、性格和学习方式上都不一样，教学要考虑这些不同。',
        related: ['智力理论', '因材施教'],
        ...APA,
      },
      {
        key: 'edpsy-intelligence',
        name: '智力理论',
        english: 'Theories of Intelligence',
        subject: '教育心理学',
        definition:
          '解释智力结构与个体差异的理论，如斯皮尔曼二因素论、卡特尔流体与晶体智力、加德纳多元智能；各理论的证据基础与解释力存在争议。',
        plain:
          '心理学家对“聪明包含哪些方面、又该怎么衡量”提出的不同解释。',
        pitfalls:
          '多元智能等理论在教育实践中影响很大，但其作为科学智力理论的地位仍有争议，不宜当作定论。',
        related: ['个体差异', '能力'],
        ...APA,
      },
      {
        key: 'edpsy-classroom-management',
        name: '课堂管理',
        english: 'Classroom Management',
        subject: '教育心理学',
        definition:
          '教师为建立并维持有序、支持性的学习环境而采取的组织安排、规则建立、行为引导与问题干预措施。',
        plain:
          '老师维持课堂秩序、处理课堂问题，让学生能安心学习的一整套做法。',
        related: ['学习动机', '个体差异'],
        ...APA,
      },
      {
        key: 'edpsy-bloom',
        name: '布鲁姆教育目标分类',
        english: "Bloom's Taxonomy",
        aliases: ['布鲁姆分类学'],
        subject: '教育心理学',
        definition:
          '布鲁姆等提出的教育目标分类体系，认知领域原分知识、领会、应用、分析、综合、评价六级；2001年修订为记忆、理解、应用、分析、评价、创造。',
        plain:
          '把学习目标按“从简单记得到复杂创造”分成几层，帮老师设计问题和作业。',
        pitfalls:
          '2001年修订版调整了层级名称与顺序，引用时需说明使用的是原版还是修订版。',
        related: ['教育评价', '形成性评价'],
        modelId: 'edu-bloom',
        ...BRITANNICA,
      },
      {
        key: 'edpsy-formative-assessment',
        name: '形成性评价',
        english: 'Formative Assessment',
        subject: '教育心理学',
        definition:
          '在教学过程中进行、以改进教与学为目的的评价，强调及时反馈与教学调整；与在教学结束后评定结果的终结性评价相对。',
        plain:
          '边教边查、边学边改的评价，比如课堂小测和口头反馈，用来调整下一步教学。',
        related: ['教育评价', '布鲁姆教育目标分类'],
        ...BRITANNICA,
      },
    ],
  },
]
