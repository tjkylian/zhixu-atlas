/** 建筑与土木工程专业英语（本项目原创整理，非官方词表） */
export const WORDS_RAW = `
beam | biːm | n. | 梁；横梁 | simply supported beam; steel beam | The beam carries the floor load to the columns at both ends. | 梁将楼面荷载传至两端的柱。 | 1 | 结构力学
column | ˈkɑːləm | n. | 柱；立柱 | reinforced concrete column; steel column | The column transfers the vertical load down to the foundation. | 柱把竖向荷载向下传递到基础。 | 1 | 结构力学
truss | trʌs | n. | 桁架 | steel truss; roof truss | A truss is efficient because its members carry mainly axial force. | 桁架效率高，因为其杆件主要承受轴力。 | 2 | 结构力学
frame | freɪm | n. | 框架；刚架 | rigid frame; portal frame | The frame resists lateral loads through bending in its members. | 框架通过杆件受弯来抵抗侧向荷载。 | 1 | 结构力学
cantilever | ˈkæntəliːvər | n. | 悬臂 | cantilever beam; cantilever slab | The cantilever projects three meters beyond the support. | 该悬臂自支座外挑三米。 | 2 | 结构力学
span | spæn | n. | 跨度 | clear span; long span | The bridge has a main span of two hundred meters. | 该桥主跨为两百米。 | 1 | 结构力学
load | loʊd | n. | 荷载 | dead load; live load | The design load includes both permanent and variable actions. | 设计荷载包括永久作用和可变作用。 | 1 | 结构力学
shear | ʃɪr | n. | 剪力 | shear force; shear stress | The shear is greatest near the supports of the beam. | 梁的剪力在支座附近最大。 | 2 | 结构力学
moment | ˈmoʊmənt | n. | 弯矩；力矩 | bending moment; hogging moment | The bending moment diagram peaks at midspan. | 弯矩图在中跨达到峰值。 | 2 | 结构力学
stress | stres | n. | 应力 | tensile stress; compressive stress | The stress in the steel stays below the allowable limit. | 钢材中的应力保持在容许限值以下。 | 1 | 结构力学
strain | streɪn | n. | 应变 | elastic strain; plastic strain | Strain is measured with electrical resistance gauges. | 应变用电阻应变片测量。 | 2 | 结构力学
deflection | dɪˈflekʃn | n. | 挠度 | vertical deflection; allowable deflection | Excessive deflection may crack the ceiling below. | 挠度过大会使下方吊顶开裂。 | 2 | 结构力学
stiffness | ˈstɪfnəs | n. | 刚度 | lateral stiffness; bending stiffness | Increasing the depth raises the bending stiffness of the beam. | 增大梁高可提高其抗弯刚度。 | 2 | 结构力学
stability | stəˈbɪləti | n. | 稳定性 | lateral stability; global stability | Bracing provides lateral stability to the frame. | 支撑为框架提供侧向稳定性。 | 2 | 结构力学
buckling | ˈbʌklɪŋ | n. | 屈曲；压屈 | lateral buckling; local buckling | Slender columns fail by buckling before they crush. | 细长柱在压碎前先发生屈曲破坏。 | 3 | 结构力学
torsion | ˈtɔːrʃn | n. | 扭转 | torsional moment; torsion test | Torsion occurs when the load is eccentric to the axis. | 当荷载偏离轴线时会产生扭转。 | 3 | 结构力学
support | səˈpɔːrt | n. | 支座；支撑 | fixed support; pinned support | The pinned support allows rotation but no translation. | 铰支座允许转动但不允许平动。 | 1 | 结构力学
hinge | hɪndʒ | n. | 铰；铰接点 | plastic hinge; hinge joint | A hinge releases the bending moment at that point. | 铰在该点释放弯矩。 | 2 | 结构力学
reaction | riˈækʃn | n. | 反力 | support reaction; vertical reaction | We compute the reaction at each support from equilibrium. | 我们由平衡条件计算各支座反力。 | 2 | 结构力学
equilibrium | ˌiːkwɪˈlɪbriəm | n. | 平衡 | static equilibrium; neutral equilibrium | The structure must satisfy equilibrium under all load cases. | 结构在所有工况下都必须满足平衡。 | 2 | 结构力学
vibration | vaɪˈbreɪʃn | n. | 振动 | free vibration; forced vibration | Footfall can cause noticeable vibration in a light floor. | 人行脚步会使轻质楼板产生明显振动。 | 2 | 结构力学
fatigue | fəˈtiːɡ | n. | 疲劳 | fatigue failure; fatigue life | Repeated traffic loads lead to fatigue of the welded joint. | 反复的车流荷载会使焊接节点疲劳。 | 3 | 结构力学
yield | jiːld | v. | 屈服 | yield strength; yield point | The steel starts to yield when the stress reaches its limit. | 应力达到限值时钢材开始屈服。 | 2 | 结构力学
elastic | ɪˈlæstɪk | adj. | 弹性的 | elastic range; elastic modulus | The material returns to its original shape in the elastic range. | 材料在弹性范围内恢复原状。 | 1 | 结构力学
ductility | dʌkˈtɪləti | n. | 延性 | ductility ratio; high ductility | Good ductility lets the frame absorb seismic energy. | 良好的延性使框架能吸收地震能量。 | 3 | 结构力学
modulus | ˈmɑːdʒələs | n. | 模量 | elastic modulus; shear modulus | The elastic modulus of normal concrete is about thirty gigapascals. | 普通混凝土的弹性模量约为三十吉帕。 | 3 | 结构力学
slenderness | ˈslendərnəs | n. | 长细比 | slenderness ratio; member slenderness | A high slenderness ratio reduces the load capacity of a column. | 长细比过大降低柱的承载能力。 | 3 | 结构力学
seismic | ˈsaɪzmɪk | adj. | 地震的 | seismic design; seismic load | Seismic design governs the detailing in this region. | 在该地区抗震设计控制着构造细节。 | 2 | 结构力学
earthquake | ˈɜːrθkweɪk | n. | 地震 | earthquake resistance; strong earthquake | The building survived a strong earthquake without collapse. | 该建筑经受住了强震而未倒塌。 | 1 | 结构力学
drift | drɪft | n. | 层间位移 | story drift; lateral drift | The story drift must remain within the code limit. | 层间位移必须保持在规范限值以内。 | 3 | 结构力学
slab | slæb | n. | 板；楼板 | floor slab; roof slab | The slab spans between the beams on a regular grid. | 楼板在规则网格上的梁之间跨越。 | 1 | 结构力学
bracing | ˈbreɪsɪŋ | n. | 支撑体系 | diagonal bracing; cross bracing | Diagonal bracing carries the wind load to the ground. | 斜向支撑把风荷载传至地面。 | 2 | 结构力学
arch | ɑːrtʃ | n. | 拱 | arch bridge; masonry arch | An arch resists load mainly by compression. | 拱主要靠受压抵抗荷载。 | 1 | 结构力学
cable | ˈkeɪbl | n. | 索；缆 | suspension cable; stay cable | The cable carries the deck load in tension. | 索以受拉方式承担桥面荷载。 | 1 | 结构力学
strut | strʌt | n. | 压杆；支撑杆 | diagonal strut; compression strut | The strut resists compression in the braced bay. | 压杆在支撑跨内承受压力。 | 3 | 结构力学
tie | taɪ | n. | 拉杆；系杆 | tension tie; tie rod | The tie holds the two arches together against thrust. | 系杆把两拱拉结以抵抗推力。 | 2 | 结构力学
redundancy | rɪˈdʌndənsi | n. | 冗余度 | structural redundancy; redundancy factor | Redundancy gives the frame alternate paths after local failure. | 冗余度为框架在局部破坏后提供备用传力路径。 | 3 | 结构力学
restraint | rɪˈstreɪnt | n. | 约束 | lateral restraint; rotational restraint | The beam needs lateral restraint to prevent twisting. | 梁需要侧向约束以防止扭转。 | 2 | 结构力学
prestress | ˌpriːˈstres | n. | 预应力 | prestress force; prestressed concrete | Prestress keeps the concrete section in compression under service load. | 预应力使混凝土截面在使用荷载下保持受压。 | 3 | 结构力学
analysis | əˈnæləsɪs | n. | 分析 | structural analysis; frame analysis | A second-order analysis captures the effect of deformation. | 二阶分析能反映变形的影响。 | 2 | 结构力学
concrete | ˈkɑːnkriːt | n. | 混凝土 | reinforced concrete; mass concrete | The concrete reaches its design strength after twenty-eight days. | 混凝土在二十八天后达到设计强度。 | 1 | 建筑材料
cement | sɪˈment | n. | 水泥 | portland cement; cement paste | Cement reacts with water to form a hard matrix. | 水泥与水反应形成坚硬的基体。 | 1 | 建筑材料
aggregate | ˈæɡrɪɡət | n. | 骨料 | coarse aggregate; fine aggregate | The aggregate makes up most of the volume of concrete. | 骨料占混凝土体积的大部分。 | 2 | 建筑材料
mortar | ˈmɔːrtər | n. | 砂浆 | cement mortar; mortar joint | Mortar bonds the bricks into a solid wall. | 砂浆把砖砌成坚固的墙体。 | 2 | 建筑材料
grout | ɡraʊt | n. | 灌浆料 | cement grout; grout hole | Grout fills the gap between the base plate and the concrete. | 灌浆料填充底板与混凝土之间的空隙。 | 3 | 建筑材料
rebar | ˈriːbɑːr | n. | 钢筋 | deformed rebar; rebar cage | The rebar cage is tied before the formwork is closed. | 钢筋笼在合模前绑扎完成。 | 2 | 建筑材料
steel | stiːl | n. | 钢 | structural steel; stainless steel | Structural steel is strong in both tension and compression. | 结构钢抗拉和抗压都很强。 | 1 | 建筑材料
timber | ˈtɪmbər | n. | 木材 | timber frame; glued timber | Timber is a renewable material with good strength-to-weight ratio. | 木材是可再生材料，强度重量比良好。 | 1 | 建筑材料
plywood | ˈplaɪwʊd | n. | 胶合板 | plywood formwork; plywood sheet | Plywood sheets are used to line the concrete formwork. | 胶合板用于混凝土模板的面板。 | 2 | 建筑材料
masonry | ˈmeɪsənri | n. | 砌体 | masonry wall; masonry structure | Masonry walls carry load mainly in compression. | 砌体墙主要以受压方式承重。 | 2 | 建筑材料
brick | brɪk | n. | 砖 | clay brick; brick wall | Each brick is laid with a thin layer of mortar. | 每块砖用薄层砂浆砌筑。 | 1 | 建筑材料
admixture | ædˈmɪkstʃər | n. | 外加剂 | chemical admixture; retarder admixture | An admixture can delay the setting time in hot weather. | 在炎热天气中外加剂可延缓凝结时间。 | 3 | 建筑材料
curing | ˈkjʊrɪŋ | n. | 养护 | curing time; steam curing | Proper curing keeps the concrete moist while it hardens. | 适当的养护使混凝土在硬化过程中保持湿润。 | 2 | 建筑材料
slump | slʌmp | n. | 坍落度 | slump test; slump value | The slump test gives a quick check of workability. | 坍落度试验可快速检验和易性。 | 2 | 建筑材料
workability | ˌwɜːrkəˈbɪləti | n. | 和易性 | good workability; workability test | The mix was adjusted to improve workability at the pump. | 调整配合比以改善泵送时的和易性。 | 3 | 建筑材料
strength | streŋθ | n. | 强度 | compressive strength; tensile strength | The compressive strength is tested on cube specimens. | 抗压强度用立方体试件测试。 | 1 | 建筑材料
asphalt | ˈæsfɔːlt | n. | 沥青混合料 | asphalt pavement; hot mix asphalt | Asphalt pavement is laid with a paver and then rolled. | 沥青路面用摊铺机铺设后碾压。 | 2 | 建筑材料
insulation | ˌɪnsəˈleɪʃn | n. | 保温隔热层 | thermal insulation; acoustic insulation | Thermal insulation lowers the heating demand of the building. | 保温层降低建筑的采暖需求。 | 2 | 建筑材料
waterproofing | ˈwɔːtərpruːfɪŋ | n. | 防水 | membrane waterproofing; basement waterproofing | Waterproofing on the roof must extend up the parapet. | 屋面防水必须上翻至女儿墙。 | 2 | 建筑材料
corrosion | kəˈroʊʒn | n. | 腐蚀 | corrosion protection; chloride corrosion | Corrosion of the rebar weakens the whole section. | 钢筋腐蚀会削弱整个截面。 | 2 | 建筑材料
galvanized | ˈɡælvənaɪzd | adj. | 镀锌的 | galvanized steel; galvanized coating | Galvanized anchors resist rust in exposed conditions. | 镀锌锚件在露天条件下抗锈蚀。 | 3 | 建筑材料
weld | weld | n. | 焊缝；焊接 | fillet weld; butt weld | The weld was inspected with ultrasonic testing. | 焊缝用超声波检测。 | 2 | 建筑材料
rivet | ˈrɪvɪt | n. | 铆钉 | steel rivet; rivet joint | Rivets were common before welding replaced them. | 在焊接取代铆接之前铆钉很常见。 | 2 | 建筑材料
composite | kɑːmˈpɑːzɪt | adj. | 组合的；复合的 | composite beam; composite material | A composite beam combines a steel section with a concrete slab. | 组合梁把钢梁与混凝土板结合。 | 3 | 建筑材料
glass | ɡlæs | n. | 玻璃 | tempered glass; laminated glass | Laminated glass holds together when it breaks. | 夹层玻璃破碎时仍保持整体。 | 1 | 建筑材料
aluminum | əˈluːmɪnəm | n. | 铝 | aluminum alloy; aluminum profile | Aluminum profiles form the frame of the curtain wall. | 铝型材构成幕墙的框架。 | 1 | 建筑材料
alloy | ˈælɔɪ | n. | 合金 | steel alloy; alloy plate | The alloy was chosen for its resistance to salt water. | 选用该合金是因为它耐盐水。 | 2 | 建筑材料
fiber | ˈfaɪbər | n. | 纤维 | steel fiber; glass fiber | Steel fiber improves the toughness of the concrete. | 钢纤维提高混凝土的韧性。 | 2 | 建筑材料
sealant | ˈsiːlənt | n. | 密封胶 | silicone sealant; joint sealant | A flexible sealant absorbs movement at the joint. | 弹性密封胶吸收接缝处的变形。 | 3 | 建筑材料
coating | ˈkoʊtɪŋ | n. | 涂层 | protective coating; epoxy coating | The protective coating is renewed every ten years. | 防护涂层每十年更新一次。 | 2 | 建筑材料
gypsum | ˈdʒɪpsəm | n. | 石膏 | gypsum board; gypsum plaster | Gypsum board forms the face of the drywall partition. | 石膏板构成轻质隔墙的面层。 | 2 | 建筑材料
limestone | ˈlaɪmstoʊn | n. | 石灰岩 | crushed limestone; limestone quarry | Crushed limestone is used as a base course. | 碎石灰岩用作基层材料。 | 2 | 建筑材料
granite | ˈɡrænɪt | n. | 花岗岩 | granite slab; granite cladding | Polished granite is often used for floor finishes. | 抛光花岗岩常用于地面饰面。 | 2 | 建筑材料
quartz | kwɔːrts | n. | 石英 | quartz sand; quartz powder | Quartz sand is used as a fine aggregate in some mixes. | 石英砂在某些配合比中用作细骨料。 | 3 | 建筑材料
polymer | ˈpɑːlɪmər | n. | 聚合物 | polymer membrane; polymer concrete | A polymer membrane is applied to the bridge deck. | 桥面涂铺聚合物防水膜。 | 2 | 建筑材料
shrinkage | ˈʃrɪŋkɪdʒ | n. | 收缩 | drying shrinkage; shrinkage crack | Drying shrinkage causes fine cracks in the slab. | 干缩使板面产生细裂缝。 | 3 | 建筑材料
creep | kriːp | n. | 徐变 | creep deformation; creep coefficient | Creep increases the long-term deflection of concrete beams. | 徐变增大混凝土梁的长期挠度。 | 3 | 建筑材料
porosity | pɔːˈrɑːsəti | n. | 孔隙率 | porosity ratio; low porosity | Low porosity makes the concrete more durable. | 低孔隙率使混凝土更耐久。 | 3 | 建筑材料
durability | ˌdʊrəˈbɪləti | n. | 耐久性 | durability design; long-term durability | Durability depends on the cover thickness over the rebar. | 耐久性取决于钢筋保护层厚度。 | 2 | 建筑材料
permeability | ˌpɜːrmiəˈbɪləti | n. | 渗透性 | low permeability; permeability test | Low permeability protects the concrete from chloride ingress. | 低渗透性保护混凝土免受氯离子侵入。 | 3 | 建筑材料
excavation | ˌekskəˈveɪʃn | n. | 开挖 | deep excavation; open excavation | The excavation was braced to protect the neighboring wall. | 开挖采用支撑以保护邻近墙体。 | 2 | 施工工艺
formwork | ˈfɔːrmwɜːrk | n. | 模板 | timber formwork; formwork system | The formwork is stripped after the concrete gains enough strength. | 混凝土达到足够强度后拆除模板。 | 2 | 施工工艺
scaffolding | ˈskæfəldɪŋ | n. | 脚手架 | scaffolding system; scaffolding collapse | Scaffolding must be tied to the building at intervals. | 脚手架必须按间距与建筑拉结。 | 2 | 施工工艺
crane | kreɪn | n. | 起重机；塔吊 | tower crane; mobile crane | The tower crane lifts the steel beams to the top floor. | 塔吊把钢梁吊到顶层。 | 1 | 施工工艺
hoist | hɔɪst | n. | 卷扬机；提升机 | material hoist; chain hoist | A material hoist carries the tiles to the upper floors. | 物料提升机把瓷砖运到上层。 | 3 | 施工工艺
pour | pɔːr | v. | 浇筑 | pour concrete; concrete pour | Workers pour the slab in one continuous operation. | 工人连续一次浇筑完成该楼板。 | 2 | 施工工艺
placement | ˈpleɪsmənt | n. | 浇筑铺设；就位 | concrete placement; placement rate | Careful placement avoids segregation of the mix. | 仔细浇筑可避免混合料离析。 | 3 | 施工工艺
compaction | kəmˈpækʃn | n. | 压实 | soil compaction; compaction test | Compaction increases the density of the fill. | 压实提高填土的密实度。 | 2 | 施工工艺
vibrator | ˈvaɪbreɪtər | n. | 振捣器 | concrete vibrator; poker vibrator | The vibrator removes air pockets from the fresh concrete. | 振捣器排除新拌混凝土中的气泡。 | 2 | 施工工艺
precast | ˌpriːˈkæst | adj. | 预制的 | precast concrete; precast element | Precast elements are lifted into place by crane. | 预制构件由起重机吊装就位。 | 2 | 施工工艺
prefabrication | ˌpriːˌfæbrɪˈkeɪʃn | n. | 预制装配 | prefabrication plant; modular prefabrication | Prefabrication reduces site labor and construction time. | 预制装配减少现场人工和施工时间。 | 3 | 施工工艺
assembly | əˈsembli | n. | 组装；装配 | steel assembly; assembly line | The assembly of the frame took two weeks. | 框架组装用了两周。 | 2 | 施工工艺
lifting | ˈlɪftɪŋ | n. | 吊装 | lifting plan; heavy lifting | A detailed lifting plan is required for the roof trusses. | 屋架吊装需要详细的吊装方案。 | 2 | 施工工艺
survey | ˈsɜːrveɪ | n. | 测量 | site survey; survey control | A site survey establishes the reference points. | 现场测量建立基准点。 | 2 | 施工工艺
benchmark | ˈbentʃmɑːrk | n. | 水准点；基准点 | survey benchmark; benchmark elevation | The benchmark elevation is marked on a stable wall. | 水准点高程标在稳固的墙上。 | 3 | 施工工艺
leveling | ˈlevəlɪŋ | n. | 抄平；水准测量 | leveling instrument; ground leveling | Leveling before the pour ensures a flat surface. | 浇筑前抄平确保表面平整。 | 2 | 施工工艺
tolerance | ˈtɑːlərəns | n. | 公差；允许偏差 | construction tolerance; dimensional tolerance | The column was set within a tolerance of five millimeters. | 柱的安装偏差控制在五毫米以内。 | 3 | 施工工艺
joint | dʒɔɪnt | n. | 接缝；节点 | expansion joint; construction joint | The construction joint is left where the pour stops. | 施工缝留在浇筑中断处。 | 1 | 施工工艺
finishing | ˈfɪnɪʃɪŋ | n. | 收尾；饰面 | surface finishing; floor finishing | Surface finishing begins after the slab has cured. | 楼板养护后开始表面处理。 | 2 | 施工工艺
plaster | ˈplæstər | n. | 抹灰 | plaster coat; plastering work | The plaster hides the roughness of the block wall. | 抹灰遮盖砌块墙的粗糙。 | 2 | 施工工艺
screed | skriːd | n. | 找平层 | floor screed; sand cement screed | A screed provides a level base for the floor finish. | 找平层为地面饰面提供平整基层。 | 3 | 施工工艺
demolish | dɪˈmɑːlɪʃ | v. | 拆除 | demolish a building; partial demolish | The old warehouse was demolished to clear the site. | 旧仓库被拆除以腾出场地。 | 2 | 施工工艺
backfill | ˈbækfɪl | n. | 回填 | backfill material; backfill compaction | Backfill around the foundation is compacted in layers. | 基础周围的回填土分层压实。 | 2 | 施工工艺
dewatering | diˈwɔːtərɪŋ | n. | 降水；排水 | dewatering system; deep well dewatering | Dewatering keeps the excavation dry during construction. | 降水使基坑在施工期间保持干燥。 | 3 | 施工工艺
site | saɪt | n. | 现场；工地 | construction site; site office | All visitors must wear helmets on site. | 所有来访者进入现场必须戴安全帽。 | 1 | 施工工艺
helmet | ˈhelmɪt | n. | 安全帽 | safety helmet; hard helmet | A hard helmet protects the head from falling objects. | 安全帽保护头部免受落物伤害。 | 1 | 施工工艺
harness | ˈhɑːrnəs | n. | 安全带；安全背带 | safety harness; fall harness | Workers at height must wear a full body harness. | 高处作业人员必须佩戴全身式安全带。 | 2 | 施工工艺
trowel | ˈtraʊəl | n. | 抹子；镘刀 | steel trowel; plaster trowel | The mason smooths the surface with a steel trowel. | 泥瓦工用钢抹子把表面抹平。 | 3 | 施工工艺
mixture | ˈmɪkstʃər | n. | 混合料；配合比 | concrete mixture; mixture design | The mixture design balances strength, cost, and workability. | 配合比设计在强度、成本与和易性间取得平衡。 | 2 | 施工工艺
batching | ˈbætʃɪŋ | n. | 配料；拌合 | batching plant; batching accuracy | The batching plant weighs each ingredient by computer. | 拌合站用计算机计量每种材料。 | 3 | 施工工艺
mixer | ˈmɪksər | n. | 搅拌机 | concrete mixer; drum mixer | The mixer turns the drum while the truck drives. | 搅拌车行驶时滚筒持续转动。 | 2 | 施工工艺
pump | pʌmp | n. | 泵 | concrete pump; pump truck | The concrete pump lifts the mix to the tenth floor. | 混凝土泵把混合料送至十层。 | 1 | 施工工艺
conveyor | kənˈveɪər | n. | 输送机 | belt conveyor; conveyor system | A belt conveyor moves the spoil away from the pit. | 皮带输送机把弃土运离基坑。 | 3 | 施工工艺
spoil | spɔɪl | n. | 弃土；开挖土方 | spoil heap; spoil removal | The spoil is loaded into trucks for disposal. | 弃土装车外运处置。 | 3 | 施工工艺
temporary | ˈtempəreri | adj. | 临时的 | temporary works; temporary support | Temporary works carry the load until the structure is complete. | 临时结构在主体完成前承担荷载。 | 2 | 施工工艺
shoring | ˈʃɔːrɪŋ | n. | 支撑；临时支顶 | shoring system; trench shoring | Trench shoring prevents the sides from collapsing. | 沟槽支撑防止侧壁坍塌。 | 3 | 施工工艺
caisson | ˈkeɪsən | n. | 沉箱 | caisson foundation; pneumatic caisson | The caisson was sunk to the bedrock. | 沉箱下沉到基岩。 | 3 | 施工工艺
sleeve | sliːv | n. | 套管；预埋套管 | pipe sleeve; sleeve joint | A sleeve is cast into the wall for the drain pipe. | 墙内预埋套管用于排水管。 | 3 | 施工工艺
embed | ɪmˈbed | v. | 预埋；嵌入 | embed plate; embedded part | Anchor plates are embedded in the concrete edge. | 锚板预埋在混凝土边缘。 | 3 | 施工工艺
inspection | ɪnˈspekʃn | n. | 检查；验收 | site inspection; quality inspection | The inspector checks the rebar spacing before the pour. | 浇筑前检查员核对钢筋间距。 | 2 | 施工工艺
foundation | faʊnˈdeɪʃn | n. | 基础 | shallow foundation; deep foundation | The foundation rests on a firm layer of gravel. | 基础坐落在坚实的砾石层上。 | 1 | 地基基础
footing | ˈfʊtɪŋ | n. | 基脚；独立基础 | spread footing; strip footing | The spread footing distributes the column load over a wide area. | 独立基础把柱荷载分散到较大面积。 | 2 | 地基基础
pile | paɪl | n. | 桩 | bored pile; driven pile | The pile transfers the load to a deeper stratum. | 桩把荷载传递到更深的土层。 | 1 | 地基基础
cap | kæp | n. | 承台；桩帽 | pile cap; cap beam | The pile cap ties the heads of the piles together. | 承台把各桩桩头连接成整体。 | 3 | 地基基础
bored | bɔːrd | adj. | 钻孔的 | bored pile; bored tunnel | A bored pile is drilled and filled with concrete on site. | 钻孔灌注桩现场成孔后灌注混凝土。 | 3 | 地基基础
drive | draɪv | v. | 打入；驱动 | drive a pile; pile driving | The hammer drives the pile into the soft clay. | 锤击把桩打入软黏土。 | 2 | 地基基础
retaining | rɪˈteɪnɪŋ | adj. | 挡土的 | retaining wall; retaining structure | The retaining wall holds back the higher ground. | 挡土墙挡住较高的地面。 | 2 | 地基基础
pressure | ˈpreʃər | n. | 压力；土压力 | earth pressure; pore pressure | Earth pressure on the wall increases with depth. | 墙上土压力随深度增加。 | 1 | 地基基础
capacity | kəˈpæsəti | n. | 承载力；容量 | bearing capacity; load capacity | The bearing capacity of the soil was confirmed by tests. | 土体承载力经试验确认。 | 2 | 地基基础
settlement | ˈsetlmənt | n. | 沉降 | differential settlement; total settlement | Differential settlement cracked the brick facade. | 差异沉降使砖砌立面开裂。 | 2 | 地基基础
consolidation | kənˌsɑːlɪˈdeɪʃn | n. | 固结 | consolidation test; primary consolidation | Consolidation of the clay continues for years. | 黏土的固结会持续多年。 | 3 | 地基基础
groundwater | ˈɡraʊndwɔːtər | n. | 地下水 | groundwater level; groundwater flow | The groundwater level rose after the rainy season. | 雨季过后地下水位上升。 | 2 | 地基基础
wellpoint | ˈwelpɔɪnt | n. | 井点 | wellpoint system; wellpoint dewatering | A wellpoint system lowers the water table around the pit. | 井点系统降低基坑周围的地下水位。 | 3 | 地基基础
grouting | ˈɡraʊtɪŋ | n. | 注浆 | cement grouting; grouting pressure | Grouting fills voids behind the tunnel lining. | 注浆填充隧道衬砌背后的空隙。 | 3 | 地基基础
soil | sɔɪl | n. | 土；土壤 | soil layer; soil investigation | Soil investigation determines the strata below the site. | 岩土勘察确定场地下的土层。 | 1 | 地基基础
clay | kleɪ | n. | 黏土 | soft clay; clay layer | Soft clay has low strength and high compressibility. | 软黏土强度低、压缩性高。 | 2 | 地基基础
silt | sɪlt | n. | 粉土；淤泥 | silt layer; sandy silt | Silt is easily eroded by flowing water. | 粉土易被流水冲刷。 | 3 | 地基基础
gravel | ˈɡrævl | n. | 砾石 | gravel layer; sand and gravel | A gravel layer provides good drainage and bearing. | 砾石层排水好、承载力高。 | 2 | 地基基础
bedrock | ˈbedrɑːk | n. | 基岩 | bedrock level; reach bedrock | The piles are founded on bedrock at thirty meters. | 桩端支承在三十米深处的基岩上。 | 2 | 地基基础
slope | sloʊp | n. | 边坡；坡度 | slope stability; cut slope | The slope was graded to prevent erosion. | 边坡经修整以防冲刷。 | 1 | 地基基础
landslide | ˈlændslaɪd | n. | 滑坡 | landslide risk; landslide deposit | Heavy rain triggered a landslide above the road. | 暴雨引发道路上方的滑坡。 | 2 | 地基基础
embankment | ɪmˈbæŋkmənt | n. | 路堤；填方 | road embankment; embankment fill | The embankment was built in thin compacted layers. | 路堤以薄层压实填筑。 | 3 | 地基基础
geotextile | ˌdʒiːoʊˈtekstaɪl | n. | 土工布 | geotextile layer; geotextile reinforcement | A geotextile separates the fill from the soft subsoil. | 土工布把填土与软基隔开。 | 3 | 地基基础
borehole | ˈbɔːrhoʊl | n. | 钻孔；钻孔取样 | borehole log; borehole sample | The borehole log records each soil layer. | 钻孔柱状图记录每一土层。 | 3 | 地基基础
penetration | ˌpenəˈtreɪʃn | n. | 贯入；贯入度 | standard penetration test; cone penetration | The standard penetration test gives the soil resistance. | 标准贯入试验给出土的阻力。 | 3 | 地基基础
stratum | ˈstreɪtəm | n. | 地层 | soil stratum; rock stratum | The pile passes through a soft stratum near the surface. | 桩穿过近地表的软弱地层。 | 3 | 地基基础
trench | trentʃ | n. | 沟槽 | trench excavation; pipe trench | The trench for the sewer is two meters deep. | 污水管沟槽深两米。 | 2 | 地基基础
pit | pɪt | n. | 基坑 | foundation pit; pit wall | The foundation pit is supported by a diaphragm wall. | 基坑由地下连续墙支护。 | 2 | 地基基础
diaphragm | ˈdaɪəfræm | n. | 隔板；连续墙 | diaphragm wall; rigid diaphragm | The diaphragm wall also acts as the permanent basement wall. | 地下连续墙同时作为永久地下室外墙。 | 3 | 地基基础
underpinning | ˈʌndərpɪnɪŋ | n. | 托换基础 | underpinning work; underpinning pile | Underpinning strengthened the foundation of the old church. | 托换加固了老教堂的基础。 | 3 | 地基基础
erosion | ɪˈroʊʒn | n. | 侵蚀；冲刷 | soil erosion; scour erosion | Erosion at the pier base exposed the pile cap. | 桥墩基部的冲刷使承台外露。 | 2 | 地基基础
density | ˈdensəti | n. | 密实度；密度 | dry density; relative density | The field density is checked with a sand cone test. | 现场密度用灌砂法检验。 | 2 | 地基基础
moisture | ˈmɔɪstʃər | n. | 含水率；水分 | moisture content; moisture migration | Moisture content affects the compaction of the fill. | 含水率影响填土的压实效果。 | 2 | 地基基础
seepage | ˈsiːpɪdʒ | n. | 渗流 | seepage flow; seepage control | Seepage under the dam must be controlled. | 坝下渗流必须加以控制。 | 3 | 地基基础
liquefaction | ˌlɪkwɪˈfækʃn | n. | 液化 | soil liquefaction; liquefaction resistance | Liquefaction can occur in loose saturated sand during an earthquake. | 地震时松散饱和砂土可能发生液化。 | 3 | 地基基础
scour | ˈskaʊər | n. | 冲刷 | scour depth; local scour | Scour around the pier threatens the bridge foundation. | 桥墩周围冲刷威胁桥梁基础。 | 3 | 地基基础
subsoil | ˈsʌbsɔɪl | n. | 底土；地基土 | subsoil condition; subsoil layer | The subsoil report guided the choice of foundation type. | 地基土报告指导基础类型的选择。 | 3 | 地基基础
fill | fɪl | n. | 填土 | engineered fill; fill material | Engineered fill is placed in layers and compacted. | 人工填土分层铺筑并压实。 | 2 | 地基基础
grading | ˈɡreɪdɪŋ | n. | 级配；场地平整 | soil grading; site grading | Site grading shapes the ground before construction starts. | 场地平整在开工前塑造地形。 | 2 | 地基基础
anchor | ˈæŋkər | n. | 锚杆；锚固件 | ground anchor; anchor bolt | Ground anchors hold the retaining wall against the soil. | 土层锚杆使挡土墙抵抗土压力。 | 2 | 地基基础
bridge | brɪdʒ | n. | 桥 | highway bridge; arch bridge | The bridge crosses the river at its narrowest point. | 该桥在河道最窄处跨越。 | 1 | 桥梁隧道
pier | pɪr | n. | 桥墩 | bridge pier; pier shaft | Each pier rests on a group of bored piles. | 每个桥墩坐落在一组钻孔桩上。 | 2 | 桥梁隧道
abutment | əˈbʌtmənt | n. | 桥台 | bridge abutment; abutment wall | The abutment supports the end of the deck and retains the fill. | 桥台支承桥面端部并挡土。 | 3 | 桥梁隧道
girder | ˈɡɜːrdər | n. | 主梁 | box girder; steel girder | The box girder carries the deck between the piers. | 箱梁在两墩之间支承桥面。 | 2 | 桥梁隧道
deck | dek | n. | 桥面；楼面 | bridge deck; deck slab | The deck is waterproofed before the asphalt is laid. | 铺沥青前先对桥面做防水。 | 1 | 桥梁隧道
suspension | səˈspenʃn | n. | 悬索；悬挂 | suspension bridge; suspension cable | The suspension bridge spans the wide estuary. | 悬索桥跨越宽阔的河口。 | 2 | 桥梁隧道
cable-stayed | ˈkeɪbl steɪd | adj. | 斜拉的 | cable-stayed bridge; cable-stayed structure | A cable-stayed bridge uses fans of stays from each tower. | 斜拉桥从每个塔上呈扇形布置拉索。 | 3 | 桥梁隧道
hanger | ˈhæŋər | n. | 吊杆 | bridge hanger; hanger cable | The hanger connects the main cable to the deck. | 吊杆把主缆与桥面连接。 | 3 | 桥梁隧道
tower | ˈtaʊər | n. | 塔；桥塔 | bridge tower; tower leg | The cable stays anchor into the top of the tower. | 斜拉索锚固在塔顶。 | 2 | 桥梁隧道
expansion | ɪkˈspænʃn | n. | 伸缩 | expansion joint; thermal expansion | The expansion joint lets the deck move with temperature. | 伸缩缝允许桥面随温度伸缩。 | 3 | 桥梁隧道
bearing | ˈberɪŋ | n. | 支座；轴承 | bridge bearing; elastomeric bearing | The bearing allows small rotations of the girder end. | 支座允许梁端微小转动。 | 2 | 桥梁隧道
railing | ˈreɪlɪŋ | n. | 栏杆 | bridge railing; guard railing | The railing is designed for a specified impact load. | 栏杆按规定的撞击荷载设计。 | 2 | 桥梁隧道
tunnel | ˈtʌnl | n. | 隧道 | road tunnel; tunnel lining | The tunnel passes through fractured rock. | 隧道穿过破碎岩层。 | 1 | 桥梁隧道
shield | ʃiːld | n. | 盾构 | shield tunneling; shield machine | The shield supports the ground while the tunnel advances. | 盾构在隧道推进时支撑地层。 | 3 | 桥梁隧道
boring | ˈbɔːrɪŋ | n. | 掘进；钻孔 | tunnel boring machine; boring rate | The tunnel boring machine cuts through the chalk. | 隧道掘进机切削白垩层。 | 3 | 桥梁隧道
lining | ˈlaɪnɪŋ | n. | 衬砌 | tunnel lining; concrete lining | The lining is installed behind the shield as it moves. | 盾构推进时在其后方安装衬砌。 | 3 | 桥梁隧道
invert | ˈɪnvɜːrt | n. | 仰拱 | tunnel invert; invert slab | Water collects in the invert of the tunnel. | 水积聚在隧道的仰拱处。 | 3 | 桥梁隧道
crown | kraʊn | n. | 拱顶；顶部 | tunnel crown; crown settlement | The crown of the tunnel lies ten meters below the road. | 隧道拱顶位于道路下方十米。 | 2 | 桥梁隧道
portal | ˈpɔːrtl | n. | 洞门；隧道口 | tunnel portal; portal frame | The tunnel portal is stabilized with a concrete slab. | 隧道洞门用混凝土板加固。 | 3 | 桥梁隧道
ventilation | ˌventɪˈleɪʃn | n. | 通风 | tunnel ventilation; ventilation shaft | Tunnel ventilation keeps the air clean for drivers. | 隧道通风为驾驶者保持空气清洁。 | 2 | 桥梁隧道
shotcrete | ˈʃɑːtkriːt | n. | 喷射混凝土 | shotcrete layer; wet shotcrete | Shotcrete is sprayed onto the rock right after excavation. | 开挖后立即向岩面喷射混凝土。 | 3 | 桥梁隧道
cavern | ˈkævərn | n. | 洞室；溶洞 | rock cavern; underground cavern | The underground cavern houses the turbines. | 地下洞室容纳水轮机。 | 3 | 桥梁隧道
muck | mʌk | n. | 渣土 | muck removal; muck pit | The muck is removed by rail cars. | 渣土用轨道车运出。 | 3 | 桥梁隧道
overpass | ˈoʊvərpæs | n. | 高架桥；上跨桥 | highway overpass; pedestrian overpass | The overpass carries traffic above the intersection. | 高架桥使车流跨越路口。 | 2 | 桥梁隧道
viaduct | ˈvaɪədʌkt | n. | 高架桥 | railway viaduct; viaduct pier | The viaduct crosses the valley on tall piers. | 高架桥以高墩跨越山谷。 | 3 | 桥梁隧道
culvert | ˈkʌlvərt | n. | 涵洞 | box culvert; pipe culvert | A culvert carries the stream under the embankment. | 涵洞使溪流从路堤下通过。 | 3 | 桥梁隧道
skew | skjuː | adj. | 斜交的 | skew bridge; skew angle | A skew bridge crosses the road at an angle. | 斜交桥以一定角度跨越道路。 | 3 | 桥梁隧道
clearance | ˈklɪrəns | n. | 净空；间隙 | vertical clearance; clearance height | The bridge provides a clearance of five meters above the road. | 该桥在道路上方的净空为五米。 | 2 | 桥梁隧道
alignment | əˈlaɪnmənt | n. | 线形；定线 | road alignment; horizontal alignment | The horizontal alignment was adjusted to avoid the village. | 调整平面线形以避开村庄。 | 3 | 桥梁隧道
rock | rɑːk | n. | 岩石 | rock mass; fractured rock | The rock mass is classified before the support is chosen. | 选择支护前先对岩体分级。 | 1 | 桥梁隧道
bolt | boʊlt | n. | 螺栓；锚杆 | rock bolt; anchor bolt | A rock bolt pins the loose blocks to the stable rock. | 锚杆把松动岩块固定在稳定岩体上。 | 1 | 桥梁隧道
convergence | kənˈvɜːrdʒəns | n. | 收敛；变形收敛 | tunnel convergence; convergence measurement | Convergence measurements show how the tunnel deforms. | 收敛量测显示隧道的变形情况。 | 3 | 桥梁隧道
slurry | ˈslɜːri | n. | 泥浆 | slurry wall; bentonite slurry | Bentonite slurry supports the trench during drilling. | 膨润土泥浆在成槽时支护槽壁。 | 3 | 桥梁隧道
segment | ˈseɡmənt | n. | 管片；节段 | tunnel segment; precast segment | Each precast segment is bolted to the previous ring. | 每块预制管片与前一环螺栓连接。 | 3 | 桥梁隧道
jack | dʒæk | n. | 千斤顶 | hydraulic jack; jacking force | Hydraulic jacks push the shield forward. | 液压千斤顶推动盾构前进。 | 2 | 桥梁隧道
launch | lɔːntʃ | v. | 架设；始发 | launch a girder; launch the shield | The launching girder places the deck segments one by one. | 架桥机逐段安装桥面板。 | 3 | 桥梁隧道
pylon | ˈpaɪlɑːn | n. | 桥塔；塔柱 | bridge pylon; pylon foundation | The pylon rises eighty meters above the water. | 桥塔高出水面八十米。 | 3 | 桥梁隧道
anchorage | ˈæŋkərɪdʒ | n. | 锚碇 | cable anchorage; anchorage block | The main cable is fixed in a massive anchorage. | 主缆固定在巨大的锚碇中。 | 3 | 桥梁隧道
pavement | ˈpeɪvmənt | n. | 路面 | flexible pavement; pavement structure | The pavement consists of a surface course and a base. | 路面由面层和基层组成。 | 2 | 桥梁隧道
waterproof | ˈwɔːtərpruːf | adj. | 防水的 | waterproof membrane; waterproof layer | A waterproof membrane lines the roof of the tunnel. | 防水膜衬在隧道顶部。 | 2 | 桥梁隧道
wall | wɔːl | n. | 墙 | load-bearing wall; curtain wall | The load-bearing wall carries the floor above. | 承重墙支承上层楼板。 | 1 | 建筑构造
floor | flɔːr | n. | 楼面；楼层 | ground floor; floor slab | The floor slab is supported by beams on a grid. | 楼板由网格上的梁支承。 | 1 | 建筑构造
roof | ruːf | n. | 屋面；屋顶 | flat roof; pitched roof | The flat roof has a slight slope for drainage. | 平屋面设有微坡以排水。 | 1 | 建筑构造
ceiling | ˈsiːlɪŋ | n. | 顶棚；吊顶 | suspended ceiling; ceiling height | The suspended ceiling hides the ducts above. | 吊顶遮住上方的管道。 | 2 | 建筑构造
partition | pɑːrˈtɪʃn | n. | 隔墙；隔断 | partition wall; glass partition | The partition is light and can be moved later. | 隔墙轻质，日后可移动。 | 2 | 建筑构造
facade | fəˈsɑːd | n. | 立面；外立面 | building facade; glass facade | The south facade is shaded by deep fins. | 南立面用深挑的遮阳板遮挡。 | 2 | 建筑构造
curtain | ˈkɜːrtn | n. | 幕；帘 | curtain wall; curtain track | The curtain wall is fixed to the slab edge. | 幕墙固定在楼板边缘。 | 2 | 建筑构造
window | ˈwɪndoʊ | n. | 窗 | sliding window; window frame | The window frame is sealed against air leakage. | 窗框密封以防漏风。 | 1 | 建筑构造
door | dɔːr | n. | 门 | fire door; sliding door | The fire door closes automatically when the alarm sounds. | 火警响起时防火门自动关闭。 | 1 | 建筑构造
stair | ster | n. | 楼梯 | stair flight; stair well | The stair connects the floors along a fire escape route. | 楼梯沿疏散路线连接各层。 | 1 | 建筑构造
ramp | ræmp | n. | 坡道 | access ramp; wheelchair ramp | A gentle ramp gives step-free access to the lobby. | 缓坡道使大厅实现无障碍进入。 | 2 | 建筑构造
elevator | ˈelɪveɪtər | n. | 电梯 | passenger elevator; elevator shaft | The elevator shaft is cast with the core walls. | 电梯井与核心筒墙一同浇筑。 | 1 | 建筑构造
corridor | ˈkɔːrɪdɔːr | n. | 走廊 | access corridor; corridor width | The corridor must stay clear as an escape route. | 走廊须保持畅通作为疏散通道。 | 2 | 建筑构造
balcony | ˈbælkəni | n. | 阳台 | balcony slab; recessed balcony | The balcony slab is cantilevered from the floor. | 阳台板从楼面悬挑。 | 2 | 建筑构造
parapet | ˈpærəpɪt | n. | 女儿墙 | roof parapet; parapet wall | The parapet is at least one meter high for safety. | 女儿墙至少一米高以确保安全。 | 3 | 建筑构造
cladding | ˈklædɪŋ | n. | 外挂板；围护面层 | metal cladding; facade cladding | The metal cladding is fixed with concealed brackets. | 金属外挂板用隐藏支架固定。 | 3 | 建筑构造
cavity | ˈkævəti | n. | 空腔；空鼓 | cavity wall; cavity insulation | A cavity wall improves both insulation and rain resistance. | 空腔墙同时改善保温与防雨。 | 3 | 建筑构造
lintel | ˈlɪntl | n. | 过梁 | door lintel; steel lintel | A lintel carries the masonry above the opening. | 过梁支承洞口上方的砌体。 | 3 | 建筑构造
threshold | ˈθreʃhoʊld | n. | 门槛；阈值 | door threshold; threshold level | The threshold is raised to stop water entering. | 门槛抬高以阻止水进入。 | 2 | 建筑构造
atrium | ˈeɪtriəm | n. | 中庭 | glazed atrium; atrium space | The glazed atrium brings daylight into the plan. | 玻璃中庭把日光引入平面深处。 | 3 | 建筑构造
basement | ˈbeɪsmənt | n. | 地下室 | basement level; basement wall | The basement is kept dry by a drained cavity. | 地下室通过排水空腔保持干燥。 | 2 | 建筑构造
skylight | ˈskaɪlaɪt | n. | 天窗 | roof skylight; skylight glazing | The skylight supplies daylight to the top floor. | 天窗为顶层提供日光。 | 3 | 建筑构造
handrail | ˈhændreɪl | n. | 扶手 | stair handrail; handrail height | The handrail is fixed at one meter above the step. | 扶手固定在踏步上方一米处。 | 2 | 建筑构造
tread | tred | n. | 踏步板；踏面 | stair tread; tread depth | The tread depth must suit the riser height. | 踏面深度须与踢面高度相适应。 | 3 | 建筑构造
riser | ˈraɪzər | n. | 踢面；立管 | stair riser; riser pipe | The riser height is limited for comfort. | 踢面高度为舒适而受到限制。 | 3 | 建筑构造
enclosure | ɪnˈkloʊʒər | n. | 围护；封闭空间 | building enclosure; enclosure wall | The building enclosure controls heat loss and air leakage. | 建筑围护控制热损失与漏风。 | 3 | 建筑构造
vapor | ˈveɪpər | n. | 蒸汽 | vapor barrier; water vapor | A vapor barrier stops moisture from entering the insulation. | 隔汽层阻止水分进入保温层。 | 3 | 建筑构造
flashing | ˈflæʃɪŋ | n. | 泛水；防雨板 | roof flashing; metal flashing | Flashing directs rainwater away from the joint. | 泛水把雨水引离接缝。 | 3 | 建筑构造
gutter | ˈɡʌtər | n. | 天沟；檐沟 | roof gutter; gutter outlet | The gutter collects rainwater from the roof. | 檐沟收集屋面雨水。 | 2 | 建筑构造
downpipe | ˈdaʊnpaɪp | n. | 落水管 | rainwater downpipe; downpipe outlet | The downpipe carries rainwater to the drain. | 落水管把雨水排至排水管。 | 3 | 建筑构造
awning | ˈɔːnɪŋ | n. | 雨篷 | entrance awning; fabric awning | The entrance awning shelters visitors from the rain. | 入口雨篷为来访者遮雨。 | 3 | 建筑构造
phase | feɪz | n. | 阶段；分期 | construction phase; design phase | The project is built in two phases. | 该项目分两期建设。 | 1 | 建筑构造
storey | ˈstɔːri | n. | 层；楼层 | upper storey; storey height | The storey height is three meters on the office floors. | 办公楼层高为三米。 | 2 | 建筑构造
finish | ˈfɪnɪʃ | n. | 饰面；装修 | floor finish; wall finish | The wall finish is a washable paint. | 墙面饰面采用可擦洗涂料。 | 2 | 建筑构造
tile | taɪl | n. | 瓷砖；面砖 | ceramic tile; tile adhesive | The tiles are laid on a thin bed of adhesive. | 瓷砖铺在薄层粘结剂上。 | 1 | 建筑构造
paint | peɪnt | n. | 涂料；油漆 | latex paint; paint finish | Two coats of paint are applied to the plaster. | 抹灰面涂刷两道涂料。 | 1 | 建筑构造
acoustic | əˈkuːstɪk | adj. | 声学的；隔声的 | acoustic panel; acoustic insulation | Acoustic panels reduce echo in the hall. | 吸声板减少大厅内的回声。 | 3 | 建筑构造
accessibility | əkˌsesəˈbɪləti | n. | 无障碍；可达性 | accessibility ramp; accessibility standard | Accessibility requires a step-free route to the entrance. | 无障碍要求入口有无台阶通道。 | 3 | 建筑构造
daylight | ˈdeɪlaɪt | n. | 天然采光；日光 | daylight factor; natural daylight | Daylight reaches six meters into the open plan. | 自然光可深入开敞平面六米。 | 2 | 建筑构造
orientation | ˌɔːriənˈteɪʃn | n. | 朝向 | building orientation; site orientation | The orientation of the building reduces summer heat gain. | 建筑朝向减少夏季得热。 | 3 | 建筑构造
plumbing | ˈplʌmɪŋ | n. | 给排水管道系统 | plumbing system; plumbing code | The plumbing is installed before the ceilings are closed. | 给排水管道在封顶棚前安装。 | 2 | 给排水
pipe | paɪp | n. | 管道 | water pipe; drain pipe | The pipe is insulated where it crosses the cold zone. | 管道经过低温区处做保温。 | 1 | 给排水
valve | vælv | n. | 阀门 | gate valve; check valve | Close the valve before you open the pump casing. | 打开泵壳前先关闭阀门。 | 1 | 给排水
reservoir | ˈrezərvwɑːr | n. | 蓄水池；水库 | water reservoir; storage reservoir | The reservoir stores water for twelve hours of demand. | 蓄水池储存十二小时用水量。 | 3 | 给排水
tank | tæŋk | n. | 水箱；贮罐 | water tank; septic tank | The water tank sits on the roof with a float valve. | 屋顶水箱配有浮球阀。 | 1 | 给排水
drainage | ˈdreɪnɪdʒ | n. | 排水 | storm drainage; drainage system | Surface drainage carries rainwater to the municipal sewer. | 地表排水把雨水送至市政污水管。 | 2 | 给排水
sewage | ˈsuːɪdʒ | n. | 污水；污水系统 | sewage treatment; sewage pipe | Sewage is pumped to the treatment plant. | 污水被泵送至处理厂。 | 2 | 给排水
wastewater | ˈweɪstwɔːtər | n. | 废水 | wastewater treatment; wastewater discharge | Wastewater is treated before it is discharged. | 废水经处理后才排放。 | 2 | 给排水
stormwater | ˈstɔːrmwɔːtər | n. | 雨水 | stormwater runoff; stormwater drain | Stormwater is collected in a separate pipe network. | 雨水由单独的管网收集。 | 2 | 给排水
manhole | ˈmænhoʊl | n. | 检查井 | manhole cover; manhole chamber | The manhole gives access for cleaning the sewer. | 检查井便于清理污水管。 | 3 | 给排水
sewer | ˈsuːər | n. | 下水道；污水管 | combined sewer; sewer line | The sewer runs under the street at a slight slope. | 污水管以微坡敷设在街道下。 | 2 | 给排水
septic | ˈseptɪk | adj. | 化粪的 | septic tank; septic system | A septic tank serves houses beyond the sewer network. | 化粪池服务于污水管网以外的住宅。 | 3 | 给排水
filtration | fɪlˈtreɪʃn | n. | 过滤 | water filtration; filtration plant | Filtration removes fine particles from the water. | 过滤去除水中的细颗粒。 | 2 | 给排水
chlorination | ˌklɔːrɪˈneɪʃn | n. | 加氯消毒 | chlorination process; chlorine dosing | Chlorination keeps the drinking water free of bacteria. | 加氯消毒使饮用水不含细菌。 | 3 | 给排水
flow | floʊ | n. | 流量；水流 | flow rate; design flow | The flow rate is measured in liters per second. | 流量以升每秒计量。 | 1 | 给排水
head | hed | n. | 水头；扬程 | pump head; pressure head | The pump must supply a head of forty meters. | 泵须提供四十米扬程。 | 3 | 给排水
leakage | ˈliːkɪdʒ | n. | 渗漏 | water leakage; leakage test | A leakage test is run before the system is covered. | 系统隐蔽前进行渗漏试验。 | 2 | 给排水
toilet | ˈtɔɪlət | n. | 坐便器；卫生间 | toilet bowl; public toilet | The toilet is fitted with a dual flush valve. | 坐便器配双冲水阀。 | 1 | 给排水
faucet | ˈfɔːsɪt | n. | 水龙头 | kitchen faucet; faucet aerator | A dripping faucet wastes hundreds of liters a month. | 滴漏的水龙头每月浪费数百升水。 | 2 | 给排水
sprinkler | ˈsprɪŋklər | n. | 喷淋头；喷灌器 | fire sprinkler; sprinkler system | The sprinkler activates when the temperature exceeds the set point. | 温度超过设定点时喷淋头启动。 | 2 | 给排水
hydrant | ˈhaɪdrənt | n. | 消火栓 | fire hydrant; hydrant outlet | The hydrant is tested every six months. | 消火栓每半年测试一次。 | 3 | 给排水
duct | dʌkt | n. | 风管；管道 | air duct; duct insulation | The air duct runs above the corridor ceiling. | 风管敷设在走廊吊顶上方。 | 2 | 给排水
treatment | ˈtriːtmənt | n. | 处理 | water treatment; sewage treatment | The treatment plant removes solids and pathogens. | 处理厂去除固体物和病原体。 | 1 | 给排水
potable | ˈpoʊtəbl | adj. | 可饮用的 | potable water; potable supply | Potable water is kept separate from reclaimed water. | 饮用水与再生水严格分开。 | 3 | 给排水
backflow | ˈbækfloʊ | n. | 回流 | backflow preventer; backflow valve | A backflow preventer protects the mains from contamination. | 防回流装置防止市政管网受污染。 | 3 | 给排水
irrigation | ˌɪrɪˈɡeɪʃn | n. | 灌溉 | drip irrigation; landscape irrigation | Drip irrigation waters the planting beds efficiently. | 滴灌高效地为种植池供水。 | 2 | 给排水
meter | ˈmiːtər | n. | 水表；仪表 | water meter; flow meter | The water meter is read remotely each month. | 水表每月远程抄读。 | 1 | 给排水
trap | træp | n. | 存水弯 | drain trap; P trap | The trap keeps sewer gas from entering the room. | 存水弯防止下水道气体进入室内。 | 3 | 给排水
vent | vent | n. | 通气管；排气口 | vent pipe; soil vent | The vent pipe balances pressure in the drainage stack. | 通气管平衡排水立管内的压力。 | 3 | 给排水
sump | sʌmp | n. | 集水坑 | sump pit; sump pump | The sump collects water from the basement drain. | 集水坑收集地下室排水。 | 3 | 给排水
contract | ˈkɑːntrækt | n. | 合同 | construction contract; contract award | The contract sets the price, time, and quality terms. | 合同规定价格、工期与质量条款。 | 1 | 工程管理
tender | ˈtendər | n. | 招标；投标 | tender document; tender price | Three contractors submitted tenders for the project. | 三家承包商提交了投标书。 | 2 | 工程管理
bid | bɪd | n. | 报价；投标 | competitive bid; bid opening | The bid was based on the bill of quantities. | 报价依据工程量清单编制。 | 2 | 工程管理
specification | ˌspesɪfɪˈkeɪʃn | n. | 规范；技术要求 | technical specification; material specification | The specification defines the testing required for each material. | 规范规定每种材料的试验要求。 | 2 | 工程管理
drawing | ˈdrɔːɪŋ | n. | 图纸 | construction drawing; shop drawing | The shop drawing shows the rebar layout in detail. | 施工详图详细表示钢筋布置。 | 1 | 工程管理
schedule | ˈskedʒuːl | n. | 进度计划；表 | construction schedule; master schedule | The master schedule shows the critical path. | 总进度计划显示关键线路。 | 1 | 工程管理
milestone | ˈmaɪlstoʊn | n. | 里程碑 | project milestone; key milestone | Completion of the roof is a major milestone. | 屋面完成为重要里程碑。 | 2 | 工程管理
budget | ˈbʌdʒɪt | n. | 预算 | project budget; budget control | The budget was revised after the design change. | 设计变更后修订了预算。 | 1 | 工程管理
estimate | ˈestɪmət | n. | 估算；概算 | cost estimate; quantity estimate | The estimate covers labor, material, and plant. | 估算包括人工、材料和机械。 | 2 | 工程管理
quantity | ˈkwɑːntəti | n. | 工程量 | bill of quantities; quantity takeoff | The quantity surveyor checks the quantities before payment. | 工料测量师在付款前核对工程量。 | 2 | 工程管理
variation | ˌveriˈeɪʃn | n. | 变更 | variation order; design variation | A variation order was issued for the extra foundation work. | 针对额外基础工作签发了变更令。 | 2 | 工程管理
claim | kleɪm | n. | 索赔 | delay claim; submit a claim | The contractor submitted a claim for the extended period. | 承包商就延长的工期提出索赔。 | 3 | 工程管理
delay | dɪˈleɪ | n. | 延误 | project delay; delay analysis | The delay was caused by late delivery of steel. | 延误由钢材到货晚造成。 | 2 | 工程管理
penalty | ˈpenəlti | n. | 罚款；违约金 | delay penalty; contract penalty | A delay penalty applies for each day beyond the date. | 超过竣工日期每天计取误期罚款。 | 3 | 工程管理
subcontractor | ˌsʌbkənˈtræktər | n. | 分包商 | specialist subcontractor; subcontractor agreement | The subcontractor installs the mechanical services. | 分包商安装机电系统。 | 2 | 工程管理
consultant | kənˈsʌltənt | n. | 顾问；咨询方 | design consultant; consultant team | The consultant reviews the drawings before issue. | 顾问在出图前审核图纸。 | 2 | 工程管理
supervision | ˌsuːpərˈvɪʒn | n. | 监理；监督 | site supervision; technical supervision | Site supervision checks that the work follows the drawings. | 现场监理核查施工是否符合图纸。 | 2 | 工程管理
quality | ˈkwɑːləti | n. | 质量 | quality control; quality assurance | Quality control samples are tested in the laboratory. | 质量控制样品在实验室检测。 | 1 | 工程管理
risk | rɪsk | n. | 风险 | risk assessment; risk allocation | The risk assessment lists the main hazards on site. | 风险评估列出场地主要危害。 | 1 | 工程管理
procurement | prəˈkjʊrmənt | n. | 采购 | procurement plan; procurement route | The procurement plan sets the lead times for materials. | 采购计划确定材料的供货周期。 | 3 | 工程管理
productivity | ˌproʊdʌkˈtɪvəti | n. | 生产率 | labor productivity; productivity rate | Labor productivity fell during the winter months. | 冬季数月人工生产率下降。 | 3 | 工程管理
cost | kɔːst | n. | 成本；费用 | construction cost; cost overrun | A cost overrun of ten percent was reported. | 报告显示成本超支百分之十。 | 1 | 工程管理
progress | ˈprɑːɡres | n. | 进度 | progress report; progress payment | The monthly progress report compares planned and actual work. | 月度进度报告对比计划与实际工作。 | 2 | 工程管理
acceptance | əkˈseptəns | n. | 验收 | final acceptance; acceptance test | Final acceptance follows the completion inspection. | 竣工验收后进行最终验收。 | 2 | 工程管理
handover | ˈhændoʊvər | n. | 移交 | project handover; handover document | The handover includes as-built drawings and manuals. | 移交内容包括竣工图与操作手册。 | 3 | 工程管理
warranty | ˈwɔːrənti | n. | 保修；质保 | defects warranty; warranty period | The warranty covers defects for two years after handover. | 保修期覆盖移交后两年的缺陷。 | 2 | 工程管理
safety | ˈseɪfti | n. | 安全 | safety plan; safety training | The safety plan is reviewed at every site meeting. | 安全计划在每次现场会议上复核。 | 1 | 工程管理
hazard | ˈhæzərd | n. | 危险源；危害 | safety hazard; hazard identification | Every hazard must be recorded before work starts. | 开工前必须记录每一危险源。 | 2 | 工程管理
permit | ˈpɜːrmɪt | n. | 许可证 | work permit; permit to work | A hot work permit is needed for welding on site. | 现场焊接需要动火作业许可证。 | 2 | 工程管理
stakeholder | ˈsteɪkhoʊldər | n. | 利益相关方 | key stakeholder; stakeholder meeting | The stakeholder meeting resolved the access dispute. | 利益相关方会议解决了通行争议。 | 3 | 工程管理
bim | ˌbiː aɪ ˈem | n. | 建筑信息模型 | BIM model; BIM coordination | The BIM model combines architecture, structure, and services. | 建筑信息模型整合建筑、结构与机电。 | 2 | BIM
model | ˈmɑːdl | n. | 模型 | BIM model; structural model | The model is updated as the design develops. | 模型随设计深化而更新。 | 1 | BIM
clash | klæʃ | n. | 碰撞 | clash detection; clash report | Clash detection found a duct crossing a beam. | 碰撞检测发现风管与梁相碰。 | 3 | BIM
coordination | koʊˌɔːrdɪˈneɪʃn | n. | 协调；综合 | design coordination; model coordination | Coordination meetings resolve conflicts between disciplines. | 协调会议解决各专业之间的冲突。 | 2 | BIM
parametric | ˌpærəˈmetrɪk | adj. | 参数化的 | parametric model; parametric design | A parametric model updates when a parameter changes. | 参数变化时参数化模型随之更新。 | 3 | BIM
family | ˈfæməli | n. | 族；构件族 | BIM family; family library | A door family carries its size and material data. | 门族携带尺寸与材料信息。 | 2 | BIM
federation | ˌfedəˈreɪʃn | n. | 模型整合 | model federation; federated model | The federated model merges files from each consultant. | 整合模型合并各顾问的文件。 | 3 | BIM
dimension | dɪˈmenʃn | n. | 尺寸；标注 | dimension line; overall dimension | The dimension line shows the clear distance between walls. | 尺寸线表示墙间净距。 | 1 | BIM
view | vjuː | n. | 视图 | plan view; section view | Each view is set to a specific scale on the sheet. | 每个视图在图纸上设定特定比例。 | 1 | BIM
sheet | ʃiːt | n. | 图纸页 | drawing sheet; sheet layout | The sheet layout follows the company standard. | 图纸页布局遵循公司标准。 | 2 | BIM
takeoff | ˈteɪkɔːf | n. | 算量 | quantity takeoff; material takeoff | The takeoff from the model saves manual measuring. | 从模型算量省去人工测量。 | 3 | BIM
visualization | ˌvɪʒuələˈzeɪʃn | n. | 可视化 | 3D visualization; design visualization | Visualization helps the client understand the design. | 可视化帮助业主理解设计。 | 2 | BIM
simulation | ˌsɪmjuˈleɪʃn | n. | 模拟 | construction simulation; energy simulation | The simulation predicts energy use over a year. | 模拟预测一年的能耗。 | 3 | BIM
interoperability | ˌɪntərˌɑːpərəˈbɪləti | n. | 互操作性 | data interoperability; interoperability standard | Interoperability lets different software exchange models. | 互操作性使不同软件交换模型数据。 | 3 | BIM
digital | ˈdɪdʒɪtl | adj. | 数字的 | digital twin; digital model | A digital twin tracks the building after completion. | 数字孪生在竣工后跟踪建筑状态。 | 2 | BIM
scan | skæn | n. | 扫描 | laser scan; point cloud scan | A laser scan captures the existing structure. | 激光扫描获取既有结构。 | 2 | BIM
meeting | ˈmiːtɪŋ | n. | 会议 | site meeting; progress meeting | The site meeting is held every Tuesday morning. | 现场会议每周二上午召开。 | 1 | 职场沟通
agenda | əˈdʒendə | n. | 议程 | meeting agenda; agenda item | The agenda was sent out one day in advance. | 议程提前一天发出。 | 2 | 职场沟通
minutes | ˈmɪnɪts | n. | 会议纪要 | meeting minutes; draft minutes | The minutes record the decisions and the actions. | 会议纪要记录决定与待办事项。 | 2 | 职场沟通
deadline | ˈdedlaɪn | n. | 截止日期 | project deadline; meet a deadline | We must meet the deadline for the foundation inspection. | 我们必须赶上基础验收的截止日期。 | 1 | 职场沟通
quoin | kɔɪn | n. | 隅石 | corner quoin; quoin stone | A dressed quoin strengthens the corner of the masonry wall. | 修整过的隅石加固砖石墙的转角。 | 3 | 砌体构造
coping | ˈkoʊpɪŋ | n. | 压顶 | wall coping; coping stone | The coping sheds rainwater away from the wall. | 压顶使雨水远离墙体。 | 3 | 砌体构造
voussoir | vuːˈswɑːr | n. | 拱石 | stone voussoir; voussoir joint | Each voussoir carries compression toward the abutment. | 每块拱石把压力传向支座。 | 3 | 拱结构
haunch | hɔːntʃ | n. | 加腋 | haunch slab; haunch moment | The haunch increases the depth near the support. | 加腋增大支座附近的截面高度。 | 3 | 结构设计
soffit | ˈsɑːfɪt | n. | 拱腹 | soffit formwork; beam soffit | The soffit must be smooth because it stays visible. | 拱腹会外露，因此必须平整。 | 3 | 结构设计
keystone | ˈkiːstoʊn | n. | 拱顶石 | keystone block; keystone arch | The keystone locks the two halves of the arch. | 拱顶石锁住拱的两半。 | 2 | 拱结构
fenestration | ˌfenəˈstreɪʃən | n. | 门窗布置 | building fenestration; glazed fenestration | Good fenestration reduces the need for artificial light. | 良好的门窗布置减少人工照明需求。 | 3 | 建筑设计
mullion | ˈmʌljən | n. | 竖框 | window mullion; curtain wall mullion | The mullion divides the glazed facade into panels. | 竖框把玻璃幕墙分成若干板块。 | 3 | 门窗幕墙
transom | ˈtrænsəm | n. | 横窗 | transom window; transom bar | A transom above the door lets daylight into the corridor. | 门上方的横窗把日光引入走廊。 | 3 | 门窗幕墙
spandrel | ˈspændrəl | n. | 窗间板 | spandrel glass; spandrel beam | The spandrel panel hides the floor slab edge. | 窗间板遮住楼板边缘。 | 3 | 幕墙
muntin | ˈmʌntɪn | n. | 窗格条 | window muntin; muntin bar | Thin muntins divide each sash into small panes. | 细窗格条把每扇窗分成小格。 | 3 | 门窗幕墙
pilaster | paɪˈlæstər | n. | 壁柱 | engaged pilaster; pilaster capital | A shallow pilaster articulates the long facade. | 浅壁柱使长立面产生层次。 | 3 | 建筑设计
corbel | ˈkɔːrbəl | n. | 牛腿 | corbel bracket; corbel table | The beam rests on a stone corbel. | 梁搁置在石牛腿上。 | 3 | 砌体构造
reveal | rɪˈviːl | n. | 洞侧壁 | window reveal; door reveal | The deep reveal shades the window from summer sun. | 较深的洞侧壁为窗户遮挡夏季阳光。 | 3 | 门窗幕墙
mortise | ˈmɔːrtɪs | n. | 榫眼 | mortise and tenon; mortise joint | The craftsman cut the mortise with a chisel. | 工匠用凿子开榫眼。 | 3 | 木结构
tenon | ˈtenən | n. | 榫头 | mortise and tenon; tenon joint | The tenon fits tightly into the mortise. | 榫头紧密嵌入榫眼。 | 3 | 木结构
scarf | skɑːrf | n. | 斜接 | scarf joint; scarf splice | A scarf joint joins two timbers end to end. | 斜接把两根木料端对端连接。 | 3 | 木结构
fillet | ˈfɪlɪt | n. | 角焊缝 | fillet weld; weld fillet | The fillet weld transfers force between the two plates. | 角焊缝在两板之间传递力。 | 3 | 钢结构
gusset | ˈɡʌsɪt | n. | 节点板 | gusset plate; gusset connection | The gusset plate connects the diagonal to the chord. | 节点板把斜杆与弦杆连接起来。 | 3 | 钢结构
stiffener | ˈstɪfənər | n. | 加劲肋 | web stiffener; transverse stiffener | A stiffener prevents local buckling of the web. | 加劲肋防止腹板局部屈曲。 | 3 | 钢结构
flange | flændʒ | n. | 翼缘 | beam flange; flange plate | The flange carries most of the bending moment. | 翼缘承担大部分弯矩。 | 2 | 钢结构
web | web | n. | 腹板 | beam web; web depth | The web resists the shear force in the beam. | 腹板抵抗梁中的剪力。 | 2 | 钢结构
purlin | ˈpɜːrlɪn | n. | 檩条 | roof purlin; purlin spacing | The purlins support the roof sheeting between frames. | 檩条在刚架之间支承屋面板。 | 3 | 钢结构
rafter | ˈræftər | n. | 椽 | roof rafter; rafter tie | Each rafter spans from the ridge to the wall plate. | 每根椽从屋脊跨到墙顶木。 | 2 | 木结构
joist | dʒɔɪst | n. | 托梁 | floor joist; ceiling joist | The joists are spaced at four hundred millimeters. | 托梁间距为四百毫米。 | 2 | 木结构
ledger | ˈledʒər | n. | 搁栅 | ledger board; ledger beam | The ledger is bolted to the wall to carry the deck. | 搁栅用螺栓固定在墙上以支承平台。 | 3 | 木结构
stud | stʌd | n. | 墙骨柱 | wall stud; stud framing | The insulation fits between the wall studs. | 保温材料填在墙骨柱之间。 | 2 | 木结构
sill | sɪl | n. | 窗台 | window sill; sill plate | Water stains appeared under the window sill. | 窗台下方出现水渍。 | 2 | 门窗幕墙
header | ˈhedər | n. | 过梁 | header beam; door header | A header carries the load above the opening. | 过梁承担洞口上方的荷载。 | 2 | 木结构
trimmer | ˈtrɪmər | n. | 托梁 | trimmer joist; trimmer beam | A trimmer frames the opening in the floor. | 托梁围成楼板中的洞口。 | 3 | 木结构
stringer | ˈstrɪŋər | n. | 楼梯斜梁 | stair stringer; stringer beam | The stair stringer supports the treads and risers. | 楼梯斜梁支承踏步与踢面。 | 3 | 楼梯
baluster | ˈbæləstər | n. | 栏杆立柱 | baluster spacing; stone baluster | The baluster spacing must prevent a child from passing through. | 栏杆立柱间距必须防止儿童穿过。 | 3 | 楼梯
newel | ˈnuːəl | n. | 楼梯端柱 | newel post; newel cap | The handrail is anchored to the newel post. | 扶手锚固在楼梯端柱上。 | 3 | 楼梯
nosing | ˈnoʊzɪŋ | n. | 踏步前缘 | stair nosing; nosing profile | The nosing makes the edge of the tread more visible. | 踏步前缘使踏面边缘更易看清。 | 3 | 楼梯
cornice | ˈkɔːrnɪs | n. | 檐口 | cornice detail; roof cornice | The cornice projects beyond the wall to throw off rain. | 檐口挑出墙面以排走雨水。 | 3 | 建筑设计
fascia | ˈfeɪʃə | n. | 封檐板 | fascia board; fascia panel | The gutter is fixed to the fascia board. | 天沟固定在封檐板上。 | 3 | 屋面
eaves | iːvz | n. | 屋檐 | roof eaves; eaves gutter | Ventilation slots are hidden under the eaves. | 通风口隐藏在屋檐下。 | 3 | 屋面
gable | ˈɡeɪbəl | n. | 山墙 | gable end; gable roof | The gable wall is exposed to the prevailing wind. | 山墙迎向主导风向。 | 2 | 屋面
hip | hɪp | n. | 斜脊 | hip roof; hip rafter | A hip roof slopes down on all four sides. | 四坡屋面四面都向下倾斜。 | 3 | 屋面
ridge | rɪdʒ | n. | 屋脊 | ridge beam; ridge tile | The ridge board runs along the top of the rafters. | 脊板沿椽的顶部通长设置。 | 2 | 屋面
valley | ˈvæli | n. | 天沟 | roof valley; valley flashing | Leaves collect in the roof valley and block the drain. | 树叶积在天沟里堵塞排水。 | 3 | 屋面
dormer | ˈdɔːrmər | n. | 老虎窗 | dormer window; dormer roof | The dormer brings light into the attic room. | 老虎窗为阁楼房间引入光线。 | 3 | 屋面
plinth | plɪnθ | n. | 勒脚 | plinth wall; plinth level | The plinth protects the base of the wall from splash. | 勒脚保护墙脚免受溅水。 | 3 | 砌体构造
dado | ˈdeɪdoʊ | n. | 墙裙 | dado rail; dado height | The dado is painted a darker color than the wall. | 墙裙涂得比墙面更深。 | 3 | 装饰装修
skirting | ˈskɜːrtɪŋ | n. | 踢脚线 | skirting board; skirting height | The skirting covers the joint between wall and floor. | 踢脚线遮盖墙与地面的接缝。 | 2 | 装饰装修
architrave | ˈɑːrkɪtreɪv | n. | 门套线 | door architrave; architrave molding | The architrave frames the door opening neatly. | 门套线把门洞收边整齐。 | 3 | 装饰装修
membrane | ˈmembreɪn | n. | 防潮膜 | damp proof membrane; membrane layer | The membrane stops moisture rising into the slab. | 防潮膜阻止水分上升到板内。 | 2 | 防水
tanking | ˈtæŋkɪŋ | n. | 地下防水层 | basement tanking; tanking membrane | Tanking keeps groundwater out of the basement. | 地下防水层阻止地下水进入地下室。 | 3 | 防水
render | ˈrendər | n. | 抹灰 | cement render; external render | Cracks in the render allow rain to reach the masonry. | 抹灰开裂使雨水渗入砌体。 | 2 | 装饰装修
stucco | ˈstʌkoʊ | n. | 灰泥 | stucco finish; stucco wall | The stucco finish gives the wall a uniform texture. | 灰泥饰面使墙面质感均匀。 | 3 | 装饰装修
pointing | ˈpɔɪntɪŋ | n. | 勾缝 | mortar pointing; repointing | Careful pointing keeps rain out of the brickwork. | 细致的勾缝使雨水不进入砖砌体。 | 3 | 砌体构造
bedding | ˈbedɪŋ | n. | 砂浆垫层 | mortar bedding; bedding layer | Uneven bedding causes hollow spots under the tile. | 垫层不均会使瓷砖下出现空鼓。 | 3 | 砌体构造
efflorescence | ɪˌflɔːˈresəns | n. | 泛碱 | efflorescence stain; salt efflorescence | Efflorescence appears as a white powder on the brick face. | 泛碱在砖面表现为白色粉末。 | 3 | 砌体构造
honeycombing | ˈhʌnikoʊmɪŋ | n. | 蜂窝 | honeycombing defect; surface honeycombing | Honeycombing shows that the concrete was not compacted. | 蜂窝表明混凝土振捣不足。 | 3 | 混凝土
segregation | ˌseɡrɪˈɡeɪʃən | n. | 离析 | concrete segregation; aggregate segregation | Dropping concrete from a height causes segregation. | 从高处倾倒混凝土会造成离析。 | 3 | 混凝土
bleeding | ˈbliːdɪŋ | n. | 泌水 | concrete bleeding; bleeding water | Excessive bleeding weakens the top layer of the slab. | 过度泌水削弱板的上层。 | 3 | 混凝土
laitance | ˈleɪtəns | n. | 浮浆 | laitance layer; laitance removal | Laitance must be removed before the next pour. | 下次浇筑前必须清除浮浆。 | 3 | 混凝土
retarder | rɪˈtɑːrdər | n. | 缓凝剂 | set retarder; retarder dosage | The retarder slows setting in hot weather. | 缓凝剂在炎热天气延缓凝结。 | 3 | 混凝土
accelerator | əkˈseləreɪtər | n. | 促凝剂 | set accelerator; accelerator admixture | An accelerator shortens the time before formwork removal. | 促凝剂缩短拆模前的等待时间。 | 3 | 混凝土
plasticizer | ˈplæstɪsaɪzər | n. | 塑化剂 | concrete plasticizer; plasticizer content | The plasticizer improves workability without extra water. | 塑化剂在不增加用水的情况下改善和易性。 | 3 | 混凝土
superplasticizer | ˌsuːpərˈplæstɪsaɪzər | n. | 高效减水剂 | superplasticizer admixture; superplasticizer dose | A superplasticizer allows a very low water content. | 高效减水剂可实现很低的用水量。 | 3 | 混凝土
silica fume | ˈsɪlɪkə fjuːm | n. | 硅灰 | silica fume concrete; silica fume content | Silica fume increases strength and reduces permeability. | 硅灰提高强度并降低渗透性。 | 3 | 混凝土
fly ash | flaɪ æʃ | n. | 粉煤灰 | fly ash concrete; fly ash replacement | Fly ash slows early strength gain in cool weather. | 粉煤灰在低温下延缓早期强度增长。 | 3 | 混凝土
slag | slæɡ | n. | 矿渣 | ground slag; slag cement | Ground slag lowers the heat released during hydration. | 磨细矿渣降低水化放热。 | 3 | 混凝土
stripping | ˈstrɪpɪŋ | n. | 拆模 | formwork stripping; stripping time | Early stripping can damage the immature concrete. | 过早拆模会损伤未成熟的混凝土。 | 3 | 施工
falsework | ˈfɔːlswɜːrk | n. | 临时支架 | falsework design; falsework collapse | The falsework must carry the wet concrete and workers. | 临时支架必须承受湿混凝土与人员荷载。 | 3 | 施工
sheet pile | ʃiːt paɪl | n. | 板桩 | sheet pile wall; steel sheet pile | The sheet pile wall holds back the excavation. | 板桩墙支挡开挖面。 | 3 | 基础工程
bentonite | ˈbentənaɪt | n. | 膨润土 | bentonite slurry; bentonite cake | Bentonite slurry stabilizes the trench during drilling. | 膨润土泥浆在成孔时稳定槽壁。 | 3 | 基础工程
tremie | ˈtremi | n. | 导管 | tremie pipe; tremie concrete | Concrete is placed through a tremie under water. | 混凝土经导管在水下浇筑。 | 3 | 基础工程
drawdown | ˈdrɔːdaʊn | n. | 水位降深 | groundwater drawdown; drawdown cone | Pumping caused a large drawdown around the pit. | 抽水使基坑周围水位大幅下降。 | 3 | 岩土工程
piezometer | ˌpaɪˈzɑːmɪtər | n. | 测压管 | piezometer reading; standpipe piezometer | The piezometer shows how the pore pressure changes. | 测压管显示孔隙压力的变化。 | 3 | 岩土工程
inclinometer | ˌɪnklɪˈnɑːmɪtər | n. | 测斜仪 | inclinometer casing; inclinometer reading | The inclinometer detected slow movement of the slope. | 测斜仪测到边坡的缓慢位移。 | 3 | 岩土工程
heave | hiːv | n. | 隆起 | ground heave; base heave | Removing the overburden can cause base heave in the pit. | 卸除上覆土会引起坑底隆起。 | 3 | 岩土工程
subsidence | səbˈsaɪdəns | n. | 沉陷 | ground subsidence; subsidence trough | Tunneling produced a shallow subsidence trough. | 隧道施工形成浅层沉陷槽。 | 3 | 岩土工程
karst | kɑːrst | n. | 喀斯特 | karst cavity; karst terrain | A karst cavity was found under the proposed footing. | 拟建基础下发现喀斯特溶洞。 | 3 | 岩土工程
fissure | ˈfɪʃər | n. | 裂隙 | rock fissure; fissure grouting | Grout was injected into the open fissures. | 向张开裂隙中注浆。 | 3 | 岩土工程
fault | fɔːlt | n. | 断层 | fault zone; active fault | No structure was placed across the fault zone. | 没有结构物跨越断层带。 | 3 | 岩土工程
dip | dɪp | n. | 倾角 | dip angle; strata dip | The dip of the rock layers controls the slope stability. | 岩层倾角控制边坡稳定。 | 3 | 岩土工程
weathering | ˈweðərɪŋ | n. | 风化 | rock weathering; weathering grade | Weathering has reduced the strength of the upper rock. | 风化降低了上部岩石的强度。 | 3 | 岩土工程
loess | ˈloʊəs | n. | 黄土 | loess soil; collapsible loess | Loess can collapse suddenly when it becomes wet. | 黄土遇水可能突然湿陷。 | 3 | 岩土工程
expansive | ɪkˈspænsɪv | adj. | 膨胀性的 | expansive clay; expansive soil | Expansive clay swells and shrinks with moisture changes. | 膨胀性黏土随含水量变化而胀缩。 | 3 | 岩土工程
geogrid | ˈdʒiːoʊɡrɪd | n. | 土工格栅 | geogrid reinforcement; geogrid layer | The geogrid improves the bearing capacity of the fill. | 土工格栅提高填土的承载力。 | 3 | 岩土工程
geomembrane | ˌdʒiːoʊˈmembreɪn | n. | 土工膜 | geomembrane liner; geomembrane weld | A geomembrane liner seals the base of the lagoon. | 土工膜衬层封闭水池底部。 | 3 | 岩土工程
wick drain | wɪk dreɪn | n. | 排水板 | prefabricated wick drain; wick drain spacing | Wick drains speed up consolidation of soft clay. | 排水板加速软黏土的固结。 | 3 | 地基处理
gabion | ˈɡeɪbiən | n. | 石笼 | gabion wall; gabion basket | The gabion wall absorbs energy from the stream. | 石笼墙吸收水流的能量。 | 3 | 边坡防护
riprap | ˈrɪpræp | n. | 抛石 | riprap protection; riprap layer | Riprap protects the bank against scour. | 抛石保护河岸免受冲刷。 | 3 | 边坡防护
revetment | rɪˈvetmənt | n. | 护岸 | slope revetment; revetment wall | The revetment prevents erosion at the toe of the slope. | 护岸防止坡脚侵蚀。 | 3 | 边坡防护
headwall | ˈhedwɔːl | n. | 端墙 | culvert headwall; headwall wing | The headwall retains the soil at the culvert inlet. | 端墙挡住涵洞进口处的土体。 | 3 | 涵洞
wingwall | ˈwɪŋwɔːl | n. | 翼墙 | bridge wingwall; wingwall footing | The wingwall guides the water into the culvert. | 翼墙把水流导入涵洞。 | 3 | 涵洞
curb | kɜːrb | n. | 路缘石 | concrete curb; curb and gutter | The curb separates the roadway from the sidewalk. | 路缘石分隔车行道与人行道。 | 2 | 道路
median | ˈmiːdiən | n. | 中央分隔带 | road median; median barrier | The median is wide enough for a break in an emergency. | 中央分隔带足够宽以便应急掉头。 | 3 | 道路
superelevation | ˌsuːpərˌeləˈveɪʃən | n. | 超高 | curve superelevation; superelevation rate | Superelevation helps vehicles resist centrifugal force. | 超高帮助车辆抵抗离心力。 | 3 | 道路
camber | ˈkæmbər | n. | 路拱 | road camber; camber slope | The camber drains rainwater toward the gutters. | 路拱把雨水排向边沟。 | 3 | 道路
subgrade | ˈsʌbɡreɪd | n. | 路基 | subgrade preparation; subgrade soil | Weak subgrade must be improved before paving. | 铺筑前必须改良软弱路基。 | 3 | 道路
subbase | ˈsʌbbeɪs | n. | 底基层 | granular subbase; subbase layer | The subbase spreads the load onto the subgrade. | 底基层把荷载分散到路基。 | 3 | 道路
rutting | ˈrʌtɪŋ | n. | 车辙 | pavement rutting; rutting depth | Heavy trucks caused deep rutting in the wheel paths. | 重载卡车在轮迹处造成很深的车辙。 | 3 | 道路
raveling | ˈrævəlɪŋ | n. | 松散剥落 | asphalt raveling; surface raveling | Raveling begins where the binder has aged. | 松散剥落从结合料老化处开始。 | 3 | 道路
pothole | ˈpɑːthoʊl | n. | 坑槽 | pothole repair; pothole formation | Water in the crack freezes and opens a pothole. | 裂缝中的水结冰后形成坑槽。 | 2 | 道路
tie bar | taɪ bɑːr | n. | 拉杆 | tie bar spacing; tie bar corrosion | Tie bars keep the adjacent slabs from separating. | 拉杆防止相邻板体分离。 | 3 | 道路
delineator | dɪˈlɪnieɪtər | n. | 轮廓标 | road delineator; delineator post | Reflective delineators mark the edge at night. | 反光轮廓标在夜间标示道路边缘。 | 3 | 道路交通安全
guardrail | ˈɡɑːrdreɪl | n. | 护栏 | guardrail post; guardrail beam | The guardrail reduces the severity of run-off crashes. | 护栏降低驶出路面事故的严重程度。 | 2 | 道路交通安全
gantry | ˈɡæntri | n. | 龙门架 | sign gantry; gantry crane | The overhead gantry carries the direction signs. | 龙门架悬挂指路标志。 | 3 | 桥梁
interchange | ˈɪntərtʃeɪndʒ | n. | 互通立交 | highway interchange; grade-separated interchange | The interchange separates crossing traffic into two levels. | 互通立交把相交交通分到两个层次。 | 3 | 道路
roundabout | ˈraʊndəbaʊt | n. | 环岛 | roundabout entry; roundabout radius | The roundabout calms traffic at the village entrance. | 环岛使村口的车速降低。 | 2 | 道路
sight distance | saɪt ˈdɪstəns | n. | 视距 | stopping sight distance; sight distance check | The crest curve was lengthened to meet sight distance. | 凸曲线被加长以满足视距要求。 | 3 | 道路
superstructure | ˈsuːpərstrʌktʃər | n. | 上部结构 | bridge superstructure; superstructure erection | The bridge superstructure is supported on four piers. | 桥梁上部结构支承在四个桥墩上。 | 3 | 桥梁
substructure | ˈsʌbstrʌktʃər | n. | 下部结构 | bridge substructure; substructure works | The substructure carries the loads into the foundation. | 下部结构把荷载传入基础。 | 3 | 桥梁
elastomeric | ɪˌlæstəˈmerɪk | adj. | 弹性体的 | elastomeric bearing; elastomeric pad | The elastomeric bearing allows slow thermal movement. | 弹性体支座允许缓慢的温度变形。 | 3 | 桥梁
isolator | ˈaɪsəleɪtər | n. | 隔震器 | seismic isolator; isolator unit | A seismic isolator reduces the force reaching the columns. | 隔震器减小传到柱上的力。 | 3 | 桥梁
damper | ˈdæmpər | n. | 阻尼器 | viscous damper; tuned mass damper | The damper limits sway in strong wind. | 阻尼器限制强风下的摆动。 | 3 | 抗震
outrigger | ˈaʊtrɪɡər | n. | 伸臂桁架 | outrigger system; outrigger truss | The outrigger ties the core to the perimeter columns. | 伸臂桁架把核心筒与周边柱连接。 | 3 | 高层结构
post-tensioning | ˌpoʊst ˈtenʃənɪŋ | n. | 后张法 | post-tensioning tendon; post-tensioning system | Post-tensioning is applied after the concrete has hardened. | 后张法在混凝土硬化后施加预应力。 | 3 | 预应力
pretensioning | priːˈtenʃənɪŋ | n. | 先张法 | pretensioning bed; pretensioning strand | Pretensioning is done in a long casting bed. | 先张法在长线台座上进行。 | 3 | 预应力
tendon | ˈtendən | n. | 预应力筋 | prestressing tendon; tendon profile | The tendon profile follows the bending moment diagram. | 预应力筋线形与弯矩图一致。 | 3 | 预应力
relaxation | ˌriːlækˈseɪʃən | n. | 松弛 | stress relaxation; relaxation loss | Stress relaxation causes a slow loss of prestress. | 应力松弛造成预应力缓慢损失。 | 3 | 预应力
shear lag | ʃɪr læɡ | n. | 剪力滞 | shear lag effect; shear lag in flanges | Shear lag reduces the stress at the middle of a wide flange. | 剪力滞降低宽翼缘中部的应力。 | 3 | 结构分析
fracture | ˈfræktʃər | n. | 断裂 | brittle fracture; fracture toughness | A brittle fracture started at a weld defect. | 脆性断裂从焊缝缺陷处起始。 | 3 | 材料
toughness | ˈtʌfnəs | n. | 韧性 | fracture toughness; impact toughness | Low temperature reduces the toughness of the steel. | 低温降低钢材的韧性。 | 3 | 材料
release agent | rɪˈliːs ˈeɪdʒənt | n. | 脱模剂 | form release agent; release agent coating | Apply the release agent evenly to the form face. | 在模板面上均匀涂刷脱模剂。 | 3 | 施工
waterstop | ˈwɔːtərstɑːp | n. | 止水带 | waterstop strip; waterstop joint | The waterstop seals the construction joint against leakage. | 止水带密封施工缝以防渗漏。 | 3 | 防水
`
export const SENTENCES_RAW = `
The engineer checked the beam deflection under the full service load. | 工程师检查了梁在全部使用荷载下的挠度。 | 结构设计 | 2 | deflection; service load
A pinned support cannot resist bending moment but can carry vertical force. | 铰支座不能抵抗弯矩，但能承受竖向力。 | 结构设计 | 2 | pinned support; bending moment
The column buckled because its slenderness ratio exceeded the limit. | 该柱因长细比超限而发生屈曲。 | 结构分析 | 3 | column; slenderness ratio
We increased the slab thickness to control vibration in the laboratory. | 我们增大板厚以控制实验室的振动。 | 结构设计 | 2 | slab; vibration
The shear force diagram changes sign at the point of zero moment. | 剪力图在弯矩零点处变号。 | 结构分析 | 3 | shear force; moment
Steel yields before the concrete crushes in a properly reinforced section. | 在合理配筋的截面中，钢材先屈服，混凝土后压碎。 | 结构设计 | 3 | steel; yield
Lateral bracing was added to improve the stability of the frame. | 增设侧向支撑以提高框架的稳定性。 | 结构设计 | 2 | bracing; stability
The seismic design requires ductile detailing at every joint. | 抗震设计要求每个节点采用延性构造。 | 抗震设计 | 3 | seismic design; ductile
Wind load governs the design of this tall, light structure. | 风荷载控制这座高而轻的结构设计。 | 结构设计 | 2 | wind load; structure
The fatigue life of the welded connection was verified by testing. | 焊接连接的疲劳寿命通过试验验证。 | 结构试验 | 3 | fatigue life; welded connection
Concrete must be cured for at least seven days in warm weather. | 温暖天气下混凝土至少养护七天。 | 施工现场 | 1 | concrete; curing
The slump test showed that the mix was too dry for pumping. | 坍落度试验表明混合料太干，不适合泵送。 | 材料试验 | 2 | slump test; pumping
We added an admixture to slow the setting time in summer. | 我们加入外加剂以延缓夏季的凝结时间。 | 材料试验 | 2 | admixture; setting time
The compressive strength of the cubes exceeded the specified value. | 立方体试件的抗压强度超过了规定值。 | 材料试验 | 2 | compressive strength; cube
Reinforcement cover protects the rebar from corrosion. | 钢筋保护层保护钢筋免受腐蚀。 | 材料设计 | 2 | cover; corrosion
Shrinkage cracks appeared on the surface of the new slab. | 新楼板表面出现了收缩裂缝。 | 施工现场 | 2 | shrinkage; crack
The composite beam combines a steel girder with a concrete slab. | 组合梁把钢梁与混凝土板结合在一起。 | 结构设计 | 3 | composite beam; steel girder
A waterproof membrane was laid on the roof before the tiles. | 铺砖前在屋面铺设了防水卷材。 | 施工现场 | 2 | waterproof membrane; roof
Thermal insulation reduces both heating and cooling energy. | 保温层同时降低采暖和制冷能耗。 | 建筑设计 | 1 | thermal insulation; energy
The galvanized anchors showed no rust after five years. | 镀锌锚件五年后没有出现锈蚀。 | 材料检验 | 2 | galvanized; rust
The excavation was supported by a retaining wall on three sides. | 开挖由三面的挡土墙支护。 | 施工现场 | 2 | excavation; retaining wall
Formwork must be strong enough to resist the pressure of fresh concrete. | 模板必须有足够强度抵抗新拌混凝土的压力。 | 施工现场 | 2 | formwork; pressure
The tower crane lifted the precast panels into position. | 塔吊把预制板吊装就位。 | 施工现场 | 1 | tower crane; precast
Compaction of the backfill is checked in every layer. | 回填土的压实逐层检查。 | 施工现场 | 2 | compaction; backfill
Dewatering kept the pit dry during the rainy season. | 降水使基坑在雨季保持干燥。 | 施工现场 | 3 | dewatering; pit
The survey team set out the grid lines from the benchmark. | 测量队依据水准点放样网格轴线。 | 工程测量 | 2 | survey; benchmark
Concrete placement should be continuous to avoid cold joints. | 混凝土浇筑应连续进行以避免冷缝。 | 施工现场 | 2 | placement; cold joint
The inspector rejected the work because the tolerance was exceeded. | 因偏差超限，检查员拒绝验收该工作。 | 质量验收 | 2 | tolerance; inspector
Temporary works must be designed with the same care as permanent works. | 临时结构必须与永久结构同样精心设计。 | 施工安全 | 3 | temporary works; design
The scaffold was tied to the building at every third floor. | 脚手架每三层与建筑拉结一次。 | 施工安全 | 2 | scaffold; tie
Bored piles were chosen to limit noise near the hospital. | 选择钻孔桩以减少医院附近的噪声。 | 地基基础 | 2 | bored pile; noise
The bearing capacity of the clay was lower than expected. | 黏土的承载力低于预期。 | 岩土勘察 | 2 | bearing capacity; clay
Differential settlement caused cracks in the brick wall. | 差异沉降导致砖墙开裂。 | 地基基础 | 2 | differential settlement; crack
The groundwater level was two meters below the surface. | 地下水位在地表以下两米。 | 岩土勘察 | 1 | groundwater; surface
A wellpoint system was installed to lower the water table. | 安装井点系统以降低地下水位。 | 地基施工 | 3 | wellpoint; water table
Grouting was used to fill the voids behind the lining. | 采用注浆填充衬砌背后的空洞。 | 隧道施工 | 3 | grouting; lining
The standard penetration test gives an index of soil resistance. | 标准贯入试验给出土体阻力指标。 | 岩土勘察 | 3 | penetration test; soil
Liquefaction risk must be assessed for saturated sand sites. | 饱和砂场地必须评估液化风险。 | 岩土勘察 | 3 | liquefaction; sand
The diaphragm wall serves as both support and permanent wall. | 地下连续墙既作支护又作永久墙体。 | 地基施工 | 3 | diaphragm wall; support
Underpinning was required before the adjacent basement was dug. | 在开挖相邻地下室之前需要进行托换。 | 地基加固 | 3 | underpinning; basement
Each pier of the bridge rests on a group of bored piles. | 桥梁的每个桥墩坐落在一组钻孔桩上。 | 桥梁工程 | 2 | pier; bored pile
The box girder was launched segment by segment over the valley. | 箱梁在山谷上方逐段顶推架设。 | 桥梁施工 | 3 | box girder; launch
The expansion joint allows the deck to move with temperature. | 伸缩缝允许桥面随温度移动。 | 桥梁设计 | 2 | expansion joint; deck
Cable-stayed bridges transfer deck load through inclined stays. | 斜拉桥通过斜索传递桥面荷载。 | 桥梁设计 | 3 | cable-stayed; stay
The abutment retains the approach fill behind the bridge. | 桥台挡住桥后的引道填土。 | 桥梁工程 | 3 | abutment; fill
Scour around the pier was measured after the flood. | 洪水后测量了桥墩周围的冲刷深度。 | 桥梁检测 | 3 | scour; pier
The shield machine advanced two hundred meters this month. | 盾构机本月推进了二百米。 | 隧道施工 | 2 | shield machine; advance
Shotcrete was applied to the rock within two hours of excavation. | 开挖后两小时内向岩面喷射混凝土。 | 隧道施工 | 3 | shotcrete; excavation
Tunnel convergence is monitored with total stations. | 隧道收敛用全站仪监测。 | 隧道监测 | 3 | convergence; total station
Proper ventilation keeps the tunnel air within safe limits. | 适当通风使隧道空气保持在安全限值内。 | 隧道运营 | 2 | ventilation; safe limit
The tunnel portal was stabilized with rock bolts and mesh. | 隧道洞门用锚杆和钢筋网加固。 | 隧道施工 | 3 | portal; rock bolt
Water collects in the invert and is pumped to the surface. | 水积聚在仰拱处并被泵送至地面。 | 隧道排水 | 3 | invert; pump
The retaining wall was designed for active earth pressure. | 挡土墙按主动土压力设计。 | 岩土设计 | 3 | retaining wall; earth pressure
The curtain wall is fixed to the slab edge with brackets. | 幕墙通过支架固定在楼板边缘。 | 建筑构造 | 2 | curtain wall; bracket
A suspended ceiling hides the ducts and pipes above. | 吊顶遮住上方的风管和管道。 | 建筑构造 | 2 | suspended ceiling; duct
The fire door must close automatically when the alarm sounds. | 火警响起时防火门必须自动关闭。 | 建筑构造 | 1 | fire door; alarm
The parapet is at least one meter high on the roof. | 屋面女儿墙至少一米高。 | 建筑构造 | 2 | parapet; roof
A vapor barrier prevents moisture from entering the insulation. | 隔汽层防止水分进入保温层。 | 建筑构造 | 3 | vapor barrier; insulation
The skylight brings daylight into the center of the plan. | 天窗把日光引入平面的中心。 | 建筑设计 | 2 | skylight; daylight
Accessibility requires a step-free route to every entrance. | 无障碍要求每个入口都有无台阶通道。 | 建筑设计 | 3 | accessibility; entrance
The stair handrail is fixed one meter above the tread. | 楼梯扶手固定在踏面上方一米处。 | 建筑构造 | 2 | handrail; tread
The plumbing system was pressure tested before the walls closed. | 墙体封闭前对给排水系统进行了压力试验。 | 机电安装 | 2 | plumbing; pressure test
A backflow preventer protects the drinking water supply. | 防回流装置保护饮用水供水。 | 给排水设计 | 3 | backflow preventer; supply
The septic tank is emptied every two years. | 化粪池每两年清掏一次。 | 给排水维护 | 2 | septic tank; empty
Stormwater is collected in a separate drainage network. | 雨水由单独的排水管网收集。 | 给排水设计 | 2 | stormwater; drainage
The sump pump starts automatically when water rises. | 水位上升时集水坑水泵自动启动。 | 给排水维护 | 3 | sump pump; automatic
Potable water must be kept separate from reclaimed water. | 饮用水必须与再生水严格分开。 | 给排水设计 | 3 | potable water; reclaimed water
The sprinkler system covers every room in the building. | 喷淋系统覆盖建筑内的每个房间。 | 消防设计 | 2 | sprinkler; cover
A trap prevents sewer gas from entering the room. | 存水弯防止下水道气体进入房间。 | 给排水设计 | 3 | trap; sewer gas
The flow rate was measured in liters per second. | 流量以升每秒计量。 | 给排水调试 | 2 | flow rate; liter
The contractor submitted a variation order for the extra work. | 承包商就额外工作提交了变更令。 | 项目管理 | 2 | variation order; contractor
The delay claim was supported by daily site records. | 延误索赔以每日现场记录为依据。 | 合同管理 | 3 | delay claim; site record
The master schedule shows the critical path of the project. | 总进度计划显示项目的关键线路。 | 项目管理 | 2 | master schedule; critical path
Final acceptance follows a complete inspection of the works. | 最终验收在工程全面检查之后进行。 | 质量验收 | 2 | final acceptance; inspection
The warranty covers defects for two years after handover. | 保修期覆盖移交后两年的缺陷。 | 合同管理 | 2 | warranty; handover
Every hazard on site must be recorded in the risk register. | 现场每个危险源都必须记入风险登记册。 | 安全管理 | 2 | hazard; risk register
A hot work permit is needed before any welding starts. | 开始任何焊接前都需要动火许可证。 | 安全管理 | 2 | hot work permit; welding
The stakeholder meeting resolved the dispute over site access. | 利益相关方会议解决了现场通行争议。 | 项目沟通 | 3 | stakeholder; site access
The consultant reviewed the shop drawings before they were issued. | 顾问在发出施工详图前进行了审核。 | 设计管理 | 2 | consultant; shop drawing
Labor productivity improved after the new crane was installed. | 新起重机安装后人工生产率提高了。 | 项目管理 | 3 | productivity; crane
The cost estimate included labor, material, and plant. | 成本估算包括人工、材料和机械。 | 成本管理 | 2 | cost estimate; plant
The progress report compares planned and actual work each month. | 进度报告每月对比计划工作与实际工作。 | 项目管理 | 2 | progress report; actual work
Quality control samples are tested in an accredited laboratory. | 质量控制样品在认可的实验室检测。 | 质量管理 | 2 | quality control; laboratory
The subcontractor must follow the same safety rules as the main contractor. | 分包商必须遵守与总包相同的安全规定。 | 合同管理 | 2 | subcontractor; safety rules
The superintendent approved the concrete pour after checking the rebar. | 监理在检查钢筋后批准了混凝土浇筑。 | 施工现场 | 3 | superintendent; approve
Weather is a common cause of delay on outdoor projects. | 天气是露天项目延误的常见原因。 | 项目管理 | 1 | weather; delay
Clash detection found a duct crossing a steel beam. | 碰撞检测发现风管穿过钢梁。 | BIM协调 | 3 | clash detection; duct
The federated model merges files from every consultant. | 整合模型合并每位顾问的文件。 | BIM协调 | 3 | federated model; consultant
A parametric family updates automatically when the size changes. | 尺寸变化时参数化族会自动更新。 | BIM建模 | 3 | parametric; family
The quantity takeoff from the model saved two weeks of work. | 从模型算量节省了两周工作量。 | BIM应用 | 3 | takeoff; model
A laser scan captured the geometry of the existing building. | 激光扫描获取了既有建筑的几何形状。 | BIM测绘 | 2 | laser scan; geometry
The digital twin helps the owner plan maintenance. | 数字孪生帮助业主规划维护工作。 | BIM运维 | 2 | digital twin; maintenance
Each drawing sheet follows the company title block standard. | 每张图纸都遵循公司的图框标准。 | 制图规范 | 2 | drawing sheet; title block
The model view is set to the correct scale for printing. | 模型视图设定为正确的打印比例。 | 制图规范 | 2 | view; scale
Interoperability allows different software to share model data. | 互操作性使不同软件共享模型数据。 | BIM标准 | 3 | interoperability; model data
Please send the meeting minutes to all attendees by Friday. | 请在周五前把会议纪要发给所有参会者。 | 职场沟通 | 1 | minutes; attendee
The deadline for the foundation inspection is next Monday. | 基础验收的截止日期是下周一。 | 职场沟通 | 1 | deadline; inspection
Could you confirm the delivery date for the steel beams? | 你能确认钢梁的交货日期吗？ | 职场沟通 | 1 | confirm; delivery date
We need to update the agenda before the design meeting. | 我们需要在设计会议前更新议程。 | 职场沟通 | 2 | agenda; design meeting
The client asked us to revise the facade drawings this week. | 业主请我们本周修改立面图纸。 | 职场沟通 | 2 | client; revise
`
