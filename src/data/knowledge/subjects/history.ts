/**
 * 内置知识库：历史学门类
 * ----------------------
 * 中国历史、世界历史、历史学基础各 18 个概念。
 * 历史条目明确区分史实、史料与解释性观点；存在争议的史实或分期注明不同解释。
 */

import type { SubjectContent } from '../types'

export const CONTENT: SubjectContent[] = [
  {
    subject: '中国历史',
    concepts: [
      {
        key: 'chist-pre-qin',
        name: '先秦',
        english: 'Pre-Qin Period',
        aliases: ['先秦时期'],
        subject: '中国历史',
        definition:
          '指秦朝统一之前的历史阶段，通常包括原始社会及夏、商、西周、春秋、战国各时期；「先秦」的分期边界在不同史学著作中用法不一。',
        plain:
          '秦始皇统一中国之前的那一大段历史，诸子百家、诸侯争霸都发生在这个时期。',
        example: '百家争鸣、孔子与老子等活动于春秋战国时期。',
        conditions:
          '「先秦」是后设的史学分期，起止范围与是否包含夏商存在不同处理。',
        pitfalls:
          '不宜把先秦视为同质整体，各时期制度与思想差异很大；涉及夏商的部分还依赖考古与文献互证。',
        related: ['秦统一', '郡县制'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-qin-unification',
        name: '秦统一',
        english: 'Qin Unification',
        aliases: ['秦灭六国'],
        subject: '中国历史',
        definition:
          '公元前221年秦王嬴政先后灭六国，建立中国历史上第一个中央集权的统一王朝，推行皇帝制度与郡县制，并统一文字、度量衡与货币。',
        plain:
          '秦国把其他六国一个个打败，第一次把中原地区统一成一个国家，并建立了中央集权的统治方式。',
        example: '秦统一后推行小篆、统一度量衡与车同轨等措施。',
        pitfalls:
          '秦的胜利常被简化为「军事强大」这一单一原因，实际上地理、经济、制度变革与六国形势都起作用，不宜归结为唯一因果。',
        confusions: ['郡县制'],
        related: ['郡县制', '先秦', '汉唐盛世'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-commandery',
        name: '郡县制',
        english: 'Commandery and County System',
        aliases: ['郡县制度'],
        subject: '中国历史',
        definition:
          '起源于春秋战国、由秦朝在全国推行的以郡统县的地方行政制度，郡县长官由中央任免而非世袭，取代分封制成为中央集权的重要制度基础。',
        plain:
          '中央把地方分成郡和县，官员由上面派、不能世袭，这样地方就很难形成独立王国。',
        conditions: '秦以后历代名称与层级有变化，但中央任免地方官的基本逻辑延续下来。',
        pitfalls:
          '郡县制并非秦朝凭空创造，而是春秋战国以来地方治理演变的延续，秦的作用是将其推向全国。',
        related: ['秦统一', '科举制', '明清专制'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-han-tang',
        name: '汉唐盛世',
        english: 'Prosperity of the Han and Tang Dynasties',
        subject: '中国历史',
        definition:
          '后人对西汉文景之治、唐代贞观之治与开元盛世等时期的概括性评价，以经济繁荣、疆域拓展与制度稳定为特征；它不是严格的史学分期。',
        plain:
          '汉朝和唐朝都出现过一段时间国家强盛、百姓相对安稳的局面，后人把这类时期称为盛世。',
        conditions:
          '「盛世」带有价值评价，衡量标准与具体时段存在不同解释，不宜当作统一的历史阶段名称。',
        pitfalls:
          '盛世叙事容易忽略同期存在的赋役负担、边疆战争与社会矛盾，应避免把某一时期理想化。',
        related: ['丝绸之路', '科举制', '安史之乱'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-keju',
        name: '科举制',
        english: 'Imperial Examination System',
        aliases: ['科举'],
        subject: '中国历史',
        definition:
          '隋唐时期确立、以分科考试选拔官员的制度，历经唐宋元明清演变，1905年被废止；它打破了魏晋以来门阀垄断仕途的局面。',
        plain:
          '古代中国通过考试选官的制度，读书人考得好就能做官，不必全靠出身门第。',
        pitfalls:
          '科举不等于八股文，八股只是明清部分时期采用的考试文体，不能以八股概括整个科举制度。',
        related: ['汉唐盛世', '明清专制', '郡县制'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-an-lushan',
        name: '安史之乱',
        english: 'An Lushan Rebellion',
        aliases: ['安史叛乱'],
        subject: '中国历史',
        definition:
          '755年至763年由安禄山、史思明发动的叛乱，是唐朝由盛转衰的重要转折点；其爆发原因与历史影响，学界存在不同解释。',
        plain:
          '唐朝中期两个将领带兵造反，打了八年，国家元气大伤，从此由强盛走向衰落。',
        conditions:
          '「由盛转衰」是解释性判断而非唯一结论，学界对转折的程度与时间有不同看法。',
        pitfalls:
          '不宜把安史之乱简单归结为某一原因，藩镇、财政、民族与宫廷政治等因素交织在一起。',
        related: ['汉唐盛世', '宋代经济', '元朝'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-song-economy',
        name: '宋代经济',
        english: 'Song Dynasty Economy',
        subject: '中国历史',
        definition:
          '指宋代商品经济、城市商业与海外贸易显著发展的历史现象，出现交子等纸币与繁荣的市镇；学界对其发展水平与性质有不同评估。',
        plain:
          '宋朝做生意的人多、城市热闹，还出现了纸币，海外贸易也很发达，整体经济比前代更活跃。',
        conditions:
          '「宋代经济革命」是学者提出的解释性概念，并非公认定论，发展程度存在不同估计。',
        pitfalls:
          '不能只凭商业繁荣就推断整个社会富裕，农业、财政与人口压力同样需要考察。',
        related: ['安史之乱', '元朝', '明清专制'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-yuan',
        name: '元朝',
        english: 'Yuan Dynasty',
        subject: '中国历史',
        definition:
          '1271年忽必烈定国号为元，1279年灭南宋，建立中国历史上首个由北方游牧民族主导的统一王朝，行省制度对后世行政区划影响深远。',
        plain:
          '蒙古人建立的王朝，把中国重新统一起来，还创立了沿用很久的行省制度。',
        pitfalls:
          '元朝的历史不能只从汉族视角叙述，其制度兼有蒙古传统与中原治理方式，需要综合看待。',
        related: ['宋代经济', '明清专制', '丝绸之路'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-ming-qing-autocracy',
        name: '明清专制',
        english: 'Ming-Qing Autocracy',
        aliases: ['明清君主专制'],
        subject: '中国历史',
        definition:
          '明清两代皇权不断集中、相权被削弱乃至废除的趋势，如明废丞相设内阁、清设军机处；「专制」是概括性标签，具体程度存在不同解释。',
        plain:
          '明清两朝皇帝把权力越抓越紧，大臣的作用被压缩，但不同时期情况并不完全一样。',
        pitfalls:
          '把明清政治一概称为「绝对专制」会掩盖不同时期、不同机构的实际运作差异，需结合具体制度分析。',
        related: ['郡县制', '科举制', '闭关锁国'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-closed-door',
        name: '闭关锁国',
        english: 'Closed-Door Policy',
        aliases: ['闭关政策'],
        subject: '中国历史',
        definition:
          '明清时期对海外贸易与对外交往实行严格限制的政策倾向，如明代海禁、清代广州一口通商；它并非完全断绝一切对外联系。',
        plain:
          '明清政府限制老百姓和外国做生意，只留很少的口岸，但并不是完全不与外界来往。',
        pitfalls:
          '「闭关锁国」是后人的概括，明清不同阶段政策宽严不一，且民间走私与朝贡贸易始终存在。',
        related: ['明清专制', '鸦片战争', '洋务运动'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-opium-war',
        name: '鸦片战争',
        english: 'Opium War',
        aliases: ['第一次鸦片战争'],
        subject: '中国历史',
        definition:
          '1840年至1842年英国对中国发动的战争，以《南京条约》结束；常被视为中国近代史的开端，但「近代开端」属于史学分期观点。',
        plain:
          '英国为了向中国卖鸦片发动的一场战争，中国战败后被迫签订不平等条约。',
        pitfalls:
          '战争起因复杂，涉及贸易、鸦片、外交与国力对比，不宜简化为单一原因；「近代开端」也存在不同分期意见。',
        related: ['闭关锁国', '洋务运动', '辛亥革命'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-self-strengthening',
        name: '洋务运动',
        english: 'Self-Strengthening Movement',
        aliases: ['自强运动'],
        subject: '中国历史',
        definition:
          '19世纪60至90年代清廷部分官员以「自强」「求富」为目标的近代化尝试，创办军事与民用企业、新式学堂并派遣留学生。',
        plain:
          '清朝一些官员想靠学习西方的枪炮和工厂来让国家变强，办了不少新式企业和学校。',
        pitfalls:
          '对洋务运动的成效与性质，学界有「成功」「失败」「有限现代化」等不同解释，评价需区分具体领域。',
        related: ['鸦片战争', '戊戌变法', '辛亥革命'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-hundred-days',
        name: '戊戌变法',
        english: "Hundred Days' Reform",
        aliases: ['百日维新'],
        subject: '中国历史',
        definition:
          '1898年光绪帝支持下，康有为、梁启超等推动的制度改革运动，因遭守旧势力反对约百余日而失败，又称百日维新。',
        plain:
          '清朝末年一批读书人想通过皇帝搞改革，让国家像日本那样变强，但很快就被守旧派压下去了。',
        pitfalls:
          '变法失败原因存在不同解释，不能只归因于慈禧个人，也要看权力结构、社会基础与改革策略。',
        related: ['洋务运动', '辛亥革命', '五四运动'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-1911-revolution',
        name: '辛亥革命',
        english: 'Xinhai Revolution',
        subject: '中国历史',
        definition:
          '1911年爆发的推翻清朝统治、结束君主帝制的革命，1912年中华民国成立；其历史意义与局限，学界有不同评价。',
        plain:
          '孙中山等人领导的革命，推翻了清朝皇帝，建立了共和制的中华民国。',
        pitfalls:
          '革命的成功与局限常被简单对立，实际上它结束了帝制，却未根本改变社会结构，评价应兼顾两方面。',
        related: ['戊戌变法', '五四运动', '鸦片战争'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-may-fourth',
        name: '五四运动',
        english: 'May Fourth Movement',
        aliases: ['五四'],
        subject: '中国历史',
        definition:
          '1919年因巴黎和会中国外交失利而爆发的学生爱国运动，随后扩展为全国性社会运动，常被视为新文化运动与近代思想转型的重要节点。',
        plain:
          '1919年学生上街抗议外国欺负中国，后来工人和市民也加入，成为一场全国性的爱国运动。',
        pitfalls:
          '五四运动与新文化运动相关但不等同，二者时间、主体与内容有区别，常被混为一谈。',
        confusions: ['辛亥革命'],
        related: ['辛亥革命', '抗日战争', '改革开放'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-anti-japanese-war',
        name: '抗日战争',
        english: 'War of Resistance Against Japan',
        aliases: ['抗战', '中国抗日战争'],
        subject: '中国历史',
        definition:
          '1931年至1945年中国抵抗日本侵略的战争，1937年七七事变后进入全面抗战阶段；战争起点有「八年」「十四年」等不同说法。',
        plain:
          '中国从1931年起抵抗日本侵略，1937年后进入全面抗战，直到1945年日本投降。',
        conditions:
          '「八年抗战」与「十四年抗战」是不同起算口径，讨论时应说明起点，避免把分期差异当成史实冲突。',
        pitfalls:
          '战争进程涉及正面战场与敌后战场等多条线索，不应简化为单一叙事。',
        related: ['五四运动', '辛亥革命', '改革开放'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-reform-opening',
        name: '改革开放',
        english: 'Reform and Opening Up',
        aliases: ['改革开放政策'],
        subject: '中国历史',
        definition:
          '1978年中共十一届三中全会后逐步展开的经济体制改革与对外开放进程，涉及农村、城市、市场与对外经济关系等多个方面。',
        plain:
          '从1978年开始，中国调整经济政策、打开国门，逐步引入市场机制和外资。',
        pitfalls:
          '改革开放是持续数十年的过程，内部阶段划分与评价存在不同视角，不宜压缩为某一个时间点的单一事件。',
        related: ['五四运动', '抗日战争', '辛亥革命'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'chist-silk-road',
        name: '丝绸之路',
        english: 'Silk Road',
        aliases: ['丝路'],
        subject: '中国历史',
        definition:
          '古代连接中国与中亚、西亚乃至欧洲的贸易与文化交流通道网络，汉代张骞通西域后趋于兴盛；「丝绸之路」是19世纪才提出的概括名称。',
        plain:
          '古代中国和中亚、欧洲之间做生意、传文化的一条条路线，丝绸是其中最有名的商品。',
        pitfalls:
          '「丝绸之路」不是一条固定道路，也不只运输丝绸，称其为19世纪学者提出的概括概念更准确。',
        related: ['汉唐盛世', '元朝', '安史之乱'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
    ],
  },
  {
    subject: '世界历史',
    concepts: [
      {
        key: 'whist-mesopotamia',
        name: '两河流域文明',
        english: 'Mesopotamian Civilization',
        aliases: ['美索不达米亚文明'],
        subject: '世界历史',
        definition:
          '约公元前3500年起在底格里斯河与幼发拉底河流域（美索不达米亚）兴起的古代文明，出现城市、楔形文字与成文法典。',
        plain:
          '在今天的伊拉克一带，两条大河之间的肥沃土地上，很早就有城市、文字和国家。',
        example: '《汉谟拉比法典》是古巴比伦时期的重要成文法典。',
        conditions: '文明起源的时间与机制存在不同考古学解释，年代多为约数。',
        pitfalls:
          '不宜把两河流域文明当作单一民族、单一国家，该地区先后兴起了多个政权与文化。',
        related: ['古埃及', '古希腊城邦', '罗马法'],
        sourceName: '联合国教科文组织世界遗产中心（UNESCO World Heritage Centre）',
        sourceUrl: 'https://whc.unesco.org/',
      },
      {
        key: 'whist-ancient-egypt',
        name: '古埃及',
        english: 'Ancient Egypt',
        aliases: ['古埃及文明'],
        subject: '世界历史',
        definition:
          '约公元前3100年起在尼罗河流域形成的统一王朝文明，以法老统治、金字塔与象形文字著称，延续数千年。',
        plain:
          '尼罗河边发展起来的古老文明，有法老、金字塔和像图画一样的文字。',
        conditions: '古埃及的年代学依赖不同王表与考古材料，具体年代常有出入，宜用「约」。',
        pitfalls:
          '金字塔的建造常被神秘化，考古研究已提供采石、运输与组织方式的多重证据，不应诉诸非历史解释。',
        related: ['两河流域文明', '古希腊城邦', '罗马法'],
        sourceName: '联合国教科文组织世界遗产中心（UNESCO World Heritage Centre）',
        sourceUrl: 'https://whc.unesco.org/',
      },
      {
        key: 'whist-greek-polis',
        name: '古希腊城邦',
        english: 'Greek City-State',
        aliases: ['城邦'],
        subject: '世界历史',
        definition:
          '约公元前8世纪起希腊世界以独立城市国家（polis）为基本单位的政治形态，雅典与斯巴达是代表，各邦制度差异很大。',
        plain:
          '古希腊不是一个大国，而是许多各自独立的小城邦，每个城邦有自己的制度。',
        pitfalls:
          '不能把雅典的民主制度当作所有希腊城邦的普遍情况，斯巴达等邦实行寡头或君主制。',
        related: ['古埃及', '罗马法', '文艺复兴'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'whist-roman-law',
        name: '罗马法',
        english: 'Roman Law',
        aliases: ['罗马法律'],
        subject: '世界历史',
        definition:
          '古罗马逐步发展形成的法律体系，从《十二表法》到万民法，再到东罗马《查士丁尼法典》编纂，对大陆法系影响深远。',
        plain:
          '罗马人几百年里积累起来的一套法律，后来欧洲很多国家的法律都受它影响。',
        related: ['古希腊城邦', '中世纪', '民族国家'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'whist-middle-ages',
        name: '中世纪',
        english: 'Middle Ages',
        aliases: ['欧洲中世纪'],
        subject: '世界历史',
        definition:
          '约5世纪西罗马帝国灭亡至15世纪文艺复兴之间的欧洲历史时期，常以封建制度、基督教教会与庄园经济为特征。',
        plain:
          '欧洲从罗马帝国灭亡到文艺复兴之间的那段时间，常被叫作中世纪。',
        conditions: '中世纪的起止年代与内涵存在不同解释，不同地区的发展节奏也差异很大。',
        pitfalls:
          '把中世纪一概称为「黑暗时代」是过时且片面的看法，该时期也有城市、大学与技术进步。',
        related: ['罗马法', '文艺复兴', '宗教改革'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'whist-renaissance',
        name: '文艺复兴',
        english: 'Renaissance',
        subject: '世界历史',
        definition:
          '约14至17世纪欧洲以复兴古典学术为旗帜的思想文化运动，人文主义兴起，艺术与科学均有重要发展。',
        plain: '欧洲人重新重视古希腊罗马的文化，强调人的价值，艺术和科学都活跃起来。',
        pitfalls:
          '「复兴」不等于古代文化的简单复活，也不是与中世纪的彻底断裂，连续性与变革程度存在不同解释。',
        related: ['中世纪', '宗教改革', '启蒙运动'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'whist-reformation',
        name: '宗教改革',
        english: 'Reformation',
        subject: '世界历史',
        definition:
          '16世纪欧洲针对罗马天主教会的大规模改革运动，1517年马丁·路德发表《九十五条论纲》为标志性事件，催生新教各宗派。',
        plain:
          '欧洲一批人不满教会的做法，主张按自己的理解信仰上帝，结果分裂出新教。',
        related: ['文艺复兴', '启蒙运动', '民族国家'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'whist-age-of-discovery',
        name: '大航海时代',
        english: 'Age of Discovery',
        aliases: ['地理大发现'],
        subject: '世界历史',
        definition:
          '约15至17世纪欧洲国家开辟跨洋航线、开展远洋贸易与殖民扩张的时期，哥伦布、达·伽马、麦哲伦等为代表人物。',
        plain:
          '欧洲人学会造大船、远渡重洋，找到通往亚洲和美洲的新航路，也开始到处殖民。',
        pitfalls:
          '「发现新大陆」是以欧洲为中心的说法，美洲原住民早已在那里生活，表述需注意立场。',
        related: ['文艺复兴', '殖民体系瓦解', '全球化'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'whist-industrial-revolution',
        name: '工业革命',
        english: 'Industrial Revolution',
        aliases: ['产业革命'],
        subject: '世界历史',
        definition:
          '约18世纪中后期始于英国、以机器生产与工厂制度为标志的经济技术变革，随后扩展到欧洲大陆与北美。',
        plain:
          '机器代替手工、工厂代替作坊，人类生产和生活方式发生了巨大变化，这一变化首先发生在英国。',
        conditions:
          '工业革命的起始时间与阶段划分（如第一次、第二次）存在不同解释，不宜给出虚假精确的年代。',
        pitfalls:
          '不能把工业革命归因于单一发明或单一制度，技术、资本、资源与市场条件共同作用。',
        related: ['大航海时代', '帝国主义', '全球化'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'whist-french-revolution',
        name: '法国大革命',
        english: 'French Revolution',
        subject: '世界历史',
        definition:
          '1789年爆发的推翻君主专制、确立公民权利与共和制度的革命，经历君主立宪、共和与恐怖统治等阶段。',
        plain:
          '法国人起来推翻国王和旧制度，提出自由、平等，但过程反复而激烈，持续多年。',
        pitfalls:
          '大革命的原因与性质存在不同解释，既有社会经济矛盾，也有财政危机与启蒙思想影响，不宜单因归因。',
        related: ['启蒙运动', '民族国家', '工业革命'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'whist-nation-state',
        name: '民族国家',
        english: 'Nation-State',
        subject: '世界历史',
        definition:
          '以民族认同为基础、拥有主权与明确疆界的国家形态，近代欧洲在王朝国家与战争竞争中逐步形成。',
        plain:
          '一个国家主要由同一个民族构成，有清楚的边界和独立主权，这种国家形式近代才逐渐普及。',
        pitfalls:
          '民族与国家并不总是一一对应，许多国家是多民族国家，把二者强行等同会误读历史。',
        related: ['法国大革命', '帝国主义', '宗教改革'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'whist-imperialism',
        name: '帝国主义',
        english: 'Imperialism',
        aliases: ['近代帝国主义'],
        subject: '世界历史',
        definition:
          '19世纪末至20世纪初列强对外扩张、争夺殖民地与势力范围的历史现象，常与垄断资本主义联系起来讨论。',
        plain:
          '强国到处抢占殖民地和势力范围，把很多弱小地区纳入自己的控制之下。',
        conditions:
          '「帝国主义」在不同理论中有不同定义与分期，用法存在争议，需说明具体语境。',
        related: ['民族国家', '殖民体系瓦解', '第一次世界大战'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'whist-ww1',
        name: '第一次世界大战',
        english: 'World War I',
        aliases: ['一战'],
        subject: '世界历史',
        definition:
          '1914年至1918年的全球性战争，以萨拉热窝事件为导火索，同盟国与协约国两大阵营对抗，造成巨大伤亡。',
        plain:
          '欧洲列强拉帮结派打起来的一场世界大战，后来很多国家都被卷了进去。',
        pitfalls:
          '一战起因存在同盟体系、民族主义、军备竞赛、殖民地争夺等多种解释，不宜归结为单一事件或单一国家。',
        related: ['帝国主义', '第二次世界大战', '民族国家'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'whist-ww2',
        name: '第二次世界大战',
        english: 'World War II',
        aliases: ['二战'],
        subject: '世界历史',
        definition:
          '1939年至1945年的全球战争，1931年日本侵占中国东北、1939年德国入侵波兰等为重要节点，最终以轴心国失败告终。',
        plain:
          '规模最大的一次世界大战，几乎把全世界都卷了进去，最后法西斯国家战败。',
        conditions:
          '二战起点有1931年、1937年、1939年等不同说法，取决于以哪一战场为准，需注明口径。',
        pitfalls:
          '不应把二战叙述为单一战线的故事，欧洲战场、太平洋战场与中国战场相互关联又各有进程。',
        related: ['第一次世界大战', '冷战', '殖民体系瓦解'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'whist-cold-war',
        name: '冷战',
        english: 'Cold War',
        aliases: ['美苏冷战'],
        subject: '世界历史',
        definition:
          '二战后以美国和苏联为首的两大阵营在政治、军事与意识形态上的长期对抗，约自1947年持续到1991年苏联解体。',
        plain:
          '美国和苏联没有直接大打出手，却在全球范围内长期对抗、互相防备，持续了几十年。',
        conditions: '冷战的起止时间存在不同说法，学界对具体起点与终点有不同界定。',
        pitfalls:
          '冷战并非只有美苏两个行为体，欧洲、亚洲与第三世界国家的选择与能动性同样重要。',
        related: ['第二次世界大战', '全球化', '殖民体系瓦解'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'whist-globalization',
        name: '全球化',
        english: 'Globalization',
        subject: '世界历史',
        definition:
          '商品、资本、人员与信息跨国流动不断加深、各地区相互依存增强的长期过程，近代以来经历多个阶段。',
        plain:
          '世界各国之间的买卖、投资、旅行和信息交流越来越多，彼此联系越来越紧。',
        pitfalls:
          '全球化并非单向线性进程，历史上出现过高涨与回落，其利弊评价也存在激烈争议。',
        related: ['冷战', '工业革命', '大航海时代'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'whist-decolonization',
        name: '殖民体系瓦解',
        english: 'Decolonization',
        aliases: ['非殖民化'],
        subject: '世界历史',
        definition:
          '二战后亚非拉殖民地陆续独立、旧殖民帝国解体的历史过程，主要集中在20世纪40年代至70年代。',
        plain:
          '二战后很多被欧洲国家统治的地方纷纷独立，旧的殖民帝国一个个解体。',
        conditions: '独立时间与「瓦解」的完成标准存在不同解释，各国进程差异很大。',
        related: ['帝国主义', '第二次世界大战', '全球化'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'whist-enlightenment',
        name: '启蒙运动',
        english: 'Enlightenment',
        subject: '世界历史',
        definition:
          '约17至18世纪欧洲以理性、自由与进步为核心的思想运动，批判专制与宗教权威，深刻影响法国大革命与近代政治制度。',
        plain:
          '欧洲一批思想家主张用理性思考，反对迷信和专制，提倡自由和平等。',
        conditions: '启蒙运动的时间边界与内部差异存在不同解释，各国表现也不一致。',
        related: ['文艺复兴', '法国大革命', '民族国家'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
    ],
  },
  {
    subject: '历史学基础',
    concepts: [
      {
        key: 'hist-source',
        name: '史料',
        english: 'Historical Source',
        subject: '历史学基础',
        definition:
          '历史上留存下来、可用于研究历史的文字与非文字材料，包括文献、档案、实物、图像与口述材料；史料本身不等于史实。',
        plain:
          '研究历史要用到的各种材料，比如古书、档案、文物和当事人回忆，它们是了解过去的依据。',
        pitfalls:
          '史料是记录，不是历史本身；史料会有遗漏、偏见与伪造，需要鉴别。',
        related: ['一手史料与二手史料', '考据', '证据链'],
        sourceName: '美国国家档案馆（U.S. National Archives）',
        sourceUrl: 'https://www.archives.gov/',
      },
      {
        key: 'hist-primary-secondary',
        name: '一手史料与二手史料',
        english: 'Primary and Secondary Sources',
        aliases: ['一手史料', '二手史料'],
        subject: '历史学基础',
        definition:
          '按与研究对象的时间关系及生成方式划分的史料类型：一手史料为事件当时或当事人留下，二手史料为后人对一手材料的整理与研究，界线并非绝对。',
        plain:
          '当时的记录叫一手，后来别人根据一手材料写的叫二手，二者各有局限。',
        pitfalls:
          '一手不等于可靠、二手不等于无用，判断价值要看史料的目的、来源与具体问题。',
        confusions: ['史料'],
        related: ['史料', '考据', '口述史'],
        sourceName: '美国国会图书馆（Library of Congress）',
        sourceUrl: 'https://www.loc.gov/',
      },
      {
        key: 'hist-textual-criticism',
        name: '考据',
        english: 'Textual Criticism',
        aliases: ['考证'],
        subject: '历史学基础',
        definition:
          '通过版本、文字、音韵、地理与制度等证据对史料和记载进行校勘、辨伪与解释的治学方法，清代乾嘉学派成就突出。',
        plain:
          '用各种证据去查古书和记载对不对、有没有被改过，是中国传统的治史功夫。',
        related: ['史料', '一手史料与二手史料', '二重证据法'],
        sourceName: '中国哲学书电子化计划（Chinese Text Project）',
        sourceUrl: 'https://ctext.org/',
      },
      {
        key: 'hist-periodization',
        name: '历史分期',
        english: 'Historical Periodization',
        aliases: ['历史阶段划分'],
        subject: '历史学基础',
        definition:
          '为研究便利把历史划分为若干阶段的做法，如古代、近代、现代，或按王朝、社会形态划分；分期标准与边界是解释性的。',
        plain:
          '把漫长的历史切成几段，方便讨论和研究，怎么切取决于研究者的标准。',
        pitfalls:
          '分期不是史实本身，不同标准会得出不同分期，把某一分期当作唯一正确答案是常见误区。',
        confusions: ['历史主义'],
        related: ['史观', '历史解释', '历史主义'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
        modelId: 'hist-timeline',
      },
      {
        key: 'hist-historical-interpretation',
        name: '历史解释',
        english: 'Historical Interpretation',
        subject: '历史学基础',
        definition:
          '史家在史料基础上对历史事件的原因、意义与联系作出的说明，依赖理论框架与价值立场，需与史实本身区分。',
        plain:
          '历史学家在材料基础上对「为什么发生、意味着什么」给出的说法，不等同于事实。',
        confusions: ['史观'],
        related: ['史料', '历史分期', '史观'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'hist-historicism',
        name: '历史主义',
        english: 'Historicism',
        subject: '历史学基础',
        definition:
          '强调历史现象应放回其时代语境中理解、反对以今天标准简单评判过去的思想倾向；不同学者对「历史主义」的用法并不一致。',
        plain:
          '主张把历史事情放回它自己的时代去看，不要拿今天的标准直接评判古人。',
        pitfalls:
          '「历史主义」一词在德语与英语学界含义不同，有时指历史相对主义，引用时需说明所指。',
        confusions: ['历史分期'],
        related: ['历史解释', '历史分期', '年鉴学派'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'hist-annales',
        name: '年鉴学派',
        english: 'Annales School',
        aliases: ['安纳尔学派'],
        subject: '历史学基础',
        definition:
          '20世纪法国重要的史学流派，主张长时段分析、总体史与跨学科方法，代表人物有布洛赫、费弗尔与布罗代尔。',
        plain:
          '法国一群历史学家主张研究气候、地理、经济等长期因素，而不只讲帝王将相的故事。',
        related: ['历史主义', '计量史学', '全球史'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'hist-oral-history',
        name: '口述史',
        english: 'Oral History',
        aliases: ['口述历史'],
        subject: '历史学基础',
        definition:
          '通过访谈记录当事人或知情者回忆以获取史料的史学实践，常用于弥补文献不足，但需与文献互证并注意记忆偏差。',
        plain:
          '找亲身经历的人聊天、录音，把他们的回忆整理成历史材料，这种方法能补文献的空白。',
        related: ['一手史料与二手史料', '公众史学', '史学伦理'],
        sourceName: '美国国会图书馆（Library of Congress）',
        sourceUrl: 'https://www.loc.gov/',
      },
      {
        key: 'hist-cliometrics',
        name: '计量史学',
        english: 'Cliometrics',
        aliases: ['定量史学'],
        subject: '历史学基础',
        definition:
          '运用统计与数量方法分析历史数据的史学取向，20世纪中期在欧美兴起，受数据质量与统计假设限制。',
        plain:
          '用数字和统计方法研究历史，比如分析人口、价格、贸易与选举等数据。',
        related: ['年鉴学派', '比较史学', '证据链'],
        sourceName: '美国国会图书馆（Library of Congress）',
        sourceUrl: 'https://www.loc.gov/',
      },
      {
        key: 'hist-global-history',
        name: '全球史',
        english: 'Global History',
        subject: '历史学基础',
        definition:
          '超越单一民族国家框架、关注跨地区联系、比较与互动的史学取向，20世纪后期以来影响扩大。',
        plain:
          '不只盯着一个国家，而是看不同地区之间怎么来往、互相影响的史学研究。',
        pitfalls: '全球史不等于无所不包的世界通史，它更强调联系与比较的视角。',
        related: ['比较史学', '年鉴学派', '历史分期'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'hist-historical-nihilism',
        name: '历史虚无主义',
        english: 'Historical Nihilism',
        aliases: ['历史虚无'],
        subject: '历史学基础',
        definition:
          '以否定历史事实、歪曲历史进程为特征的一种错误思想倾向；辨析时应以史料与证据为依据，也不宜把正常的史学争论一概标签化。',
        plain:
          '不承认历史事实、随意歪曲过去的做法，需要用证据去辨别和反驳。',
        conditions:
          '「历史虚无主义」是带有批判立场的概念，使用时应区分学术争论与蓄意歪曲，避免泛化。',
        confusions: ['历史解释'],
        related: ['史料', '证据链', '史观'],
        sourceName: '美国国家档案馆（U.S. National Archives）',
        sourceUrl: 'https://www.archives.gov/',
      },
      {
        key: 'hist-view-of-history',
        name: '史观',
        english: 'View of History',
        aliases: ['历史观'],
        subject: '历史学基础',
        definition:
          '观察和解释历史的基本立场与理论框架，如唯物史观、现代化史观、全球史观，不同史观会导向不同的问题与解释。',
        plain:
          '看历史时站在什么角度、用什么理论框架，这会影响你关注什么、怎么解释。',
        confusions: ['历史解释'],
        related: ['历史解释', '历史分期', '历史主义'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'hist-evidence-chain',
        name: '证据链',
        english: 'Chain of Evidence',
        subject: '历史学基础',
        definition:
          '由多份相互印证、环环相扣的证据构成的论证结构，用来支持某一历史判断；单一证据通常不足以定论。',
        plain:
          '把好几条能互相印证的证据串起来，形成完整的证明，而不是只凭一条材料下结论。',
        related: ['史料', '考据', '历史虚无主义'],
        sourceName: '美国国家档案馆（U.S. National Archives）',
        sourceUrl: 'https://www.archives.gov/',
      },
      {
        key: 'hist-causation',
        name: '历史因果关系',
        english: 'Historical Causation',
        subject: '历史学基础',
        definition:
          '对历史事件之间原因与结果关系的分析；历史中的因果通常是多重、概率性的，需区分必要条件、充分条件与促成因素。',
        plain:
          '研究一件事为什么会引起另一件事，历史原因往往不止一个，也很少是必然的。',
        related: ['历史解释', '比较史学', '证据链'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'hist-comparative-history',
        name: '比较史学',
        english: 'Comparative History',
        subject: '历史学基础',
        definition:
          '对不同社会、地区或时期的历史现象进行比较，以揭示共性与差异、检验解释的史学方法，使用时需注意可比性。',
        plain:
          '把不同国家或时代的情况放在一起对照，找出相同点和不同点，以便更好理解历史。',
        related: ['全球史', '计量史学', '历史因果关系'],
        sourceName: '大英百科全书（Encyclopædia Britannica）',
        sourceUrl: 'https://www.britannica.com/',
      },
      {
        key: 'hist-public-history',
        name: '公众史学',
        english: 'Public History',
        subject: '历史学基础',
        definition:
          '面向公众、由公众参与的历史实践，如博物馆展览、历史纪录片、口述史项目与地方史写作，与学院史学标准存在张力。',
        plain:
          '让普通人也能参与和接触历史，比如博物馆、纪录片和社区口述史活动。',
        related: ['口述史', '史学伦理', '史料'],
        sourceName: '美国国会图书馆（Library of Congress）',
        sourceUrl: 'https://www.loc.gov/',
      },
      {
        key: 'hist-ethics',
        name: '史学伦理',
        english: 'Ethics of Historiography',
        subject: '历史学基础',
        definition:
          '史学研究和传播中应遵守的规范，如尊重史料与当事人、避免伪造与剽窃、审慎处理隐私与敏感内容。',
        plain:
          '研究历史也要讲规矩，不能编造材料、抄袭别人或随意伤害当事人，这是史学工作的底线。',
        related: ['公众史学', '口述史', '考据'],
        sourceName: '美国国家档案馆（U.S. National Archives）',
        sourceUrl: 'https://www.archives.gov/',
      },
      {
        key: 'hist-double-evidence',
        name: '二重证据法',
        english: 'Double Evidence Method',
        aliases: ['二重证据'],
        subject: '历史学基础',
        definition:
          '王国维提出的治史方法，主张把地下出土材料（如甲骨文、金文）与传世文献相互印证，以提高结论的可靠性。',
        plain:
          '把地下挖出来的古文字和古书对照着看，两边能对上，结论就更可靠。',
        conditions:
          '该方法适用于有出土文字材料可供对照的问题，并非所有历史研究都能使用。',
        related: ['考据', '史料', '证据链'],
        sourceName: '中国哲学书电子化计划（Chinese Text Project）',
        sourceUrl: 'https://ctext.org/',
      },
    ],
  },
]
