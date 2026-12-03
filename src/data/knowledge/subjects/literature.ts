import type { SubjectContent } from '../types'

/**
 * 文学与语言门类内容分片
 * ----------------------
 * 中国文学、外国文学、语言学、新闻与传播学四个学科，各 18 条。
 * 只写可核查的教材级定义：文本事实与解释性观点区分表述，
 * 不虚构引文、作者轶事，也不宣称某一种解读是唯一正确的。
 */

const CTEXT = {
  sourceName: '中国哲学书电子化计划（Chinese Text Project）',
  sourceUrl: 'https://ctext.org/',
} as const

const GUTENBERG = {
  sourceName: 'Project Gutenberg',
  sourceUrl: 'https://www.gutenberg.org/',
} as const

const BRITANNICA = {
  sourceName: 'Encyclopaedia Britannica',
  sourceUrl: 'https://www.britannica.com/',
} as const

const POETRY = {
  sourceName: 'Poetry Foundation',
  sourceUrl: 'https://www.poetryfoundation.org/',
} as const

const LSA = {
  sourceName: 'Linguistic Society of America',
  sourceUrl: 'https://www.linguisticsociety.org/',
} as const

const BRIT_LING = {
  sourceName: 'Encyclopaedia Britannica（Linguistics 条目）',
  sourceUrl: 'https://www.britannica.com/topic/linguistics',
} as const

const SEP = {
  sourceName: 'Stanford Encyclopedia of Philosophy',
  sourceUrl: 'https://plato.stanford.edu/',
} as const

const NIEMAN = {
  sourceName: 'Nieman Journalism Lab（哈佛大学尼曼新闻实验室）',
  sourceUrl: 'https://www.niemanlab.org/',
} as const

const PEW = {
  sourceName: 'Pew Research Center（Journalism & Media）',
  sourceUrl: 'https://www.journalism.org/',
} as const

