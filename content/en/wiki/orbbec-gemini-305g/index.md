---
title: 'Orbbec Gemini 305g: GMSL2 Close-Range Wrist RGB-D and Dual Color'
description: GMSL2 integration, close-range RGB-D, dual-color mode, synchronization, and verification for Orbbec Gemini 305g.
lang: en
tags:
- orbbec
- rgb-d
- gmsl2
- wrist-vision
sources:
- https://www.orbbec.com/gemini-305g/
- https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf
- https://github.com/orbbec/OrbbecSDK_v2
translationSourceSha256: 4be53236525a33dd05fa5c32f294af40934cc05619681e61f418ca0979696fb5
---

# Orbbec Gemini 305g: GMSL2 Close-Range Wrist RGB-D and Dual Color

> Machine translation · [Chinese original](../../../wiki/orbbec-gemini-305g/index.md)

![Gemini 305g Camera Appearance](../../../wiki/orbbec-gemini-305g/assets/01-gemini-305g-product.png)

*Figure 1: Gemini 305g Source:*[*Orbbec Gemini 305g Product Data Manual*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

> Model code:`G40351-291`； Interface version: GMSL2 / FAKRA, with the exception of USB Type-C for assessment configuration;  VID / PID：`0x2BC5 / 0x0842`
>
>





## 1. Getting to Know Gemini 305g



Gemini 305g brings close-range RGB-D and dual-color capture to a GMSL2/FAKRA connection for robot wrists in continuous motion and hand-eye coordination. Its 18 mm baseline, MX6800 processor, dual global-shutter color cameras, and ideal 7–50 cm range support close-range observation. The IP65 housing and locking cable are designed for robot integration.



Compared with the USB Gemini 305, the main selection differences are the interface, host drivers, protection rating, and end-effector payload. The camera is 40 mm thick and weighs about 116 g. Check the mounting bracket, cable routing, and cable bend radius before deployment.

![Gemini 305g official product chart](../../../wiki/orbbec-gemini-305g/assets/02-gemini-305g-official-product.png)

*Figure 2: Gemini 305g Official chart, source:*[*Orbbec Product Page*](https://store.orbbec.com/products/gemini-305g)



## 2. Product Positioning and Hardware



Gemini 305g**Passive RGB binary**: Left and right colour cameras observe the same target and calculate disparity and depth through the ISP and MX6800. Natural texture and matching characteristics are the foundation of depth; Lighting, exposure, surface texture and reflection affect results.



The official product data manual lists the dual RGB, ISP, MX6800 and USB links that exist inside the camera, but does not include IMU, laser dispersion or LRM single-point ranging modules in the hardware chart of the Gemini 305 camera, so that when moving the state of movement is required, it needs to be combined with a robotic joint or external inertial sensor.

![Gemini 305g Double RGB, ISP, MX6800 and USB data path](../../../wiki/orbbec-gemini-305g/assets/03-gemini-305g-data-path.png)

*Figure 3: Gemini 305g camera double RGB, ISP, MX6800 and USB data path, source:*[*Official Gemini 305g Product Data Manual*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)



|Module / Output|Functions|Use focus|
|---|---|---|
|Left and Left global shutter RGB|Double-observation and dual color capture|Focus on right-and-right exposure, white balance and sync|
|MX6800 \+ ISP|Indoor depth processing and colour imaging|Reduce host base 3D matching calculations|
|Depth|Y16 depth data|Read the actual depth ratio, convert to mm / m|
|IR/ Grayflow in SDK|Support debugging, exposure and image capture|This should not be the basis for inference that there is an independent active IR module inside the aircraft.|
|Alignment with point cloud|RGB-D coordinates should be geometrically expressed|And then we'll renew the robot. extrinsic parameters and target algorithms|
|GMSL2 / USB|Data, power supply and associated synchronized signals|GMSL is the deployment main path, USB for initial assessment configuration|

Gemini 305g product page of the Orbbec official network labels Optical Transmission as "Visible + Near Infrared" and the product data manual 10 and 16 pages labels "IR-Cut" as "Depth Filter, RGB module" and "IR-Cut". The public information has not explained the correspondence between these fields, so that it is not possible to determine the full spectrum response of the camera, nor to assume that there is a hardware revision or optical custom version, so that the near-infrared response capacity of the camera is confirmed to Orbbec.



## 3. Imaging, Outputs, and Core Capabilities



### **Close geometry and width field of view for "see hands"**



18 mm The baseline is suitable for a compact proximity structure. Named Depth field of view With H 88 ° × V 65 ° ±3 °（ 1280 × 800 、 20 cm Full Colour field of view With H 94 ° × V 68 ° ±3 °。 These field of view have clear distance and mode conditions, and the target close to the lens is also required to check the effective depth of the left and right field of view overlaps, occlusion and edges.



The Orbbec official network uses “15 cm sub-millimetre precision” to describe close-range performance, but the pamphlet does not provide a complete and uniform test condition in the product data manual. Therefore, in the selection of actual engineering applications, further confirmation of the relevant application performance with Orbbec official engineers is required.



### **The two capture routes of Deep + Color and Dual Color**



Gemini 305g also supports **Depth \+ Color** and **Dual Color** Two modes of output. Decth + Color provides depth geometry and colour texture that can be used for target 3D positioning, RGB-D perception and capture guidance; The Dual Color output of the left and right two-way colour images is suitable for the self-defined stereovisual algorithms, multi-perspective studies and visual base model data capture. Developer can switch mode by preseting the device to the data stream configuration and select resolution, frame rate and output formats according to mission needs.



However, it should be noted that the colour transmission format and available frame rate of Gemini 305g varies with the interface, as shown by Figure 4~Figure 8, **GMSL links transfer colour data in YuYV format**, other image formats required for application can be obtained by SDK conversion;**USB link for left colour MJPEG output**, 60 fps capabilities under high resolution need to be identified in conjunction with specific corridor and format conditions.

Here. **Dual Color Mode**For example, when the right colour stream is used **1280 × 800 or 1280 × 720** The maximum USB frame rate listed in the manual for resolution is **30 fps**, GMSL matching configuration is most supported **60 fps**。 Therefore, dual color capture should be configured separately to check the resolution, format and combination of frame rate supported by the left and right channels under the selected interface.

![USB interface Depth + Color mode data stream with frame rate](../../../wiki/orbbec-gemini-305g/assets/04-usb-depth-color-stream-modes.png)

*Figure 4: Gemini 305g camera USB 3.0 interface with data flow resolution in the Depth + Color mode and table frame rate, source:*[*Official Gemini 305g Product Data Manual*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![GMSL interface Decth + Color mode data stream with frame rate](../../../wiki/orbbec-gemini-305g/assets/05-gmsl-depth-color-stream-modes.png)

*Figure 5: Gemini 305g camera gMSL interface at data flow resolution in the Depth + Color mode and frame rate table, source:*[*Official Gemini 305g Product Data Manual*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![GMSL interface Depth + Color mode data flow and frame rate continuation](../../../wiki/orbbec-gemini-305g/assets/06-gmsl-depth-color-stream-modes-continued.png)

*Figure 6: Gemini 305g camera gMSL interface at data flow resolution and frame rate table (continued), source:*[*Official Gemini 305g Product Data Manual*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![USB interface Dual Color mode data stream with frame rate](../../../wiki/orbbec-gemini-305g/assets/07-usb-dual-color-stream-modes.png)

*Figure 7: Gemini 305g camera USB 3.0 interface with data flow resolution in the Dual Color mode and table frame rate, source:*[*Official Gemini 305g Product Data Manual*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![GMSL interface Dual Color mode data flow with frame rate](../../../wiki/orbbec-gemini-305g/assets/08-gmsl-dual-color-stream-modes.png)

*Figure 8: Gemini 305g camera gMSL interface in the Dual Color mode data flow resolution and frame rate table, source:*[*Official Gemini 305g Product Data Manual*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)



### **D2C Substrate sampling with hardware**



As indicated in Figure 9 and Figure 10, the official product data manual states that Gemini 305 camera software D2C accepts a wider depth input; And the hardware D2C accepts 848 × 530 / 848 × 480 / 640 × 480 depth, which is then mapped to the target colour size. For example, Decth 848 × 530 → Color 1280 × 800 is listed in the table where the original 1280 × 800 Decth can first be verified with software.

![Software D2C Data Stream Resolution](../../../wiki/orbbec-gemini-305g/assets/09-software-d2c-stream-resolutions.png)

*Figure 9: Gemini 305g Software listed in the product data manual of the camera D2C Data flow resolution, source:*[*Official Gemini 305g Product Data Manual*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![Hardware D2C Data flow resolution](../../../wiki/orbbec-gemini-305g/assets/10-hardware-d2c-stream-resolutions.png)

*Figure 10: Gemini 305g Hardware listed in the product data manual for the camera D2C data flow resolution, source:*[*Official Gemini 305g Product Data Manual*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)



For the intended hardware drop sampling, the output resolution can be reduced at the set multiple at the camera end, for example, by **1280 × 800** Adjust to **640 × 400, 424 × 266 or 320 × 200**, thereby reducing data transmission and subsequent processing costs. It should be noted, however, that lower resolution also affects the image ' s expression of detail, and it is therefore recommended that for missions such as edge positioning and small target identification, the retention of the object ' s contours, edges and fine structures should be assessed in the context of target size and positioning precision requirements, before selecting the appropriate downsamp configuration.



### **multi-camera synchronization Coordinates with robots**



Gemini 305 camera support software trigger, hardware sync and multiples capture, as indicated in Figure 11~Figure 14, formal GMSL deployments should be combined with a synchronized signal map, driver and device tree; Type-C sync I/O is confirmed by the assessment link SBU pin settings. It should also be noted that the logical signal used for synchronization is a different route from the USB 5 V power, which should be carefully connected to the direction of the needle's foot and the wire beam.

![USB Type-C interface pin distribution](../../../wiki/orbbec-gemini-305g/assets/11-usb-type-c-pin-layout.png)

*Figure 11: Gemini 305g Camera Type-C interface pin distributed by:*[*Official Gemini 305g Product Data Manual*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![USB Type-C interface pin functional definition](../../../wiki/orbbec-gemini-305g/assets/12-usb-type-c-pin-functions.png)

*Figure 12: Gemini 305g Camera Type-C interface pin functional definition*[*Official Gemini 305g Product Data Manual*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![GMSL interface pin functional definition](../../../wiki/orbbec-gemini-305g/assets/13-gmsl-pin-functions.png)

*Figure 13: Gemini 305g camera gMSL interface pin functional definition source:*[*Official Gemini 305g Product Data Manual*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

![GMSL interface pin function definition continuation](../../../wiki/orbbec-gemini-305g/assets/14-gmsl-pin-functions-continued.png)

*Figure 14 ：Gemini 305g GMSL interface for cameras pin Functional definition (continued) Source:*[*Official Gemini 305g Product Data Manual*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)

For the definition of depth and colour coordinates in the left RGB light heart, as shown in Figure 15, it should be the axis X to the right, Y to the lower, Z to the right; There is also a need for a change between the mechanical installation reference and the optical source. hand-eye calibration Pass the camera coordinates to the end/base coordinates and time synchronisation cannot replace this step.

![Geometric map of the camera coordinates](../../../wiki/orbbec-gemini-305g/assets/15-camera-coordinate-calibration.png)

*Figure 15 ：Gemini 305g Geometric map of the camera coordinates*[*Official Gemini 305g Product Data Manual*](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)



## 4. Core Specifications and Test Conditions

|Parameters|Gemini 305g|Conditions and explanations|
|---|---|---|
|Depth Technology / Baseline|Passive RGB binary / 18 mm|Dependence on texture, lighting and matching quality|
|Desirable terms of reference|7–50 cm|Priority for agency and work distance planning|
|Publication of terms of reference|4–100 cm\+|The manual form is 4–100 cm; cm+; Recent End Mode Condition|
|Decth Representative Configuration|1280 × 800 @ 30 fps；848 × 480 @ 60 fps|Other models are shown in the detailed table and not all ceilings can be taken at the same time|
|Depth FOV|88° × 65°，±3° @ 20 cm|1280 × 800|
|RGB|global shutter; Maximum 1280 × 800 @ 60 fps|Check interfaces, left and right channels, and format, respectively|
|RGB FOV|94° × 68°，±3°|16: 10, full colour field of view|
|Depth Accuracy|≤±1\.8%|1280 × 800, 50 cm, centre 90 %x 90 % ROI|
|Spatial Precision|≤1%|Idem, space RMS noise|
|Temporal Precision|≤0\.5%|Idem, interspecies depth fluctuations.|
|Fill Rate|≥99\.5%|Textile/Performance plane for reflectivity \>80%, specify ROI|
|Dimension W x H x D|42 × 42 × 40 mm|Plug-in and curve-line space other than|
|Weight|116 g (official network ±10 g)|End load needs to be added to the frame and beam|
|Power|GMSL 12 V ≥500 mA； Assessment USB 5 V ≥700 mA|deserializer board Separated from host power|
|Work|GMSL average ≤2.6 W, peak ≤3.2 W; USB Average ≤2.1 W, Peak ≤2.8 W|Typical GMSL 2.11 W, perigee high load reference 2.47 W|
|Protection|IP65|Accompanying GMSL interface correctly connected, secured, USB panel complete|
|Temperature of the environment|\-10–45 ℃ @ 128；\-10–40 ℃ @ 256|Number refers to disparity search length configuration, units px|
|Installation hole|Bottom 1 x UNC, 4 x M3|Insert Depth and Twirl by Type CAD Confirm|

(a) Spatial precision and distance accuracy are measured separately; 90 % x 90 % ROI is the area of the image 81 %. The description of the service network for the "highest temperature 60 °C" class shall distinguish between the back temperature of housing and the temperature of the environment and shall not operate at 60 °C environment.



### **Min-Z and disparity length of search**



|Depth Resolution/px|256 px|128 px|64 px|
|---|---|---|---|
|1280 × 800 / 1280 × 720|50 mm|95 mm|185 mm|
|848 × 530 / 848 × 480|35 mm|65 mm|125 mm|
|640 × 480|32 mm|55 mm|115 mm|

**The official product data manual states that the disparity search offset of 256 px is only supported by presets for the Close-Range category**



### **Representative Data Model**



|Mode|Recommended validation starting point|Focus on improving performance|
|---|---|---|
|General Decth + Color|Default；1280 × 800 @ 30 fps|Light, right and left exposure, target texture, parallel hair.|
|60 fps Depth|848 × 530 or 848 × 480|firmware / SDK matching support with a different ratio of vertical field of view|
|Close Range Default|848 × 530、256 px； First 30 fps|Clear proximity condition, temperature ceiling reduced to 40 °C|
|Dual Color|Left and right colours first. 30 fps|Interface, left and right channel format, white balance and time sync|
|Hardware downsampling|Decrease pixels from certified raw stream to class|Saves the downsampling factor and the corresponding match after marking intrinsic parameters|

Decth + Color in the above table is a combination of outputs, Close Range Default is a preset, and the preset name and attributes in the actual project application should be based on the list in firmware. In addition, the high resolution depth of USB 2.0 is usually only 5/10 fps, with particular attention to not using USB 3.0 or GMSL ceilings to design functions.



## 5. Interfaces, Mounting, and Operating Conditions



Gemini 305g for official deployment **GMSL2 Link**, the typical connection path is:**Camera Queue FAKRA Co-axis → Trigger / Camera Board → MIPI CSI-2 → Supported Host**。 The selection and configuration should check the compatibility of the host, deserializer board, platform drive, serial/string configuration and device tree to ensure that hardware connections match the software. The USB Type-C interface is used primarily for initial assessment and configuration, and formal integration should be based on the validation results of the GMSL link.



Mechanical installation at the bottom of housing **1 × 1/4-20UNC and 4x M3** Installation hole. Compared to Gemini 305, 305g is larger in thickness and weight and the camera, the frame and the wire beam should be included in the end load and movement inertia assessment. Installation shall be carried out in such a manner as to ensure the rigidity of the frame and field of view absence occlusion, and shall reasonably be fixed with a fixed point of line beams, which shall reserve space for the bending of the same axis and for the movement wrist.



The camera. **IP65 Protection capabilities presupposes that the GMSL interface is properly connected and securely secured**, while maintaining the integrity of the USB plaque and other sealed structures. When debugging using the USB interface, the protective conditions shall be reconfirmed according to the actual plug-in and sealing state.



Where multi-camera synchronization is involved, a distinction shall be made between **GMSL MFP** and **USB SBU** Two signal paths. The two pin tables in the product data manual correspond to the respective interfaces, and the map, level and pulse width of the synchronized signal need to be checked separately with the selected link, the host programme and the driver configuration.



## 6. Application Examples



### **1. Dynamic wrist visual and continuous capture observations**



GMSL lines and lock-in links to the wrist system, which allows for continuous movement, close range RGB-D to observe the link between the device and the clamp. The dynamic life of the cable itself, the convection radius and the stability of the camera connection still need to be verified by the whole manoeuvre.

![Dynamic wrist visual and continuous capture cases](../../../wiki/orbbec-gemini-305g/assets/16-wrist-vision-grasping.png)



### **2. Human robotic hand-eye synergy and tool operation studies**



Close-range colour and depth can provide local observations for hand-to-hand operations, and dual color can also serve multi-perspective perceptions. The use of tools and smart operations is the direction of the system, requiring the continuation of the joint status, the chain of coordinates, the action strategy and feedback control; Camera provides visual input.

![A case of human robotic hand-eye synergy.](../../../wiki/orbbec-gemini-305g/assets/17-humanoid-hand-eye-coordination.png)



### **3. dual color, 3D close range and visual model data capture**



Depth + Color and Dual Color can support RGB-D samples and left and right colour samples capture, respectively. capture The project should record patterns, exposure strategies, left-and-right colour consistency, time stamp, intrinsic parameters and robotic state, avoiding using data from different modes as a direct combination of the same sync.

![dual color and close three-dimensional data capture case](../../../wiki/orbbec-gemini-305g/assets/18-dual-color-3d-data-collection.png)



## 7. Choosing Between Gemini 305 and Gemini 305g



|Contrast|Gemini 305|Gemini 305g|
|---|---|---|
|Sensory Foundation|18 mm RGB Double-eye, MX6800, global shutter|Same close RGB binary platform|
|Ideal / Publication of terms of reference|7–50 cm / 4–100 cm\+|7–50 cm / 4–100 cm\+|
|Main connection|USB 3.0 Type-C, compatible USB 2.0|GMSL2 / FAKRA； Type-C for initial assessment and configuration|
|Dimension W x H x D|42 × 42 × 23 mm|42 × 42 × 40 mm|
|Network weight|68 g ±10 g|116 g ±10 g|
|Protection|IP54, match cable plugged in.|IP65, with GMSL interfaces connected and secured|
|Electricity|USB 5 V ≥700 mA|GMSL 12 V ≥500 mA； Assessment USB 5 V ≥700 mA|
|Work|Maximum average manual ≤2.0 W|GMSL average ≤2.6 W, peak ≤3.2 W; USB Average ≤2.1 W, Peak ≤2.8 W|
|Installation hole|UNC + 2 x M3 at the bottom; Back 2 x M3|Bottom UNC + 4 x M3|
|Host deployment|SDK v2 with USB host|SDK v2+ Corresponding GMSL Trigger, Platform Drive and device tree|
|Projects more suitable for priority assessment|Light End, USB Prototype, Desktop or Hand-Eye Visual|Coaxial wiring, dynamic wrist, higher protection requirements|

The above recommendation for use is part of the engineering judgement combined with specifications, and 305g increased structural and driver costs should be included in the overall machine assessment. The two Min-Z tables are from different versions and are detailed on their respective pages, but do not mean that one of them is closer or more accurate in all scenarios. Priority assessment 305g is possible if the existing host has a suitable GMSL extension and needs to be lined in the movement parts; If the end load, thickness and USB debugging facilities are more critical, they can be lighter 305.



## 8. Software and Developer Resources



|Access.|Purpose|This model should focus.|
|---|---|---|
|[Orbbec SDK v2](https://github.com/orbbec/OrbbecSDK_v2)|C/C++, Equipment, Frames, D2C, point cloud and Properties|SDK v1 not supported; Check with the exact model|
|[Viewer / SDK Releases](https://github.com/orbbec/OrbbecSDK_v2/releases)|Enumeration, mode, images, parameters and recording|Matching System, CPU Structures and firmware|
|[pyorbbecsdk](https://github.com/orbbec/pyorbbecsdk)|Python Algorithms and Data capture|Use SDK v2 counterpart branch|
|[ROS 2 Wrapper](https://github.com/orbbec/OrbbecSDK_ROS2)|Images, point cloud, TF and robotic software|Read model startup file, flow combination and QoS configuration|
|[305 Document Centre](https://doc.orbbec.com/documentation/Gemini%20305%20Documentation/)|Handbooks, firmware, CAD and topics|305 and 305g stand-alone manuals|
|[MPPI Platform Driver](https://github.com/orbbec/MIPI_Camera_Platform_Driver)|GMSL driver, device tree, adaptable source code|Using 305G rows, cannot be installed by simply pressing 335Lg package|
|[GMSL Host Support](https://doc.orbbec.com/documentation/GMSL%20Camera%20Platform%20Compatibility%20%26%20Multi-Camera%20Sync/Orbbec%20GMSL%20Cameras%20Supported%20Hosts%20and%20System%20Requirements)|Select aircraft, board, fuselage.|Compatibility table checked with specific driver packages|

The current driver matrix is listed in Gemini 305g for the AGX Orin, Orin NX and Thor reference platforms supporting corresponding MAX9296/MAX96712 board; Minimum driver V1.2.12, recommended V1.2.21. JetPack 6.0/6.2/7.2 has combination conditions with board and Thor/specific board 7.2 support needs a counterpart-driven version. USB assessment paths are judged separately from GMSL Linux/Jetson driver support ranges.



### **Recent firmware capabilities and version conditions**



Current SDK Matrix recommends two paragraphs for use firmware **1\.1\.20**； Full New Functional Reference Compass **SDK 2\.10\.6**。 305 Minimum firmware is 1.0.30, 305g is 1.0.70. The minimum identifiable version should be understood separately from the available version of all new functions.



|1.1.20 Change capacity in the record|DSDK floor limit required by document|Use focus|
|---|---|---|
|848 × 530 / 424 × 266 Decth / IR 60 fps|2\.8\.6|Still subject to interfaces, output mode and co-dispatch conditions|
|HDR alternation frames, 30 fps and above|2\.9\.3|(a) Be part of the software version capability; Validate combined output and motion effects|
|USB Type-C Sync I/O level settings|2\.9\.3|Configure interfaces and line beams. VBUS cannot be used as a synchronized signal|
|start streaming Configure disparity ranges, offset and AE ROI|2\.9\.3|Corresponding firmware; The old combination operates on a realistic configured timing|
|Ghost image filtering|2\.10\.6|Depth noise filter for weak texture and repeat texture, to assess effective point loss|

1.1.20 Also improve dual color consistency, white balance, trigger and switch flow stability; Synchronization mode needs to be configured before start streaming, which is no longer supported after start streaming. Projects should record and lock in proven firmware, SDK, preset and exposure strategies. More detailed information is available[firmware Release and companion version](https://doc.orbbec.com/documentation/Datasheet/Firmware%20Release%20of%20Gemini%20305)and[Official change records](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Gemini%20305%20Series%20Firmware_changelog.pdf)。



## 9. Quick Start: First Frames, Close Range, and Dual Color



\> **General Course Reference**: Opi-light camera generalised fast-track course (associated with completed flybook documents at the time of release). (a) A common reference curriculum for SDK / Viewer installation, system privileges and Python / ROS 2 environmental configuration; This section supplements 305g the GMSL link and mode check.



Software installation and general interface operation references[Official Viewer curriculum](https://orbbec.github.io/OrbbecSDK_v2/docs/tutorial/orbbecviewer.html)and[GMSL platform driver tutorial](https://github.com/orbbec/MIPI_Camera_Platform_Driver/blob/main/doc/Orbbec_G300_Series_GMSL_Camera_Driver_Quick_Start_Guide.md)； The following conditions for this model's first round of inspections and parameters are retained.



### **Ready to connect.**



- Gemini 305g, solid stubble, approximately 15–30 cm texture-scattered targets, with adequate lighting.

- Supported mainframe and deserializer board capability, associated coaxial lines, camera side 12 V ≥500 mA; The mainframe is powered separately from deserializer board.

- USB Type-C could be used first for assessment and configuration; Formal deployment completes GMSL link validation.

- When new firmware functions are required, prepare SDK according to the previous version table; Upgrading is carried out in accordance with official guidelines.



### **First set of data in Viewer**



1\. If you go ahead with the USB assessment, supply power using Type-C and appropriate 5 V data; If GMSL is taken, a driver matching Jetpack/L4T, kernel and device tree is installed with the current driver tutorial connecting the axis, deserializer board with the host.

2\. The GMSL path can be used to check only the location versions and video nodes below; Node numbering is based on the actual results of the system and cannot be fixed to another camera number.



```bash
dpkg-query -W nvidia-l4t-core
uname -r
cat /sys/module/g300/version
ls /dev/video*
```



3\. Open Viewer, confirm Gemini 305g, PID 0x0842, serial number, firmware and current interface; First of all, Default, keep your self-discovery and independence. capture Mode.

4\. Open first 1280 × 800 @ 30 fps; Open left color with resolution @ 30 fps. GMSL press the YuYV path, and USB can start with MJPEG.

5\. View the grey currents supported by the system and check the target geometry with the software D2C and point cloud. No IMU output is not used as a malfunction item.

6\. Saves configuration and recording, confirming stability before testing Close Range, 60 fps or multiple machines. Sync mode is set before start streaming.



**Expected results**: equipment correctly identified, target continuously updated in RGB and depth, point cloud with reasonable proximity geometry; The selected simultaneous configuration does not continuously drop frames. The result is a data link baseline, which is not a substitute for capturing success or measuring accuracy.



### **Further Verify Close Range and Dual Color**



1\. Stops the data stream, selects the Close Range Refault/ Close-Range type preset actually provided by the device, and selects the allowed 256 px search length.

2\. Option 848 × 530 when public 4 cm capabilities need to be validated; Step by step from a more distant position, while checking occlusion, texture, exposure and housing temperature. 1280 × 800 The table of Min-Z is 50 mm.

3\. The old firmware may require start streaming before some of the properties can be modified; 1.1.20 matches the corresponding SDK to support the pre-start streaming configuration. Confirms as attribute count and readback values and does not consider " Selected 256 " effective.

4\. A separate stop streaming toggle the Dual Color preset and open the left and left of the Color separately; Use 30 fps first to check the consistency of timetamps and left and right imaging. Unlike the high resolution right colour frame rate for GMSL, check as described above.



## 10. Troubleshooting



|The phenomenon|Check order|
|---|---|
|Unable to identify device|Confirm USB assessment or GMSL path → power/wire → platform drive/device tree→ node → SDK|
|Invalid depth near|Resolution and Min-Z → Close-Range Preset → 256 Read back texture, occlusion and Exposure|
|256 Unselected or not in force|Check presets, models, firmware/SDKs and attribute configuration times first, then read back|
|There's a lot of white plane or mirror holes.|Check lighting, texture, reflection and left and compare preset/filtration images|
|Can't get up to color. 60 fps|Interface → Left channel → MJPEG/YUYV → Resolution & Co-opt|
|Cut to Dual Color. Original flow abnormal.|stop streaming Renumber; Activate the correct sensor in the current mode; View firmware repair logs|
|point cloud Scale or coordinates abnormal|Read depth scale, intrinsic and extrinsic parameters → confirm the drop sample → camera/robator coordinate conversion|
|Sync or Trigger Invalid|Synchronization mode prior to start streaming, checking links, level, pulse width and firmware/drive|



## 11. Important Operating Notes



- Prioritize the planning of operational distances by 7–50 cm and close borders must retain resolution and predefined conditions.

- Stable matching of texture, lighting and target material passive stereo; Weak texture filters also need to evaluate loss points.

global shutter Improve line-by-line malformations, the dynamic effects of which also depend on exposure, lighting, vibration and algorithms.

- 256 Px configuration with a maximum ambient temperature of 40 °C and a temperature ceiling for the back shell is not equal to an environmental ceiling.

- GMSL hosts, fuse breakers and driver group validation; IP65 Accept as officially connected.



## 12. Technical References



|Information|Access.|
|---|---|
|Products and Specifications|[Gemini 305g](https://www.orbbec.com/gemini-305g/)|
|This model manual|[Official V1.1](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Orbbec_Gemini%20305g%20Datasheet%20V1.1.pdf)|
|SDK / Viewer|[SDK v2](https://github.com/orbbec/OrbbecSDK_v2)；[Viewer Academy](https://orbbec.github.io/OrbbecSDK_v2/docs/tutorial/orbbecviewer.html)|
|firmware and functional version|[Press Page](https://doc.orbbec.com/documentation/Datasheet/Firmware%20Release%20of%20Gemini%20305)；[Change of record](https://orbbec-debian-repos-aws.s3.amazonaws.com/product/Gemini%20305%20Series%20Firmware_changelog.pdf)|
|CAD|[305g CAD entrance](https://doc.orbbec.com/documentation/Gemini%20305%20Documentation/)|
|GMSL Platform|[Host Compatibility Table](https://doc.orbbec.com/documentation/GMSL%20Camera%20Platform%20Compatibility%20%26%20Multi-Camera%20Sync/Orbbec%20GMSL%20Cameras%20Supported%20Hosts%20and%20System%20Requirements)；[Driver Warehouse](https://github.com/orbbec/MIPI_Camera_Platform_Driver)|
|Related Independent Wiki|Gemini 305 (to be imported); Gemini 435 Le (to be imported)|
