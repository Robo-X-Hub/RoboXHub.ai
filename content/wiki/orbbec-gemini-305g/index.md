---
title: "Orbbec Gemini 305g：GMSL2 连接的近距腕部 RGB-D 与双彩色相机"
description: "Orbbec Gemini 305g 的 GMSL2 接入、近距 RGB-D、双彩色模式、同步接口与验证步骤。"
lang: zh-CN
tags: ["orbbec", "rgb-d", "gmsl2", "wrist-vision"]
sources:
  - https://www.orbbec.com/gemini-305g/
  - https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf
  - https://github.com/orbbec/OrbbecSDK_v2
---

# Orbbec Gemini 305g：GMSL2 连接的近距腕部 RGB-D 与双彩色相机

![Gemini 305g 相机外观](./assets/01-gemini-305g-product.png)

*图1： Gemini 305g  来源：*[*Orbbec Gemini 305g 产品数据手册*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

> 型号代码：`G40351-291`；接口版本：GMSL2 / FAKRA，另保留评估配置用 USB Type\-C； VID / PID：`0x2BC5 / 0x0842`
>
>





## **一、认识 Gemini 305g**



Gemini 305g 把近距离 RGB\-D 与双彩色采集接入 GMSL2/FAKRA 链路，面向持续运动的机械臂腕部和机器人手眼协同。18 mm 基线、MX6800、全局快门双彩色和 7–50 cm 理想范围服务于近场观察，IP65 机身及锁紧式线缆则面向整机集成。



它与 USB 型号 Gemini  305 的选型差异主要在接口、主机驱动、防护和末端负载。相机厚度为 40 mm、约 116 g，部署前要将载板、解串器和线束弯曲条件一起确定。

![Gemini 305g 官方产品图](./assets/02-gemini-305g-official-product.png)

*图2：Gemini 305g 官方图，来源：*[*Orbbec 产品页*](https://store.orbbec.com/products/gemini-305g)



## **二、产品定位与硬件组成**



Gemini 305g 采用**被动 RGB 双目**：左右彩色相机观察同一目标，经 ISP 和 MX6800 计算视差与深度。自然纹理和可匹配特征是深度基础；照明、曝光、表面纹理和反射会影响结果。



官方产品数据手册列出了相机内存在的双 RGB、ISP、MX6800 和 USB 链路，但并没有将 IMU、激光散斑模块或 LRM 单点测距模块列入 Gemini 305 相机的硬件架构图，所以需要运动状态融合时，还需要结合机器人关节状态或外置惯性传感器来实现。

![Gemini 305g 双 RGB、ISP、MX6800 与 USB 数据路径](./assets/03-gemini-305g-data-path.png)

*图3：Gemini 305g 相机的双 RGB、ISP、MX6800 与 USB 数据路径，来源：*[*官方 Gemini 305g 产品数据手册*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)



|模块 / 输出|功能|使用重点|
|---|---|---|
|左右全局快门 RGB|双目观测与双彩色采集|关注左右曝光、白平衡和同步|
|MX6800 \+ ISP|机内深度处理与彩色成像|减轻主机基础立体匹配计算|
|Depth|Y16 深度数据|读取实际深度比例，转换到 mm / m|
|SDK 中的 IR / 灰度流|支持调试、曝光与图像采集|不应据此推断机内另有独立主动 IR 模组|
|对齐与点云|RGB\-D 坐标对应与几何表达|再接续机器人外参和目标算法|
|GMSL2 / USB|数据、供电与相关同步信号|GMSL 是部署主路径，USB 为初始评估配置|

Orbbec 官网的 Gemini 305g 产品页面中将 Optical Transmission 标为“Visible \+ Near Infrared”，而产品数据手册第 10、16 页分别将 Depth Filter、RGB 模组 Filter Type 标为“IR\-Cut”。公开资料尚未解释这些字段的对应关系，所以无法据此确定相机完整的光谱响应，也不能推断存在硬件修订或光学定制版本，从而相机的近红外响应能力需向 Orbbec 进行确认。



## **三、成像、输出与核心能力**



### **近距几何与宽视场，服务于“看清手边”**



18 mm 基线适合紧凑近距结构。标称深度视场为 H 88° × V 65° ±3°（1280 × 800、20 cm），完整彩色视场为 H 94° × V 68° ±3°。这些视场有明确距离与模式条件，目标贴近镜头后还需检查左右视场重叠、遮挡和边缘有效深度。



Orbbec 官网使用“15 cm 亚毫米精度”描述近距表现，但是该宣传点没有在产品数据手册中给出完整统一的测试条件。因此在实际的工程应用选型时，需要进一步和 Orbbec 官方工程师确认相关应用表现。



### **Depth \+ Color 与 Dual Color 两种采集路线**



Gemini 305g 也支持 **Depth \+ Color** 和 **Dual Color** 两种输出模式。Depth \+ Color 提供深度几何与彩色纹理，可用于目标三维定位、RGB\-D 感知和抓取引导；Dual Color 输出左右两路彩色图像，适合自定义立体视觉算法、多视角研究及视觉基础模型数据采集。开发者可通过设备预设与数据流配置切换模式，并按任务需求选择分辨率、帧率和输出格式。



但要注意的是，Gemini 305g 的彩色传输格式和可用帧率随接口而有所不同，如图4\~图8所示， **GMSL 链路采用 YUYV 格式传输彩色数据**，应用所需的其他图像格式可由 SDK 转换获得；**USB 链路支持左彩色 MJPEG 输出**，高分辨率下的 60 fps 能力需结合具体通道和格式条件确认。

以 **Dual Color 模式**为例，当右彩色流采用 **1280 × 800 或 1280 × 720** 分辨率时，手册列出的 USB 最高帧率为 **30 fps**，GMSL 对应配置则最高支持 **60 fps**。因此，配置双彩色采集时，应分别核对左右通道在所选接口下支持的分辨率、格式与帧率组合。

![USB 接口 Depth + Color 模式的数据流与帧率](./assets/04-usb-depth-color-stream-modes.png)

*图4：Gemini 305g 相机的 USB 3\.0 接口在 Depth \+ Color 模式下的数据流分辨率以及帧率表，来源：*[*官方 Gemini 305g 产品数据手册*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![GMSL 接口 Depth + Color 模式的数据流与帧率](./assets/05-gmsl-depth-color-stream-modes.png)

*图5：Gemini 305g 相机的 GMSL 接口在 Depth \+ Color 模式下的数据流分辨率以及帧率表，来源：*[*官方 Gemini 305g 产品数据手册*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![GMSL 接口 Depth + Color 模式的数据流与帧率续表](./assets/06-gmsl-depth-color-stream-modes-continued.png)

*图6：Gemini 305g 相机的 GMSL 接口在 Depth \+ Color 模式下的数据流分辨率以及帧率表（续），来源：*[*官方 Gemini 305g 产品数据手册*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![USB 接口 Dual Color 模式的数据流与帧率](./assets/07-usb-dual-color-stream-modes.png)

*图7：Gemini 305g 相机的 USB 3\.0 接口在 Dual Color 模式下的数据流分辨率以及帧率表，来源：*[*官方 Gemini 305g 产品数据手册*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![GMSL 接口 Dual Color 模式的数据流与帧率](./assets/08-gmsl-dual-color-stream-modes.png)

*图8：Gemini 305g 相机的 GMSL 接口在 Dual Color 模式下的数据流分辨率以及帧率表，来源：*[*官方 Gemini 305g 产品数据手册*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)



### **D2C 与硬件降采样**



如图9和图10所示，官方产品数据手册指出，Gemini 305 相机的软件 D2C 接受较广的深度输入；而硬件 D2C 接受 848 × 530 / 848 × 480 / 640 × 480 深度，再映射到目标彩色尺寸。例如 Depth 848 × 530 → Color 1280 × 800 在表中列出，其中的原生 1280 × 800 Depth 可先用软件对齐验证。

![软件 D2C 数据流分辨率](./assets/09-software-d2c-stream-resolutions.png)

*图9：Gemini 305g 相机的产品数据手册列出的软件 D2C 数据流分辨率，来源：*[*官方 Gemini 305g 产品数据手册*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![硬件 D2C 数据流分辨率](./assets/10-hardware-d2c-stream-resolutions.png)

*图10：Gemini 305g 相机的产品数据手册列出的硬件 D2C 数据流分辨率，来源：*[*官方 Gemini 305g 产品数据手册*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)



对于打算进行硬件降采样，可在相机端按设定倍率降低输出分辨率，例如将 **1280 × 800** 调整为 **640 × 400、424 × 266 或 320 × 200**，从而减少数据传输量和后续处理开销。但是要注意，分辨率降低也会影响图像对细节的表达，因此，对于边缘定位和细小目标识别等任务，建议应该结合目标尺寸与定位精度要求，评估物体轮廓、边缘及细小结构的保留情况，再选择合适的降采样配置。



### **多机同步与机器人坐标**



Gemini 305 相机支持软件触发、硬件同步及多机采集，如图11\~图14所示，正式 GMSL 部署应结合串行器/解串器的同步信号映射、驱动和设备树；Type\-C 的同步 I/O 则按评估链路的 SBU 引脚设置确认。此外还要注意，同步用的逻辑信号与 USB 5 V 电源是不同通路，应仔细按针脚方向及线束来连接。

![USB Type-C 接口引脚分布](./assets/11-usb-type-c-pin-layout.png)

*图11：Gemini 305g 相机的 Type\-C 接口引脚分布图 来源：*[*官方 Gemini 305g 产品数据手册*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![USB Type-C 接口引脚功能定义](./assets/12-usb-type-c-pin-functions.png)

*图12：Gemini 305g 相机的 Type\-C 接口引脚功能定义 来源：*[*官方 Gemini 305g 产品数据手册*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![GMSL 接口引脚功能定义](./assets/13-gmsl-pin-functions.png)

*图13：Gemini 305g 相机的 GMSL 接口引脚功能定义 来源：*[*官方 Gemini 305g 产品数据手册*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![GMSL 接口引脚功能定义续表](./assets/14-gmsl-pin-functions-continued.png)

*图14：Gemini 305g 相机的 GMSL 接口引脚功能定义（续） 来源：*[*官方 Gemini 305g 产品数据手册*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

关于深度与彩色坐标在左 RGB 光心定义，如图15所示，应该是轴向 X 向右、Y 向下、Z 向前；机械安装参考与光学原点之间还需变换。手眼标定把相机坐标接到末端/基座坐标，时间同步不能替代这一步。

![相机几何坐标系标定示意图](./assets/15-camera-coordinate-calibration.png)

*图15：Gemini 305g 相机的几何坐标系标定示意图 来源：*[*官方 Gemini 305g 产品数据手册*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)



## **四、核心规格与条件化解读**

|参数|Gemini 305g|条件与解释|
|---|---|---|
|深度技术 / 基线|被动 RGB 双目 / 18 mm|依赖纹理、照明与匹配质量|
|理想工作范围|7–50 cm|优先用于机构与工作距离规划|
|公布工作范围|4–100 cm\+|手册表为 4–100 cm；官网写 cm\+；最近端有模式条件|
|Depth 代表配置|1280 × 800 @ 30 fps；848 × 480 @ 60 fps|其他模式见详细表，不能同时取所有上限|
|深度 FOV|88° × 65°，±3° @ 20 cm|1280 × 800|
|RGB|全局快门；最高 1280 × 800 @ 60 fps|接口、左右通道和格式分别核对|
|RGB FOV|94° × 68°，±3°|16:10，完整彩色视场|
|Depth Accuracy|≤±1\.8%|1280 × 800、50 cm、中心 90% × 90% ROI|
|Spatial Precision|≤1%|同上，空间 RMS 噪声|
|Temporal Precision|≤0\.5%|同上，帧间深度波动|
|Fill Rate|≥99\.5%|反射率 \>80% 的有纹理/特征平面，指定 ROI|
|尺寸 W × H × D|42 × 42 × 40 mm|插头和弯线空间另计|
|重量|116 g（官网 ±10 g）|末端负载需加入支架与线束|
|电源|GMSL 12 V ≥500 mA；评估 USB 5 V ≥700 mA|解串板与主机电源另计|
|功耗|GMSL 平均 ≤2\.6 W、峰值 ≤3\.2 W；USB 平均 ≤2\.1 W、峰值 ≤2\.8 W|典型 GMSL 2\.11 W，近距高负载参考 2\.47 W|
|防护|IP65|配套 GMSL 接口正确连接、紧固，USB 盖板完整|
|环境温度|\-10–45 ℃ @ 128；\-10–40 ℃ @ 256|数字指视差搜索长度配置，单位 px|
|安装孔|底部 1 × UNC、4 × M3|插入深度与扭矩按本型号 CAD 确认|

空间精密度与距离准确度分别衡量；90% × 90% ROI 是画面面积 81%。官网“最高温度 60 ℃”类描述应区分机身背面温度与环境温度，不能按 60 ℃环境运行。



### **Min\-Z 与视差搜索长度**



|深度分辨率/px|256 px|128 px|64 px|
|---|---|---|---|
|1280 × 800 / 1280 × 720|50 mm|95 mm|185 mm|
|848 × 530 / 848 × 480|35 mm|65 mm|125 mm|
|640 × 480|32 mm|55 mm|115 mm|

**官方产品数据手册指出，256 px 的视差搜索偏移量仅在 Close\-Range 类预设支持**



### **代表性数据模式**



|模式|推荐验证起点|提高性能时关注|
|---|---|---|
|常规 Depth \+ Color|Default；1280 × 800 @ 30 fps|光照、左右曝光、目标纹理与并发|
|60 fps Depth|848 × 530 或 848 × 480|固件 / SDK 对应支持，垂直视场比例不同|
|Close Range Default|848 × 530、256 px；先 30 fps|明确近距条件，温度上限降至 40 ℃|
|Dual Color|左右彩色先各 30 fps|接口、左右通道格式、白平衡及时间同步|
|硬件降采样|从已验证原始流逐级减少像素|保存降采样因子和标定后的对应内参|

上表中的 Depth \+ Color 与 Dual Color 是输出组合，Close Range Default 是近距预设，实际工程应用中的预设名称与属性应该以固件中的枚举为准。此外，USB 2\.0 的高分辨率深度通常只有 5/10 fps，需特别注意不要用 USB 3\.0 或 GMSL 的上限来设计功能。



## **五、接口、安装与使用条件**



Gemini 305g 正式部署采用 **GMSL2 链路**，典型连接路径为：**相机 → 配套 FAKRA 同轴线 → 解串器／相机板 → MIPI CSI\-2 → 受支持主机**。选型与配置时，应同时核对主机、解串板、平台驱动、串行器／解串器配置及设备树的兼容性，确保硬件连接与软件适配相互匹配。USB Type\-C 接口主要用于初始评估与配置，正式集成应以 GMSL 链路的验证结果为依据。



机械安装可使用机身底部的 **1 × 1/4\-20 UNC 和 4 × M3** 安装孔。相较 Gemini 305，305g 的厚度与重量更大，应将相机、支架及线束一并纳入末端负载与运动惯量评估。安装时需保证支架刚性和视场无遮挡，并合理布置线束固定点，为同轴线的弯曲及腕部运动预留空间。



相机的 **IP65 防护能力以配套 GMSL 接口正确连接并可靠紧固为前提**，同时需保持 USB 盖板及其他密封结构完整。使用 USB 接口进行调试时，应根据实际插接与密封状态重新确认防护条件。



涉及多机同步时，应区分 **GMSL MFP** 与 **USB SBU** 两条信号路径。产品数据手册中的两类引脚表分别对应各自接口，同步信号的映射、电平和脉宽需结合所选链路、主机方案及驱动配置需要分别核对。



## **六、应用案例**



### **1\. 动态腕部视觉与连续抓取观察**



GMSL 线束和锁紧连接便于纳入持续运动的腕部系统，近距 RGB\-D 可观察工件与夹爪关系。线缆本身的动态寿命、弯曲半径与相机连接稳定性仍需按整机动作验证。

![动态腕部视觉与连续抓取案例](./assets/16-wrist-vision-grasping.png)



### **2\. 人形机器人手眼协同与工具操作研究**



近距彩色与深度可为双手操作提供局部观察，双彩色也可服务于多视角感知。工具使用和灵巧操作是系统研究方向，需要接续关节状态、坐标链、动作策略与反馈控制；相机提供视觉输入。

![人形机器人手眼协同案例](./assets/17-humanoid-hand-eye-coordination.png)



### **3\. 双彩色、近距三维与视觉模型数据采集**



Depth \+ Color 与 Dual Color 可分别支持 RGB\-D 样本和左右彩色样本采集。采集项目应记录模式、曝光策略、左右色彩一致性、时间戳、内参和机器人状态，避免把不同模式的数据直接当作同一同步组合。

![双彩色与近距三维数据采集案例](./assets/18-dual-color-3d-data-collection.png)



## **七、与 Gemini 305 的比较与选择**



|对比项|Gemini 305|Gemini 305g|
|---|---|---|
|感知基础|18 mm RGB 双目、MX6800、全局快门|同类近距 RGB 双目平台|
|理想 / 公布工作范围|7–50 cm / 4–100 cm\+|7–50 cm / 4–100 cm\+|
|主连接|USB 3\.0 Type\-C，兼容 USB 2\.0|GMSL2 / FAKRA；Type\-C 用于初始评估和配置|
|尺寸 W × H × D|42 × 42 × 23 mm|42 × 42 × 40 mm|
|官网重量|68 g ±10 g|116 g ±10 g|
|防护|IP54，匹配线缆插入锁紧后|IP65，配套 GMSL 接口连接与紧固后|
|供电|USB 5 V ≥700 mA|GMSL 12 V ≥500 mA；评估 USB 5 V ≥700 mA|
|功耗|手册最大平均 ≤2\.0 W|GMSL 平均 ≤2\.6 W、峰值 ≤3\.2 W；USB 平均 ≤2\.1 W、峰值 ≤2\.8 W|
|安装孔|底部 UNC \+ 2 × M3；背部 2 × M3|底部 UNC \+ 4 × M3|
|主机部署|SDK v2 与 USB 主机|SDK v2 \+ 相应 GMSL 解串器、平台驱动和设备树|
|更适合优先评估的项目|轻量末端、USB 原型、桌面或手眼视觉|机器人内部同轴布线、动态腕部、更高防护要求|

以上用途建议属于结合规格的工程判断，305g 增加的结构与驱动成本应纳入整机评估。两款 Min\-Z 表来自不同版本，详见各自页面，但并不是说其中一款在所有场景更近或更准。若现有主机具备经过适配的 GMSL 扩展，并需要在运动部件中安排同轴走线，可优先评估 305g；若末端负载、厚度和 USB 调试便利更关键，可比较更轻薄的 305。



## **八、软件与开发资源**



|入口|用途|本型号关注点|
|---|---|---|
|[Orbbec SDK v2](https://github.com/orbbec/OrbbecSDK_v2)|C/C\+\+、设备、帧、D2C、点云与属性|SDK v1 不支持；按精确型号核对|
|[Viewer / SDK Releases](https://github.com/orbbec/OrbbecSDK_v2/releases)|枚举、模式、图像、参数与录制|匹配系统、CPU 架构与固件|
|[pyorbbecsdk](https://github.com/orbbec/pyorbbecsdk)|Python 算法与数据采集|使用 SDK v2 对应分支|
|[ROS 2 Wrapper](https://github.com/orbbec/OrbbecSDK_ROS2)|图像、点云、TF 与机器人软件|读取型号启动文件、流组合和 QoS 配置|
|[305 文档中心](https://doc.orbbec.com/documentation/Gemini%20305%20Documentation/)|手册、固件、CAD 与专题|305 与 305g 各用独立手册|
|[MIPI 平台驱动](https://github.com/orbbec/MIPI_Camera_Platform_Driver)|GMSL 驱动、设备树、适配源码|使用 305G 行，不能仅按 335Lg 包安装|
|[GMSL 主机支持](https://doc.orbbec.com/documentation/GMSL%20Camera%20Platform%20Compatibility%20%26%20Multi-Camera%20Sync/Orbbec%20GMSL%20Cameras%20Supported%20Hosts%20and%20System%20Requirements)|选整机、载板、解串器|兼容表与具体驱动包共同核对|

当前驱动矩阵以 Gemini 305g 列出 AGX Orin、Orin NX 和 Thor 参考平台，支持相应 MAX9296 / MAX96712 板卡；最低驱动 V1\.2\.12、推荐 V1\.2\.21。JetPack 6\.0/6\.2/7\.2 与各板卡有组合条件，Thor/特定板卡的 7\.2 支持需对应驱动版本。USB 评估路径与 GMSL Linux/Jetson 驱动支持范围分别判断。



### **近期固件能力与版本条件**



当前 SDK 矩阵推荐两款使用固件 **1\.1\.20**；完整新功能推荐配套 **SDK 2\.10\.6**。305 的最低固件为 1\.0\.30，305g 为 1\.0\.70。最低可识别版本与全部新功能可用版本应分开理解。



|1\.1\.20 变更记录中的能力|文档要求的 SDK 下限|使用重点|
|---|---|---|
|848 × 530 / 424 × 266 的 Depth / IR 60 fps|2\.8\.6|仍受接口、输出模式和并发条件限制|
|HDR 交替帧，30 fps 及以上|2\.9\.3|属于软件版本能力；验证合并输出与运动效果|
|USB Type\-C 同步 I/O 电平设置|2\.9\.3|按接口配置与线束定义，不能把 VBUS 当同步信号|
|开流前配置视差范围、offset 与 AE ROI|2\.9\.3|需要相应固件；旧组合按实际可配置时机操作|
|Ghost image filtering|2\.10\.6|面向弱纹理和重复纹理的深度噪声筛选，需评估有效点损失|

1\.1\.20 还改进双彩色一致性、白平衡、触发和开关流稳定性；同步模式需在开流前配置，已开流后切换不再支持。项目应记录并锁定已验证的固件、SDK、预设和曝光策略。更多详情信息可以参考[固件发布与配套版本](https://doc.orbbec.com/documentation/Datasheet/Firmware%20Release%20of%20Gemini%20305)与[官方变更记录](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Gemini%20305%20Series%20Firmware_changelog.pdf)。



## **九、快速上手：从首帧到近距与双彩色验证**



\> **通用教程引用**：奥比中光相机通用快速上手教程（发布时关联已完成的飞书文档）。SDK / Viewer 安装、系统权限及 Python / ROS 2 环境配置统一引用通用教程；本节补充 305g 的 GMSL 链路与模式检查。



软件安装和常规界面操作引用[官方 Viewer 教程](https://orbbec.github.io/OrbbecSDK_v2/docs/tutorial/orbbecviewer.html)与[GMSL 平台驱动教程](https://github.com/orbbec/MIPI_Camera_Platform_Driver/blob/main/doc/Orbbec_G300_Series_GMSL_Camera_Driver_Quick_Start_Guide.md)；以下保留本型号首轮检查与参数条件。



### **准备与连接**



\- Gemini 305g、稳固支架、约 15–30 cm 的有纹理漫反射目标，照明充足。

\- 受支持主机与解串板、配套同轴线、相机侧 12 V ≥500 mA 能力；主机与解串板另行供电。

\- USB Type\-C 可先用于评估和配置；正式部署再完成 GMSL 链路验证。

\- 新固件需要新功能时，按前文版本表准备 SDK；升级操作另按官方指南实施。



### **在 Viewer 中得到第一组数据**



1\. 如先走 USB 评估，使用 Type\-C 和合适的 5 V 数据供电；如走 GMSL，按当前驱动教程连接同轴、解串板与主机，安装匹配 JetPack/L4T、内核和设备树的驱动。

2\. GMSL 路径可用以下只读检查定位版本与视频节点；节点编号按系统实际结果，不能固定套用其他相机编号。



```bash
dpkg-query -W nvidia-l4t-core
uname -r
cat /sys/module/g300/version
ls /dev/video*
```



3\. 打开 Viewer，确认 Gemini 305g、PID 0x0842、序列号、固件和当前接口；先选 Default，保持自动曝光和独立采集模式。

4\. 先开 Depth 1280 × 800 @ 30 fps；再开左 Color 同分辨率 @ 30 fps。GMSL 按 YUYV 路径，USB 可先用 MJPEG。

5\. 查看系统支持的灰度流，再用软件 D2C 和点云检查目标几何。没有 IMU 输出不作为故障项。

6\. 保存配置和录制，确认稳定后再测试 Close Range、60 fps 或多机。同步模式在开流前设置。



**预期结果**：设备正确识别，目标在 RGB 与深度中连续更新，点云具有合理的近距几何；所选并发配置不持续掉帧。该结果是数据链路基线，不能代替抓取成功率或测量精度验证。



### **进一步验证 Close Range 与 Dual Color**



1\. 停止数据流，先选设备实际提供的 Close Range Default / Close\-Range 类预设，再选择允许的 256 px 搜索长度。

2\. 需要验证公开 4 cm 能力时，可选 848 × 530；从较远位置逐步移近，同时检查遮挡、纹理、曝光和机身温度。1280 × 800 的表列 Min\-Z 为 50 mm。

3\. 旧固件可能要求开流后才可修改部分属性；1\.1\.20 配套相应 SDK 才支持开流前配置。以属性枚举和读回值确认，不把“选过 256”当作已生效。

4\. 另行停流，切换 Dual Color 类预设，再分别开启左右 Color；先各用 30 fps，核对时间戳和左右成像一致性。USB 与 GMSL 的高分辨率右彩色帧率不同，按前文表述检查。



## **十、常见问题与排查**



|现象|检查顺序|
|---|---|
|无法识别设备|确认 USB 评估或 GMSL 路径 → 供电/线材 → 平台驱动/设备树 → 节点 → SDK|
|近处出现无效深度|分辨率与 Min\-Z → Close\-Range 预设 → 256 读回 → 纹理、遮挡和曝光|
|256 不可选或未生效|先核对预设、型号、固件/SDK 与属性可配置时机，再看读回|
|白色平面或镜面孔洞多|检查照明、纹理、反射与左右图像，再比较预设/滤波|
|彩色达不到 60 fps|接口 → 左右通道 → MJPEG/YUYV → 分辨率与并发|
|切到 Dual Color 后原流异常|停流重新枚举；按当前模式启动正确传感器；查看固件修复记录|
|点云尺度或坐标异常|读取 depth scale、内外参 → 确认降采样 → 相机/机器人坐标变换|
|同步或触发失效|开流前设置同步模式，核对链路、电平、脉宽和固件/驱动配套|



## **十一、重要使用提醒**



\- 优先按 7–50 cm 规划操作距离，近距边界必须保留分辨率和预设条件。

\- 纹理、照明和目标材质决定被动双目能否稳定匹配；弱纹理滤波也需评价点损失。

\- 全局快门改善逐行畸变，动态效果还取决于曝光、照明、振动与算法。

\- 256 px 配置的环境温度上限为 40 ℃，背面壳温上限不等于环境上限。

\- GMSL 主机、解串器和驱动成组验证；IP65 按正式连接状态验收。



## **十二、技术参考资料**



|资料|入口|
|---|---|
|产品与规格|[Gemini 305g](https://www.orbbec.com/gemini-305g/)|
|本型号手册|[官方 V1\.1](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)|
|SDK / Viewer|[SDK v2](https://github.com/orbbec/OrbbecSDK_v2)；[Viewer 教程](https://orbbec.github.io/OrbbecSDK_v2/docs/tutorial/orbbecviewer.html)|
|固件与功能版本|[发布页](https://doc.orbbec.com/documentation/Datasheet/Firmware%20Release%20of%20Gemini%20305)；[变更记录](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Gemini%20305%20Series%20Firmware_changelog.pdf)|
|CAD|[305g CAD 入口](https://doc.orbbec.com/documentation/Gemini%20305%20Documentation/)|
|GMSL 平台|[主机兼容表](https://doc.orbbec.com/documentation/GMSL%20Camera%20Platform%20Compatibility%20%26%20Multi-Camera%20Sync/Orbbec%20GMSL%20Cameras%20Supported%20Hosts%20and%20System%20Requirements)；[驱动仓库](https://github.com/orbbec/MIPI_Camera_Platform_Driver)|
|相关独立 Wiki|Gemini 305（待导入）；Gemini 435Le（待导入）|