export const CONTENT: SubjectContent[] = [
  {
    subject: '中国文学',
    concepts: [
      {
        key: 'clit-book-of-songs',
        name: '《诗经》',
        english: 'Classic of Poetry',
        aliases: ['诗三百', '毛诗'],
        subject: '中国文学',
        definition:
          '中国现存最早的诗歌总集，收录西周初年至春秋中叶的诗歌三百零五篇，按乐调分为风、雅、颂三部分；汉代起被尊为儒家经典，今传本为《毛诗》。',
        plain:
          '一部两千多年前的“歌词集”，收录各地民歌、宫廷乐歌与祭祀歌，后来成为读书人必读的经典。',
        example: '《周南·关雎》开篇“关关雎鸠，在河之洲”以水鸟起兴，是“兴”的手法的典型用例。',
        pitfalls: '“诗三百”是约数式的传统称法，实收三百零五篇，并非恰好三百篇。',
        confusions: ['楚辞'],
        related: ['楚辞', '唐诗', '意象'],
        ...CTEXT,
      },
      {
        key: 'clit-chuci',
        name: '楚辞',
        english: 'Songs of Chu (Chuci)',
        aliases: ['楚辞体'],
        subject: '中国文学',
        definition:
          '战国后期在楚地文化土壤上形成的诗歌体裁，句式长短参差、多用“兮”字，以屈原作品为代表；西汉刘向将屈原、宋玉等人作品辑为《楚辞》。',
        plain:
          '一种带楚地色彩、句子长短不齐、常用“兮”字拖腔的古老诗体，屈原的《离骚》是它的代表。',
        example: '《离骚》“路漫漫其修远兮，吾将上下而求索”是楚辞体典型的句式与语气。',
        confusions: ['《诗经》'],
        related: ['《诗经》', '唐诗', '意象'],
        ...CTEXT,
      },
      {
        key: 'clit-tang-poetry',
        name: '唐诗',
        english: 'Tang Poetry',
        aliases: ['全唐诗'],
        subject: '中国文学',
        definition:
          '唐代诗歌的总称。唐代近体诗（律诗、绝句）在格律上定型并趋于成熟，古体与近体并行；清编《全唐诗》收录诗歌近五万首。',
        plain:
          '唐朝人写的诗，讲究格律，五言、七言都有，留下了大量至今仍被诵读的名篇。',
        example: '李白《静夜思》“床前明月光，疑是地上霜”是五言绝句的常见教学示例。',
        related: ['宋词', '《诗经》', '意象'],
        ...CTEXT,
      },
      {
        key: 'clit-song-ci',
        name: '宋词',
        english: 'Song Ci',
        aliases: ['长短句'],
        subject: '中国文学',
        definition:
          '宋代兴盛的配乐抒情诗体，因句子长短不齐又称“长短句”，按词牌填词并受曲调节拍约束；风格上常分为婉约与豪放两路。',
        plain:
          '宋朝流行的“歌词”，按固定曲牌填写，句子长短不一，适合抒发细腻或豪放的情感。',
        pitfalls: '词牌规定的是格律与曲调格式，不是题目，同一词牌可以写完全不同的内容。',
        related: ['唐诗', '元曲', '意象'],
        ...BRITANNICA,
      },
      {
        key: 'clit-yuan-qu',
        name: '元曲',
        english: 'Yuan Drama (Yuan Qu)',
        aliases: ['元杂剧', '散曲'],
        subject: '中国文学',
        definition:
          '元代杂剧与散曲的合称。杂剧通常以四折加楔子为结构、用北曲演唱，融合唱、念、做、打；关汉卿《窦娥冤》、王实甫《西厢记》为代表。',
        plain:
          '元朝流行的戏曲和清唱曲，有故事、有唱腔、有表演，是中国戏曲走向成熟的重要阶段。',
        related: ['宋词', '明清小说'],
        ...BRITANNICA,
      },
      {
        key: 'clit-ming-qing-fiction',
        name: '明清小说',
        english: 'Ming-Qing Fiction',
        aliases: ['章回小说'],
        subject: '中国文学',
        definition:
          '明清两代兴盛的长篇白话小说，多以章回体分回标目、故事连贯；《三国演义》《水浒传》《西游记》《红楼梦》通常合称四大名著。',
        plain:
          '明清时期的长篇故事书，分回连载，语言接近口语，很多至今仍被广泛阅读和改编。',
        pitfalls: '“四大名著”是后世形成的通行合称，并非明清当时的官方评定。',
        related: ['元曲', '鲁迅'],
        ...BRITANNICA,
      },
      {
        key: 'clit-classical-prose-movement',
        name: '古文运动',
        english: 'Classical Prose Movement',
        subject: '中国文学',
        definition:
          '中唐韩愈、柳宗元倡导的散文革新运动，主张恢复先秦两汉的散体文传统、反对骈文的形式主义，强调“文以明道”，对后世散文影响深远。',
        plain:
          '唐朝中期的文章改革，提倡写质朴、有内容的散文，反对一味堆砌辞藻的骈文。',
        related: ['新文化运动', '明清小说'],
        ...BRITANNICA,
      },
      {
        key: 'clit-new-culture-movement',
        name: '新文化运动',
        english: 'New Culture Movement',
        aliases: ['五四新文化运动'],
        subject: '中国文学',
        definition:
          '20世纪初兴起的思想文化运动，以《新青年》为主要阵地，提倡民主与科学、反对旧道德旧文学，其文学革命主张以白话文取代文言文。',
        plain:
          '一百多年前的一场思想解放运动，主张用白话写作、提倡科学与民主，深刻改变了中国的语言文字与文学。',
        related: ['鲁迅', '古文运动'],
        ...BRITANNICA,
      },
      {
        key: 'clit-lu-xun',
        name: '鲁迅',
        english: 'Lu Xun',
        aliases: ['周树人'],
        subject: '中国文学',
        definition:
          '本名周树人，中国现代文学的奠基者之一，代表作有小说集《呐喊》《彷徨》与散文诗集《野草》；《狂人日记》被视为中国现代白话小说的开端。',
        plain:
          '中国现代最重要的作家之一，用小说和杂文批判旧社会，作品至今仍常出现在语文课本中。',
        related: ['新文化运动', '明清小说'],
        ...BRITANNICA,
      },
      {
        key: 'clit-mao-dun',
        name: '茅盾',
        english: 'Mao Dun',
        aliases: ['沈德鸿'],
        subject: '中国文学',
        definition:
          '本名沈德鸿，中国现代小说家、文学评论家，文学研究会成员，代表作长篇小说《子夜》以1930年代的上海为背景展现广阔的社会结构。',
        plain:
          '中国现代作家，擅长写长篇社会小说，《子夜》描写了旧上海的民族资本与金融世界。',
        related: ['鲁迅', '巴金'],
        ...BRITANNICA,
      },
      {
        key: 'clit-ba-jin',
        name: '巴金',
        english: 'Ba Jin',
        aliases: ['李尧棠'],
        subject: '中国文学',
        definition:
          '本名李尧棠，中国现代小说家，代表作“激流三部曲”《家》《春》《秋》，以大家族青年的命运反映旧礼教的压迫与年轻一代的觉醒。',
        plain:
          '中国现代作家，《家》写一个封建大家庭里年轻人的苦闷与反抗，曾影响几代读者。',
        related: ['茅盾', '鲁迅'],
        ...BRITANNICA,
      },
      {
        key: 'clit-shen-congwen',
        name: '沈从文',
        english: 'Shen Congwen',
        subject: '中国文学',
        definition:
          '中国现代作家，代表作中篇小说《边城》，作品多以湘西沅水流域的风土人情为背景，语言清丽，被视为乡土文学的重要代表。',
        plain:
          '中国现代作家，写湘西的山水与人事，《边城》文字清澈，充满地方风情与淡淡的忧伤。',
        related: ['鲁迅', '张爱玲'],
        ...BRITANNICA,
      },
      {
        key: 'clit-eileen-chang',
        name: '张爱玲',
        english: 'Eileen Chang',
        aliases: ['张煐'],
        subject: '中国文学',
        definition:
          '中国现代女作家，1940年代在上海成名，代表作《倾城之恋》《金锁记》，以细腻的心理描写和都市男女题材著称，笔调冷峻而苍凉。',
        plain:
          '中国现代女作家，写旧上海都市男女的情感与算计，笔调冷静，细节精准。',
        related: ['沈从文', '巴金'],
        ...BRITANNICA,
      },
      {
        key: 'clit-misty-poetry',
        name: '朦胧诗',
        english: 'Misty Poetry',
        subject: '中国文学',
        definition:
          '20世纪70年代末至80年代初兴起的诗歌潮流，多用象征、暗示与意象叠加，表意含蓄多义；北岛、顾城、舒婷等常被视为代表诗人。',
        plain:
          '一种读起来“看不太懂”的现代诗，用大量象征和跳跃的意象表达情绪与思考。',
        related: ['意象', '唐诗'],
        ...BRITANNICA,
      },
      {
        key: 'clit-narrative-perspective',
        name: '叙事视角',
        english: 'Narrative Perspective',
        aliases: ['叙述视角', '叙述人称'],
        subject: '中国文学',
        definition:
          '叙事学中考察“谁在讲故事”的概念，指叙述者相对于故事所处的位置，常见第一人称、第三人称全知与第三人称限知；中国文学分析常用它辨析叙述层次与情感距离。',
        plain:
          '小说是“谁”在讲、知道多少。同一件事，用“我”讲和用旁观者讲，效果完全不同。',
        example:
          '教学自拟：同一场雨，写“我看见雨落在窗前”是限知视角，写“雨落在窗前”则更接近外部呈现。',
        related: ['意象', '比喻'],
        modelId: 'lit-narrative',
        ...BRITANNICA,
      },
      {
        key: 'clit-imagery',
        name: '意象',
        english: 'Imagery',
        subject: '中国文学',
        definition:
          '文学作品中承载情感与观念的物象，由作者选取、组合而成，是中国古典诗学的重要范畴；与“意境”相关，但意象偏指具体物象，意境指整体氛围。',
        plain:
          '诗里出现的“月亮”“柳树”“流水”等物象，不只是景物，还寄托了情感与含义。',
        confusions: ['意境'],
        related: ['叙事视角', '比喻', '唐诗'],
        ...BRITANNICA,
      },
      {
        key: 'clit-metaphor',
        name: '比喻',
        english: 'Metaphor',
        aliases: ['譬喻'],
        subject: '中国文学',
        definition:
          '修辞格之一，用与本体本质不同但有相似点的另一事物来打比方，通常由本体、喻体和比喻词构成；按结构分为明喻、暗喻、借喻等类型。',
        plain:
          '打比方。说“月亮像玉盘”，是用“玉盘”让人更直观地想象月亮的样子。',
        example: '教学自拟：“她的笑容像春天的阳光。”本体是笑容，喻体是阳光，用“像”连接，属明喻。',
        confusions: ['排比'],
        related: ['排比', '意象'],
        modelId: 'lit-rhetoric',
        ...BRITANNICA,
      },
      {
        key: 'clit-parallelism',
        name: '排比',
        english: 'Parallelism',
        subject: '中国文学',
        definition:
          '修辞格之一，把三个或三个以上结构相似、语气一致的词组或句子排列起来，用以增强语势、突出层次；要求各项在意义与形式上彼此协调。',
        plain:
          '把一串结构相似的句子连起来说，读起来有节奏、有气势，常用于演讲与抒情。',
        example: '教学自拟：“它需要耐心，需要方法，需要坚持。”三项结构一致，构成排比。',
        pitfalls: '排比要求三项以上且结构相近，仅两项并列一般不算排比。',
        confusions: ['比喻'],
        related: ['比喻'],
        modelId: 'lit-rhetoric',
        ...BRITANNICA,
      },
    ],
  },
  {
    subject: '外国文学',
    concepts: [
      {
        key: 'wlit-epic-tradition',
        name: '史诗传统',
        english: 'Epic Tradition',
        subject: '外国文学',
        definition:
          '以长篇叙事诗讲述民族起源、英雄事迹与神话事件的文学传统，多在口头吟唱中形成并经后人整理写定；荷马《伊利亚特》《奥德赛》是西方史诗的典范。',
        plain:
          '古代长篇“讲故事的诗”，讲英雄、战争与神，常在吟唱中流传，后来才被写下来。',
        related: ['古希腊悲剧', '莎士比亚'],
        ...GUTENBERG,
      },
      {
        key: 'wlit-greek-tragedy',
        name: '古希腊悲剧',
        english: 'Ancient Greek Tragedy',
        subject: '外国文学',
        definition:
          '公元前5世纪雅典的戏剧形式，由歌队与演员交替演出；埃斯库罗斯、索福克勒斯、欧里庇得斯为三大悲剧家，亚里士多德《诗学》以“怜悯与恐惧”论其效果。',
        plain:
          '古希腊的舞台悲剧，多取材神话，表现人与命运的冲突，被视为西方戏剧的源头。',
        related: ['史诗传统', '莎士比亚'],
        ...BRITANNICA,
      },
      {
        key: 'wlit-shakespeare',
        name: '莎士比亚',
        english: 'William Shakespeare',
        subject: '外国文学',
        definition:
          '英国文艺复兴时期的剧作家与诗人，创作约三十七部戏剧及一百五十余首十四行诗，代表作有《哈姆雷特》《李尔王》《麦克白》《皆大欢喜》。',
        plain:
          '英国最著名的剧作家，写喜剧、悲剧与历史剧，很多台词已成为英语中的常用语。',
        related: ['十四行诗', '古希腊悲剧'],
        ...BRITANNICA,
      },
      {
        key: 'wlit-classicism',
        name: '古典主义',
        english: 'Classicism',
        subject: '外国文学',
        definition:
          '17世纪以法国为中心的文学潮流，崇尚理性与秩序，主张模仿古希腊罗马典范，戏剧上提倡“三一律”等规范；高乃依、拉辛、莫里哀为代表。',
        plain:
          '十七世纪欧洲的一种文学风格，讲究规矩、理性与克制，向古代作品学习写作范式。',
        related: ['浪漫主义', '现实主义'],
        ...BRITANNICA,
      },
      {
        key: 'wlit-romanticism',
        name: '浪漫主义',
        english: 'Romanticism',
        subject: '外国文学',
        definition:
          '18世纪末至19世纪上半叶的欧洲文学思潮，强调情感、想象与个性解放，反抗古典主义的规范束缚；英国湖畔派、德国早期浪漫派及法国雨果等为代表。',
        plain:
          '一场强调情感、想象和个人自由的文学运动，喜欢写自然、爱情与非凡的人物。',
        related: ['古典主义', '现实主义'],
        ...BRITANNICA,
      },
      {
        key: 'wlit-realism',
        name: '现实主义',
        english: 'Realism',
        subject: '外国文学',
        definition:
          '19世纪中后期兴起的文学潮流，主张按生活本来面目如实描写，关注社会环境对人物的塑造；巴尔扎克、福楼拜、托尔斯泰等为代表。',
        plain:
          '一种“照实写”的写法，写普通人的日常生活与社会问题，力求细节真实。',
        related: ['浪漫主义', '托尔斯泰', '现代主义'],
        ...BRITANNICA,
      },
      {
        key: 'wlit-modernism',
        name: '现代主义',
        english: 'Modernism',
        subject: '外国文学',
        definition:
          '20世纪初兴起的文学潮流，反叛19世纪的写实传统，强调形式实验、碎片化结构与对内心真实的探索；乔伊斯、伍尔夫、艾略特、卡夫卡等常被归入。',
        plain:
          '二十世纪初的文学革新，打破传统讲故事的方式，尝试新的结构与写法。',
        related: ['意识流', '后现代主义', '卡夫卡'],
        ...BRITANNICA,
      },
      {
        key: 'wlit-stream-of-consciousness',
        name: '意识流',
        english: 'Stream of Consciousness',
        subject: '外国文学',
        definition:
          '现代主义小说常用的叙述技法，直接呈现人物连续流动、跳跃无序的内心意识，弱化外部情节线索；乔伊斯《尤利西斯》、伍尔夫《达洛维夫人》为代表。',
        plain:
          '把人物脑子里想到什么就写什么，句子随思绪跳跃，像跟着一个人的念头走。',
        pitfalls:
          '该词源自心理学对意识流动的描述，作为文学术语指一种叙述技法，不等同于心理学的意识研究。',
        related: ['现代主义', '叙事视角'],
        ...BRITANNICA,
      },
      {
        key: 'wlit-existentialism',
        name: '存在主义文学',
        english: 'Existentialist Literature',
        subject: '外国文学',
        definition:
          '20世纪中叶以法国为中心的文学倾向，与萨特、波伏娃、加缪等人的创作相关，关注自由选择、荒诞处境与责任；加缪本人曾否认自己属于存在主义者。',
        plain:
          '二战后法国的一类小说与戏剧，写人在荒诞世界中的选择、自由与责任。',
        related: ['荒诞派', '现代主义'],
        ...SEP,
      },
      {
        key: 'wlit-magical-realism',
        name: '魔幻现实主义',
        english: 'Magical Realism',
        subject: '外国文学',
        definition:
          '20世纪拉美文学的重要流派，把神奇、超自然的事件以日常、平静的笔法叙述，使魔幻与现实的界限模糊；马尔克斯《百年孤独》为代表。',
        plain:
          '一种拉美小说写法，书里出现飞升、鬼魂等奇事，但叙述语气平静得像在记录日常。',
        related: ['现代主义', '后现代主义'],
        ...BRITANNICA,
      },
      {
        key: 'wlit-kafka',
        name: '卡夫卡',
        english: 'Franz Kafka',
        subject: '外国文学',
        definition:
          '德语作家，生于布拉格，代表作《变形记》《审判》《城堡》；作品多写官僚机器与个体的异化、荒诞处境，常被归入现代主义传统。',
        plain:
          '德语作家，故事常写普通人被莫名其妙的规则和机构困住，气氛压抑又荒诞。',
        related: ['现代主义', '荒诞派'],
        ...BRITANNICA,
      },
      {
        key: 'wlit-tolstoy',
        name: '托尔斯泰',
        english: 'Leo Tolstoy',
        subject: '外国文学',
        definition:
          '俄国作家，代表作《战争与和平》《安娜·卡列尼娜》《复活》，以广阔的社会视野与细腻的心理描写著称，被视为现实主义文学的高峰之一。',
        plain:
          '俄国大作家，写贵族家庭、战争与道德挣扎，篇幅长、人物多、心理描写细。',
        related: ['现实主义', '契诃夫'],
        ...BRITANNICA,
      },
      {
        key: 'wlit-chekhov',
        name: '契诃夫',
        english: 'Anton Chekhov',
        subject: '外国文学',
        definition:
          '俄国短篇小说家与剧作家，代表作有短篇《变色龙》《套中人》与剧本《樱桃园》；主张简洁客观地呈现生活，对现代短篇小说影响很大。',
        plain:
          '俄国作家，短篇小说写得干净利落，常写普通人的琐碎生活与无奈。',
        related: ['托尔斯泰', '现实主义'],
        ...BRITANNICA,
      },
      {
        key: 'wlit-borges',
        name: '博尔赫斯',
        english: 'Jorge Luis Borges',
        subject: '外国文学',
        definition:
          '阿根廷作家，以短篇小说《小径分岔的花园》《巴别图书馆》等著称，作品常涉时间、无限、迷宫与书籍等主题，兼具哲思与幻想色彩。',
        plain:
          '阿根廷作家，写的短篇像思想实验，充满图书馆、迷宫和时间循环。',
        related: ['后现代主义', '卡夫卡'],
        ...BRITANNICA,
      },
      {
        key: 'wlit-postmodernism',
        name: '后现代主义',
        english: 'Postmodernism',
        subject: '外国文学',
        definition:
          '20世纪后半叶出现的文学与文化潮流，质疑宏大叙事、确定意义与精英界限，常用戏仿、拼贴、元小说等手法；其边界与评价在学界仍有争议。',
        plain:
          '一种“不按常理出牌”的创作态度，混合各种风格，故意打破作品的完整与严肃。',
        related: ['现代主义', '魔幻现实主义'],
        ...SEP,
      },
      {
        key: 'wlit-absurd-theatre',
        name: '荒诞派',
        english: 'Theatre of the Absurd',
        aliases: ['荒诞派戏剧'],
        subject: '外国文学',
        definition:
          '20世纪50年代兴起的戏剧流派，表现人生无意义、语言失效与沟通失败，常无传统情节；贝克特《等待戈多》、尤内斯库《秃头歌女》为代表，术语由马丁·艾斯林提出。',
        plain:
          '一种戏剧，情节几乎没有，人物对话反复而无意义，用“无聊”表现人生的荒诞。',
        related: ['存在主义文学', '卡夫卡'],
        ...BRITANNICA,
      },
      {
        key: 'wlit-comparative-literature',
        name: '比较文学',
        english: 'Comparative Literature',
        subject: '外国文学',
        definition:
          '跨越民族、语言、文化与学科界限研究文学的方法与学科，包括影响研究、平行比较与跨媒介研究，关注文学的传播、接受与可比性。',
        plain:
          '把不同国家、不同语言的文学放在一起比较，看它们如何互相影响、有何异同。',
        related: ['史诗传统', '现实主义'],
        ...BRITANNICA,
      },
      {
        key: 'wlit-sonnet',
        name: '十四行诗',
        english: 'Sonnet',
        aliases: ['商籁体'],
        subject: '外国文学',
        definition:
          '起源于意大利、经彼特拉克定型的一种格律诗体，全诗十四行，采用特定押韵与分段结构；传入英国后形成莎士比亚体等变体。',
        plain:
          '一种十四行的短诗，押韵和分段有固定格式，欧洲诗人常用它写爱情与哲思。',
        related: ['莎士比亚', '浪漫主义'],
        ...POETRY,
      },
    ],
  },
  {
    subject: '语言学',
    concepts: [
      {
        key: 'ling-langue-parole',
        name: '语言与言语',
        english: 'Langue and Parole',
        aliases: ['语言和言语'],
        subject: '语言学',
        definition:
          '索绪尔提出的区分：语言（langue）是社会共有的符号系统与规则，言语（parole）是个人在具体场合的实际运用；现代语言学以语言为主要研究对象。',
        plain:
          '语言是大家共同遵守的“游戏规则”，言语是每个人在实际场合说出来的话。',
        related: ['语境', '语言演变'],
        ...BRIT_LING,
      },
      {
        key: 'ling-phoneme',
        name: '音位',
        english: 'Phoneme',
        subject: '语言学',
        definition:
          '一种语言中能够区别意义的最小语音单位，是抽象的功能类别，由若干具体音素作为变体来实现；不同语言的音位系统各不相同。',
        plain:
          '一种语言里“换个音就换了意思”的最小单位，比如汉语拼音中 b 和 p 分属不同音位。',
        confusions: ['音素'],
        related: ['音素', '音节'],
        ...BRIT_LING,
      },
      {
        key: 'ling-phone',
        name: '音素',
        english: 'Phone',
        subject: '语言学',
        definition:
          '语音的最小线性单位，是实际发出并可被听觉区分的具体声音，通常用国际音标记录；同一音位的不同变体表现为不同音素。',
        plain:
          '真正从嘴里发出的、最小的一个音，比如单独的一个辅音或元音，是实际可听的语音单位。',
        confusions: ['音位'],
        related: ['音位', '音节'],
        ...LSA,
      },
      {
        key: 'ling-syllable',
        name: '音节',
        english: 'Syllable',
        subject: '语言学',
        definition:
          '由一个或几个音素组成、以响度峰为核心的语音结构单位；汉语音节的典型分析为声母、韵母与声调三个部分。',
        plain:
          '说话时一口气发出的一个“音块”，像“中”“国”各是一个音节。',
        related: ['音位', '音素'],
        ...LSA,
      },
      {
        key: 'ling-morpheme',
        name: '语素',
        english: 'Morpheme',
        subject: '语言学',
        definition:
          '最小的音义结合体，是语法分析的最小单位，不能再切分为更小的音义结合体；按能否独立成词分为自由语素与黏着语素。',
        plain:
          '有意义的最小“零件”，比如“葡萄”整体是一个语素，“桌子”中的“桌”和“子”各算一个。',
        pitfalls: '语素以“音义结合”为标准，单纯按字数切分会把联绵词误拆成多个语素。',
        confusions: ['词'],
        related: ['词', '句法'],
        ...BRIT_LING,
      },
      {
        key: 'ling-word',
        name: '词',
        english: 'Word',
        subject: '语言学',
        definition:
          '语言中能够独立运用的最小造句单位，介于语素与词组之间；由于各语言形态差异，“词”的界定标准并不统一，学界存在不同的划界方法。',
        plain:
          '能单独拿出来造句的最小单位，比如“苹果”“跑”，中间一般不能再插入别的成分。',
        confusions: ['语素'],
        related: ['语素', '句法'],
        ...BRIT_LING,
      },
      {
        key: 'ling-syntax',
        name: '句法',
        english: 'Syntax',
        subject: '语言学',
        definition:
          '研究词如何组合成短语与句子、以及组合所遵循规则的层面，关注语序、层次结构、成分功能与依存关系。',
        plain:
          '研究“词怎么拼成句子”的规则，比如谁在前谁在后、哪些成分必须出现。',
        related: ['语义', '语用', '词'],
        ...BRIT_LING,
      },
      {
        key: 'ling-semantics',
        name: '语义',
        english: 'Semantics',
        subject: '语言学',
        definition:
          '研究语言表达式字面意义的层面，包括词义、句义以及句子的真值条件与语义关系，如同义、反义与蕴含。',
        plain:
          '研究“话的字面意思”，先不管说话人真正想干什么，只看词和句子本身表示什么。',
        confusions: ['语用'],
        related: ['语用', '句法'],
        ...BRIT_LING,
      },
      {
        key: 'ling-pragmatics',
        name: '语用',
        english: 'Pragmatics',
        subject: '语言学',
        definition:
          '研究语言在具体交际情境中的使用与理解，关注言外之意、指示、预设与会话含义等超出字面意义的现象。',
        plain:
          '研究“话里有话”，即结合场合、对象与目的去理解说话人真正想做什么。',
        confusions: ['语义'],
        related: ['语义', '语境', '言语行为理论'],
        ...BRIT_LING,
      },
      {
        key: 'ling-context',
        name: '语境',
        english: 'Context',
        subject: '语言学',
        definition:
          '语言学中指语言使用的环境，包括上下文（前后文）、交际情景与双方共享的背景知识；在语用学中，语境决定话语的具体解释与适切性。',
        plain:
          '说话时的“前后文和场合”，同一句话在不同语境里意思可能完全不同。',
        pitfalls: '此处语境指语言交际环境，不是文学理论中泛指的社会历史背景。',
        related: ['语用', '语义'],
        ...BRIT_LING,
      },
      {
        key: 'ling-speech-acts',
        name: '言语行为理论',
        english: 'Speech Act Theory',
        subject: '语言学',
        definition:
          '奥斯汀提出、塞尔发展的语用学理论：说话本身即是一种行为，区分言内行为（说出话语）、言外行为（如承诺、请求）与言后行为（对听者的影响）。',
        plain:
          '“说话就是做事”：说“我保证”是在做出承诺，而不只是描述一件事。',
        related: ['语用', '合作原则'],
        ...SEP,
      },
      {
        key: 'ling-cooperative-principle',
        name: '合作原则',
        english: 'Cooperative Principle',
        aliases: ['会话合作原则'],
        subject: '语言学',
        definition:
          '格莱斯提出的会话原则：交际双方默认遵循数量、质量、关系、方式四条准则；有意违反准则可产生会话含义，即“弦外之音”。',
        plain:
          '对话时大家默认要说真话、说相关的、说清楚；故意绕开这些时，往往是在暗示别的意思。',
        related: ['语用', '言语行为理论'],
        ...SEP,
      },
      {
        key: 'ling-sociolect',
        name: '社会方言',
        english: 'Sociolect',
        subject: '语言学',
        definition:
          '同一语言内部由社会因素（如阶层、职业、年龄、性别、教育程度）形成的语言变体，与地域方言相对；语音、词汇与语法均可有差异。',
        plain:
          '同一门语言里，因为身份、职业或年龄不同而形成的说话习惯差异。',
        confusions: ['方言'],
        related: ['语言接触', '语言演变'],
        ...BRIT_LING,
      },
      {
        key: 'ling-language-contact',
        name: '语言接触',
        english: 'Language Contact',
        subject: '语言学',
        definition:
          '不同语言的使用群体因交往而相互影响的现象，可导致借词、语言混合、双语现象乃至语言替换；接触的深度与时长决定影响程度。',
        plain:
          '两种语言的人长期打交道，彼此的语言就会互相“借”词、借用法，甚至发生融合。',
        related: ['语言演变', '社会方言'],
        ...BRIT_LING,
      },
      {
        key: 'ling-language-change',
        name: '语言演变',
        english: 'Language Change',
        subject: '语言学',
        definition:
          '语言在语音、词汇、语法等方面随时间发生的变化，可通过历史比较法重建共同祖语；变化通常缓慢而渐进，并受社会因素影响。',
        plain:
          '语言不是一成不变的，几百年下来读音、词义和说法都会慢慢改变。',
        related: ['语言接触', '语言习得'],
        ...LSA,
      },
      {
        key: 'ling-language-acquisition',
        name: '语言习得',
        english: 'Language Acquisition',
        aliases: ['母语习得'],
        subject: '语言学',
        definition:
          '儿童在自然语言环境中掌握母语的过程，通常在生命早期数年内完成；它与有意识、有教材的外语学习不同，其机制存在行为主义与先天论等不同解释。',
        plain:
          '小孩子自然而然学会母语的过程，不用上课、不用背单词，几年就能流利交流。',
        related: ['语言演变', '心理语言学'],
        ...BRIT_LING,
      },
      {
        key: 'ling-psycholinguistics',
        name: '心理语言学',
        english: 'Psycholinguistics',
        subject: '语言学',
        definition:
          '研究语言理解、产生与习得背后心理过程的交叉学科，常运用反应时、眼动与脑成像等方法，考察语言加工的心理现实性。',
        plain:
          '研究“大脑怎么处理语言”的学科，比如人听到一句话时，脑子里发生了什么。',
        related: ['语言习得', '语义'],
        ...BRIT_LING,
      },
      {
        key: 'ling-linguistic-relativity',
        name: '语言相对论',
        english: 'Linguistic Relativity',
        aliases: ['萨丕尔—沃尔夫假说'],
        subject: '语言学',
        definition:
          '又称萨丕尔—沃尔夫假说，主张语言结构影响甚至决定思维与认知方式；强式“语言决定论”多数证据不支持，弱式“语言影响论”仍有争议。',
        plain:
          '一种看法：你说什么语言，会影响你怎么想事情；但影响到底多大，至今仍有争论。',
        pitfalls:
          '该假说有强式与弱式之分，不能简单概括为“语言决定思维”已被证实或已被完全否定。',
        related: ['心理语言学', '语义'],
        ...BRITANNICA,
      },
    ],
  },
  {
    subject: '新闻与传播学',
    concepts: [
      {
        key: 'comm-news-value',
        name: '新闻价值',
        english: 'News Values',
        subject: '新闻与传播学',
        definition:
          '衡量事实是否值得作为新闻报道的判断标准，常包括时新性、重要性、显著性、接近性与趣味性；具体标准随媒介环境与文化而变化。',
        plain:
          '一件事“值不值得报”的衡量尺子，比如够不够新、影响大不大、离读者近不近。',
        related: ['把关人', '客观性'],
        ...PEW,
      },
      {
        key: 'comm-objectivity',
        name: '客观性',
        english: 'Objectivity',
        aliases: ['新闻客观性'],
        subject: '新闻与传播学',
        definition:
          '新闻职业规范，要求报道区分事实与意见、平衡呈现主要信源并避免个人立场介入；其可实现程度与适用边界在新闻界长期存在争论。',
        plain:
          '新闻报道要“对事不对人”，把事实和评论分开，尽量让各方都能说话。',
        related: ['新闻价值', '新闻伦理'],
        ...NIEMAN,
      },
      {
        key: 'comm-journalism-ethics',
        name: '新闻伦理',
        english: 'Journalism Ethics',
        subject: '新闻与传播学',
        definition:
          '新闻从业者应遵循的道德规范，涉及真实性、公正性、隐私保护、避免伤害与利益冲突等；不同国家与媒体组织有各自的伦理守则。',
        plain:
          '记者“该做什么、不该做什么”的规矩，比如不能造假、不能为了新闻伤害当事人。',
        related: ['客观性', '隐私与报道'],
        ...PEW,
      },
      {
        key: 'comm-agenda-setting',
        name: '议程设置',
        english: 'Agenda-Setting',
        subject: '新闻与传播学',
        definition:
          '麦库姆斯与肖提出的传播效果理论：大众媒介通过突出某些议题，影响公众对“哪些问题重要”的判断，即媒介议程向公众议程转移。',
        plain:
          '媒体天天报道什么，公众就更容易觉得什么重要；媒体未必决定你怎么想，但能影响你想什么。',
        related: ['框架理论', '传播效果'],
        ...NIEMAN,
      },
      {
        key: 'comm-framing',
        name: '框架理论',
        english: 'Framing Theory',
        aliases: ['框架效果'],
        subject: '新闻与传播学',
        definition:
          '媒介通过选择、强调与组织信息来界定议题的某些面向，从而影响受众如何理解该议题；与议程设置相关，但侧重“如何呈现”而非“是否重要”。',
        plain:
          '同一件事，媒体选择从哪个角度讲、突出哪些细节，会改变读者对它的理解。',
        related: ['议程设置', '传播效果'],
        ...NIEMAN,
      },
      {
        key: 'comm-spiral-of-silence',
        name: '沉默的螺旋',
        english: 'Spiral of Silence',
        subject: '新闻与传播学',
        definition:
          '诺依曼提出的理论：人们感知社会意见气候，担心被孤立而不敢表达少数意见，使优势意见显得更强、少数意见更沉默；其适用范围与经验支持存在争议。',
        plain:
          '当一种观点看起来是“主流”时，持不同意见的人往往选择不说，于是主流声音显得更大。',
        related: ['舆论', '传播效果'],
        ...BRITANNICA,
      },
      {
        key: 'comm-uses-gratifications',
        name: '使用与满足',
        english: 'Uses and Gratifications',
        subject: '新闻与传播学',
        definition:
          '受众研究取向，认为受众主动选择媒介以满足信息、社交、娱乐与身份认同等需求，研究重点从“媒介对受众做了什么”转向“受众用媒介做什么”。',
        plain:
          '不同的人用媒体是为了不同目的，有人看新闻获取信息，有人刷视频解压。',
        related: ['大众传播', '传播效果'],
        ...PEW,
      },
      {
        key: 'comm-gatekeeping',
        name: '把关人',
        english: 'Gatekeeping',
        aliases: ['守门人'],
        subject: '新闻与传播学',
        definition:
          '卢因提出、怀特引入新闻研究的概念：信息在传播渠道中须经过编辑等“把关人”的筛选与取舍，决定哪些内容最终到达受众。',
        plain:
          '编辑决定哪些新闻能发、哪些被删掉，他们像门口的“守门人”在筛选信息。',
        related: ['新闻价值', '议程设置'],
        ...NIEMAN,
      },
      {
        key: 'comm-media-literacy',
        name: '媒介素养',
        english: 'Media Literacy',
        subject: '新闻与传播学',
        definition:
          '获取、分析、评价与创作媒介信息的能力，强调理解媒介的运作机制、识别信息偏向并对媒介内容作出批判性判断。',
        plain:
          '看懂媒体“怎么运作、想让你怎么想”的能力，包括辨别真假与识别立场。',
        related: ['假新闻', '数字媒体'],
        ...PEW,
      },
      {
        key: 'comm-mass-communication',
        name: '大众传播',
        english: 'Mass Communication',
        subject: '新闻与传播学',
        definition:
          '通过报纸、广播、电视、网络等大众媒介向大量、分散、异质的受众进行的传播，通常具有公开性、间接性与制度化生产等特征。',
        plain:
          '通过报纸、电视、网络等大众媒介，向大量而分散的受众同时传递信息的传播方式。',
        related: ['人际传播', '传播效果', '组织传播'],
        ...BRITANNICA,
      },
      {
        key: 'comm-interpersonal-communication',
        name: '人际传播',
        english: 'Interpersonal Communication',
        subject: '新闻与传播学',
        definition:
          '两个或少数人之间直接进行的信息交流，具有反馈及时、语境共享与关系性强等特点，是传播研究的基础形态之一。',
        plain:
          '人与人面对面或一对一地聊天交流，能马上得到对方的回应，关系也比较直接。',
        related: ['大众传播', '组织传播'],
        ...BRITANNICA,
      },
      {
        key: 'comm-organizational-communication',
        name: '组织传播',
        english: 'Organizational Communication',
        subject: '新闻与传播学',
        definition:
          '组织内部成员之间以及组织与外部环境之间的信息流动，涉及正式与非正式渠道、上行下行与横向沟通，服务于组织目标与协调。',
        plain:
          '公司或机构内部的沟通，包括上级下达任务、同事之间协作以及与外部打交道。',
        related: ['人际传播', '大众传播'],
        ...BRITANNICA,
      },
      {
        key: 'comm-public-sphere',
        name: '公共领域',
        english: 'Public Sphere',
        subject: '新闻与传播学',
        definition:
          '哈贝马斯使用的概念：介于私人领域与国家权力之间、公民可自由讨论公共事务并形成公共舆论的社会空间；其历史形成与数字时代的形态变化存在争论。',
        plain:
          '公众可以自由讨论公共事务、形成共同意见的“舆论空间”，如咖啡馆、报刊和网络论坛。',
        related: ['舆论', '大众传播'],
        ...SEP,
      },
      {
        key: 'comm-public-opinion',
        name: '舆论',
        english: 'Public Opinion',
        subject: '新闻与传播学',
        definition:
          '一定时期内公众对公共事务、公共人物所形成的相对集中的意见与态度，具有流动性、群体性与评价性；民调等测量方法存在方法论争议。',
        plain:
          '一群人对某件公共事情的普遍看法，会随着事件进展和信息传播不断变化。',
        related: ['公共领域', '沉默的螺旋'],
        ...PEW,
      },
      {
        key: 'comm-digital-media',
        name: '数字媒体',
        english: 'Digital Media',
        subject: '新闻与传播学',
        definition:
          '以数字编码为基础、可交互、可网络分发的媒介形态，改变内容生产、分发与消费方式，并带来平台化、算法推荐与用户生产内容等新特征。',
        plain:
          '用数字技术制作和传播的媒体，如网站、App、社交媒体，人人都能发布内容。',
        related: ['媒介素养', '假新闻'],
        ...NIEMAN,
      },
      {
        key: 'comm-fake-news',
        name: '假新闻',
        english: 'Fake News',
        subject: '新闻与传播学',
        definition:
          '以新闻形式呈现的虚假或误导性信息，动机可能包括流量获利与政治操纵；它与错误信息（无意传播的失实信息）、恶意信息（蓄意伤害）相关但不等同。',
        plain:
          '装成新闻样子的假消息，可能为了赚钱或带节奏，转发前要多方核实。',
        related: ['媒介素养', '数字媒体'],
        ...PEW,
      },
      {
        key: 'comm-privacy-reporting',
        name: '隐私与报道',
        english: 'Privacy and Reporting',
        aliases: ['报道隐私'],
        subject: '新闻与传播学',
        definition:
          '新闻采访与报道中个人隐私保护与公共利益之间的权衡问题，涉及知情同意、最小侵害与公开必要性等伦理与法律考量。',
        plain:
          '报道时要不要公开别人的私人信息，需要在“公众知情”和“保护当事人”之间做取舍。',
        related: ['新闻伦理', '数字媒体'],
        ...NIEMAN,
      },
      {
        key: 'comm-media-effects',
        name: '传播效果',
        english: 'Media Effects',
        subject: '新闻与传播学',
        definition:
          '媒介传播对受众认知、态度与行为产生的影响；研究范式经历了从早期“强效果”到“有限效果”，再到强调条件与中介因素的演变。',
        plain:
          '媒体到底能对人产生多大影响，研究者从“很大”到“很小”再到“看情况”不断修正看法。',
        related: ['议程设置', '框架理论', '使用与满足'],
        ...PEW,
      },
    ],
  },
]
