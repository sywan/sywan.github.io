var e=`# 分析工具

每个分析工具做什么、原理是什么、每个参数怎么选。内容与平台中按工具右上角“?”看到的相同。插件的说明在平台中按“?”查看。

## 滤波与图像处理

### 双边滤波

与高斯平滑相同，周围的 voxel 越近权重越大；但再乘上第二个权重：**亮度与中心越接近，权重越大**。边界另一侧的亮度差很多，权重几乎是 0，所以边界不会被抹掉。Tomasi 与 Manduchi 在 1998 年提出。

计算式：权重 = exp(−距离² ÷ 2·距离Sigma²) × exp(−亮度差² ÷ 2·亮度Sigma²)，再除以权重总和。

**与 Sigma 平滑的差别：** Sigma 平滑对邻点只有“算”或“不算”，双边滤波的权重是渐变的，结果较自然，但比较慢。

**什么时候用：** 分割之前，尤其是目标很薄、不能变模糊的时候。**亮度 Sigma 是关键**：要比噪声大，又要比目标与背景的亮度差小。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 亮度为整数（int16 或 uint8）的图像。小数图像请先接“转为整数图像”。 |
| 产生 | 图像 (int16) | 平滑后的图像，16 位整数；尺寸、间距与亮度单位都与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| X 窗口 | 5 | 在 X 方向看几个 voxel，必须是奇数。大约取“距离 Sigma”的 4 倍再加 1，再大也几乎没有差别，只会变慢。 |
| Y 窗口 | 5 | 在 Y 方向看几个 voxel，必须是奇数。大约取“距离 Sigma”的 4 倍再加 1，再大也几乎没有差别，只会变慢。 |
| Z 窗口 | 5 | 在 Z 方向看几个 voxel，必须是奇数。大约取“距离 Sigma”的 4 倍再加 1，再大也几乎没有差别，只会变慢。切片间距比平面内大很多时，Z 请用 1 或 3。 |
| 距离 Sigma | 1.5 | 距离的权重降得多快，单位是 voxel。1 到 2 适合多数图像。调大会混入较远的 voxel，也要同时加大窗口才有作用。 |
| 亮度 Sigma | 30 | 亮度差多少还算“同一种东西”，单位与图像亮度相同，是最重要的参数。**选法：** 从噪声标准差的 2 倍开始（按“依这张图像建议”会自动估计）。太小看不出平滑，太大就与高斯平滑一样会糊掉边界。它应该明显小于目标与背景的亮度差：例如骨头与软组织相差约 300 HU，用 60 到 100 很安全。 |

**延伸阅读** [Bilateral filter](https://en.wikipedia.org/wiki/Bilateral_filter) · [Edge-preserving smoothing](https://en.wikipedia.org/wiki/Edge-preserving_smoothing) · [雙邊濾波器（中文）](https://zh.wikipedia.org/wiki/%E9%9B%99%E9%82%8A%E6%BF%BE%E6%B3%A2%E5%99%A8)

**学术文献**

- Tomasi, C., & Manduchi, R. (1998). Bilateral filtering for gray and color images. In *Sixth International Conference on Computer Vision* (pp. 839–846). IEEE. [https://doi.org/10.1109/ICCV.1998.710815](https://doi.org/10.1109/ICCV.1998.710815)  
  提出此算法；这里是它的三维版本。

### 局部对比增强（CLAHE）

把每张切片分成许多格，各自把亮度重新分配，让每一格都用到完整的明暗范围；再限制对比的上限，避免把噪声放大，格子之间以内插衔接。方法见 Pizer 等人 1987 年的论文。

**主要用来看**：例如同时看清楚肺与纵膈腔里的细节，或给深度学习模型当作输入。

**不能用来测量亮度：** 处理后同一种组织在不同位置的亮度会不同，不再是 HU，也不适合用单一阈值分割。每张轴向切片分开处理，因此上下切片的亮度可能略有跳动。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 16 位或 8 位整数图像；小数图像请先接“转为整数图像”。 |
| 产生 | 图像 (uint8) | 0 到 255 的整数，只供观看或当模型输入；不是 HU。尺寸与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 亮度下限 | -1000 | 低于这个亮度的都当成最暗。先把范围缩到想看的组织，效果才明显：整个胸部 CT 用 -1000，只看软组织用 -200。 |
| 亮度上限 | 1000 | 高于这个亮度的都当成最亮。胸部 CT 用 1000，只看软组织用 300。 |
| 每边格数 | 8 | 每张切片的长、宽各分成几格。8 适合 512×512 的图像；格数越多，越强调小地方的对比。 |
| 对比上限 | 2 | 越大对比越强，噪声也越明显。1 到 3 较自然；0 表示不限制。 |

**延伸阅读** [Adaptive histogram equalization](https://en.wikipedia.org/wiki/Adaptive_histogram_equalization)

**学术文献**

- Pizer, S. M., Amburn, E. P., Austin, J. D., Cromartie, R., Geselowitz, A., Greer, T., ter Haar Romeny, B., Zimmerman, J. B., & Zuiderveld, K. (1987). Adaptive histogram equalization and its variations. *Computer Vision, Graphics, and Image Processing, 39*(3), 355–368. [https://doi.org/10.1016/S0734-189X(87)80186-X](https://doi.org/10.1016/S0734-189X%2887%2980186-X)  
  分格、内插与限制对比的方法出处。

### 裁剪

从图像中切出一个长方体，其余丢掉。**不改变任何亮度值**，也不重新采样，所以结果与原图在同一个位置上完全重合。

**什么时候用：** 只想分析其中一段（例如一条血管），或图像很大、后面的工具跑得太慢时，先裁剪最省时间。桌面、支架等不要的东西也可以先切掉，区域生长才不会长过去。

**怎么用：** 打开这个工具后，三个切面上会出现同一个粉红色的框。拖框的边或角可以改大小，拖框上的尺寸文本可以整个移动，也可以按“在图像上画框”重新画。框与面板上的数字随时同步。在框以外的地方，鼠标左键仍是您原来选的工具。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (任何数值格式) | 任何数值格式的图像。 |
| 产生 | 图像 (任何数值格式) | 裁剪后的图像；亮度与数值格式不变，位置仍对得上原图像。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| X 起点 | 0 | 框在 X 方向保留的第一张切片。面板上的数字与图像角落的 X 相同，从 1 算起。存进流程时则是从 0 算起的数组位置，0 就是图像的边缘。 |
| X 结束 | -1 | 框在 X 方向保留的最后一张切片，这一张也会留下。面板上会直接显示张数；流程中的 -1 表示一直到图像边缘，图像大小不同时也适用。 |
| Y 起点 | 0 | 框在 Y 方向保留的第一张切片。面板上的数字与图像角落的 Y 相同，从 1 算起。存进流程时则是从 0 算起的数组位置，0 就是图像的边缘。 |
| Y 结束 | -1 | 框在 Y 方向保留的最后一张切片，这一张也会留下。面板上会直接显示张数；流程中的 -1 表示一直到图像边缘，图像大小不同时也适用。 |
| Z 起点 | 0 | 框在 Z 方向保留的第一张切片。面板上的数字与图像角落的 Z 相同，从 1 算起。存进流程时则是从 0 算起的数组位置，0 就是图像的边缘。 |
| Z 结束 | -1 | 框在 Z 方向保留的最后一张切片，这一张也会留下。面板上会直接显示张数；流程中的 -1 表示一直到图像边缘，图像大小不同时也适用。 |

**延伸阅读** [Cropping (image)](https://en.wikipedia.org/wiki/Cropping_%28image%29)

### 非等向扩散

把亮度当成热：每一步都让相邻的 voxel 互相拉近，但**亮度差越大，流动越慢**，所以均匀的地方变平滑，边界保留下来。Perona 与 Malik 在 1990 年提出。

计算式：每一步加上 1/7 × Σ c(d)·d，d 是与六个邻点的亮度差；c(d) = exp(−(d/K)²) 或 1 ÷ (1 + (d/K)²)。

**什么时候用：** 分割之前去噪，速度快，图像很大时特别合适。

**要注意：** 孤立的噪声尖点，亮度差大于 K 时会被当成边界而留下，可先做一次中位数滤波。计算以 voxel 为单位，不考虑切片间距。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 16 位或 8 位整数图像；小数图像请先接“转为整数图像”。 |
| 产生 | 图像 (int16) | 16 位整数图像，亮度单位、尺寸与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 边界强度 K | 75 | 亮度差大于 K 就当成边界、几乎不流动，是最重要的参数。**选法：** 从噪声标准差的 3 倍开始（按“依这张图像建议”），并且要明显小于目标与背景的亮度差。太小去不掉噪声，太大边界会糊掉。 |
| 步数 | 10 | 流动多少步，越多越平滑。5 到 20 适合多数图像。 |
| 扩散函数 | 指数（保留高对比边界） | 指数函数对边界的保护较强，先用它。二次函数在亮度差大时仍会慢慢流动，大片区域会更平。 |

**延伸阅读** [Anisotropic diffusion](https://en.wikipedia.org/wiki/Anisotropic_diffusion)

**学术文献**

- Perona, P., & Malik, J. (1990). Scale-space and edge detection using anisotropic diffusion. *IEEE Transactions on Pattern Analysis and Machine Intelligence, 12*(7), 629–639. [https://doi.org/10.1109/34.56205](https://doi.org/10.1109/34.56205)  
  提出此算法与两种扩散函数。

### 高斯平滑

把每个 voxel 换成周围 voxel 的加权平均，越近权重越大，权重呈钟形（高斯）分布。计算时三个方向分开做，范围取到 4 倍 Sigma。

**优点**是单纯、快，结果容易预期，没有额外的假影。**缺点**是不分噪声与边缘，边界与细小的结构都会跟着变模糊。

**什么时候用：** 图像有均匀的细小噪声，而且目标比 Sigma 大很多时；或在做边缘强度之前先压低噪声。如果目标很细（小血管、鼻腔的薄骨片），改用**双边滤波**或 **Sigma 平滑**比较能保住边界。

**图像边缘：** 图像外面视为与最外圈的 voxel 相同。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 亮度为整数（int16 或 uint8）的图像。小数图像请先接“转为整数图像”。 |
| 产生 | 图像 (int16) | 平滑后的图像，16 位整数；尺寸、间距与亮度单位都与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| Sigma | 1.0 | 平滑的范围。先用 1；噪声仍明显再试 1.5 或 2，超过 3 通常已经太模糊。小于 Sigma 两倍宽的结构会明显变淡，所以请拿它与您要保留的最细结构比较。 |
| 单位 | voxel | **voxel**：三个方向平滑相同的格数，适合切片间距与平面内相近的图像。**mm**：三个方向平滑相同的实际距离；切片较厚时，Z 方向会自动少混几张，不同分辨率的图像也能用同一个设置比较。 |

**延伸阅读** [Gaussian blur](https://en.wikipedia.org/wiki/Gaussian_blur) · [Gaussian filter](https://en.wikipedia.org/wiki/Gaussian_filter) · [高斯模糊（中文）](https://zh.wikipedia.org/wiki/%E9%AB%98%E6%96%AF%E6%A8%A1%E7%B3%8A)

**学术文献**

- Marr, D., & Hildreth, E. (1980). Theory of edge detection. *Proceedings of the Royal Society of London. Series B, Biological Sciences, 207*(1167), 187–217. [https://doi.org/10.1098/rspb.1980.0020](https://doi.org/10.1098/rspb.1980.0020)  
  说明为什么用高斯函数平滑图像，以及平滑范围与看得见的细节大小的关系。

### 套用遮罩

标签以外的 voxel 都换成一个固定亮度，标签以内不变。

**什么时候用：** 血管增强或自动阈值之前，先排除骨头、金属、检查床；或只把器官范围送进深度学习模型。

**要注意：** 遮罩的边缘会变成很明显的亮度落差，之后的边缘检测与血管增强可能在那里产生假的反应。可先用“标签形态学”把遮罩扩大几 mm，并让填入值接近周围组织的亮度。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 16 位或 8 位整数图像；小数图像请先接“转为整数图像”。 |
| 接受 | 标签 | 要保留的范围：0 是范围外，其他都是范围内；大小与位置必须与图像相同。 |
| 产生 | 图像 (int16) | 16 位整数图像，亮度单位、尺寸与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 外面填入 | -1000 | 范围外换成的亮度。CT 用 -1000（空气）；接着要做血管增强时，用周围软组织的亮度（约 40），边缘较不会有假反应。 |
| 改为去掉标签内 | 关 | 打开后，标签以内换成填入值，以外保留。例如用骨头的标签把骨头去掉。 |

**延伸阅读** [Region of interest](https://en.wikipedia.org/wiki/Region_of_interest)

**学术文献**

- Isensee, F., Jaeger, P. F., Kohl, S. A. A., Petersen, J., & Maier-Hein, K. H. (2021). nnU-Net: A self-configuring method for deep learning-based biomedical image segmentation. *Nature Methods, 18*(2), 203–211. [https://doi.org/10.1038/s41592-020-01008-z](https://doi.org/10.1038/s41592-020-01008-z)  
  深度学习前处理的例子：周围全是 0 的图像，只用非 0 的范围计算归一化。

### 中位数滤波

把窗口内的亮度由小到大排好，取**正中间**的那一个。孤立的亮点或暗点永远排在两端，不会被选到，所以会完全消失；而整齐的边界两侧各占一半，边界大致留在原位。

**什么时候用：** 图像上有“椒盐”般的零星杂点、坏点或金属造成的小亮点时，效果比任何平均都好。也很适合放在阈值分割之前，减少零碎的小块。

**要注意：** 比窗口一半还细的线与尖角会被抹掉。细血管、薄骨片请用 3，或改用双边滤波。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 亮度为整数（int16 或 uint8）的图像。小数图像请先接“转为整数图像”。 |
| 产生 | 图像 (int16) | 平滑后的图像，16 位整数；尺寸、间距与亮度单位都与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| X 窗口 | 3 | 在 X 方向看几个 voxel，必须是奇数。先用 3；杂点较大时用 5。宽度不到窗口一半的结构会消失，所以不要超过目标宽度的两倍。 |
| Y 窗口 | 3 | 在 Y 方向看几个 voxel，必须是奇数。先用 3；杂点较大时用 5。宽度不到窗口一半的结构会消失，所以不要超过目标宽度的两倍。 |
| Z 窗口 | 3 | 在 Z 方向看几个 voxel，必须是奇数。先用 3；杂点较大时用 5。宽度不到窗口一半的结构会消失，所以不要超过目标宽度的两倍。切片间距比平面内大很多时，Z 请用 1 或 3。 |

**延伸阅读** [Median filter](https://en.wikipedia.org/wiki/Median_filter) · [Salt-and-pepper noise](https://en.wikipedia.org/wiki/Salt-and-pepper_noise) · [中值濾波器（中文）](https://zh.wikipedia.org/wiki/%E4%B8%AD%E5%80%BC%E6%BB%A4%E6%B3%A2%E5%99%A8)

**学术文献**

- Huang, T., Yang, G., & Tang, G. (1979). A fast two-dimensional median filtering algorithm. *IEEE Transactions on Acoustics, Speech, and Signal Processing, 27*(1), 13–18. [https://doi.org/10.1109/TASSP.1979.1163188](https://doi.org/10.1109/TASSP.1979.1163188)  
  中位数滤波与快速计算法的经典文献；这里是三维窗口。

### 灰阶形态学

用一颗球在图像上滑动，依**大小**处理亮或暗的结构：

- **开**：放不下这颗球的亮结构会被去掉。
- **闭**：放不下这颗球的暗结构会被填平。
- **取出细小的亮结构（白顶帽）**：原图减去“开”的结果，只留下比球细的亮结构，同时去掉缓慢变化的背景。
- **取出细小的暗结构（黑顶帽）**：“闭”的结果减去原图，留下比球细的暗结构。

**什么时候用：** 背景明暗不均时，用白顶帽取出血管，再做阈值分割；用黑顶帽找细气道或骨头里的细缝。

顶帽的输出是**与背景的亮度差**，不是原本的亮度；阈值要重新选。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 16 位或 8 位整数图像；小数图像请先接“转为整数图像”。 |
| 产生 | 图像 (int16) | 16 位整数图像。开、闭、侵蚀、膨胀保持原来的亮度单位；顶帽是与背景的亮度差，从 0 开始。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 做法 | 取出细小的亮结构 | 要取出血管等细小亮结构，用第一项；细气道等暗结构用第二项。 |
| 球的半径 | 3 | 界定“细小”：比球的直径细的结构才会被取出或去掉。请设成比目标最粗的半径再大一些。半径不能超过 32 个 voxel。 |

**延伸阅读** [Top-hat transform](https://en.wikipedia.org/wiki/Top-hat_transform) · [Mathematical morphology](https://en.wikipedia.org/wiki/Mathematical_morphology)

**学术文献**

- Sternberg, S. R. (1986). Grayscale morphology. *Computer Vision, Graphics, and Image Processing, 35*(3), 333–355. [https://doi.org/10.1016/0734-189X(86)90004-6](https://doi.org/10.1016/0734-189X%2886%2990004-6)  
  灰阶图像以球做开、闭运算的出处。
- Haralick, R. M., Sternberg, S. R., & Zhuang, X. (1987). Image analysis using mathematical morphology. *IEEE Transactions on Pattern Analysis and Machine Intelligence, PAMI-9*(4), 532–550. [https://doi.org/10.1109/TPAMI.1987.4767941](https://doi.org/10.1109/TPAMI.1987.4767941)  
  各种运算的定义与性质。

### 非局部平均

一般的平滑只看距离近的 voxel，因此会把细节一起抹掉。非局部平均改看**长得像不像**：以每个 voxel 为中心取一个小方块，在搜索范围内找相似的小方块，越像的权重越大，再平均。Buades 等人在 2005 年提出。

计算式：权重 = exp(−max(d² − 2σ², 0) ÷ h²)，d² 是两个小方块的平均平方差，σ 是噪声标准差，h = 强度 × σ。

**什么时候用：** CT、micro-CT 噪声明显，又要保留薄骨板、细血管的时候。去噪效果通常比双边滤波好，但慢很多。

**怎么判读：** 用“图像质量比较”看处理前后的差异；差异图像应该像噪声，看得到血管或骨头轮廓就表示强度太大。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 16 位或 8 位整数图像；小数图像请先接“转为整数图像”。 |
| 产生 | 图像 (int16) | 16 位整数图像，亮度单位、尺寸与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 噪声标准差 | 25 | 图像噪声的标准差，单位与亮度相同，是最重要的参数。**选法：** 按“依这张图像建议”自动估计，或在应该均匀的地方（例如肌肉、空气）量标准差。设太小几乎没有效果，太大会抹掉细节。 |
| 强度 | 0.8 | h 等于这个数乘上噪声。0.8 适合多数图像；细节被抹掉就降到 0.5，仍有噪声就升到 1.2。 |
| 小方块半径 | 1 | 比较用的小方块半径，单位是 voxel；1 表示 3×3×3。1 适合细小结构；噪声很强时可用 2，但会慢一些。 |
| 搜索半径 | 3 | 在多远以内找相似的小方块，单位是 voxel。3 是合理的起点；加大到 5 时，时间约变成 4 倍，效果只好一点。 |

**延伸阅读** [Non-local means](https://en.wikipedia.org/wiki/Non-local_means)

**学术文献**

- Buades, A., Coll, B., & Morel, J.-M. (2005). A non-local algorithm for image denoising. In *2005 IEEE Computer Society Conference on Computer Vision and Pattern Recognition (CVPR’05)* (Vol. 2, pp. 60–65). IEEE. [https://doi.org/10.1109/CVPR.2005.38](https://doi.org/10.1109/CVPR.2005.38)  
  提出此算法。
- Coupé, P., Yger, P., Prima, S., Hellier, P., Kervrann, C., & Barillot, C. (2008). An optimized blockwise nonlocal means denoising filter for 3-D magnetic resonance images. *IEEE Transactions on Medical Imaging, 27*(4), 425–441. [https://doi.org/10.1109/TMI.2007.906087](https://doi.org/10.1109/TMI.2007.906087)  
  用于三维医学图像的依据。

### 亮度归一化

深度学习模型只认得训练时看过的亮度范围，因此输入前要用**与训练时相同的方法**转换：

- **固定范围**：把下限到上限换成 0 到 1，超出的截断。CT 有绝对的 HU，最常用这种。
- **Z 分数**：减去平均、除以标准差，结果的平均为 0、标准差为 1。
- **依百分位**：把图像本身的低、高百分位换成 0 到 1，适合没有绝对单位的图像，例如 MRI、micro-CT。

接上“区域”时，平均、标准差与百分位只用区域内的 voxel 计算，但整张图像都会转换。

**请以模型的说明为准。** 用错方法时模型不会报错，只会悄悄变差。输出是小数，要接只收整数图像的工具时，先用“转为整数图像”放大（例如倍率 1000）。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8, float32) | 任何数值图像，整数或小数都可以。 |
| 接受 (可不接) | 标签 | 可省略。只用这个标签内的 voxel 计算平均、标准差与百分位；大小与位置必须与图像相同。 |
| 产生 | 图像 (float32) | 小数图像：固定范围与百分位为 0 到 1，Z 分数的平均为 0、标准差为 1。尺寸与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 方法 | 固定范围换成 0 到 1 | 用模型训练时的方法。没有说明时，CT 用固定范围，其他用百分位。 |
| 下限 | -1000 | 只用于固定范围。肺部常用 -1000，腹部软组织常用 -160。 |
| 上限 | 400 | 只用于固定范围。肺部常用 400，腹部软组织常用 240；要看骨头请用 1000 以上。 |
| 两端截去 | 0.5 | 只用于 Z 分数与百分位：最暗与最亮各截去百分之几，避免金属等极端值影响。0.5 是常用值，0 表示不截。 |

**延伸阅读** [Feature scaling](https://en.wikipedia.org/wiki/Feature_scaling) · [Standard score](https://en.wikipedia.org/wiki/Standard_score)

**学术文献**

- Isensee, F., Jaeger, P. F., Kohl, S. A. A., Petersen, J., & Maier-Hein, K. H. (2021). nnU-Net: A self-configuring method for deep learning-based biomedical image segmentation. *Nature Methods, 18*(2), 203–211. [https://doi.org/10.1038/s41592-020-01008-z](https://doi.org/10.1038/s41592-020-01008-z)  
  CT 截断极端值后做 Z 分数，是这篇采用的前处理。

### 重新采样

用内插算出新间距下的图像。实际大小与位置不变，只有 voxel 的大小与数目改变。

**什么时候用：**
- 切片比平面内厚很多时，先变成三轴相同，再做细线化、去噪或血管增强；这些方法都以 voxel 计算。
- 深度学习模型要求固定间距时。
- 图像太大时，加大间距以节省时间。

**内插不会增加分辨率：** 切片间原本没拍到的细节，不会因为变成 0.5 mm 就出现。

模型在新间距上得到的标签，可用“对齐到图像格点”放回原始图像。第一个 voxel 的中心位置保持不变。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 16 位或 8 位整数图像；小数图像请先接“转为整数图像”。 |
| 产生 | 图像 (int16) | 16 位整数图像，亮度单位不变，但尺寸与间距改变，因此不能直接与原始图像的标签一起使用。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| X 间距 | 0 | 新的 X 间距。0 表示用原本三轴中最小的间距；三项都是 0 就会变成等向。模型有指定间距时请照填。 |
| Y 间距 | 0 | 新的 Y 间距。0 表示用原本三轴中最小的间距；三项都是 0 就会变成等向。间距减半，voxel 数就加倍。 |
| Z 间距 | 0 | 新的 Z 间距。0 表示用原本三轴中最小的间距；三项都是 0 就会变成等向。常见的厚切片 CT 是 1 到 5 mm，平面内约 0.7 mm。 |
| 内插方法 | 线性 | 线性快而稳，不会超出原本的亮度范围。三次较锐利，但在骨头或金属边缘可能出现一圈过亮或过暗。 |
| 缩小前先平滑 | 开 | 间距变大时先平滑，避免细结构变成杂乱的点。只对变大的轴作用，建议保持打开。 |

**延伸阅读** [Trilinear interpolation](https://en.wikipedia.org/wiki/Trilinear_interpolation) · [Bicubic interpolation](https://en.wikipedia.org/wiki/Bicubic_interpolation)

**学术文献**

- Keys, R. (1981). Cubic convolution interpolation for digital image processing. *IEEE Transactions on Acoustics, Speech, and Signal Processing, 29*(6), 1153–1160. [https://doi.org/10.1109/TASSP.1981.1163711](https://doi.org/10.1109/TASSP.1981.1163711)  
  “三次”所用的卷积内插。
- Lehmann, T. M., Gönner, C., & Spitzer, K. (1999). Survey: Interpolation methods in medical image processing. *IEEE Transactions on Medical Imaging, 18*(11), 1049–1075. [https://doi.org/10.1109/42.816070](https://doi.org/10.1109/42.816070)  
  各种内插方法在医学图像上的比较。

### Sigma 平滑

把每个 voxel 换成附近 voxel 的平均，但**只平均亮度相近的邻居**。噪声的亮度与中心差不多，所以会被平均掉；边界另一侧的亮度差很多，不会被算进来，边界因此不会糊掉。这是 Lee 在 1983 年提出的 sigma 滤波器，想法与后来的双边滤波器相近，但只有“算”或“不算”，没有渐变的权重。

具体做法是：在窗口内，亮度与中心相差不超过 **2 × Sigma** 的邻点才平均（不含中心自己）。合格的邻点不到窗口的 9% 时，保留原值。

**什么时候用：** 分割或细线化之前。噪声减少后，阈值分割的边缘较平顺，中心线也较少毛刺。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 亮度为整数（int16 或 uint8）的图像。小数图像请先接“转为整数图像”。 |
| 产生 | 图像 (int16) | 平滑后的图像，16 位整数；尺寸、间距与亮度单位都与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| X 窗口 | 3 | 在 X 方向看几个 voxel，必须是奇数。先用 3；噪声仍明显再试 5 或 7。窗口越大越平滑也越慢，宽度超过血管直径时，细血管会变淡。 |
| Y 窗口 | 3 | 在 Y 方向看几个 voxel，必须是奇数。先用 3；噪声仍明显再试 5 或 7。窗口越大越平滑也越慢，宽度超过血管直径时，细血管会变淡。 |
| Z 窗口 | 3 | 在 Z 方向看几个 voxel，必须是奇数。先用 3；噪声仍明显再试 5 或 7。窗口越大越平滑也越慢，宽度超过血管直径时，细血管会变淡。切片间距比平面内大很多时，Z 请用 1 或 3。 |
| Sigma | 10 | 噪声的大小，单位与图像亮度相同，是最重要的参数。**选法：** 把鼠标移到一块应该均匀的区域，看亮度上下跳动多少，跳动的标准差就是 Sigma；大约是最大值与最小值相差的四分之一。太小看不出效果，太大（2 × Sigma 接近血管与背景的差距）边界就会开始模糊。 |
| 逐点更新 | 关 | 打开后，已经处理过的 voxel 会影响后面的 voxel，平滑较强，但结果与扫描方向有关，而且图像最外圈不处理。一般请关闭；重现旧结果时才打开。 |
| 版本 | 标准（修正版） | **标准**是修正过的版本，平常都用它。**经典**刻意保留 2000 年系统的行为，只有在要重现旧论文的数字时才选。 |

**延伸阅读** [Edge-preserving smoothing](https://en.wikipedia.org/wiki/Edge-preserving_smoothing) · [Bilateral filter](https://en.wikipedia.org/wiki/Bilateral_filter) · [雙邊濾波器（中文）](https://zh.wikipedia.org/wiki/%E9%9B%99%E9%82%8A%E6%BF%BE%E6%B3%A2%E5%99%A8)

**学术文献**

- Lee, J.-S. (1983). Digital image smoothing and the sigma filter. *Computer Vision, Graphics, and Image Processing, 24*(2), 255–269. [https://doi.org/10.1016/0734-189X(83)90047-6](https://doi.org/10.1016/0734-189X%2883%2990047-6)  
  提出此算法；“标准”与“经典”两种版本都依此实现。

### Sobel 边缘强度

计算每个位置的**亮度变化有多剧烈**：均匀的地方接近 0（黑），组织交界处数值高（亮）。结果是一张新图像，不是标签。

这里用的是 **Sobel 算子**，而且是 3D 版：在 X、Y、Z 三个方向各用一个 3×3×3 的 Sobel 遮罩算出差值，再合成 √(Gx² + Gy² + Gz²)。Sobel 在相减的同时会对旁边的 voxel 加权平均（1、2、1），所以比单纯相减不怕噪声。

**其他找边缘的方法**（这个工具没有做）：Prewitt 与 Sobel 相似但不加权；Laplacian 用二次微分，对噪声更敏感；Canny 会再把边缘细化成一条线并去掉弱的边缘。

**判读：** 遮罩没有除以权重总和，也没有考虑 voxel 间距。亮度相差 h 的清楚边界，结果约为 16 × h，所以数值比原图大很多，只适合互相比较，不是“每 mm 的变化”。噪声多时请先用 Sigma 平滑。这个工具没有参数。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 亮度为整数（int16 或 uint8）的图像。小数图像请先接“转为整数图像”。 |
| 产生 | 图像 (float32) | 边缘强度，是有小数的图像（float32），不再是原来的亮度。要接其他只收整数的工具，请先接“转为整数图像”。 |

**延伸阅读** [Sobel operator](https://en.wikipedia.org/wiki/Sobel_operator) · [索伯算子（中文）](https://zh.wikipedia.org/wiki/%E7%B4%A2%E4%BC%AF%E7%AE%97%E5%AD%90) · [Canny edge detector](https://en.wikipedia.org/wiki/Canny_edge_detector) · [Image derivative](https://en.wikipedia.org/wiki/Image_derivative)

**学术文献**

- Kanopoulos, N., Vasanthavada, N., & Baker, R. L. (1988). Design of an image edge detection filter using the Sobel operator. *IEEE Journal of Solid-State Circuits, 23*(2), 358–367. [https://doi.org/10.1109/4.996](https://doi.org/10.1109/4.996)  
  说明 Sobel 操作符与它的权重；这里把相同的权重扩展到三个方向。
- Zucker, S. W., & Hummel, R. A. (1981). A three-dimensional edge operator. *IEEE Transactions on Pattern Analysis and Machine Intelligence, PAMI-3*(3), 324–331. [https://doi.org/10.1109/TPAMI.1981.4767105](https://doi.org/10.1109/TPAMI.1981.4767105)  
  三维边缘操作符的依据。它推导的权重与 Sobel 不同，这里使用的是 Sobel 的权重。

### 转为整数图像

把图像换成 16 位整数：**新值 = 原值 × 倍率 + 偏移**，再四舍五入。超出 -32768 到 32767 的值会停在上下限。

**什么时候用：** 有些工具（阈值分割、区域生长、平滑、等值面）只接受整数图像。如果它们说图像格式不对，先用这个工具转换。Sobel 边缘强度的结果就是小数，要再做阈值分割前需要转换。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (任何数值格式) | 任何数值格式的图像，包括有小数的。 |
| 产生 | 图像 (int16) | 16 位整数图像，数值 = 原值 × 倍率 + 偏移，可以接所有收图像的工具。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 倍率 | 1 | 乘上的倍数。看图像的最大、最小值来决定：范围是 0 到 1 时用 1000，才不会全部变成 0 或 1；最大值超过 32767 时用小于 1 的数，例如最大 100000 就用 0.3。原本就在范围内则保持 1。 |
| 偏移 | 0 | 乘完之后再加上的数，用来整体平移。一般保持 0。例如 CT 的原始值要换成 HU 时常用 -1024，但导入 DICOM 时已经换算过，不必再做。 |

**延伸阅读** [Quantization (image processing)](https://en.wikipedia.org/wiki/Quantization_%28image_processing%29)

### 全变分去噪

找一张新图像，同时满足两个条件：**与原图相差不大**，而且**亮度起伏的总量（全变分）最小**。噪声有很多小起伏，会被去掉；清楚的边界只算一次起伏，因此保留。模型由 Rudin、Osher、Fatemi 在 1992 年提出，这里用 Chambolle 2004 年的方法求解。

**什么时候用：** 目标与背景各自大致均匀的图像，例如骨头与软组织、micro-CT 的骨梁，去噪后很适合直接做阈值分割。

**要注意：** 权重太大时，图像会像一块块色块（阶梯现象），比权重还细的血管会变淡甚至消失。计算以 voxel 为单位，不考虑切片间距；切片很厚时请先用“重新采样”。

需要的内存约为图像的 9 倍，图像很大时请先裁剪。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 16 位或 8 位整数图像；小数图像请先接“转为整数图像”。 |
| 产生 | 图像 (int16) | 16 位整数图像，亮度单位、尺寸与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 权重 | 20 | 平滑的程度，单位与图像亮度相同。**选法：** 从噪声标准差的 0.7 倍开始（按“依这张图像建议”）。还有噪声就加大；出现色块或细血管变淡就减小。 |
| 最多叠代次数 | 100 | 变化很小时会自动提早停止，100 次通常足够。权重很大时可加到 200。 |

**延伸阅读** [Total variation denoising](https://en.wikipedia.org/wiki/Total_variation_denoising)

**学术文献**

- Chambolle, A. (2004). An algorithm for total variation minimization and applications. *Journal of Mathematical Imaging and Vision, 20*(1–2), 89–97. [https://doi.org/10.1023/B:JMIV.0000011325.36760.1e](https://doi.org/10.1023/B:JMIV.0000011325.36760.1e)  
  实际使用的求解方法。
- Rudin, L. I., Osher, S., & Fatemi, E. (1992). Nonlinear total variation based noise removal algorithms. *Physica D: Nonlinear Phenomena, 60*(1–4), 259–268. [https://doi.org/10.1016/0167-2789(92)90242-F](https://doi.org/10.1016/0167-2789%2892%2990242-F)  
  提出全变分去噪的模型。

### 血管增强（Frangi）

判断每个位置的形状**像不像一条管子**。先用不同大小的高斯平滑，再看亮度在三个方向上的弯曲程度（Hessian 矩阵的特征值）：沿着管子几乎不弯，另外两个方向弯得很明显，就是管子。板状与团状结构因此被压低。Frangi 等人在 1998 年提出。

**输出是 0 到 1000 的整数**，代表论文中的 0 到 1，越大越像管子。它不是亮度，不能当成 HU。可以直接接“阈值分割”（从 50 到 200 试起）或“区域生长”。

**什么时候用：** 血管或气道粗细不一、亮度不均，单用阈值分不出来的时候。

**要注意：** 分叉处与血管末端的反应会变弱，可能断开；骨头边缘也可能有反应，最好先裁剪或用“套用遮罩”排除。粗细会随尺度改变，因此**不要用这个结果量直径**，测量请回到原本的图像分割。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 16 位或 8 位整数图像；小数图像请先接“转为整数图像”。 |
| 产生 | 图像 (int16) | 0 到 1000 的整数，越大越像管子；不是亮度，也不是 HU。尺寸与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 目标 | 比周围亮 | 目标比周围亮还是暗。骨头、显影的血管选亮；CT 里的气道、鼻腔选暗。 |
| 最细直径 | 2 | 要找的最细管径。不要小于 2 个 voxel，否则会把噪声当成血管。micro-CT 的单位也是 mm，例如 50 µm 请填 0.05。 |
| 最粗直径 | 8 | 要找的最粗管径。设太大会变慢，也会让相邻的血管连在一起。 |
| 尺度数 | 4 | 在最细与最粗之间分成几种大小。最粗是最细的 4 倍以内用 4；相差更多时用 6 到 8。 |
| 对比门槛 | 0 | 用来压低噪声的参数 c。0 表示自动：取各尺度中最大弯曲强度的一半，也就是论文的做法。图像里有金属或很亮的骨头时，自动值会偏大，细血管会变弱，这时请先遮掉它们，或改填一个固定值。要比较不同图像的结果，也请用固定值。 |

**延伸阅读** [Hessian matrix](https://en.wikipedia.org/wiki/Hessian_matrix) · [Ridge detection](https://en.wikipedia.org/wiki/Ridge_detection)

**学术文献**

- Frangi, A. F., Niessen, W. J., Vincken, K. L., & Viergever, M. A. (1998). Multiscale vessel enhancement filtering. In *Medical Image Computing and Computer-Assisted Intervention—MICCAI’98* (pp. 130–137). Springer. [https://doi.org/10.1007/BFb0056195](https://doi.org/10.1007/BFb0056195)  
  提出此算法；α、β 用论文的 0.5。
- Lindeberg, T. (1998). Feature detection with automatic scale selection. *International Journal of Computer Vision, 30*(2), 79–116. [https://doi.org/10.1023/A:1008045108935](https://doi.org/10.1023/A:1008045108935)  
  以尺度归一化比较不同粗细的依据。

## 分割

### 自动阈值

由整份图像的亮度直方图自动决定阈值，**不需要人工挑数值，因此可以重现**，适合一次处理很多个案。

- **Otsu**：让两群各自最集中的分界。目标与背景的 voxel 数相差不太悬殊时最可靠。
- **Otsu 三群**：一次分成暗、中、亮三群。CT 中大致对应空气、软组织、骨头。
- **最小交叉熵（Li）**：目标只占一小部分时，通常比 Otsu 宽松。
- **三角法**：直方图只有一个大峰、目标是拖在一侧的尾巴时使用，例如背景占绝大多数的显影血管。

“阈值”表列出实际选到的亮度范围，**请记在论文的方法里**。如果数值与您的经验差很多，表示这个假设不适合这张图像；先裁剪掉检查床与体外空气常常就会改善。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 16 位或 8 位整数图像；小数图像请先接“转为整数图像”。 |
| 产生 | 标签 (uint8) | 标签：0 是背景，1 是目标；尺寸与输入相同。 |
| 产生 | 表格 | 实际使用的亮度上下限（含），以及选到的百分比。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 方法 | Otsu（两群） | 先试 Otsu。CT 含有空气、软组织与骨头时用三群。目标很少时试 Li 或三角法。 |
| 要哪一群 | 亮的 | 骨头或显影血管选亮的，气道选暗的。中间只能与三群一起用，在 CT 中大致是软组织。 |

**延伸阅读** [Otsu's method](https://en.wikipedia.org/wiki/Otsu%27s_method) · [Thresholding (image processing)](https://en.wikipedia.org/wiki/Thresholding_%28image_processing%29)

**学术文献**

- Otsu, N. (1979). A threshold selection method from gray-level histograms. *IEEE Transactions on Systems, Man, and Cybernetics, 9*(1), 62–66. [https://doi.org/10.1109/TSMC.1979.4310076](https://doi.org/10.1109/TSMC.1979.4310076)  
  Otsu 与三群延伸的出处。
- Li, C. H., & Tam, P. K. S. (1998). An iterative algorithm for minimum cross entropy thresholding. *Pattern Recognition Letters, 19*(8), 771–776. [https://doi.org/10.1016/S0167-8655(98)00057-9](https://doi.org/10.1016/S0167-8655%2898%2900057-9)  
  最小交叉熵的叠代解法。
- Zack, G. W., Rogers, W. E., & Latt, S. A. (1977). Automatic measurement of sister chromatid exchange frequency. *Journal of Histochemistry & Cytochemistry, 25*(7), 741–753. [https://doi.org/10.1177/25.7.70454](https://doi.org/10.1177/25.7.70454)  
  三角法的出处。
- Sezgin, M., & Sankur, B. (2004). Survey over image thresholding techniques and quantitative performance evaluation. *Journal of Electronic Imaging, 13*(1), 146–165. [https://doi.org/10.1117/1.1631315](https://doi.org/10.1117/1.1631315)  
  各种自动阈值方法的比较。

### 组合标签

把两个标签逐点组合：

- **合并**：任一个有就算，例如左右肺合成全肺。
- **交集**：两个都有才算，例如只看肺里面的血管。
- **A 减 B**：在 A 而不在 B，例如从骨头去掉牙齿。
- **不同处**：只在其中一个，用来看两个结果差在哪里。

两个标签必须来自同一张图像；间距不同时，先用“对齐到图像格点”。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标签 A：0 是背景，其他都当作目标。 |
| 接受 | 标签 | 标签 B；大小与位置必须与 A 相同。 |
| 产生 | 标签 (uint8) | 标签：0 是背景，1 是目标；尺寸与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 做法 | 交集（A 且 B） | 只看某个范围内的目标用“交集”；排除某个范围用“A 减 B”。 |

**延伸阅读** [Boolean algebra](https://en.wikipedia.org/wiki/Boolean_algebra)

**学术文献**

- Haralick, R. M., Sternberg, S. R., & Zhuang, X. (1987). Image analysis using mathematical morphology. *IEEE Transactions on Pattern Analysis and Machine Intelligence, PAMI-9*(4), 532–550. [https://doi.org/10.1109/TPAMI.1987.4767941](https://doi.org/10.1109/TPAMI.1987.4767941)  
  以集合运算（联集、交集、差集）处理图像形状的基础。

### 连通区标记

分割后，标签里常有一个主要物体和许多零星小块。这个工具找出**互相不相连的每一块**，各给一个编号与颜色，也可以顺便去掉小块，或只留最大的几块。

**什么时候用：** 阈值分割之后清除杂点；或只要主要的血管树、不要旁边的骨头时。

**注意：** 如果两个构造之间只要有一个 voxel 相连，就会被当成同一块。这时请提高阈值，或用手动编辑切开。输入中原有的编号会先合并，再重新编号。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标签：0 是背景，其他数字都当成目标。 |
| 产生 | 标签 (int32) | 每一块各有自己的编号（1、2、3…），0 是背景；尺寸与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 连通性 | 26 | 判断两个 voxel 算不算“相连”：6 只算共用一个面的邻居，18 再加上共用边的，26 连只碰到一个角也算。细血管请用 26，斜向的血管才不会断开；想把只碰到一角的物体分开时改用 6。 |
| 最小区域 | 1 | 小于这个 voxel 数的块会去掉。1 表示全部保留。清除杂点可从 50 到 200 开始；若重要的小血管也不见了就调小。 |
| 只留最大几个 | 0 | 只留最大的几块。只要主要的血管树时填 1，要左右两侧时填 2。0 表示不限制。 |

**延伸阅读** [Connected-component labeling](https://en.wikipedia.org/wiki/Connected-component_labeling) · [連通分量標記（中文）](https://zh.wikipedia.org/wiki/%E8%BF%9E%E9%80%9A%E5%88%86%E9%87%8F%E6%A0%87%E8%AE%B0) · [Pixel connectivity](https://en.wikipedia.org/wiki/Pixel_connectivity)

**学术文献**

- Rosenfeld, A., & Pfaltz, J. L. (1966). Sequential operations in digital picture processing. *Journal of the ACM, 13*(4), 471–494. [https://doi.org/10.1145/321356.321357](https://doi.org/10.1145/321356.321357)  
  提出扫描两次标记连通区的作法。
- Wu, K., Otoo, E., & Suzuki, K. (2009). Optimizing two-pass connected-component labeling algorithms. *Pattern Analysis and Applications, 12*(2), 117–135. [https://doi.org/10.1007/s10044-008-0109-y](https://doi.org/10.1007/s10044-008-0109-y)  
  以并查集加速两次扫描；这里采用同类作法。

### 填补空腔

把物体内部**完全封闭的空洞**补满。做法是找出背景中碰不到图像边缘的部分，全部改成物体。

**什么时候用：** 细线化之前一定要检查。血管内部的小洞会让中心线绕着洞形成一个壳或循环，补满后才会是干净的一条线。

**补不到的：** 只要洞有一个开口通到外面，就不算封闭。血管两端开口的管腔也不会被填满。所有编号会合并成一个。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标签：0 是背景，其他数字都当成目标。 |
| 产生 | 标签 (uint8) | 0 是背景，1 是目标；尺寸与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 背景连通性 | 6 | 判断“空洞有没有通到外面”的标准。6 只有共用一个面才算通，因此较多洞会被当成封闭而补满，一般用 6。26 连斜角的缝隙都算通，只补非常确定封闭的洞。 |

**延伸阅读** [Flood fill](https://en.wikipedia.org/wiki/Flood_fill) · [Pixel connectivity](https://en.wikipedia.org/wiki/Pixel_connectivity)

**学术文献**

- Kong, T. Y., & Rosenfeld, A. (1989). Digital topology: Introduction and survey. *Computer Vision, Graphics, and Image Processing, 48*(3), 357–393. [https://doi.org/10.1016/0734-189X(89)90147-3](https://doi.org/10.1016/0734-189X%2889%2990147-3)  
  三维空腔与 6、26 连通的定义；这里把不接触图像边界的背景区视为空腔。
- Vincent, L. (1993). Morphological grayscale reconstruction in image analysis: Applications and efficient algorithms. *IEEE Transactions on Image Processing, 2*(2), 176–201. [https://doi.org/10.1109/83.217222](https://doi.org/10.1109/83.217222)  
  填补孔洞常用的形态学作法，对二值图像的结果与这里相同，计算方式不同。

### 局部阈值（Niblack）

整张图像用同一个阈值时，如果背景明暗不均，一边会多选、另一边会漏掉。局部阈值让**每个 voxel 与自己周围比较**：亮度大于“窗口内平均 + k × 标准差”就选取（找暗的目标时方向相反）。由 Niblack 提出，在阈值方法的比较研究中属于局部方法的代表。

**什么时候用：** micro-CT 的骨梁、有射束硬化或明暗渐层的图像。

**要注意：** 在完全没有目标的均匀区域，它仍会把一部分噪声当成目标，因此请设置“最小局部对比”；比窗口大的实心目标，中间会变成空的，请加大窗口或用“填补空洞”。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 16 位或 8 位整数图像；小数图像请先接“转为整数图像”。 |
| 产生 | 标签 (uint8) | 标签：0 是背景，1 是目标；尺寸与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 目标 | 比周围亮 | 目标比周围亮还是暗。骨头、显影的血管选亮；CT 里的气道、鼻腔选暗。 |
| X 窗口 | 31 | 在 X 方向看几个 voxel，必须是奇数。窗口要比目标粗，至少是目标宽度的 2 倍。 |
| Y 窗口 | 31 | 在 Y 方向看几个 voxel，必须是奇数。窗口要比目标粗，至少是目标宽度的 2 倍。 |
| Z 窗口 | 5 | 在 Z 方向看几个 voxel，必须是奇数。窗口要比目标粗，至少是目标宽度的 2 倍。切片很厚时用 1 或 3。 |
| k | 0.2 | 门槛离平均多少个标准差。加大会选得较少、较严格；0.2 是常见的起点，噪声多时试 0.5 到 1。 |
| 最小局部对比 | 50 | 窗口内的标准差小于这个值，就当作没有目标。**选法：** 用噪声标准差的 2 倍（按“依这张图像建议”）；0 表示不检查。 |

**延伸阅读** [Thresholding (image processing)](https://en.wikipedia.org/wiki/Thresholding_%28image_processing%29)

**学术文献**

- Sezgin, M., & Sankur, B. (2004). Survey over image thresholding techniques and quantitative performance evaluation. *Journal of Electronic Imaging, 13*(1), 146–165. [https://doi.org/10.1117/1.1631315](https://doi.org/10.1117/1.1631315)  
  列出 Niblack 局部阈值的公式并比较其表现；原始出处是 1986 年的书，没有 DOI。

### 对齐到图像格点

依照两份数据在空间中的实际位置，把标签换到参考图像的大小、间距与方向。每个 voxel 取位置最近的标签编号，因此**不会产生不存在的编号**；超出原标签范围的地方是 0。

**什么时候用：** 模型或流程在重新采样后的图像上做完分割，要放回原始图像测量或比较时。

**要注意：** 它只换格点，**不做对位**：两份数据必须本来就在同一个坐标中，例如同一次扫描。由粗的间距换回细的，边界会呈现阶梯状。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 要换算的标签，保留原来的编号。 |
| 接受 | 图像 (int16, uint8, float32) | 参考图像：只用它的大小、间距、位置与方向，不看亮度。 |
| 产生 | 标签 | 与输入相同的编号；尺寸、间距与位置同参考图像。 |

**延伸阅读** [Nearest-neighbor interpolation](https://en.wikipedia.org/wiki/Nearest-neighbor_interpolation)

**学术文献**

- Lehmann, T. M., Gönner, C., & Spitzer, K. (1999). Survey: Interpolation methods in medical image processing. *IEEE Transactions on Medical Imaging, 18*(11), 1049–1075. [https://doi.org/10.1109/42.816070](https://doi.org/10.1109/42.816070)  
  最近邻等内插方法的说明与比较。

### 标签形态学

用指定半径的球修整标签，半径以 **mm** 计算，因此切片厚度不同也正确：

- **扩大（膨胀）**：往外长一圈，例如做一个比器官大 5 mm 的范围。
- **缩小（侵蚀）**：往内缩一圈，例如避开边缘的部分体积效应。
- **去细桥（开）**：先缩再扩，去掉比球细的突起与连接。
- **补缝（闭）**：先扩再缩，填平比球窄的缝隙与小洞。

这是深度学习分割最常用的后处理。

**要注意：** “去细桥”会把比球细的血管整条删掉；“补缝”可能把相邻的两条血管黏在一起。请用能解决问题的最小半径。图像边缘不当作目标的边界。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标签：0 是背景，其他都当作目标，不分编号。 |
| 产生 | 标签 (uint8) | 标签：0 是背景，1 是目标；尺寸与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 做法 | 去细桥（开） | 两个东西黏在一起用“去细桥”；表面有缝或小洞用“补缝”。 |
| 半径 | 1 | 球的半径。小于一个 voxel 时没有作用。从 1 到 2 个 voxel 的实际大小开始。 |

**延伸阅读** [Mathematical morphology](https://en.wikipedia.org/wiki/Mathematical_morphology)

**学术文献**

- Haralick, R. M., Sternberg, S. R., & Zhuang, X. (1987). Image analysis using mathematical morphology. *IEEE Transactions on Pattern Analysis and Machine Intelligence, PAMI-9*(4), 532–550. [https://doi.org/10.1109/TPAMI.1987.4767941](https://doi.org/10.1109/TPAMI.1987.4767941)  
  四种运算的定义与性质。
- Felzenszwalb, P. F., & Huttenlocher, D. P. (2012). Distance transforms of sampled functions. *Theory of Computing, 8*(1), 415–428. [https://doi.org/10.4086/toc.2012.v008a019](https://doi.org/10.4086/toc.2012.v008a019)  
  以精确距离计算球形范围的方法。

### 区域生长

先找出**很有把握是目标**的亮点（种子），再从种子向旁边扩张到较暗但仍相连的地方。与阈值分割的差别是：同样亮度的东西，要与种子相连才会被选到，因此背景的杂点会少很多。

**规则：** 亮度在“种子范围”内的 voxel 是种子。亮度在“生长范围”内的 voxel，若与邻居都是种子，或亮度相差不超过“相邻容许差”，就属于同一区。最后去掉种子太少或太小的区域。

**四个强度的顺序必须是：** 生长下限 ≤ 种子下限 ≤ 种子上限 ≤ 生长上限。

**建议步骤：** 先看血管中心与背景的亮度。种子下限取血管最亮的部分，生长下限取血管与背景的中间，再调相邻容许差。如果长到骨头或旁边的组织，把生长下限调高或容许差调小；血管断掉则相反。默认值是给 0 到 255 的图像用的，CT 需要重新设置。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 亮度为整数（int16 或 uint8）的图像。小数图像请先接“转为整数图像”。 |
| 产生 | 标签 | 0 是背景，1 是目标。打开“各区分开编号”时，每一块各有自己的编号（1、2、3…）。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 种子下限 | 200 | 亮度至少要多少才算“一定是目标”。取血管中心最亮部分的数值，宁可高一点：种子不必多，每条血管有几个就够。太低会从噪声开始长。 |
| 种子上限 | 255 | 种子的最高亮度。一般设成图像的最大值。骨头或金属比血管还亮时，设在两者之间，才不会从骨头开始长。 |
| 生长下限 | 140 | 扩张时最暗可以到多少，决定结果的粗细。取血管与背景的中间值；调低会变粗并可能外漏，调高会变细并可能断开。 |
| 生长上限 | 255 | 扩张时最亮可以到多少，不可小于种子上限。一般设成图像的最大值；要挡住骨头时与种子上限一起调低。 |
| 相邻容许差 | 10 | 相邻两个 voxel 的亮度最多差多少还算相连（两者都是种子时不检查）。噪声大就要调大，可从噪声标准差的 2 到 3 倍开始。太小血管会有缺口，太大则等于只剩生长范围在作用。切片较厚时，Z 方向的容许差会自动放宽。 |
| 连通性 | 26 | 6 只算共用一个面的邻居，26 连只碰到一个角也算。细血管用 26 较不会断；外漏到旁边的组织时改用 6。 |
| 最少种子数 | 5 | 一个区域至少要有几个种子才保留。默认 5 可以排除因单一杂点开始的区域。杂点多时加到 20 以上；很细的血管不见时减到 1。 |
| 最小区域 | 100 | 小于这个 voxel 数的区域会去掉。100 适合一般情况；只要主要血管树可用 1000 以上。 |
| 各区分开编号 | 关 | 打开后，每个不相连的区域有自己的编号与颜色，方便挑选。关闭则全部是同一个标签。后面要做细线化时，开或关都可以。 |
| 版本 | 标准（修正版） | **标准**是修正过的版本，平常都用它。**经典**刻意保留 2000 年系统的行为，只有在要重现旧论文的数字时才选。 |

**延伸阅读** [Region growing](https://en.wikipedia.org/wiki/Region_growing) · [Flood fill](https://en.wikipedia.org/wiki/Flood_fill) · [Image segmentation](https://en.wikipedia.org/wiki/Image_segmentation)

**学术文献**

- Wan, S.-Y., & Higgins, W. E. (2003). Symmetric region growing. *IEEE Transactions on Image Processing, 12*(9), 1007–1015. [https://doi.org/10.1109/TIP.2003.815258](https://doi.org/10.1109/TIP.2003.815258)  
  对称区域生长：结果不受起点与扫描顺序影响。“标准”版本采用它的对称条件。
- Adams, R., & Bischof, L. (1994). Seeded region growing. *IEEE Transactions on Pattern Analysis and Machine Intelligence, 16*(6), 641–647. [https://doi.org/10.1109/34.295913](https://doi.org/10.1109/34.295913)  
  由种子开始成长的基本概念。它依相似程度排队成长，与这里的规则不同。

### 移除边界区域

去掉**碰到图像边缘**的区域，只留完整落在图像内的物体。

**什么时候用：** 去除被图像边界切断的构造、检查床或图像外框，或只想统计完整的细胞、颗粒时。

**注意：** 血管树多半会通到图像边缘，用了这个工具会整棵消失。所有编号会合并成一个。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标签：0 是背景，其他数字都当成目标。 |
| 产生 | 标签 (uint8) | 0 是背景，1 是目标；尺寸与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 连通性 | 26 | 判断两个 voxel 算不算“相连”：6 只算共用一个面的邻居，18 再加上共用边的，26 连只碰到一个角也算。用 26 时，与边缘物体只碰到一角的东西也会一起去掉；想保留它们时改用 6。 |

**延伸阅读** [Connected-component labeling](https://en.wikipedia.org/wiki/Connected-component_labeling) · [連通分量標記（中文）](https://zh.wikipedia.org/wiki/%E8%BF%9E%E9%80%9A%E5%88%86%E9%87%8F%E6%A0%87%E8%AE%B0) · [Pixel connectivity](https://en.wikipedia.org/wiki/Pixel_connectivity)

**学术文献**

- Vincent, L. (1993). Morphological grayscale reconstruction in image analysis: Applications and efficient algorithms. *IEEE Transactions on Image Processing, 2*(2), 176–201. [https://doi.org/10.1109/83.217222](https://doi.org/10.1109/83.217222)  
  移除接触边界物体的形态学作法；这里以连通区标记得到相同结果。
- Kong, T. Y., & Rosenfeld, A. (1989). Digital topology: Introduction and survey. *Computer Vision, Graphics, and Image Processing, 48*(3), 357–393. [https://doi.org/10.1016/0734-189X(89)90147-3](https://doi.org/10.1016/0734-189X%2889%2990147-3)  
  连通性（6 或 26）的定义。

### 阈值分割

最简单的分割：亮度在**下限与上限之间**的 voxel 标为 1，其余为 0（上下限本身也包含）。每个 voxel 只看自己的亮度，不看位置，所以同样亮的噪声和其他组织也会被选到。

**怎么选：** 打开“即时预览”，慢慢移动下限，直到绿色刚好盖满目标。也可以在下限按“用目前窗宽窗位”，先以您看得最清楚的对比为起点。

**之后：** 用“连通区标记”去掉杂点。如果怎么调都会选到别的组织，改用“区域生长”。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 亮度为整数（int16 或 uint8）的图像。小数图像请先接“转为整数图像”。 |
| 产生 | 标签 (uint8) | 0 是背景，1 是目标；尺寸与输入相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 下限 | 200 | 最暗到多少还算目标，是最重要的参数。用鼠标看目标与旁边背景的亮度，取中间值开始。选到太多噪声就调高，目标变细或断开就调低。CT 骨头可从 200 到 300 HU 开始。 |
| 上限 | 32767 | 最亮到多少还算目标。目标是图像中最亮的东西时，保持最大值即可。有更亮的东西要排除（例如血管旁的骨头或金属）时才调低。 |

**延伸阅读** [Thresholding (image processing)](https://en.wikipedia.org/wiki/Thresholding_%28image_processing%29) · [Otsu's method](https://en.wikipedia.org/wiki/Otsu's_method) · [大津演算法（中文）](https://zh.wikipedia.org/wiki/%E5%A4%A7%E6%B4%A5%E7%AE%97%E6%B3%95) · [Image segmentation](https://en.wikipedia.org/wiki/Image_segmentation)

**学术文献**

- Sezgin, M., & Sankur, B. (2004). Survey over image thresholding techniques and quantitative performance evaluation. *Journal of Electronic Imaging, 13*(1), 146–165. [https://doi.org/10.1117/1.1631315](https://doi.org/10.1117/1.1631315)  
  阈值分割各种作法的比较与评估。
- Otsu, N. (1979). A threshold selection method from gray-level histograms. *IEEE Transactions on Systems, Man, and Cybernetics, 9*(1), 62–66. [https://doi.org/10.1109/TSMC.1979.4310076](https://doi.org/10.1109/TSMC.1979.4310076)  
  “依这张图像建议”的亮暗分界由此方法计算。

## 骨架与拓扑

### 修剪分支

清理中心线：去掉太短的末端分支，再去掉太小的整棵树。

细线化时，表面的每个小突起都可能长出一条短毛刺，它们不是真正的血管，却会使分支数变多、把一条血管切成好几段。这个工具每次从最短的末端开始去除，并把剩下的两段重新接成一条，直到没有过短的末端为止。中间的短分支不会被去掉。

**注意：** “树的最少分支数”与“树的最少长度”只要有一项不足，整棵树就会移除。**如果结果是空的，请先把树的最少分支数改成 1。**

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 中心线 | 由“建立骨架树”得到的中心线。 |
| 产生 | 中心线 | 去掉毛刺后的中心线；如果全部都太短，可能是空的。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 最短分支 | 20 | 末端分支少于这么多 voxel 就去掉。毛刺的长度通常不超过血管的半径，所以取最粗血管的半径（以 voxel 计）再多一点。默认 20 偏大，血管细或图像小时先试 5 到 10。0 表示不去除分支。 |
| 树的最少分支数 | 10 | 一棵树至少要有几条分支才保留。要留下没有分岔的单一血管时设 1；只要大的血管树时用 10 以上。 |
| 树的最少长度 | 30 | 一棵树的中心线至少要有几个 voxel 才保留，用来去除杂点产生的小碎段。30 适合多数情况；0 表示不限制。 |

**延伸阅读** [Pruning (morphology)](https://en.wikipedia.org/wiki/Pruning_%28morphology%29) · [Tree (graph theory)](https://en.wikipedia.org/wiki/Tree_%28graph_theory%29)

**学术文献**

- Saha, P. K., Borgefors, G., & Sanniti di Baja, G. (2016). A survey on skeletonization algorithms and their applications. *Pattern Recognition Letters, 76*, 3–12. [https://doi.org/10.1016/j.patrec.2015.04.006](https://doi.org/10.1016/j.patrec.2015.04.006)  
  说明细线化为什么会长出毛刺，以及各种修剪作法。这里用的是最直接的一种：依长度修剪末端。
- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  在血管树分析中先修剪再测量的作法。

### 按世代修剪

血管树每分岔一次就多一“代”：根部是第 0 代，它的分支是第 1 代，再往下是第 2 代。这个工具只保留前几代，用来比较不同样本的主要血管，或去掉图像分辨率不足以相信的末端小血管。

**先确认根部正确。** 世代从根部算起，根部选错，世代就全错；请先用“指定根部”。毛刺也会使世代变多，建议先“修剪分支”。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 中心线 | 已经指定根部的中心线；世代从根部算起。 |
| 产生 | 中心线 | 只留下前几代分支的中心线。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 世代 | 3 | 保留到第几代。“合并”打开时，这一代也会留下，例如 3 会留下第 0 到 3 代。“合并”关闭时，这一代会去掉，3 只留第 0 到 2 代。先从 3 开始，看 3D 画面再增减。 |
| 合并剩下的分支 | 开 | 去掉一条分支后，原本的分岔只剩一条路时，是否接成同一条分支。打开后分支较长，长度和直径较有意义，一般请打开。关闭则直接切掉，保留原有的分段。 |

**延伸阅读** [Tree (graph theory)](https://en.wikipedia.org/wiki/Tree_%28graph_theory%29) · [Strahler number](https://en.wikipedia.org/wiki/Strahler_number)

**学术文献**

- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  依世代分析血管树；这里的世代由根部往末端编号。
- Horsfield, K., & Cumming, G. (1968). Morphology of the bronchial tree in man. *Journal of Applied Physiology, 24*(3), 373–383. [https://doi.org/10.1152/jappl.1968.24.3.373](https://doi.org/10.1152/jappl.1968.24.3.373)  
  另一种编号方式：由末端往根部编“级”。与其他论文比较前，请先确认对方用哪一种。

### 指定根部

血管树需要一个起点，才能分出哪条是主干、哪条是分支、各是第几代。这个工具把您指定的末端设为根部，再重新排列整棵树的方向。中心线的形状不变。

**怎么用：** 按 \`C\` 选十字线，移到血管的入口（例如主动脉端），按“用十字线位置”，再运行。它会选**离这一点最近的末端**，不必点得很准。只会改动那一端所在的树。

世代、与根部的距离、与上一段的夹角都以根部为准，所以请在测量之前做。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 中心线 | 由“建立骨架树”得到的中心线。 |
| 接受 (可不接) | 标签 | 产生这条中心线的标签；只有“自动”选根时需要。 |
| 产生 | 中心线 | 同一条中心线，重新以选定的末端为根部排列方向与世代。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 方式 | 最靠近的端点 | **最近的末端**：由您以十字线指定，最可靠。**自动**：选周围标签最多（最粗）的末端，需要同时选标签；适合主干明显最粗的树，做完请在 3D 确认。 |
| X | 0 | 指定点在 X 方向的位置，从 0 算起的 voxel 位置。不必自己填，按上面的“用十字线位置”就会带入。选“自动”时不使用。 |
| Y | 0 | 指定点在 Y 方向的位置，从 0 算起的 voxel 位置。不必自己填，按上面的“用十字线位置”就会带入。选“自动”时不使用。 |
| Z | 0 | 指定点在 Z 方向的位置，从 0 算起的 voxel 位置。不必自己填，按上面的“用十字线位置”就会带入。选“自动”时不使用。 |

**延伸阅读** [Tree (graph theory)](https://en.wikipedia.org/wiki/Tree_%28graph_theory%29)

**学术文献**

- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  以根部为起点为血管树定出方向与世代的作法。

### 建立骨架树

细线化的结果只是一堆排成线的 voxel，电脑还不知道哪些属于同一条血管。这个工具沿着线走一遍，找出**末端**与**分岔点**，把两点之间的 voxel 整理成一条分支，并记下谁是谁的上一段。结果称为中心线，可以修剪、指定根部和测量。

**输入必须是“细线化”的结果**，不可以直接用分割标签。

**注意：** 血管树不能有循环。遇到循环时会在某处切开；单独一个 voxel 不会成为树。循环多半来自标签里的空洞，请先“填补空腔”。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 必须是“细线化”的结果。一般的分割标签虽然接得上，结果会没有意义。 |
| 产生 | 中心线 | 中心线：每条分支的路径，以及它的上一段是哪一条。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 版本 | 标准（修正版） | **标准**是修正过的版本，平常都用它。**经典**刻意保留 2000 年系统的行为，只有在要重现旧论文的数字时才选。 |

**延伸阅读** [Topological skeleton](https://en.wikipedia.org/wiki/Topological_skeleton) · [Tree (graph theory)](https://en.wikipedia.org/wiki/Tree_%28graph_theory%29)

**学术文献**

- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  由细线化结果创建血管树并分析分支的流程。
- Wan, S.-Y., Kiraly, A. P., Ritman, E. L., & Higgins, W. E. (2000). Extraction of the hepatic vasculature in rats using 3-D micro-CT images. *IEEE Transactions on Medical Imaging, 19*(9), 964–971. [https://doi.org/10.1109/42.887843](https://doi.org/10.1109/42.887843)  
  同一套流程用于大鼠肝脏血管 micro-CT 的例子。

### 细线化

把物体从表面一层一层剥掉，直到只剩**一个 voxel 宽的线**，也就是血管的中心线。每次去掉一个 voxel 前都会检查：去掉后物体会不会断开、多出洞或少掉一个循环。会改变的就不去，所以结果的分岔与连接方式与原来相同（拓扑不变）。

这里用的是 Saha 等人的 3D 方法：先得到面状骨架，再得到线状骨架。

**之前：** 先用“填补空腔”，并去除杂点；否则中心线会绕着洞，或到处都是碎段。标签表面越平顺，毛刺越少。
**之后：** 用“建立骨架树”整理成分支。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标签：0 是背景，其他数字都当成目标。 |
| 产生 | 标签 (uint8) | 一个 voxel 宽的线：0 是背景，1 是线。用标签的格式存放，下一步接“建立骨架树”。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 毛刺长度 | 5 | 短于这么多 voxel 的毛刺会在最后去掉。5 适合细血管；血管较粗或表面不平时加到 10 左右。设太大会去掉真正的短分支。0 表示不去除，之后仍可用“修剪分支”处理。 |
| 版本 | 标准（修正版） | **标准**是修正过的版本，平常都用它。**经典**刻意保留 2000 年系统的行为，只有在要重现旧论文的数字时才选。 |

**延伸阅读** [Thinning (morphology)](https://en.wikipedia.org/wiki/Thinning_%28morphology%29) · [Topological skeleton](https://en.wikipedia.org/wiki/Topological_skeleton) · [Digital topology](https://en.wikipedia.org/wiki/Digital_topology)

**学术文献**

- Saha, P. K., Chaudhuri, B. B., & Dutta Majumder, D. (1997). A new shape preserving parallel thinning algorithm for 3D digital images. *Pattern Recognition, 30*(12), 1939–1955. [https://doi.org/10.1016/S0031-3203(97)00016-2](https://doi.org/10.1016/S0031-3203%2897%2900016-2)  
  提出此算法：先得到面状骨架，再得到线状骨架。
- Saha, P. K., & Chaudhuri, B. B. (1994). Detection of 3-D simple points for topology preserving transformations with application to thinning. *IEEE Transactions on Pattern Analysis and Machine Intelligence, 16*(10), 1028–1032. [https://doi.org/10.1109/34.329007](https://doi.org/10.1109/34.329007)  
  判断去掉一个 voxel 会不会改变拓扑（简单点）的依据。
- Kong, T. Y., & Rosenfeld, A. (1989). Digital topology: Introduction and survey. *Computer Vision, Graphics, and Image Processing, 48*(3), 357–393. [https://doi.org/10.1016/0734-189X(89)90147-3](https://doi.org/10.1016/0734-189X%2889%2990147-3)  
  三维拓扑与连通性的基本定义。

## 表面

### 等值面

把图像中**亮度刚好等于某个值**的位置连成一张表面，像地图上的等高线，只是在 3D 里。比这个值亮的在表面里面，暗的在外面。

做法是 marching tetrahedra：把每个 voxel 小方块分成四面体，在每个四面体内找出表面通过的位置并画三角形。结果是封闭的，碰到图像边缘的地方也会封起来。

**什么时候用：** 想快速看一个对比清楚的构造，不想先做分割时。要排除噪声或只留一个物体时，请先分割，再用“生成表面”。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8) | 亮度为整数（int16 或 uint8）的图像。小数图像请先接“转为整数图像”。 |
| 产生 | 表面 | 封闭的三角网格，坐标单位是 mm。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 强度 | 200 | 表面要落在哪个亮度。**选法：** 用鼠标看构造内部与旁边背景的数值，取两者的中间，例如血管 300、背景 60，就用 180。太低会包进噪声，太高构造会变细或断开。CT 的骨头可从 200 到 300 HU 开始试。 |
| 平滑次数 | 5 | 让表面变平顺的次数，去掉 voxel 造成的阶梯。使用 Taubin 方法，一次收缩配一次放大，所以管径不会明显变小；请用偶数或 5 以上。0 表示不平滑，5 到 20 适合多数情况。次数太多时，细小的分支和尖角会变圆。要测量体积或直径时请以标签为准，不要用平滑后的表面。 |

**延伸阅读** [Isosurface](https://en.wikipedia.org/wiki/Isosurface) · [Marching tetrahedra](https://en.wikipedia.org/wiki/Marching_tetrahedra) · [Marching cubes](https://en.wikipedia.org/wiki/Marching_cubes) · [Laplacian smoothing](https://en.wikipedia.org/wiki/Laplacian_smoothing)

**学术文献**

- Lorensen, W. E., & Cline, H. E. (1987). Marching cubes: A high resolution 3D surface construction algorithm. In *Proceedings of the 14th Annual Conference on Computer Graphics and Interactive Techniques* (pp. 163–169). ACM. [https://doi.org/10.1145/37401.37422](https://doi.org/10.1145/37401.37422)  
  用一个一个小方块取出等值面的基础作法。
- Payne, B. A., & Toga, A. W. (1990). Surface mapping brain function on 3D models. *IEEE Computer Graphics and Applications, 10*(5), 33–41. [https://doi.org/10.1109/38.59034](https://doi.org/10.1109/38.59034)  
  把方块再切成四面体的作法；这里依此方式，因此表面不会有破洞。
- Taubin, G. (1995). A signal processing approach to fair surface design. In *Proceedings of the 22nd Annual Conference on Computer Graphics and Interactive Techniques* (pp. 351–358). ACM. [https://doi.org/10.1145/218380.218473](https://doi.org/10.1145/218380.218473)  
  “平滑”参数使用的方法：一缩一放，不会让物体越磨越小。

### 生成表面

把分割得到的标签变成 3D 表面（三角网格），可以在 3D 画面查看。

所有非 0 的 voxel 都算在物体内，表面落在物体与背景的交界，用的是与“等值面”相同的 marching tetrahedra。多个编号会合成同一张表面；要分开时，请先用“连通区标记”只留需要的部分。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标签：0 是背景，其他数字都当成目标。 |
| 产生 | 表面 | 封闭的三角网格，坐标单位是 mm。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 平滑次数 | 10 | 让表面变平顺的次数，去掉 voxel 造成的阶梯。使用 Taubin 方法，一次收缩配一次放大，所以管径不会明显变小；请用偶数或 5 以上。0 表示不平滑，5 到 20 适合多数情况。次数太多时，细小的分支和尖角会变圆。要测量体积或直径时请以标签为准，不要用平滑后的表面。 |

**延伸阅读** [Marching tetrahedra](https://en.wikipedia.org/wiki/Marching_tetrahedra) · [Marching cubes](https://en.wikipedia.org/wiki/Marching_cubes) · [Laplacian smoothing](https://en.wikipedia.org/wiki/Laplacian_smoothing)

**学术文献**

- Lorensen, W. E., & Cline, H. E. (1987). Marching cubes: A high resolution 3D surface construction algorithm. In *Proceedings of the 14th Annual Conference on Computer Graphics and Interactive Techniques* (pp. 163–169). ACM. [https://doi.org/10.1145/37401.37422](https://doi.org/10.1145/37401.37422)  
  用一个一个小方块取出等值面的基础作法。
- Payne, B. A., & Toga, A. W. (1990). Surface mapping brain function on 3D models. *IEEE Computer Graphics and Applications, 10*(5), 33–41. [https://doi.org/10.1109/38.59034](https://doi.org/10.1109/38.59034)  
  把方块再切成四面体的作法；这里依此方式，因此表面不会有破洞。
- Taubin, G. (1995). A signal processing approach to fair surface design. In *Proceedings of the 22nd Annual Conference on Computer Graphics and Interactive Techniques* (pp. 351–358). ACM. [https://doi.org/10.1145/218380.218473](https://doi.org/10.1145/218380.218473)  
  “平滑”参数使用的方法：一缩一放，不会让物体越磨越小。

## 测量

### 血管分割评估（clDice 等）

补足“比较标签”没有的评估数值，特别适合**血管、气道等细长目标**，也是深度学习论文常报告的项目。**A 是标准答案，B 是要检查的结果。**

- **clDice**：看中心线是否互相落在对方里面。Dice 主要由粗血管决定；clDice 对细血管断掉或漏掉更敏感。
- **中心线正确比例、找到比例**：前者低表示多了不存在的分支，后者低表示漏掉分支。
- **表面 Dice**：两个表面有多少比例相距在容许误差以内。这里以表面 voxel 的个数计算，不是以面积加权。
- **最大表面距离（Hausdorff）**：最糟的一点差多远。一颗杂点就会让它很大，请与 HD95 一起看。
- **MCC**：同时考虑四种对错，目标很小时仍然公平；1 最好，0 等于乱猜。
- **块数、信道、空腔的差（B − A）**：正数表示断成更多块、多了黏连或空洞；0 最好。

没有标准答案时，也可以比较两种方法，但只代表一致，不代表正确。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标准答案：0 是背景，其他都当作目标。 |
| 接受 | 标签 | 要检查的结果；大小与位置必须与 A 相同。 |
| 产生 | 表格 | 一列评估数值；距离为 mm，其他比例都是 0 到 1。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 容许误差 | 1 | 表面 Dice 用：相距多少以内算吻合。请设成可接受的误差，例如两位医师手动描绘的平均差距；至少一个 voxel。论文中要写明这个值。 |

**延伸阅读** [Hausdorff distance](https://en.wikipedia.org/wiki/Hausdorff_distance) · [Phi coefficient (MCC)](https://en.wikipedia.org/wiki/Phi_coefficient) · [Topological skeleton](https://en.wikipedia.org/wiki/Topological_skeleton)

**学术文献**

- Shit, S., Paetzold, J. C., Sekuboyina, A., Ezhov, I., Unger, A., Zhylka, A., Pluim, J. P. W., Bauer, U., & Menze, B. H. (2021). clDice—A novel topology-preserving loss function for tubular structure segmentation. In *2021 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)* (pp. 16555–16564). IEEE. [https://doi.org/10.1109/CVPR46437.2021.01629](https://doi.org/10.1109/CVPR46437.2021.01629)  
  提出 clDice；这里以本系统的细线化取得中心线。
- Nikolov, S., Blackwell, S., Zverovitch, A., Mendes, R., Livne, M., De Fauw, J., Patel, Y., Meyer, C., Askham, H., Romera-Paredes, B., Kelly, C., Karthikesalingam, A., Chu, C., Carnell, D., Boon, C., D’Souza, D., Moinuddin, S. A., Garie, B., McQuinlan, Y., … Ronneberger, O. (2021). Clinically applicable segmentation of head and neck anatomy for radiotherapy: Deep learning algorithm development and validation study. *Journal of Medical Internet Research, 23*(7), Article e26151. [https://doi.org/10.2196/26151](https://doi.org/10.2196/26151)  
  提出以容许误差计算的表面 Dice；原文以面积加权。
- Matthews, B. W. (1975). Comparison of the predicted and observed secondary structure of T4 phage lysozyme. *Biochimica et Biophysica Acta (BBA) - Protein Structure, 405*(2), 442–451. [https://doi.org/10.1016/0005-2795(75)90109-9](https://doi.org/10.1016/0005-2795%2875%2990109-9)  
  MCC 的出处。
- Taha, A. A., & Hanbury, A. (2015). Metrics for evaluating 3D medical image segmentation: Analysis, selection, and tool. *BMC Medical Imaging, 15*, Article 29. [https://doi.org/10.1186/s12880-015-0068-x](https://doi.org/10.1186/s12880-015-0068-x)  
  Hausdorff 距离等分割评估方法的定义与选用。

### 分支测量

沿着中心线，为每一条分支量出长度、直径、截面积、表面积、体积和与上一段的夹角，结果是一张表，单位都是 mm。voxel 的实际间距已计算在内。

**怎么量的：** 在中心线的每一点，做一个与血管方向垂直的平面，计算平面上与中心相连的标签面积。直径是相同面积的圆的直径。体积与表面积把相邻两个截面当成圆锥台来累加。夹角 180° 表示直直接下去，数字越小弯得越多。

**需要：** 中心线，以及产生它的那个标签。

**判读：** “截面数”为 0 或很少时，那条分支的直径不可靠。截面碰到图像边缘或超出搜索半径时会略过，不会用切断的截面充数。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 中心线 | 由“建立骨架树”得到的中心线。 |
| 接受 | 标签 | 产生这条中心线的标签，尺寸与间距必须相同。 |
| 产生 | 表格 | 每条分支一列：长度、直径、截面积、体积与夹角，单位 mm。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 最大搜索半径 | 0 | 量截面时，从中心往外最多找多远。0 表示自动（图像最短边的一半），多数情况用 0 就好。如果两条血管黏在一起，使某些直径大得不合理，请填比最粗血管半径略大的值，例如最粗直径 10 mm 就填 7，超出的截面会略过。 |
| 方向平滑 | 3 | 用前后各几个点来估计血管的方向。3 适合多数情况。中心线弯弯曲曲、直径忽大忽小时，加到 5 到 8；分支很短或转弯很急时，用 2 到 3，否则截面会切歪而使直径偏大。 |

**延伸阅读** [Cross section (geometry)](https://en.wikipedia.org/wiki/Cross_section_%28geometry%29) · [Tree (graph theory)](https://en.wikipedia.org/wiki/Tree_%28graph_theory%29)

**学术文献**

- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  沿中心线逐分支测量血管树的作法。
- Palágyi, K., Tschirren, J., Hoffman, E. A., & Sonka, M. (2006). Quantitative analysis of pulmonary airway tree structures. *Computers in Biology and Medicine, 36*(9), 974–996. [https://doi.org/10.1016/j.compbiomed.2005.05.004](https://doi.org/10.1016/j.compbiomed.2005.05.004)  
  以垂直截面测量树状构造的长度、直径、表面积与体积。
- Kassab, G. S., Rider, C. A., Tang, N. J., & Fung, Y. C. (1993). Morphometry of pig coronary arterial trees. *American Journal of Physiology-Heart and Circulatory Physiology, 265*(1), H350–H365. [https://doi.org/10.1152/ajpheart.1993.265.1.H350](https://doi.org/10.1152/ajpheart.1993.265.1.H350)  
  冠状位动脉树的实测数据，可用来判断结果是否合理。

### 经典报表

产生与 2000 年系统**相同格式**的截面报表，用来与旧论文或旧文件逐行对照。单位是 voxel，不是 mm，也不考虑 X、Y、Z 间距不同。

它把每条分支切成固定长度的小段，在每段中点取与方向垂直的截面，计算落在强度范围内的 voxel 数。

**一般分析请改用“分支测量”**，它使用 mm，截面算法也比较准确。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 中心线 | 由“建立骨架树”得到的中心线。 |
| 接受 | 标签 | 产生这条中心线的标签，或强度范围内代表血管的整数数据。 |
| 产生 | 表格 | 2000 年系统格式的文本报表，单位是 voxel。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 分段长度 | 5 | 每一小段有几个 voxel 长。要对照旧文件时，填当时使用的值。小的值段数多而细，方向较不稳定；大的值较平均。5 是旧系统常用的值。 |
| 截面半径 | 20 | 截面从中心往外看几个 voxel。要比最粗血管的半径大，但不要大到碰到旁边的血管，因为这个旧方法会把范围内的其他血管也算进面积。 |
| 强度下限 | 1 | 计入面积的最低数值。输入是标签时，1 就是标签本身，保持 1 即可。 |
| 强度上限 | 1 | 计入面积的最高数值。标签只有一个编号时保持 1；有多个编号而且都要算时，填最大的编号。 |
| 对照版本 | 2000-07 | 旧系统有两个版本，因小数计算顺序不同，面积会有些微差异。2000-07 是原代码对应的版本；要对照论文中较早产生的文件时选 2000-01。不确定时两个都跑，看哪个与旧档相同。 |

**延伸阅读** [Cross section (geometry)](https://en.wikipedia.org/wiki/Cross_section_%28geometry%29)

**学术文献**

- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  2000 年系统的分段与截面分析所依据的研究。

### 比较标签

把一个分割结果与**标准答案**比较，或比较两组参数的结果。**A 请选标准答案**（例如您手动画的），**B 选要检查的结果**。每个标签编号各列一行：

- **Dice**：重叠程度，0 完全不重叠，1 完全相同。大物体 0.9 以上算很接近；细血管即使只差一层 voxel，Dice 也会明显下降，请与表面距离一起看。
- **Jaccard**：另一种重叠程度，一定比 Dice 小，论文中两种都常见。
- **找到比例（敏感度）**：标准答案里有多少被找到。偏低表示漏掉了，阈值范围要放宽。
- **正确比例（精确率）**：结果里有多少是对的。偏低表示多选了，范围要缩小或去掉杂点。
- **平均表面距离、HD95（mm）**：两个表面平均差多远，以及 95% 的表面点都在多远以内。小于一个 voxel 表示已经到图像分辨率的极限。
- **体积 A、B 与差值**：差值是 B 减 A，正数表示结果比标准答案大。

两个标签必须来自同一张图像（大小、间距、位置相同）。不需要画整份图像：先用“裁剪”取一小块，在小块上手动画好，再把同样的步骤用在小块上比较。这个工具没有参数。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标准答案（参考），例如专家手动描的标签。 |
| 接受 | 标签 | 要检查的标签；尺寸与间距必须和标准答案相同。 |
| 产生 | 表格 | 每个标签编号一列：Dice、HD95（mm）、体积差等。 |

**延伸阅读** [Dice-Sørensen coefficient](https://en.wikipedia.org/wiki/Dice-S%C3%B8rensen_coefficient) · [Dice係數（中文）](https://zh.wikipedia.org/wiki/Dice%E7%B3%BB%E6%95%B0) · [Hausdorff distance](https://en.wikipedia.org/wiki/Hausdorff_distance) · [Jaccard index](https://en.wikipedia.org/wiki/Jaccard_index) · [Precision and recall](https://en.wikipedia.org/wiki/Precision_and_recall)

**学术文献**

- Dice, L. R. (1945). Measures of the amount of ecologic association between species. *Ecology, 26*(3), 297–302. [https://doi.org/10.2307/1932409](https://doi.org/10.2307/1932409)  
  Dice 系数的出处。
- Jaccard, P. (1912). The distribution of the flora in the alpine zone. *New Phytologist, 11*(2), 37–50. [https://doi.org/10.1111/j.1469-8137.1912.tb05611.x](https://doi.org/10.1111/j.1469-8137.1912.tb05611.x)  
  Jaccard 系数的出处。
- Huttenlocher, D. P., Klanderman, G. A., & Rucklidge, W. J. (1993). Comparing images using the Hausdorff distance. *IEEE Transactions on Pattern Analysis and Machine Intelligence, 15*(9), 850–863. [https://doi.org/10.1109/34.232073](https://doi.org/10.1109/34.232073)  
  以 Hausdorff 距离比较形状。这里报告第 95 百分位（HD95），较不受少数离群点影响。
- Taha, A. A., & Hanbury, A. (2015). Metrics for evaluating 3D medical image segmentation: Analysis, selection, and tool. *BMC Medical Imaging, 15*, Article 29. [https://doi.org/10.1186/s12880-015-0068-x](https://doi.org/10.1186/s12880-015-0068-x)  
  说明各项指针的意义、限制，以及怎么选。

### 距离图

计算每个 voxel 到标签边界的**精确直线距离**，单位是 mm，并正确处理切片厚度。

- **内部**：目标内的点离外面多远。管子中心的数值大约就是半径。
- **外部**：目标外的点离目标多远，例如肿瘤离血管多近。
- **内外（带正负号）**：外面为正、里面为负；深度学习常以它当作训练目标。

距离是到最近的另一侧 voxel **中心**，因此紧贴表面的点约为一个 voxel，不是 0。输出是小数，要接只收整数图像的工具时，先用“转为整数图像”（例如倍率 100）。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标签：0 是背景，其他都当作目标，不分编号。 |
| 产生 | 图像 (float32) | 小数图像，单位 mm；不计算的那一侧为 0，内外模式的内侧为负。尺寸与标签相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 计算哪一侧 | 内部 | 看管子多粗用内部；看离目标多远用外部；当作模型训练目标用内外。 |

**延伸阅读** [Distance transform](https://en.wikipedia.org/wiki/Distance_transform)

**学术文献**

- Felzenszwalb, P. F., & Huttenlocher, D. P. (2012). Distance transforms of sampled functions. *Theory of Computing, 8*(1), 415–428. [https://doi.org/10.4086/toc.2012.v008a019](https://doi.org/10.4086/toc.2012.v008a019)  
  实际使用的精确距离算法。

### 分形维数

用越来越大的格子盖住目标，数需要几格。格子加倍时格数减少得越快，维度越高：直线是 1，平面是 2，实心方块是 3，**分支多的血管树在中间**。这称为盒计数法。

“结果”表列出维度与 R²；“各尺度”表列出每种格子大小的格数，可以改成图表检查是不是一条直线。

**怎么判读：** R² 应该在 0.99 以上，而且各尺度的局部维度相近，维度才有意义。

**要注意：** 数值会受分辨率、分割粗细与目标大小影响，**只能比较相同扫描条件、相同流程的个案**。想看分支型态而不是粗细时，请先细线化再计算。论文中请一并报告使用的尺度范围。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标签：0 是背景，其他都当作目标，不分编号。 |
| 产生 | 表格 | 维度、R² 与使用的尺度范围（mm）。 |
| 产生 | 表格 | 每种格子大小一列：格子边长（mm）、格数与局部维度。 |

**延伸阅读** [Box counting](https://en.wikipedia.org/wiki/Box_counting) · [Fractal dimension](https://en.wikipedia.org/wiki/Fractal_dimension)

**学术文献**

- Liebovitch, L. S., & Toth, T. (1989). A fast algorithm to determine fractal dimensions by box counting. *Physics Letters A, 141*(8–9), 386–390. [https://doi.org/10.1016/0375-9601(89)90854-2](https://doi.org/10.1016/0375-9601%2889%2990854-2)  
  以格子大小加倍计数的方法。

### 图像质量比较

比较同一范围的两张图像，每个数值看的面向不同：

- **平均差、MAE、RMSE**：亮度差多少，单位与图像相同。平均差不接近 0，表示整体变亮或变暗。
- **PSNR（dB）**：以亮度范围为基准的误差，越大越接近；两张完全相同时留空。
- **SSIM**：局部的亮度、对比与结构是否相似，1 表示相同，比 PSNR 接近人眼的判断。
- **相关系数**：不受整体亮度与倍率影响。

**什么时候用：**
- 有低噪声的参考图像时，选去噪方法与参数，或评估深度学习的去噪、超解析模型。
- 只有原图时，可以看去噪改变了多少：RMSE 应该接近噪声标准差，明显更大表示链接构也被改掉。

**要注意：** 没有干净的参考图像时，与原图越像**不代表**质量越好，因为原图本身有噪声。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 图像 (int16, uint8, float32) | 参考图像，例如低噪声或处理前的图像。长与宽至少 11 个 voxel。 |
| 接受 | 图像 (int16, uint8, float32) | 要评估的图像；大小、位置与亮度单位必须与参考图像相同。 |
| 产生 | 表格 | 一列比较结果；MAE 与 RMSE 的单位与图像相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 亮度范围 | 0 | 计算 PSNR 与 SSIM 用的亮度范围。0 表示用参考图像的最大减最小。要比较不同个案时请用固定值，例如 CT 用 2000。 |

**延伸阅读** [Structural similarity index measure](https://en.wikipedia.org/wiki/Structural_similarity_index_measure) · [Peak signal-to-noise ratio](https://en.wikipedia.org/wiki/Peak_signal-to-noise_ratio)

**学术文献**

- Wang, Z., Bovik, A. C., Sheikh, H. R., & Simoncelli, E. P. (2004). Image quality assessment: From error visibility to structural similarity. *IEEE Transactions on Image Processing, 13*(4), 600–612. [https://doi.org/10.1109/TIP.2003.819861](https://doi.org/10.1109/TIP.2003.819861)  
  SSIM 的定义与参数（1.5 voxel 的高斯窗、K1 = 0.01、K2 = 0.03）；这里用在三维。

### 标签内亮度统计

统计每个标签编号内的图像亮度，也就是图像体学（radiomics）中的一阶特征：

- **平均、标准差、最小、最大、10／50／90 百分位**：有极端值时，中位数与百分位比平均可靠。
- **偏度**：0 表示左右对称，正值表示有较亮的尾巴。
- **峰度**：0 相当于常态分布，正值表示尾巴较重。
- **熵**：亮度的杂乱程度，单位为 bit，受“区间宽度”影响。

**什么时候用：** 量组织的 HU、结节密度，或计算统计与机器学习常用的特征。

**要注意：** 请接**原始图像**，不要接平滑或增强过的图像。边缘的 voxel 混有两种组织，可先用“标签形态学”往内缩一圈。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标签：0 是背景，每个编号分别计算。最多 256 个编号，太多时先用“连通区标记”去掉小碎块。 |
| 接受 | 图像 (int16, uint8, float32) | 要统计的图像，通常是原始图像；大小与位置必须与标签相同。 |
| 产生 | 表格 | 每个标签编号一列；亮度单位与图像相同。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 熵的区间宽度 | 25 | 只影响熵：把多大的亮度范围算成同一级。CT 常用 25 HU；0 到 1 的图像请用 0.02。要比较的个案必须用相同的值。 |

**延伸阅读** [Radiomics](https://en.wikipedia.org/wiki/Radiomics) · [Skewness](https://en.wikipedia.org/wiki/Skewness) · [Kurtosis](https://en.wikipedia.org/wiki/Kurtosis) · [Entropy (information theory)](https://en.wikipedia.org/wiki/Entropy_%28information_theory%29)

**学术文献**

- Zwanenburg, A., Vallières, M., Abdalah, M. A., Aerts, H. J. W. L., Andrearczyk, V., Apte, A., Ashrafinia, S., Bakas, S., Beukinga, R. J., Boellaard, R., Bogowicz, M., Boldrini, L., Buvat, I., Cook, G. J. R., Davatzikos, C., Depeursinge, A., Desseroit, M.-C., Dinapoli, N., Dinh, C. V., … Löck, S. (2020). The Image Biomarker Standardization Initiative: Standardized quantitative radiomics for high-throughput image-based phenotyping. *Radiology, 295*(2), 328–338. [https://doi.org/10.1148/radiol.2020191145](https://doi.org/10.1148/radiol.2020191145)  
  各项特征的标准定义。

### 分割检查

手边没有标准答案时，用这张表先判断结果**合不合理**。每个标签编号一列：

- **体积（mL）**：与您知道的正常范围比较。差十倍以上，多半是阈值不对或选到别的东西。
- **分成几块、最大一块占几 %**：目标应该是一整块却分成几百块，表示混入杂点，请加“连通区标记”。最大一块只占一半，可能有两样东西。
- **碰到图像边缘的 voxel**：不是 0 表示结果一直延伸到图像外，例如选到身体外的空气，或目标没有拍完整。这时体积不可信。
- **内部空洞 voxel**：实心的器官或血管应该接近 0，否则请用“填补空洞”。
- **里面与外围的平均亮度、分离度**：外围是紧贴着标签外侧两层 voxel。分离度是两者平均的差除以标准差；3 以上表示边界两侧分得很清楚，1 以下表示画在几乎没有对比的地方，请特别检查。

**它只能发现明显的错误，不能证明结果正确。** 要证明正确，请手动画一小段当标准答案，再用“比较标签”。这个工具没有参数。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 要检查的标签；每个编号分开检查。 |
| 接受 | 图像 (任何数值格式) | 分割时用的图像，尺寸与间距必须和标签相同。 |
| 产生 | 表格 | 每个标签编号一列：体积、碎片数、是否碰到边缘、里外亮度。 |

**延伸阅读** [Image segmentation](https://en.wikipedia.org/wiki/Image_segmentation) · [Contrast-to-noise ratio](https://en.wikipedia.org/wiki/Contrast-to-noise_ratio)

**学术文献**

- Zhang, H., Fritts, J. E., & Goldman, S. A. (2008). Image segmentation evaluation: A survey of unsupervised methods. *Computer Vision and Image Understanding, 110*(2), 260–280. [https://doi.org/10.1016/j.cviu.2007.08.003](https://doi.org/10.1016/j.cviu.2007.08.003)  
  没有标准答案时如何评估分割的回顾，包括比较区域内外的亮度。

### 截面积曲线

沿 X、Y 或 Z 轴，计算目标在每张切面上的面积，并找出**最窄的位置**。

- “结果”表：最小、平均与最大截面积，最窄处在第几张，以及全长与体积。
- “各切面”表：每张的面积与等效直径（同面积的圆的直径），可以改成图表看沿途的变化。

**什么时候用：** 气道、鼻腔或血管的狭窄处；比较手术前后的变化。

**要注意：** 切面垂直于图像的轴，**不是垂直于气道走向**；信道倾斜时面积会偏大，倾斜 30 度约大 15%。弯曲的血管请用“分支测量”，它垂直于中心线。同一张切面上的所有部分会加总，因此请先只留下要量的那一段。头尾的切面常常不完整，可以略过。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标签：0 是背景，其他都当作目标，不分编号。 |
| 产生 | 表格 | 最窄处与整体的摘要；面积为 mm²，长度为 mm。 |
| 产生 | 表格 | 每张切面一列：切面编号（从 1 开始）、位置、面积与等效直径。 |

| 参数 | 默认值 | 意思与选法 |
|---|---|---|
| 沿哪个轴 | Z（上下） | 选最接近信道走向的轴：气管用 Z；鼻腔前后走向用 Y。括号内是一般轴向扫描的方向。 |
| 略过头尾 | 5 | 找最窄处时，头尾各略过全长的百分之几，避免把不完整的切面当成最窄。0 表示不略过。 |

**延伸阅读** [Cross section (geometry)](https://en.wikipedia.org/wiki/Cross_section_%28geometry%29)

**学术文献**

- Bouxsein, M. L., Boyd, S. K., Christiansen, B. A., Guldberg, R. E., Jepsen, K. J., & Müller, R. (2010). Guidelines for assessment of bone microstructure in rodents using micro–computed tomography. *Journal of Bone and Mineral Research, 25*(7), 1468–1486. [https://doi.org/10.1002/jbmr.141](https://doi.org/10.1002/jbmr.141)  
  骨骼微结构的测量指引，逐切片的截面积是其中的标准测量。

### 形状测量

每个标签编号一列，描述它的大小与形状：

- **体积、表面积**：表面积用 Crofton 公式，沿 13 个方向数直线穿过边界的次数。半径 5 个 voxel 以上的球与椭球误差约 3% 以内；笔直且与坐标轴平行的管子会低估 3% 到 12%，与坐标轴平行的大平面低估约一成，切片比平面分辨率厚很多时可达近两成。直接数 voxel 的面则会高估约五成。
- **球形度**：同体积的球表面积除以实际表面积。正球是 1，越扁、越长或表面越崎岖越小。
- **最长径**：任意两点间最远的直线距离，误差小于 0.1%。
- **长、中、短轴**：换算成同样分布的实心椭球的三个轴长，也就是 2√(5λ)，λ 是坐标标准差的平方；有些软件用 4√λ，数值会小约一成。长轴远大于另外两个表示细长，短轴远小于另外两个表示扁平。
- **中心位置**：在病人坐标中的位置（mm）。

**什么时候用：** 量肿瘤、结节、孔洞、骨块。要分别量每一块，先用“连通区标记”编号。只有几个 voxel 的小块，表面积与球形度不可靠。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标签：0 是背景，每个编号分别计算。最多 256 个编号，太多时先用“连通区标记”去掉小碎块。 |
| 产生 | 表格 | 每个标签编号一列；体积为 mL，面积为 cm²，长度与位置为 mm。 |

**延伸阅读** [Sphericity](https://en.wikipedia.org/wiki/Sphericity) · [Crofton formula](https://en.wikipedia.org/wiki/Crofton_formula) · [Principal component analysis](https://en.wikipedia.org/wiki/Principal_component_analysis)

**学术文献**

- Legland, D., Kiêu, K., & Devaux, M.-F. (2007). Computation of Minkowski measures on 2D and 3D binary images. *Image Analysis & Stereology, 26*(2), 83–92. [https://doi.org/10.5566/ias.v26.p83-92](https://doi.org/10.5566/ias.v26.p83-92)  
  以 Crofton 公式计算数字图像表面积的方法。
- Wadell, H. (1935). Volume, shape, and roundness of quartz particles. *The Journal of Geology, 43*(3), 250–280. [https://doi.org/10.1086/624298](https://doi.org/10.1086/624298)  
  球形度的定义。

### 局部厚度

每个位置的厚度，定义为**包含这一点、而且完全在目标内的最大球的直径**。不需要先假设目标是管子或板子，因此血管、气道、骨板、鼻甲都能用。Hildebrand 与 Rüegsegger 在 1997 年提出，是 micro-CT 骨骼分析的标准方法。

结果有两份：表格列出平均、标准差、最小、中位数与最大厚度；厚度图可以叠在图像上看哪里粗、哪里细。

**与“分支测量”的差别：** 这里看整个目标的分布，不需要骨架；要逐条血管的直径与长度，请用“分支测量”。

**准确度：** 目标至少要有 5 个 voxel 厚。平面薄板最多可能偏厚一个 voxel。被图像边缘沿长轴切开的目标会偏厚，最好让目标完整在图像内。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标签：0 是背景，其他都当作目标，不分编号。 |
| 产生 | 表格 | 整个目标的厚度统计（mm），以每个 voxel 的厚度计算。 |
| 产生 | 图像 (float32) | 小数图像：每个位置的厚度（mm），目标外为 0。尺寸与标签相同。 |

**延伸阅读** [X-ray microtomography](https://en.wikipedia.org/wiki/X-ray_microtomography) · [Distance transform](https://en.wikipedia.org/wiki/Distance_transform)

**学术文献**

- Hildebrand, T., & Rüegsegger, P. (1997). A new method for the model-independent assessment of thickness in three-dimensional images. *Journal of Microscopy, 185*(1), 67–75. [https://doi.org/10.1046/j.1365-2818.1997.1340694.x](https://doi.org/10.1046/j.1365-2818.1997.1340694.x)  
  提出此方法。
- Bouxsein, M. L., Boyd, S. K., Christiansen, B. A., Guldberg, R. E., Jepsen, K. J., & Müller, R. (2010). Guidelines for assessment of bone microstructure in rodents using micro–computed tomography. *Journal of Bone and Mineral Research, 25*(7), 1468–1486. [https://doi.org/10.1002/jbmr.141](https://doi.org/10.1002/jbmr.141)  
  建议以此方法测量骨骼微结构。
- Felzenszwalb, P. F., & Huttenlocher, D. P. (2012). Distance transforms of sampled functions. *Theory of Computing, 8*(1), 415–428. [https://doi.org/10.4086/toc.2012.v008a019](https://doi.org/10.4086/toc.2012.v008a019)  
  其中距离计算的方法。

### 拓扑数量

用三个整数描述每个标签的连接方式；它们不受拉长、弯曲或粗细影响：

- **块数**：分成几个不相连的部分。
- **信道数**：有几个可以穿过去的环。甜甜圈有 1 个，实心球是 0。
- **空腔数**：有几个完全封闭的空洞。
- **欧拉示性数**：块数 − 信道数 + 空腔数。

**什么时候用：**
- 建立骨架树之前检查血管或气道：正常的树应该是 1 块、0 个信道、0 个空腔。信道不是 0，表示有两支黏在一起或表面有洞。
- 比较分割质量：Dice 很高，血管仍可能断成很多段，这里一看就知道。
- 骨小梁的连接程度：看“每 mm³ 信道数”；这里以目标本身的体积计算。以分析范围计算的 Conn.D 请用“骨小梁分析”。

前景以 26 连通、背景以 6 连通计算。噪声会产生很多小块与信道，请先清理。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 标签：0 是背景，每个编号分别计算。最多 256 个编号，太多时先用“连通区标记”去掉小碎块。 |
| 产生 | 表格 | 每个标签编号一列，都是个数；只有最后一栏是每 mm³ 的密度。 |

**延伸阅读** [Betti number](https://en.wikipedia.org/wiki/Betti_number) · [Euler characteristic](https://en.wikipedia.org/wiki/Euler_characteristic)

**学术文献**

- Kong, T. Y., & Rosenfeld, A. (1989). Digital topology: Introduction and survey. *Computer Vision, Graphics, and Image Processing, 48*(3), 357–393. [https://doi.org/10.1016/0734-189X(89)90147-3](https://doi.org/10.1016/0734-189X%2889%2990147-3)  
  数字图像中连通、信道与空腔的定义。
- Odgaard, A., & Gundersen, H. J. G. (1993). Quantification of connectivity in cancellous bone, with special emphasis on 3-D reconstructions. *Bone, 14*(2), 173–182. [https://doi.org/10.1016/8756-3282(93)90245-6](https://doi.org/10.1016/8756-3282%2893%2990245-6)  
  以欧拉示性数测量连接程度。

### 骨小梁分析

计算 micro-CT 骨微结构的标准参数，名称与定义依照 Bouxsein 等人 2010 年的指引：

- **BV/TV**：骨体积占分析范围的百分比。
- **Tb.Th、Tb.Sp**：骨小梁的平均厚度与间隔，用“局部厚度”的方法直接量，不假设板状或杆状。
- **Tb.N**：每 mm 的骨小梁数。这里以 1 ÷ (Tb.Th + Tb.Sp) 计算，与以中轴距离计算的软件可能略有不同。
- **BS/BV**：骨表面积除以骨体积；切面不算表面。
- **Conn.D**：连接密度，每 mm³ 有多少条多余的连接。先用“连通区标记”留下最大一块，数值才可靠。

**分析范围很重要：** 请接上只含骨小梁的范围，离皮质骨几个 voxel。没接时用整个图像方块，连骨头外面也会算进去。

**分辨率：** voxel 最好小于骨小梁厚度的一半到三分之一。临床 CT（约 0.5 mm）看不到单一骨小梁，数值不能与 micro-CT 比较。

| 接受与产生 | 种类 | 说明 |
|---|---|---|
| 接受 | 标签 | 骨头的标签：0 不是骨头，其他都是骨头。 |
| 接受 (可不接) | 标签 | 可省略。要分析的范围；大小与位置必须与骨头标签相同。 |
| 产生 | 表格 | 一列骨微结构参数；长度单位都是 mm。 |

**延伸阅读** [Trabecula](https://en.wikipedia.org/wiki/Trabecula) · [X-ray microtomography](https://en.wikipedia.org/wiki/X-ray_microtomography)

**学术文献**

- Bouxsein, M. L., Boyd, S. K., Christiansen, B. A., Guldberg, R. E., Jepsen, K. J., & Müller, R. (2010). Guidelines for assessment of bone microstructure in rodents using micro–computed tomography. *Journal of Bone and Mineral Research, 25*(7), 1468–1486. [https://doi.org/10.1002/jbmr.141](https://doi.org/10.1002/jbmr.141)  
  各项参数的名称、定义与报告方式。
- Hildebrand, T., & Rüegsegger, P. (1997). A new method for the model-independent assessment of thickness in three-dimensional images. *Journal of Microscopy, 185*(1), 67–75. [https://doi.org/10.1046/j.1365-2818.1997.1340694.x](https://doi.org/10.1046/j.1365-2818.1997.1340694.x)  
  Tb.Th 与 Tb.Sp 的测量方法。
- Odgaard, A., & Gundersen, H. J. G. (1993). Quantification of connectivity in cancellous bone, with special emphasis on 3-D reconstructions. *Bone, 14*(2), 173–182. [https://doi.org/10.1016/8756-3282(93)90245-6](https://doi.org/10.1016/8756-3282%2893%2990245-6)  
  连接密度的定义。
`;export{e as default};