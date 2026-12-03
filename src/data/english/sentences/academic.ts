/** 学术与论文场景英语句子（本项目原创，非官方语料） */
export const SENTENCES_RAW = `This paper presents a lightweight framework for detecting anomalies in streaming sensor data under limited supervision. | 本文提出一个轻量级框架，用于在有限监督下检测流式传感器数据中的异常。 | 摘要写作 | 2 | abstract; framework
We summarize the main contributions of this work and outline how each one addresses an open problem. | 我们总结本研究的主要贡献，并说明每一项如何回应一个尚未解决的问题。 | 摘要写作 | 2 | contribution; summary
The abstract condenses the motivation, method, and key findings into a single coherent paragraph for busy readers. | 摘要把研究动机、方法和主要发现浓缩成一个连贯段落，方便忙碌的读者阅读。 | 摘要写作 | 2 | abstract; structure
Our study examines how domain experts interpret model explanations when the underlying uncertainty is explicitly displayed. | 本研究考察当潜在不确定性被明确展示时，领域专家如何理解模型给出的解释。 | 摘要写作 | 2 | motivation; explanation
Despite growing interest in automated reporting, few studies have evaluated such systems in real editorial workflows. | 尽管人们对自动生成报告的兴趣日益增长，但很少有研究在真实编辑流程中评估这类系统。 | 摘要写作 | 3 | reporting; workflow
The opening sentence states the problem clearly and avoids unnecessary background that reviewers already know. | 开篇句清楚地陈述问题，并避免铺陈审稿人早已熟悉的背景。 | 摘要写作 | 1 | opening; background
We report a controlled comparison of three annotation strategies across two independent datasets. | 我们报告了在两个独立数据集上对三种标注策略进行的受控比较。 | 摘要写作 | 2 | comparison; annotation
Results suggest that compact models can match larger counterparts when training data are carefully curated. | 结果表明，当训练数据经过细致筛选时，小型模型可以与更大的模型相媲美。 | 摘要写作 | 2 | results; curation
This work bridges a gap between theoretical guarantees and practical deployment in resource-constrained environments. | 本研究弥合了理论保证与资源受限环境中的实际部署之间的差距。 | 摘要写作 | 3 | theory; deployment
The final sentence of an abstract should state the broader implication without overstating the evidence. | 摘要的最后一句应说明更广泛的意义，同时不过度夸大证据。 | 摘要写作 | 2 | implication; evidence
We introduce a benchmark that measures robustness rather than average accuracy alone. | 我们提出一个基准，它不仅衡量平均准确率，也衡量稳健性。 | 摘要写作 | 2 | benchmark; robustness
Our findings challenge the assumption that more parameters always lead to better generalization on small corpora. | 我们的发现挑战了这样一个假设：参数越多，在小规模语料上的泛化能力就一定越好。 | 摘要写作 | 2 | generalization; parameters
The paper is organized as follows, with background material confined to a short preliminary section. | 本文结构安排如下，背景材料被限制在简短的预备章节中。 | 摘要写作 | 1 | structure; outline
Empirical evidence from three field deployments supports the feasibility of the proposed pipeline. | 来自三次现场部署的实证证据支持所提流程的可行性。 | 摘要写作 | 3 | empirical; pipeline
This abstract avoids jargon so that readers from adjacent fields can grasp the central argument quickly. | 本摘要避免使用行话，使相邻领域的读者也能迅速把握核心论点。 | 摘要写作 | 1 | clarity; jargon
We describe a reproducible protocol for collecting and cleaning multimodal records from clinical settings. | 我们描述了一套可复现的方案，用于采集和清洗来自临床环境的多模态记录。 | 摘要写作 | 2 | protocol; reproducibility
The study offers practical guidance for teams that must balance annotation cost against model quality. | 本研究为必须在标注成本与模型质量之间权衡的团队提供实用建议。 | 摘要写作 | 2 | guidance; cost
A concise statement of scope helps readers decide whether the full paper is relevant to their work. | 简明扼要的范围说明有助于读者判断全文是否与其工作相关。 | 摘要写作 | 2 | scope; relevance
We argue that evaluation practices deserve as much attention as architectural innovation in this field. | 我们认为，在这一领域，评估实践应获得与架构创新同等的重视。 | 摘要写作 | 3 | evaluation; innovation
The proposed method reduces manual effort while preserving the accuracy required for downstream decisions. | 所提方法减少了人工投入，同时保持了下游决策所需的准确率。 | 摘要写作 | 2 | efficiency; accuracy
Our analysis covers both quantitative indicators and qualitative observations gathered during expert interviews. | 我们的分析既涵盖量化指标，也涵盖专家访谈中获得的质性观察。 | 摘要写作 | 2 | quantitative; qualitative
The abstract should not introduce abbreviations that appear only once in the entire manuscript. | 摘要不应引入仅在整篇稿件中出现一次的缩写。 | 摘要写作 | 1 | abbreviation; manuscript
We compare our approach against established baselines under identical preprocessing and evaluation settings. | 我们在相同的预处理和评估设置下，将我们的方法与已有基线进行比较。 | 摘要写作 | 2 | baseline; settings
Findings indicate that early intervention significantly lowers the rate of unresolved conflicts in collaborative editing. | 研究结果表明，早期干预显著降低了协同编辑中未解决冲突的发生率。 | 摘要写作 | 3 | intervention; collaboration
This paper documents a negative result that may save other groups considerable time and resources. | 本文记录了一个负面结果，它或许能为其他团队节省大量时间和资源。 | 摘要写作 | 2 | negative; replication
We highlight three design trade-offs that practitioners should consider before adopting this technique. | 我们强调实践者在采用这项技术前应权衡的三个设计取舍。 | 摘要写作 | 2 | trade-offs; practitioners
The study draws on longitudinal records spanning eighteen months of continuous system operation. | 本研究利用了跨越十八个月连续系统运行的纵向记录。 | 摘要写作 | 2 | longitudinal; records
Our contribution is methodological rather than empirical, offering a principled way to select hyperparameters. | 我们的贡献是方法层面的而非实证层面的，提供了一种有原则的超参数选择方式。 | 摘要写作 | 3 | methodological; hyperparameter
The abstract closes with a short list of limitations that frame the scope of our claims. | 摘要以简短的局限清单收尾，界定了我们结论的范围。 | 摘要写作 | 2 | limitations; scope
We show that simple calibration steps substantially improve reliability without retraining the underlying model. | 我们表明，简单的校准步骤无需重新训练底层模型即可显著提升可靠性。 | 摘要写作 | 2 | calibration; reliability
Readers should note that the reported improvements are relative to a single, carefully tuned baseline. | 读者应注意，报告中的提升是相对于一个经过仔细调优的单一基线而言的。 | 摘要写作 | 2 | baseline; caution
This work responds directly to recent calls for more transparent reporting in applied machine learning. | 本研究直接回应了近期关于在应用机器学习中提高报告透明度的呼吁。 | 摘要写作 | 2 | transparency; reporting
We provide open tooling so that independent groups can replicate every step of the analysis. | 我们提供开放工具，使独立团队能够复现分析的每一个步骤。 | 摘要写作 | 1 | tooling; replication
The paper synthesizes evidence from survey responses, usage logs, and structured expert feedback. | 本文综合了问卷回答、使用日志和结构化专家反馈三方面的证据。 | 摘要写作 | 2 | synthesis; feedback
Our results generalize across languages, although the magnitude of improvement varies by domain. | 我们的结果可跨语言泛化，不过提升幅度因领域而异。 | 摘要写作 | 2 | generalization; domain
The abstract balances optimism about the method with an honest account of its current constraints. | 摘要在对方法保持乐观的同时，坦诚说明了其当前存在的限制。 | 摘要写作 | 2 | balance; constraints
Prior research has largely focused on single-task settings, leaving multi-task transfer underexplored. | 既有研究大多聚焦单任务设定，对多任务迁移的探讨仍不充分。 | 文献综述 | 2 | prior work; transfer
Early studies established the basic mechanism, but their evaluation protocols were rarely standardized. | 早期研究确立了基本机制，但其评估方案很少实现标准化。 | 文献综述 | 2 | early studies; protocol
A growing body of literature examines how annotation guidelines shape the quality of labeled corpora. | 越来越多的文献研究标注指南如何影响标注语料的质量。 | 文献综述 | 2 | annotation; corpus
Several authors have questioned whether benchmark scores reflect genuine progress or benchmark-specific tuning. | 一些作者质疑基准分数究竟反映真实进步，还是仅反映针对特定基准的调优。 | 文献综述 | 3 | benchmark; progress
The literature can be grouped into three strands according to the assumptions they make about data availability. | 根据对数据可得性的不同假设，相关文献可分为三条脉络。 | 文献综述 | 2 | literature; assumptions
In contrast to earlier surveys, this review emphasizes methodological choices rather than reported outcomes. | 与早期综述不同，本综述强调方法学选择而非所报告的结果。 | 文献综述 | 2 | review; methodology
Foundational work in this area dates back several decades and remains relevant to current practice. | 该领域的基础性工作可追溯至数十年前，至今仍与当前实践相关。 | 文献综述 | 1 | foundational; practice
More recent studies have begun to report negative results alongside positive findings, improving overall credibility. | 较新的研究开始在报告正面发现的同时报告负面结果，从而提升了整体可信度。 | 文献综述 | 2 | negative results; credibility
Few papers discuss the cost of annotation, even though it often dominates total project budgets. | 很少有论文讨论标注成本，尽管它常常在项目总预算中占主导地位。 | 文献综述 | 2 | annotation cost; budget
The reviewed studies differ substantially in sample size, which complicates direct comparison of effect estimates. | 所综述的研究在样本量上差异很大，这使得效应估计的直接比较变得困难。 | 文献综述 | 2 | sample size; comparison
Earlier accounts treated the phenomenon as homogeneous, whereas subsequent evidence reveals considerable heterogeneity. | 早期论述将该现象视为同质的，而后来的证据则揭示出相当大的异质性。 | 文献综述 | 3 | heterogeneity; evidence
We identified twenty-seven relevant articles through a systematic search of two bibliographic databases. | 我们通过检索两个文献数据库进行系统搜索，确定了二十七篇相关文章。 | 文献综述 | 1 | systematic search; database
Two competing explanations appear in the literature, and neither has been conclusively ruled out. | 文献中出现了两种相互竞争的解释，且两者都未被最终排除。 | 文献综述 | 2 | competing; explanation
The seminal paper introduced the terminology that later authors adopted, sometimes with subtly different meanings. | 那篇开创性论文提出的术语被后来的作者沿用，有时含义却存在微妙差异。 | 文献综述 | 2 | seminal; terminology
Most existing approaches assume clean input, an assumption that rarely holds outside controlled experiments. | 大多数现有方法假设输入是干净的，而这一假设在受控实验之外很少成立。 | 文献综述 | 2 | clean input; assumption
Comparative reviews have highlighted inconsistencies in how performance is measured across research groups. | 比较性综述凸显了不同研究团队在性能测量方式上的不一致。 | 文献综述 | 2 | inconsistencies; metrics
This section traces the evolution of the field from rule-based systems to data-driven architectures. | 本节梳理该领域从基于规则的系统到数据驱动架构的演变过程。 | 文献综述 | 2 | evolution; architecture
Studies conducted in laboratory settings may not transfer to noisy real-world conditions without adaptation. | 在实验室环境中开展的研究若不经过调整，可能无法迁移到嘈杂的真实世界条件中。 | 文献综述 | 2 | laboratory; transfer
A recent meta-analysis suggests that reported gains shrink considerably when evaluation is tightened. | 近期一项元分析表明，当评估更为严格时，所报告的增益会大幅缩水。 | 文献综述 | 3 | meta-analysis; evaluation
The gap between theoretical work and empirical validation remains a recurring theme in this literature. | 理论工作与实证验证之间的差距，始终是这一文献中反复出现的主题。 | 文献综述 | 2 | theory; validation
Authors frequently cite the same handful of datasets, which limits the diversity of observed phenomena. | 作者们往往反复引用少数几个数据集，这限制了所观察现象的多样性。 | 文献综述 | 2 | datasets; diversity
We note a lack of consensus regarding the appropriate unit of analysis for these comparative studies. | 我们注意到，对于这类比较研究应采用何种分析单元，学界尚未达成共识。 | 文献综述 | 3 | consensus; unit
Older frameworks were designed for static data and struggle when distributions shift over time. | 较早的框架是为静态数据设计的，一旦数据分布随时间变化便难以应对。 | 文献综述 | 2 | static data; drift
The review reveals that methodological details are often omitted, hindering attempts at replication. | 本综述发现，方法学细节常常被省略，从而妨碍了复现尝试。 | 文献综述 | 2 | replication; omission
Interest in this topic has grown rapidly, yet theoretical understanding has not kept pace with applications. | 这一课题的研究兴趣迅速增长，但理论认识未能跟上应用发展的步伐。 | 文献综述 | 2 | growth; applications
Some studies conflate correlation with causation, a tendency that weakens the strength of their conclusions. | 一些研究将相关与因果混为一谈，这种倾向削弱了其结论的说服力。 | 文献综述 | 3 | correlation; causation
Cross-disciplinary work has enriched the debate by importing concepts from cognitive science and design research. | 跨学科工作从认知科学与设计研究中引入概念，丰富了相关讨论。 | 文献综述 | 2 | cross-disciplinary; debate
The earliest investigations relied on manual coding, which limited both scale and reproducibility. | 最早的调查研究依赖人工编码，这既限制了规模也影响了可复现性。 | 文献综述 | 2 | manual coding; scale
Subsequent contributions refined the original framework and extended it to sequential decision problems. | 后续研究完善了原始框架，并将其扩展到序贯决策问题。 | 文献综述 | 2 | framework; extension
We summarize each line of work in a table, noting its assumptions, strengths, and known weaknesses. | 我们用一张表概括每一类工作，注明其假设、优势与已知不足。 | 文献综述 | 2 | summary; assumptions
Conflicting results across studies may stem from differences in task definition rather than underlying mechanisms. | 研究之间结果相互矛盾，可能源于任务定义的不同，而非底层机制的差异。 | 文献综述 | 3 | conflicting; task
The literature offers little guidance on how to choose among competing evaluation metrics in practice. | 对于实践中如何在相互竞争的评估指标之间做出选择，文献提供的指导很少。 | 文献综述 | 2 | metrics; guidance
Recent surveys tend to emphasize breadth, sacrificing depth on the technical questions that matter most. | 近期综述往往强调广度，从而牺牲了对最关键技术问题的深入探讨。 | 文献综述 | 2 | surveys; breadth
Researchers have long debated whether interpretability should be treated as a constraint or an objective. | 研究者长期争论可解释性应被视为一种约束还是一种目标。 | 文献综述 | 3 | interpretability; debate
Our review identifies three unresolved questions that we hope future work will address directly. | 本综述指出三个尚未解决的问题，希望未来研究能够直接加以回应。 | 文献综述 | 1 | open questions; review
The field would benefit from shared protocols that make cross-study comparison both feasible and meaningful. | 该领域将受益于共享方案，使跨研究比较既可行又有意义。 | 文献综述 | 2 | protocols; comparison
We adopted a mixed-methods design that combines structured surveys with semi-structured follow-up interviews. | 我们采用混合方法设计，将结构化问卷与半结构化追踪访谈相结合。 | 研究方法 | 2 | mixed methods; interviews
Participants were recruited through professional networks and screened against pre-registered inclusion criteria. | 参与者通过职业网络招募，并依据预先登记的纳入标准进行筛选。 | 研究方法 | 2 | recruitment; criteria
The sampling strategy was chosen to maximize variation in experience rather than to estimate population averages. | 选择该抽样策略是为了最大化经验差异，而非估计总体平均值。 | 研究方法 | 2 | sampling; variation
Each session lasted approximately forty-five minutes and was audio-recorded with explicit consent. | 每次访谈约持续四十五分钟，并在明确同意的情况下进行录音。 | 研究方法 | 1 | session; consent
We operationalized the central construct using three validated items drawn from an earlier instrument. | 我们使用取自早期量表的三项经过验证的条目来操作化核心构念。 | 研究方法 | 3 | construct; instrument
To control for order effects, the sequence of conditions was randomized across all participants. | 为控制顺序效应，各条件的呈现顺序在所有参与者之间随机化。 | 研究方法 | 2 | randomization; order
The study protocol received approval from the institutional ethics committee before data collection began. | 研究方案在数据收集开始前获得机构伦理委员会批准。 | 研究方法 | 1 | ethics; approval
We chose a longitudinal design because cross-sectional snapshots cannot reveal how attitudes evolve over time. | 我们选择纵向设计，因为横截面快照无法揭示态度如何随时间演变。 | 研究方法 | 2 | longitudinal; design
A pilot phase with eight volunteers helped us refine the wording of ambiguous questionnaire items. | 由八名志愿者参与的预试验阶段帮助我们改进了含糊问卷条目的措辞。 | 研究方法 | 2 | pilot; questionnaire
Inclusion required at least two years of relevant professional experience in the target domain. | 纳入条件要求至少具备目标领域两年的相关专业经验。 | 研究方法 | 1 | inclusion; experience
Data were collected over twelve consecutive weeks to reduce the influence of seasonal variation. | 数据在连续十二周内收集，以减少季节性变化带来的影响。 | 研究方法 | 2 | collection; season
We used purposive sampling to reach informants who could speak to the organizational context in depth. | 我们采用目的性抽样，以接触能够深入说明组织情境的受访者。 | 研究方法 | 2 | purposive; informants
The intervention was delivered in small groups so that peer interaction could be observed directly. | 干预以小组形式实施，以便直接观察同伴互动。 | 研究方法 | 2 | intervention; groups
Coders worked independently before meeting to reconcile disagreements and refine the codebook. | 编码员先独立工作，随后会面协调分歧并完善编码手册。 | 研究方法 | 2 | coders; codebook
Our procedure follows established guidelines for reporting observational studies in applied settings. | 我们的流程遵循应用环境中观测性研究报告的既有指南。 | 研究方法 | 2 | guidelines; reporting
We triangulated self-reported measures with behavioral logs to reduce common-method bias. | 我们将自报测量与行为日志相互印证，以降低共同方法偏差。 | 研究方法 | 3 | triangulation; bias
The questionnaire was translated and back-translated to preserve conceptual equivalence across languages. | 问卷经过翻译与回译，以保持跨语言的概念对等。 | 研究方法 | 2 | translation; equivalence
Recruitment continued until additional interviews produced no new themes, indicating thematic saturation. | 招募持续到新增访谈不再产生新主题为止，这表明主题已达到饱和。 | 研究方法 | 2 | saturation; themes
A within-subject design was preferred because individual differences were expected to be large. | 由于预期个体差异较大，因此优先采用被试内设计。 | 研究方法 | 2 | within-subject; design
We pre-registered our hypotheses and analysis plan to limit the risk of opportunistic reporting. | 我们预先登记假设与分析计划，以降低机会性报告的风险。 | 研究方法 | 3 | preregistration; hypotheses
The sample was stratified by organizational role to ensure representation across hierarchical levels. | 样本按组织角色分层，以确保覆盖不同层级。 | 研究方法 | 2 | stratification; roles
Trained research assistants conducted all observations to maintain consistency across sites. | 所有观察均由受过培训的研究助理执行，以保持各站点之间的一致性。 | 研究方法 | 1 | observers; consistency
We defined the primary outcome in advance and treated all other measures as exploratory. | 我们事先界定主要结局，并将其他所有测量视为探索性的。 | 研究方法 | 2 | outcome; exploratory
Participants were assigned to conditions using blocked randomization with a fixed block size. | 参与者通过固定区组大小的区组随机化被分配到各条件。 | 研究方法 | 2 | blocked randomization
The instrument was piloted with a small group before full deployment to check item clarity. | 该量表在全面使用前先在小范围内试用，以检验条目是否清晰。 | 研究方法 | 2 | pilot; clarity
We combined archival records with newly collected survey data to strengthen construct validity. | 我们将档案记录与新收集的问卷数据结合，以增强构念效度。 | 研究方法 | 2 | archival; validity
Interview transcripts were anonymized and stored on encrypted servers accessible only to the team. | 访谈转录稿经过匿名化处理，存放在仅团队可访问的加密服务器上。 | 研究方法 | 2 | anonymization; storage
A matched-pairs approach reduced confounding from demographic differences between the two groups. | 配对方法减少了两组之间人口学差异带来的混杂。 | 研究方法 | 2 | matching; confounding
The measurement model was assessed for convergent and discriminant validity before hypothesis testing. | 在假设检验之前，对测量模型进行了聚合效度与区分效度评估。 | 研究方法 | 3 | validity; measurement
We documented every deviation from the original plan and justified each one in an appendix. | 我们记录了与原计划的每一处偏离，并在附录中逐一说明理由。 | 研究方法 | 2 | deviations; appendix
Selection of cases followed theoretical rather than statistical logic, consistent with our research question. | 案例选择遵循理论逻辑而非统计逻辑，这与我们的研究问题相一致。 | 研究方法 | 3 | case selection; theory
The final instrument contained eighteen items rated on a seven-point Likert scale. | 最终量表包含十八个条目，采用七点李克特量表评分。 | 研究方法 | 1 | instrument; Likert
We recruited participants from four organizations that differed in size and industry sector. | 我们从规模与行业各不相同的四家组织招募了参与者。 | 研究方法 | 1 | organizations; recruitment
Reliability was estimated using internal consistency coefficients and inter-rater agreement statistics. | 信度通过内部一致性系数与评分者间一致性统计量进行估计。 | 研究方法 | 3 | reliability; agreement
The protocol specified how missing responses would be handled before any data were inspected. | 方案在任何数据被查看之前就规定了缺失回答的处理方式。 | 研究方法 | 2 | missing; protocol
Our approach prioritizes ecological validity, accepting some loss of experimental control as a result. | 我们的方法优先考虑生态效度，并因此接受一定程度的实验控制损失。 | 研究方法 | 3 | ecological validity; control
All experiments were run on the same hardware configuration to ensure comparable timing measurements. | 所有实验都在相同的硬件配置上运行，以确保计时测量具有可比性。 | 实验描述 | 1 | hardware; timing
Each configuration was trained five times with different random seeds, and we report the mean. | 每种配置用不同的随机种子训练五次，我们报告其平均值。 | 实验描述 | 2 | seeds; mean
The baseline was tuned using the same search budget as our method to ensure a fair comparison. | 基线使用与我们的方法相同的搜索预算进行调优，以确保比较公平。 | 实验描述 | 2 | baseline; budget
Training stopped early when validation loss failed to improve for ten consecutive epochs. | 当验证损失连续十个轮次没有改善时，训练便提前停止。 | 实验描述 | 2 | early stopping; loss
We held out twenty percent of the data for testing and never used it during model selection. | 我们留出百分之二十的数据用于测试，且在模型选择过程中从未使用这些数据。 | 实验描述 | 2 | holdout; selection
The preprocessing pipeline removed duplicate records and normalized numeric features to unit variance. | 预处理流程去除重复记录，并将数值特征归一化到单位方差。 | 实验描述 | 3 | preprocessing; normalization
To isolate the effect of the new component, we disabled it in a separate ablation run. | 为分离新组件的作用，我们在单独的一组消融实验中将其禁用。 | 实验描述 | 2 | ablation; isolation
Experiments were repeated under three noise levels to assess sensitivity to input perturbations. | 实验在三种噪声水平下重复进行，以评估对输入扰动的敏感性。 | 实验描述 | 2 | noise; sensitivity
We fixed the random seed for data splitting so that all methods saw identical partitions. | 我们固定了数据划分的随机种子，使所有方法看到完全相同的划分。 | 实验描述 | 2 | seed; split
The model was trained for a maximum of two hundred epochs with a batch size of thirty-two. | 模型最多训练两百个轮次，批大小为三十二。 | 实验描述 | 1 | epochs; batch
Control conditions received the same instructions but without the experimental manipulation. | 控制组接受相同的指导语，但不接受实验操纵。 | 实验描述 | 1 | control group
Timing was measured after a warm-up phase to exclude initialization overhead from the results. | 计时在预热阶段之后进行，以从结果中排除初始化开销。 | 实验描述 | 2 | warm-up; overhead
We report both mean and standard deviation across five independent runs for every condition. | 我们对每种条件的五次独立运行同时报告均值与标准差。 | 实验描述 | 2 | deviation; runs
The ablation study removes one module at a time to quantify its individual contribution. | 消融研究每次移除一个模块，以量化其各自的贡献。 | 实验描述 | 2 | ablation; contribution
All reported numbers were produced by a single script that regenerates every table automatically. | 所有报告的数字均由同一个脚本生成，该脚本可自动重新生成每张表格。 | 实验描述 | 2 | script; tables
Hyperparameters were selected on a development set and then frozen for the final evaluation. | 超参数在开发集上选择，随后在最终评估中被固定。 | 实验描述 | 2 | hyperparameters; development
The experiment was designed so that each participant encountered only one condition. | 实验设计使每位参与者只接触一种条件。 | 实验描述 | 1 | design; condition
We ran the procedure twice on separate days to check that results were stable over time. | 我们在不同日期两次运行该流程，以检验结果随时间是否稳定。 | 实验描述 | 1 | procedure; stability
The hardware accelerator was shared across jobs, so we report wall-clock time as an approximation. | 硬件加速器在多个任务间共享，因此我们报告实际耗时作为近似值。 | 实验描述 | 3 | accelerator; timing
Prompts were held constant across models to prevent wording from confounding the comparison. | 提示词在各模型间保持恒定，以防措辞干扰比较结果。 | 实验描述 | 2 | prompts; confounding
Each trial began with a short practice block that was excluded from the analysis. | 每次试验都以一个简短的练习阶段开始，该阶段不计入分析。 | 实验描述 | 1 | practice; trial
The distillation run used the same teacher checkpoints that were evaluated in the previous section. | 蒸馏实验使用了上一节中评估过的相同教师模型检查点。 | 实验描述 | 3 | distillation; teacher
We monitored memory consumption throughout training to confirm the method fits realistic budgets. | 我们在整个训练过程中监控内存消耗，以确认该方法符合实际预算。 | 实验描述 | 2 | memory; budget
Failure cases were logged automatically so that we could inspect them after the main runs. | 失败案例被自动记录，以便我们在主要实验结束后逐一检查。 | 实验描述 | 2 | failure; logging
The evaluation script computes all metrics from raw predictions rather than from aggregated files. | 评估脚本从原始预测而非汇总文件计算所有指标。 | 实验描述 | 3 | metrics; predictions
Conditions were counterbalanced across sessions to control for fatigue and learning effects. | 各条件在不同场次之间进行平衡，以控制疲劳与学习效应。 | 实验描述 | 2 | counterbalancing; fatigue
We included a trivial baseline to establish a floor against which improvements can be judged. | 我们纳入了一个最简单的基线，以设定衡量改进的下限。 | 实验描述 | 1 | baseline; floor
The full pipeline completes in under an hour on a single commodity workstation. | 整条流水线在一台普通工作站上不到一小时即可完成。 | 实验描述 | 1 | pipeline; workstation
Stimuli were presented in random order, and the inter-trial interval was fixed at two seconds. | 刺激以随机顺序呈现，试次间隔固定为两秒。 | 实验描述 | 2 | stimuli; interval
We verified that no test instance appeared in any of the training splits. | 我们核实了没有任何测试实例出现在任一训练划分中。 | 实验描述 | 2 | leakage; split
The second experiment tests whether the observed effect depends on the choice of optimizer. | 第二项实验检验所观察到的效应是否依赖优化器的选择。 | 实验描述 | 2 | optimizer; effect
Responses were recorded automatically, and manual checks confirmed the logging was accurate. | 回答被自动记录，人工核查确认记录准确无误。 | 实验描述 | 1 | logging; checks
We varied only the factor of interest while keeping every other setting at its default value. | 我们只改变所关注的因子，其他所有设置均保持默认值。 | 实验描述 | 2 | factor; defaults
The replication attempt followed the original description closely, except for minor software updates. | 本次复现尝试严格遵循原始描述，仅存在少量软件版本更新。 | 实验描述 | 2 | replication; software
Trials that failed technical checks were discarded before any outcome data were examined. | 未通过技术检查的试次在查看任何结果数据之前即被剔除。 | 实验描述 | 2 | discarded; trials
We report confidence intervals rather than p-values alone to convey the precision of estimates. | 我们报告置信区间而非仅报告 p 值，以传达估计的精确程度。 | 实验描述 | 3 | intervals; precision
Descriptive statistics were computed first to check distributions for obvious anomalies or coding errors. | 我们首先计算描述性统计量，以检查分布中是否存在明显异常或编码错误。 | 数据分析 | 1 | descriptive; anomalies
We used a linear mixed-effects model with random intercepts for participants and items. | 我们使用了线性混合效应模型，为参与者和条目设置随机截距。 | 数据分析 | 3 | mixed-effects; intercepts
The assumption of normality was examined graphically and with a formal test of skewness. | 正态性假设通过图形和正式的偏度检验进行考察。 | 数据分析 | 2 | normality; skewness
Missing data were handled through multiple imputation rather than listwise deletion. | 缺失数据通过多重插补处理，而非采用整列删除。 | 数据分析 | 2 | imputation; missing
Effect sizes are reported alongside test statistics to aid interpretation of practical relevance. | 效应量与检验统计量一并报告，以帮助判断实际意义。 | 数据分析 | 2 | effect size; relevance
We corrected for multiple comparisons using a false discovery rate procedure. | 我们采用错误发现率程序对多重比较进行校正。 | 数据分析 | 3 | correction; discovery
The analysis plan was fixed before data collection, and no additional tests were added later. | 分析计划在数据收集前即已确定，之后未再增加额外检验。 | 数据分析 | 2 | analysis plan; fixed
Cluster-robust standard errors account for dependence among observations within the same site. | 聚类稳健标准误考虑了同一站点内观测之间的相关性。 | 数据分析 | 3 | robust; dependence
A sensitivity analysis excluding outliers produced conclusions identical to the main analysis. | 排除异常值的敏感性分析得出的结论与主分析完全一致。 | 数据分析 | 2 | sensitivity; outliers
We inspected residual plots to verify that the model did not violate key distributional assumptions. | 我们检查残差图，以确认模型未违反关键分布假设。 | 数据分析 | 2 | residuals; assumptions
The relationship appears nonlinear, so we fitted a spline rather than a single linear term. | 该关系看起来是非线性的，因此我们拟合样条而非单一线性项。 | 数据分析 | 2 | nonlinear; spline
Bootstrap resampling provided confidence intervals without relying on asymptotic approximations. | 自助重采样提供了不依赖渐近近似的置信区间。 | 数据分析 | 3 | bootstrap; intervals
We report the full set of coefficients in an appendix to support transparency and reuse. | 我们在附录中报告完整的系数集，以支持透明性与再利用。 | 数据分析 | 2 | coefficients; transparency
Mediation was tested with a bootstrapped indirect effect based on five thousand resamples. | 中介效应通过基于五千次重采样的自助间接效应进行检验。 | 数据分析 | 3 | mediation; resampling
The data show a small but consistent effect that survives all pre-specified robustness checks. | 数据呈现出一个小而一致的效应，且通过了所有预先设定的稳健性检验。 | 数据分析 | 2 | robustness; effect
We standardized continuous predictors so that coefficients can be compared on a common scale. | 我们对连续预测变量进行标准化，使系数可在同一尺度上比较。 | 数据分析 | 2 | standardization; scale
Inter-rater reliability was acceptable overall, although two categories showed only moderate agreement. | 整体评分者间信度可接受，尽管有两个类别仅呈现中等一致性。 | 数据分析 | 2 | reliability; agreement
Time-series decomposition separates the trend from recurring seasonal patterns in the logs. | 时间序列分解将日志中的趋势与反复出现的季节性模式区分开来。 | 数据分析 | 3 | time series; seasonality
We examined the distribution of residuals before deciding on the final model specification. | 在确定最终模型设定之前，我们考察了残差的分布。 | 数据分析 | 2 | residuals; specification
A power analysis indicated that the achieved sample was sufficient to detect moderate effects. | 功效分析表明，实际获得的样本量足以检测中等效应。 | 数据分析 | 2 | power; sample
Correlations among predictors raised concerns about multicollinearity, which we addressed with regularization. | 预测变量之间的相关性引发多重共线性担忧，我们通过正则化加以处理。 | 数据分析 | 3 | multicollinearity; regularization
The main effect remained after adjusting for age, experience, and organizational tenure. | 在调整年龄、经验与组织任期之后，主效应依然存在。 | 数据分析 | 2 | adjustment; covariates
We used change scores as the outcome, though we acknowledge their limitations in the discussion. | 我们以变化分数作为结局，不过在讨论中承认了其局限。 | 数据分析 | 2 | change scores; outcome
Significance tests are supplemented by estimates of uncertainty and by visual inspection of the data. | 显著性检验辅以不确定性估计和对数据的目视检查。 | 数据分析 | 2 | uncertainty; inspection
Data were aggregated at the team level because individual responses were not independent. | 由于个体回答并不独立，数据被聚合到团队层面进行分析。 | 数据分析 | 2 | aggregation; independence
The proportion of variance explained is modest, suggesting that other factors also matter. | 方差解释比例并不高，说明还有其他因素在起作用。 | 数据分析 | 2 | variance; factors
We checked for influential observations using Cook's distance and refitted the model without them. | 我们使用库克距离检查强影响观测，并在剔除后重新拟合模型。 | 数据分析 | 3 | influence; refit
Post-hoc comparisons used a correction that controls the family-wise error rate. | 事后比较采用了控制族系错误率的校正方法。 | 数据分析 | 2 | post-hoc; correction
The pattern of results was consistent across the two subsamples defined by prior experience. | 在以先前经验划分的两个子样本中，结果模式保持一致。 | 数据分析 | 2 | subsamples; consistency
We report exact p-values and avoid conventional asterisks that obscure the strength of evidence. | 我们报告精确的 p 值，避免使用会掩盖证据强度的传统星号标注。 | 数据分析 | 2 | p-values; reporting
Latent class analysis identified three distinct profiles rather than a single homogeneous group. | 潜在类别分析识别出三种不同画像，而非单一同质群体。 | 数据分析 | 3 | latent class; profiles
Heteroscedasticity was evident in the residuals, so we switched to robust standard errors. | 残差中明显存在异方差，因此我们改用稳健标准误。 | 数据分析 | 3 | heteroscedasticity; robust
All analyses were conducted in a single environment whose versions are recorded in the repository. | 所有分析都在同一环境中进行，其版本信息记录在代码仓库中。 | 数据分析 | 2 | environment; versions
The interaction term was significant, indicating that the effect differed between the two conditions. | 交互项显著，表明该效应在两种条件之间存在差异。 | 数据分析 | 2 | interaction; conditions
We visualize the full distribution rather than reporting only the mean and standard deviation. | 我们可视化完整分布，而不是只报告均值和标准差。 | 数据分析 | 1 | distribution; visualization
Exploratory analyses are clearly labeled so readers can distinguish them from confirmatory tests. | 探索性分析均被明确标注，以便读者将其与验证性检验区分开来。 | 数据分析 | 2 | exploratory; confirmatory
Our results support the first hypothesis but offer only partial support for the second. | 我们的结果支持第一个假设，但对第二个假设只提供部分支持。 | 结果讨论 | 2 | hypothesis; support
Contrary to expectation, the simplified variant performed as well as the full model. | 与预期相反，简化版本的表现与完整模型一样好。 | 结果讨论 | 2 | variant; performance
One plausible explanation is that the additional parameters mainly fit noise in this dataset. | 一种合理解释是，额外的参数主要是在拟合该数据集中的噪声。 | 结果讨论 | 3 | explanation; noise
This finding aligns with earlier reports, though our effect size is somewhat smaller. | 这一发现与早先的报道一致，尽管我们的效应量略小。 | 结果讨论 | 2 | alignment; effect
The improvement is concentrated in cases where the input is short and ambiguous. | 这种改进主要集中在输入较短且含糊的情形。 | 结果讨论 | 2 | improvement; ambiguity
We interpret the gap between conditions as evidence of a genuine, not merely statistical, difference. | 我们将条件之间的差距解读为真实差异而非仅仅是统计差异的证据。 | 结果讨论 | 3 | interpretation; difference
The pattern in the data suggests that participants adapted their strategy over repeated trials. | 数据中的模式表明，参与者在反复试验中调整了策略。 | 结果讨论 | 2 | adaptation; trials
Surprisingly, expertise did not moderate the relationship that we had expected it to moderate. | 出人意料的是，专业知识并未调节我们原本预期它会调节的那种关系。 | 结果讨论 | 3 | expertise; moderation
These results extend prior work by showing that the effect persists under more realistic conditions. | 这些结果扩展了既有研究，表明该效应在更接近现实的条件下依然存在。 | 结果讨论 | 2 | extension; realism
An alternative interpretation is that the observed gain reflects reduced variance rather than higher accuracy. | 另一种解读是，所观察到的增益反映的是方差降低而非准确率提高。 | 结果讨论 | 3 | variance; accuracy
The qualitative accounts help explain why quantitative differences between groups were modest. | 质性描述有助于解释为何组间的量化差异并不大。 | 结果讨论 | 2 | qualitative; explanation
Taken together, the two studies provide converging evidence for the proposed mechanism. | 综合来看，两项研究为所提出的机制提供了趋同的证据。 | 结果讨论 | 2 | converging; mechanism
The consistent direction of effects across sites increases our confidence in the conclusion. | 各站点效应方向一致，增强了我们对结论的信心。 | 结果讨论 | 2 | consistency; sites
This discrepancy with earlier findings may partly reflect differences in how the outcome was defined. | 与早期发现的不一致，可能部分反映了结局定义方式的差异。 | 结果讨论 | 3 | discrepancy; definition
Performance degraded gracefully as the input distribution drifted away from the training distribution. | 当输入分布逐渐偏离训练分布时，性能呈现平缓退化。 | 结果讨论 | 3 | degradation; drift
The results are robust to the choice of metric, which strengthens the practical relevance of the finding. | 结果对指标选择具有稳健性，这增强了该发现的实践意义。 | 结果讨论 | 2 | metric; relevance
We were surprised that the simpler baseline remained competitive after careful tuning. | 令我们意外的是，经过仔细调优后，较简单的基线仍具竞争力。 | 结果讨论 | 2 | baseline; tuning
One interpretation is that the added complexity buys little once the data are sufficiently clean. | 一种解读是，一旦数据足够干净，增加的复杂度带来的收益甚微。 | 结果讨论 | 3 | complexity; clean data
The observed asymmetry suggests that costs and benefits are distributed unevenly across user groups. | 所观察到的不对称性表明，成本与收益在不同用户群体之间分布不均。 | 结果讨论 | 3 | asymmetry; distribution
Qualitative evidence indicates that participants valued speed more than they valued completeness. | 质性证据表明，参与者对速度的重视程度高于对完整性的重视。 | 结果讨论 | 2 | qualitative; speed
The findings complicate the view that a single factor drives the outcome under study. | 这些发现使"单一因素驱动结果"的观点变得复杂。 | 结果讨论 | 3 | single factor; outcome
Our results replicate the core pattern but not the magnitude reported in the original study. | 我们的结果复现了核心模式，但未复现原研究报告的幅度。 | 结果讨论 | 2 | replication; magnitude
Differences between groups were small relative to variation within each group. | 相对于各组内部的变异，组间差异显得很小。 | 结果讨论 | 2 | variation; groups
This pattern is consistent with a threshold account in which benefits appear only beyond a certain level. | 这一模式与阈值解释相一致，即只有超过某一水平收益才会显现。 | 结果讨论 | 3 | threshold; benefits
The mechanism we propose explains the data, but other accounts cannot yet be excluded. | 我们提出的机制能够解释这些数据，但其他解释目前尚无法排除。 | 结果讨论 | 3 | mechanism; alternatives
Subgroup analysis revealed that the effect was driven largely by one professional group. | 子组分析显示，该效应在很大程度上由一个职业群体驱动。 | 结果讨论 | 2 | subgroup; effect
The absence of an interaction is informative, as it rules out a simple moderation story. | 交互作用的缺失具有信息价值，因为它排除了简单的调节解释。 | 结果讨论 | 3 | interaction; moderation
Error analysis shows that most failures involve rare categories with very few examples. | 错误分析显示，大多数失败涉及样本极少的稀有类别。 | 结果讨论 | 2 | error analysis; rare
Practically speaking, the gains translate into fewer manual corrections per document. | 从实践角度看，这些收益体现为每份文件需要的人工修改更少。 | 结果讨论 | 1 | practical; corrections
The results raise questions about the external validity of conclusions drawn from single-site studies. | 这些结果对基于单站点研究所得结论的外部效度提出了疑问。 | 结果讨论 | 3 | external validity; sites
We caution against reading the association as evidence of a causal relationship. | 我们提醒不要将这种关联解读为因果关系的证据。 | 结果讨论 | 2 | caution; causation
Both conditions improved over time, but the treated group improved at a faster rate. | 两种条件都随时间有所改善，但处理组改善的速度更快。 | 结果讨论 | 2 | improvement; rate
The finding that order did not matter simplifies deployment in real workflows. | 顺序无关这一发现简化了在真实工作流程中的部署。 | 结果讨论 | 2 | order; deployment
These outcomes are plausible in light of the incentives that participants described during interviews. | 鉴于参与者在访谈中描述的激励机制，这些结果合乎情理。 | 结果讨论 | 3 | incentives; interviews
The effect was attenuated once we accounted for baseline differences between the groups. | 在考虑组间基线差异后，该效应有所减弱。 | 结果讨论 | 2 | attenuation; baseline
Our interpretation remains tentative because the design cannot fully isolate the underlying cause. | 由于该设计无法完全分离出潜在原因，我们的解读仍是初步的。 | 结果讨论 | 3 | tentative; cause
In conclusion, the proposed approach offers a practical path toward more reliable automated assessment. | 总之，所提方法为实现更可靠的自动化评估提供了一条切实可行的路径。 | 结论与局限 | 2 | conclusion; practical
This study has several limitations that should be considered when interpreting the findings. | 本研究存在若干局限，解读研究结果时应加以考虑。 | 结论与局限 | 1 | limitations; interpretation
The sample was drawn from a single region, which limits the generalizability of our conclusions. | 样本来自单一地区，这限制了我们结论的可推广性。 | 结论与局限 | 2 | generalizability; region
We relied on self-reported measures that may be affected by social desirability bias. | 我们依赖自报测量，而这类测量可能受社会期许偏差影响。 | 结论与局限 | 3 | self-report; bias
Future work should test whether these results hold in larger and more diverse populations. | 未来研究应检验这些结果是否在规模更大、更多样的人群中成立。 | 结论与局限 | 1 | future work; populations
The cross-sectional design prevents us from drawing strong conclusions about causal direction. | 横截面设计使我们无法就因果方向得出有力结论。 | 结论与局限 | 3 | cross-sectional; causality
Our evaluation covered only two languages, so multilingual generalization remains an open question. | 我们的评估仅涵盖两种语言，因此多语言泛化仍是一个未解问题。 | 结论与局限 | 2 | multilingual; generalization
Despite these caveats, the evidence points consistently toward a modest positive effect. | 尽管存在这些提醒，证据仍一致指向一个温和的正向效应。 | 结论与局限 | 2 | caveats; evidence
We acknowledge that the follow-up period was too short to detect long-term consequences. | 我们承认追踪期过短，无法发现长期后果。 | 结论与局限 | 2 | follow-up; long-term
A promising direction is to extend the framework to settings with continuously arriving data. | 一个有前景的方向是将该框架扩展到数据持续流入的场景。 | 结论与局限 | 2 | streaming; extension
The conclusions are necessarily provisional, given the exploratory nature of this investigation. | 鉴于本研究的探索性质，结论必然是初步的。 | 结论与局限 | 2 | provisional; exploratory
Replication with independent teams and preregistered protocols would strengthen confidence in the result. | 由独立团队按照预先登记的方案进行复现，将增强对该结果的信心。 | 结论与局限 | 3 | replication; preregistration
Our contribution should be read as a first step rather than a definitive answer. | 我们的贡献应被视为第一步，而非最终答案。 | 结论与局限 | 1 | contribution; first step
The lack of a control group means that alternative explanations cannot be fully eliminated. | 缺少对照组意味着其他解释无法被完全排除。 | 结论与局限 | 2 | control group; alternatives
Future studies could combine physiological measures with behavioral indicators for richer evidence. | 未来研究可将生理测量与行为指标结合，以获得更丰富的证据。 | 结论与局限 | 2 | physiological; indicators
These limitations do not undermine the core finding, but they do bound its scope. | 这些局限并未削弱核心发现，但确实界定了其适用范围。 | 结论与局限 | 2 | limitations; scope
We hope this work encourages others to examine the boundary conditions we could not explore. | 我们希望本研究能促使他人考察我们未能探索的边界条件。 | 结论与局限 | 2 | boundary; exploration
The findings are most relevant to organizations of moderate size operating in stable environments. | 这些发现与在稳定环境中运营的中等规模组织最为相关。 | 结论与局限 | 2 | relevance; organizations
More work is needed before these recommendations can be translated into firm policy. | 在这些建议转化为明确政策之前，还需开展更多研究。 | 结论与局限 | 2 | policy; recommendations
Our conclusions rest on the assumption that the measurement instrument behaved as intended. | 我们的结论建立在测量工具按预期发挥作用的假设之上。 | 结论与局限 | 3 | measurement; assumption
The study did not examine long-term maintenance costs, which may offset initial savings. | 本研究未考察长期维护成本，而这部分成本可能抵消初始节省。 | 结论与局限 | 2 | maintenance; costs
Generalization beyond the sampled context should proceed cautiously and with local validation. | 超出抽样情境的推广应谨慎进行，并辅以本地验证。 | 结论与局限 | 3 | generalization; validation
We close by noting that the practical value of the method depends heavily on data quality. | 最后我们指出，该方法的实践价值在很大程度上取决于数据质量。 | 结论与局限 | 1 | data quality; value
A larger trial with longer follow-up would help clarify whether the effect is durable. | 规模更大、追踪更久的试验将有助于弄清该效应是否持久。 | 结论与局限 | 2 | trial; durability
The scope of our claims is deliberately narrow, reflecting the limits of the evidence collected. | 我们结论的范围有意保持狭窄，以反映所收集证据的限度。 | 结论与局限 | 2 | scope; evidence
Future research might investigate how the approach interacts with existing organizational routines. | 未来研究可以考察该方法如何与现有组织惯例相互作用。 | 结论与局限 | 2 | routines; interaction
Important questions remain about who benefits most and under what conditions. | 关于谁受益最多以及在何种条件下受益，仍有重要问题待解。 | 结论与局限 | 1 | questions; conditions
We did not have access to archival records that could have corroborated the self-report data. | 我们未能获取可用于印证自报数据的档案记录。 | 结论与局限 | 3 | archival; corroboration
These results should be treated as hypothesis-generating rather than confirmatory in nature. | 这些结果在性质上应被视为产生假设而非验证假设。 | 结论与局限 | 3 | hypothesis; confirmatory
Extending the analysis to longitudinal data is a natural next step for this line of work. | 将分析扩展到纵向数据是这一研究方向的自然下一步。 | 结论与局限 | 1 | longitudinal; next step
The method's scalability has yet to be demonstrated beyond the moderate sizes tested here. | 除本文测试的中等规模外，该方法的可扩展性尚未得到验证。 | 结论与局限 | 2 | scalability; scale
Our findings suggest that simpler solutions may suffice when the problem is well specified. | 我们的发现表明，当问题定义清晰时，更简单的方案或许已经足够。 | 结论与局限 | 2 | simplicity; specification
The overall picture is encouraging, though several pieces of the puzzle are still missing. | 整体图景令人鼓舞，但仍有几块拼图尚未补齐。 | 结论与局限 | 1 | picture; missing
Caution is warranted before applying these conclusions to high-stakes decision settings. | 在将这些结论应用于高风险决策场景之前，应当保持谨慎。 | 结论与局限 | 2 | caution; high-stakes
We believe the framework can be adapted, but adaptation requires domain-specific validation. | 我们相信该框架可以被调整，但调整需要针对具体领域进行验证。 | 结论与局限 | 2 | adaptation; validation
This paper ends with a call for shared benchmarks that reflect realistic deployment conditions. | 本文最后呼吁建立能够反映真实部署条件的共享基准。 | 结论与局限 | 1 | benchmarks; deployment
We thank the editor for the opportunity to revise and resubmit our manuscript. | 我们感谢编辑给予我们修改并重新提交稿件的机会。 | 投稿回复 | 1 | editor; resubmission
We are grateful to the reviewers for their careful reading and constructive suggestions. | 我们感谢审稿人仔细阅读并提出建设性意见。 | 投稿回复 | 1 | reviewers; gratitude
Below we respond to each comment in turn and indicate where the manuscript has changed. | 下面我们逐一回应每条意见，并标明稿件中修改之处。 | 投稿回复 | 1 | response; revision
Reviewer two raises an important point about the adequacy of the baseline comparisons. | 第二位审稿人提出了关于基线比较是否充分的重要问题。 | 投稿回复 | 2 | reviewer; baseline
We have added a new experiment that directly addresses this concern, as shown in Section five. | 我们新增了一项直接针对该关切的实验，如第五节所示。 | 投稿回复 | 2 | experiment; concern
We agree that the original framing overstated the strength of our causal claims. | 我们同意，原先的表述夸大了我们因果论断的力度。 | 投稿回复 | 2 | causal claims; framing
The revised manuscript now includes a limitations paragraph that discusses this issue explicitly. | 修改后的稿件现已包含一段明确讨论该问题的局限性说明。 | 投稿回复 | 2 | limitations; revision
We respectfully disagree with the reviewer on this point and explain our reasoning below. | 在这一点上我们尊重但不同意审稿人的意见，并在下文说明理由。 | 投稿回复 | 3 | disagreement; reasoning
To improve clarity, we have rewritten the introduction and shortened the background section. | 为提升清晰度，我们重写了引言并缩短了背景部分。 | 投稿回复 | 1 | clarity; introduction
All changes are marked in the tracked-changes version for the reviewers' convenience. | 为方便审稿人查看，所有修改均已在修订模式版本中标出。 | 投稿回复 | 1 | tracked changes; revision
We have clarified the definition of the outcome variable in Section three, paragraph two. | 我们已澄清第三节第二段中结局变量的定义。 | 投稿回复 | 1 | definition; clarification
The reviewer correctly notes that our sample is small, and we now discuss this limitation openly. | 审稿人正确指出我们的样本较小，我们现已公开讨论这一局限。 | 投稿回复 | 2 | sample size; limitation
We thank the reviewer for pointing us to the relevant literature, which we have now cited. | 我们感谢审稿人指出相关文献，我们现已加以引用。 | 投稿回复 | 1 | literature; citation
In response to this comment, we conducted an additional robustness check reported in the appendix. | 针对该意见，我们进行了一项额外的稳健性检验，并在附录中报告。 | 投稿回复 | 2 | robustness; appendix
We have softened several claims so that they more accurately reflect the evidence presented. | 我们已弱化若干论断，使其更准确地反映所提供的证据。 | 投稿回复 | 2 | claims; evidence
The manuscript has been edited for language by a native speaker, as requested. | 应审稿人要求，稿件已由母语者进行语言润色。 | 投稿回复 | 1 | language editing; request
We appreciate the suggestion to compare against a stronger baseline and have done so. | 我们采纳了与更强基线进行比较的建议，并已完成该比较。 | 投稿回复 | 2 | baseline; suggestion
Please find our detailed responses to the remaining comments in the attached document. | 对其他意见的详细回应请见所附文件。 | 投稿回复 | 1 | responses; document
We hope the revised version addresses the concerns raised during the previous round. | 我们希望修改后的版本回应了上一轮提出的关切。 | 投稿回复 | 1 | revision; concerns
The new analysis confirms that the main conclusion is unchanged by the alternative specification. | 新分析确认，主结论并未因替代设定而改变。 | 投稿回复 | 2 | specification; conclusion
We have removed the unsupported statement that the reviewer flagged in the discussion. | 我们已删除审稿人在讨论部分指出的缺乏依据的表述。 | 投稿回复 | 2 | removal; discussion
Reviewer one asks whether the effect persists without the preprocessing step, which we now test. | 第一位审稿人询问在不做预处理的情况下效应是否依然存在，我们现已进行检验。 | 投稿回复 | 3 | preprocessing; effect
We acknowledge that the related work section was incomplete and have expanded it considerably. | 我们承认相关工作部分不够完整，并已大幅扩充。 | 投稿回复 | 2 | related work; expansion
Our response clarifies a misunderstanding about how the annotations were generated. | 我们的回应澄清了关于标注如何生成的一处误解。 | 投稿回复 | 2 | clarification; annotations
The paper now reports confidence intervals alongside all point estimates in the main text. | 论文现在在正文中为所有点估计一并报告置信区间。 | 投稿回复 | 2 | intervals; estimates
We have added a figure that illustrates the pipeline more clearly than the previous description. | 我们新增了一幅图，比先前的文字描述更清楚地展示流程。 | 投稿回复 | 2 | figure; pipeline
Should the editor require further changes, we would be glad to address them promptly. | 若编辑需要进一步修改，我们将乐于及时处理。 | 投稿回复 | 2 | editor; changes
We have reduced the length of the manuscript by approximately ten percent as suggested. | 按照建议，我们已将稿件篇幅缩短约百分之十。 | 投稿回复 | 1 | length; reduction
This revision clarifies the scope of our claims and removes two overgeneralized sentences. | 本次修改澄清了我们论断的范围，并删除了两句过度概括的表述。 | 投稿回复 | 2 | scope; revision
We thank the reviewer for the detailed comments on the statistical analysis. | 我们感谢审稿人对统计分析提出的详细意见。 | 投稿回复 | 1 | statistics; comments
The revised discussion now compares our findings with the two studies mentioned by the reviewer. | 修改后的讨论现将我们的发现与审稿人提到的两项研究进行比较。 | 投稿回复 | 2 | discussion; comparison
We have made the code and data available in a public repository to support reproducibility. | 我们已将代码与数据公开于公共仓库，以支持可复现性。 | 投稿回复 | 1 | code; reproducibility
The reviewer's concern about leakage is valid, and we have re-run everything with a fixed split. | 审稿人关于数据泄漏的担忧是合理的，我们已用固定划分重新运行全部实验。 | 投稿回复 | 3 | leakage; split
We believe the requested experiment strengthens the paper and are grateful for the suggestion. | 我们认为所要求的实验增强了论文，并对该建议表示感谢。 | 投稿回复 | 2 | experiment; suggestion
Minor typographical errors have been corrected throughout the manuscript without further comment. | 全文中的细微排版错误已被更正，不再另行说明。 | 投稿回复 | 1 | typographical; correction
We look forward to hearing the editorial decision and remain available for any questions. | 我们期待编辑决定，并随时准备回答任何问题。 | 投稿回复 | 1 | decision; availability
Good morning, and thank you for attending this talk on robust evaluation for applied systems. | 早上好，感谢各位参加这场关于应用系统稳健评估的报告。 | 会议报告 | 1 | greeting; overview
I will begin with a brief overview of the problem before moving to our approach. | 我先简要概述问题，然后再介绍我们的方法。 | 会议报告 | 1 | overview; approach
This slide summarizes the three main contributions that I will discuss today. | 这张幻灯片概括了我今天要讨论的三项主要贡献。 | 会议报告 | 1 | contributions; summary
Please stop me at any point if something is unclear or if you would like more detail. | 如果有任何不清楚的地方或想了解更多细节，请随时打断我。 | 会议报告 | 1 | interruption; clarity
The next slide shows how our method differs from the standard baseline pipeline. | 下一张幻灯片展示了我们的方法与标准基线流程的区别。 | 会议报告 | 2 | slide; baseline
Let me walk you through the experimental setup before presenting the main results. | 在展示主要结果之前，请允许我先带大家了解实验设置。 | 会议报告 | 1 | setup; results
As you can see from this figure, the gap widens as the input becomes noisier. | 从这张图可以看出，随着输入噪声增大，差距也在扩大。 | 会议报告 | 2 | figure; noise
I want to emphasize that this comparison was run under strictly identical conditions. | 我想强调，这一比较是在完全相同的条件下进行的。 | 会议报告 | 2 | comparison; conditions
The key takeaway from this experiment is that simpler models can be surprisingly competitive. | 这项实验的关键结论是，更简单的模型可能出人意料地具有竞争力。 | 会议报告 | 2 | takeaway; simplicity
Here I highlight one limitation that we plan to address in future work. | 这里我要强调一个我们计划在未来工作中解决的局限。 | 会议报告 | 1 | limitation; future work
Before concluding, I would like to acknowledge my collaborators and funding sources. | 在结束之前，我想感谢我的合作者以及资助机构。 | 会议报告 | 1 | acknowledgement; funding
I am happy to take questions now, and we can continue the discussion over coffee. | 我现在很乐意回答问题，我们也可以在喝咖啡时继续讨论。 | 会议报告 | 1 | questions; discussion
Could you clarify what you mean by robustness in this particular context? | 您能澄清在这个特定语境中"稳健性"指的是什么吗？ | 会议报告 | 2 | clarification; robustness
Thank you for the question; we have not tested that setting yet, but it is on our list. | 感谢提问；我们尚未测试那种设定，但已将其列入计划。 | 会议报告 | 2 | untested; follow-up
That is a fair point, and our follow-up analysis suggests a similar pattern. | 这个意见很中肯，我们的后续分析也呈现出类似的模式。 | 会议报告 | 2 | follow-up; pattern
We have released the code, and the repository link is shown at the bottom of this slide. | 我们已公开代码，仓库链接显示在这张幻灯片的底部。 | 会议报告 | 1 | code; repository
I will keep the technical details brief and focus on the practical implications. | 我会简要介绍技术细节，重点放在实际意义上。 | 会议报告 | 2 | details; implications
The data behind this chart come from three independent deployment sites. | 这张图表所依据的数据来自三个独立的部署站点。 | 会议报告 | 1 | data; sites
Moving on, the second part of the talk examines how the method behaves under distribution shift. | 接下来，报告的第二部分考察该方法在分布偏移下的表现。 | 会议报告 | 2 | distribution shift; behaviour
In the interest of time, I will skip the derivation and show only the final equation. | 为了节省时间，我将跳过推导，只展示最终公式。 | 会议报告 | 2 | derivation; equation
This animation illustrates how the model updates its estimates over successive rounds. | 这段动画展示了模型如何在连续多轮中更新其估计。 | 会议报告 | 2 | animation; updates
Please note that the error bars represent variation across five independent runs. | 请注意，误差条表示五次独立运行之间的波动。 | 会议报告 | 2 | error bars; variation
Our results were consistent across domains, which we did not expect at the outset. | 我们的结果在各领域间保持一致，这一点我们起初并未预料到。 | 会议报告 | 2 | consistency; domains
I would like to thank the organizers for the opportunity to present this work. | 我想感谢组织者给我展示这项工作的机会。 | 会议报告 | 1 | organizers; thanks
Let us now turn to the limitations and to what we think should happen next. | 现在让我们转向局限部分以及我们认为接下来应当做的事。 | 会议报告 | 1 | limitations; next steps
If you look closely at the left panel, the improvement appears only above a certain threshold. | 如果仔细观察左侧面板，会发现改进只在超过某一阈值后才出现。 | 会议报告 | 2 | threshold; panel
To summarize, the method is simple, effective, and easy to integrate into existing pipelines. | 总的来说，该方法简单、有效，且易于集成到现有流程中。 | 会议报告 | 1 | summary; integration
My co-author ran the larger-scale experiments, and I will present those results now. | 我的合作者完成了规模较大的实验，我现在来展示这些结果。 | 会议报告 | 1 | co-author; experiments
This work began as a side project and grew into a full study over two years. | 这项工作始于一个副业项目，历时两年发展成一项完整研究。 | 会议报告 | 2 | origin; study
The next speaker will discuss a complementary approach, so I will keep my remarks short. | 下一位讲者将讨论一种互补方法，因此我会把发言保持简短。 | 会议报告 | 1 | speaker; remarks
I appreciate the comment and would be glad to share the detailed numbers afterwards. | 我感谢这条意见，也很乐意在会后分享详细数据。 | 会议报告 | 1 | comment; numbers
We deliberately chose a conservative evaluation so that the reported gains are not inflated. | 我们刻意选择了保守的评估方式，以免所报告的增益被夸大。 | 会议报告 | 2 | conservative; evaluation
As the final slide shows, the approach generalizes to at least two additional tasks. | 如最后一张幻灯片所示，该方法至少可推广到两项额外任务。 | 会议报告 | 2 | generalization; tasks
That concludes my presentation, and I look forward to your comments and questions. | 我的报告到此结束，期待各位的意见与提问。 | 会议报告 | 1 | conclusion; questions
I will now hand over to my colleague, who will describe the data collection procedure. | 现在我将把时间交给我的同事，由他介绍数据采集流程。 | 会议报告 | 1 | colleague; procedure
We hope this work sparks discussion about how evaluation should be conducted in practice. | 我们希望这项工作能引发关于实践中应如何开展评估的讨论。 | 会议报告 | 2 | discussion; practice
Could we schedule a short meeting next week to align on the analysis plan? | 我们能否下周安排一次短会，就分析计划达成一致？ | 合作沟通 | 1 | meeting; alignment
I have uploaded the latest draft to the shared folder for everyone to review. | 我已将最新草稿上传到共享文件夹，供大家审阅。 | 合作沟通 | 1 | draft; shared folder
Let me know if the timeline feels unrealistic, and we can adjust the milestones together. | 如果时间安排不太现实请告诉我，我们可以一起调整里程碑。 | 合作沟通 | 1 | timeline; milestones
I think we should clarify authorship expectations before the writing stage begins. | 我认为我们应在写作阶段开始前澄清署名预期。 | 合作沟通 | 2 | authorship; expectations
Thanks for the quick turnaround on the figures; they look much clearer now. | 感谢你这么快处理好图表，它们现在看起来清楚多了。 | 合作沟通 | 1 | figures; feedback
Could you take the lead on the methods section while I finish the literature review? | 你能在你负责方法部分的同时让我完成文献综述吗？ | 合作沟通 | 2 | division; methods
I will send a summary of today's discussion so we all have the same record. | 我会把今天讨论的摘要发给大家，以便我们记录一致。 | 合作沟通 | 1 | summary; record
We need to agree on a consistent citation style before merging the chapters. | 在合并各章之前，我们需要就统一的引用格式达成一致。 | 合作沟通 | 2 | citation style; consistency
Please review the pull request when you have a moment, but there is no rush. | 有空时请审阅这个合并请求，不过不必着急。 | 合作沟通 | 1 | pull request; review
I noticed a discrepancy between the two datasets and wanted to flag it early. | 我注意到两个数据集之间存在差异，想尽早提出来。 | 合作沟通 | 2 | discrepancy; datasets
Would it be helpful if I prepared a short demo for the next group meeting? | 如果我准备一个简短的演示用于下次小组会议，会有帮助吗？ | 合作沟通 | 1 | demo; meeting
Let us divide the remaining tasks so that no one is blocked waiting on another. | 我们把剩余任务分配一下，以免有人因等待他人而受阻。 | 合作沟通 | 2 | tasks; allocation
I am happy to handle the revisions if you can take care of the supplementary material. | 如果你能负责补充材料，我很乐意处理修改工作。 | 合作沟通 | 2 | revisions; supplement
The deadline is approaching, so please raise any concerns as soon as possible. | 截止日期临近，请尽早提出任何顾虑。 | 合作沟通 | 1 | deadline; concerns
Can we move our weekly sync to Thursday afternoon to avoid the seminar conflict? | 我们能否把每周同步会改到周四下午，以避开研讨会的冲突？ | 合作沟通 | 2 | schedule; conflict
I have left comments in the document, mostly about wording and citation placement. | 我在文档中留下了批注，主要是关于措辞和引用位置。 | 合作沟通 | 1 | comments; wording
It would be useful to document our decisions so new collaborators can catch up quickly. | 把我们的决定记录下来会很有用，这样新合作者能快速了解情况。 | 合作沟通 | 2 | documentation; decisions
I appreciate your patience while I was away at the conference last week. | 感谢你在我上周外出参加会议期间的耐心等待。 | 合作沟通 | 1 | patience; conference
Let us plan a longer working session to resolve the open questions in the design. | 我们计划一次较长的工作会议，以解决设计中悬而未决的问题。 | 合作沟通 | 2 | working session; design
Do you have bandwidth to review the statistical appendix before Friday? | 你周五之前有时间审阅统计附录吗？ | 合作沟通 | 1 | review; appendix
I will coordinate with the external partner and report back at the next meeting. | 我会与外部合作方协调，并在下次会议上反馈。 | 合作沟通 | 1 | coordination; partner
We should keep the shared repository tidy so that everyone can find the latest files. | 我们应保持共享仓库整洁，以便每个人都能找到最新文件。 | 合作沟通 | 2 | repository; tidiness
If the data arrive late, we can still draft the introduction and methods sections. | 即使数据到得晚，我们仍可先起草引言和方法部分。 | 合作沟通 | 1 | data; drafting
Could you share the script you used for preprocessing so we can reproduce the results? | 你能分享用于预处理的脚本吗，以便我们复现结果？ | 合作沟通 | 2 | script; reproduction
I suggest we alternate who leads the discussion to keep the meetings balanced. | 我建议轮流主持讨论，以保持会议的平衡。 | 合作沟通 | 2 | rotation; discussion
Thanks for flagging that issue; I had not considered how it affects the timeline. | 感谢指出那个问题，我之前没有考虑它会如何影响时间安排。 | 合作沟通 | 2 | issue; timeline
Let me know which sections you prefer to write, and I will take the rest. | 告诉我你更愿意写哪几节，其余部分由我来写。 | 合作沟通 | 1 | sections; division
We should set aside time to read each other's drafts before the submission window closes. | 我们应在投稿窗口关闭前留出时间阅读彼此的草稿。 | 合作沟通 | 2 | drafts; submission
I have asked the ethics office about the consent form and will update you soon. | 我已就知情同意书询问伦理办公室，并会尽快向你反馈。 | 合作沟通 | 2 | ethics; consent
It might be worth inviting someone from the partner team to join our next call. | 邀请合作团队的一位成员参加我们下次通话或许值得一试。 | 合作沟通 | 2 | invitation; partner
Please do not hesitate to ask if any part of the analysis remains unclear. | 如果分析的任何部分仍不清楚，请随时提问。 | 合作沟通 | 1 | questions; clarity
I will prepare a brief progress note so our supervisor knows where things stand. | 我会准备一份简短的进度说明，让导师了解当前进展。 | 合作沟通 | 1 | progress; supervisor
We agreed last time to prioritize the main experiment over the exploratory analyses. | 上次我们一致同意优先推进主实验，而非探索性分析。 | 合作沟通 | 2 | prioritization; experiment
Let us confirm the meeting time once everyone has checked their calendars. | 等每个人都查看过日程后，我们再确认会议时间。 | 合作沟通 | 1 | meeting time; calendar
I have reserved a room for Thursday, but we can switch to a call if needed. | 我已预订周四的会议室，但如有需要也可以改为线上通话。 | 合作沟通 | 1 | room; call
Thank you all for the thoughtful feedback; it has substantially improved the draft. | 感谢大家提出的深思熟虑的意见，它使草稿质量显著提升。 | 合作沟通 | 1 | feedback; improvement
`
