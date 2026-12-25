var e=`# 分析工具

每個分析工具做什麼、原理是什麼、每個參數怎麼選。內容與平台中按工具右上角「?」看到的相同。外掛的說明在平台中按「?」查看。

## 濾波與影像處理

### 雙邊濾波

與高斯平滑相同，周圍的 voxel 越近權重越大；但再乘上第二個權重：**亮度與中心越接近，權重越大**。邊界另一側的亮度差很多，權重幾乎是 0，所以邊界不會被抹掉。Tomasi 與 Manduchi 在 1998 年提出。

計算式：權重 = exp(−距離² ÷ 2·距離Sigma²) × exp(−亮度差² ÷ 2·亮度Sigma²)，再除以權重總和。

**與 Sigma 平滑的差別：** Sigma 平滑對鄰點只有「算」或「不算」，雙邊濾波的權重是漸變的，結果較自然，但比較慢。

**什麼時候用：** 分割之前，尤其是目標很薄、不能變模糊的時候。**亮度 Sigma 是關鍵**：要比雜訊大，又要比目標與背景的亮度差小。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 亮度為整數（int16 或 uint8）的影像。小數影像請先接「轉為整數影像」。 |
| 產生 | 影像 (int16) | 平滑後的影像，16 位元整數；尺寸、間距與亮度單位都與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| X 視窗 | 5 | 在 X 方向看幾個 voxel，必須是奇數。大約取「距離 Sigma」的 4 倍再加 1，再大也幾乎沒有差別，只會變慢。 |
| Y 視窗 | 5 | 在 Y 方向看幾個 voxel，必須是奇數。大約取「距離 Sigma」的 4 倍再加 1，再大也幾乎沒有差別，只會變慢。 |
| Z 視窗 | 5 | 在 Z 方向看幾個 voxel，必須是奇數。大約取「距離 Sigma」的 4 倍再加 1，再大也幾乎沒有差別，只會變慢。切片間距比平面內大很多時，Z 請用 1 或 3。 |
| 距離 Sigma | 1.5 | 距離的權重降得多快，單位是 voxel。1 到 2 適合多數影像。調大會混入較遠的 voxel，也要同時加大視窗才有作用。 |
| 亮度 Sigma | 30 | 亮度差多少還算「同一種東西」，單位與影像亮度相同，是最重要的參數。**選法：** 從雜訊標準差的 2 倍開始（按「依這張影像建議」會自動估計）。太小看不出平滑，太大就與高斯平滑一樣會糊掉邊界。它應該明顯小於目標與背景的亮度差：例如骨頭與軟組織相差約 300 HU，用 60 到 100 很安全。 |

**延伸閱讀** [Bilateral filter](https://en.wikipedia.org/wiki/Bilateral_filter) · [Edge-preserving smoothing](https://en.wikipedia.org/wiki/Edge-preserving_smoothing) · [雙邊濾波器（中文）](https://zh.wikipedia.org/wiki/%E9%9B%99%E9%82%8A%E6%BF%BE%E6%B3%A2%E5%99%A8)

**學術文獻**

- Tomasi, C., & Manduchi, R. (1998). Bilateral filtering for gray and color images. In *Sixth International Conference on Computer Vision* (pp. 839–846). IEEE. [https://doi.org/10.1109/ICCV.1998.710815](https://doi.org/10.1109/ICCV.1998.710815)  
  提出此演算法；這裡是它的三維版本。

### 局部對比增強（CLAHE）

把每張切片分成許多格，各自把亮度重新分配，讓每一格都用到完整的明暗範圍；再限制對比的上限，避免把雜訊放大，格子之間以內插銜接。方法見 Pizer 等人 1987 年的論文。

**主要用來看**：例如同時看清楚肺與縱膈腔裡的細節，或給深度學習模型當作輸入。

**不能用來量測亮度：** 處理後同一種組織在不同位置的亮度會不同，不再是 HU，也不適合用單一閾值分割。每張軸向切片分開處理，因此上下切片的亮度可能略有跳動。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 16 位元或 8 位元整數影像；小數影像請先接「轉為整數影像」。 |
| 產生 | 影像 (uint8) | 0 到 255 的整數，只供觀看或當模型輸入；不是 HU。尺寸與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 亮度下限 | -1000 | 低於這個亮度的都當成最暗。先把範圍縮到想看的組織，效果才明顯：整個胸部 CT 用 -1000，只看軟組織用 -200。 |
| 亮度上限 | 1000 | 高於這個亮度的都當成最亮。胸部 CT 用 1000，只看軟組織用 300。 |
| 每邊格數 | 8 | 每張切片的長、寬各分成幾格。8 適合 512×512 的影像；格數越多，越強調小地方的對比。 |
| 對比上限 | 2 | 越大對比越強，雜訊也越明顯。1 到 3 較自然；0 表示不限制。 |

**延伸閱讀** [Adaptive histogram equalization](https://en.wikipedia.org/wiki/Adaptive_histogram_equalization)

**學術文獻**

- Pizer, S. M., Amburn, E. P., Austin, J. D., Cromartie, R., Geselowitz, A., Greer, T., ter Haar Romeny, B., Zimmerman, J. B., & Zuiderveld, K. (1987). Adaptive histogram equalization and its variations. *Computer Vision, Graphics, and Image Processing, 39*(3), 355–368. [https://doi.org/10.1016/S0734-189X(87)80186-X](https://doi.org/10.1016/S0734-189X%2887%2980186-X)  
  分格、內插與限制對比的方法出處。

### 裁切

從影像中切出一個長方體，其餘丟掉。**不改變任何亮度值**，也不重新取樣，所以結果與原圖在同一個位置上完全重合。

**什麼時候用：** 只想分析其中一段（例如一條血管），或影像很大、後面的工具跑得太慢時，先裁切最省時間。桌面、支架等不要的東西也可以先切掉，區域成長才不會長過去。

**怎麼用：** 開啟這個工具後，三個切面上會出現同一個粉紅色的框。拖框的邊或角可以改大小，拖框上的尺寸文字可以整個移動，也可以按「在影像上畫框」重新畫。框與面板上的數字隨時同步。在框以外的地方，滑鼠左鍵仍是您原來選的工具。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (任何數值格式) | 任何數值格式的影像。 |
| 產生 | 影像 (任何數值格式) | 裁切後的影像；亮度與數值格式不變，位置仍對得上原影像。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| X 起點 | 0 | 框在 X 方向保留的第一張切片。面板上的數字與影像角落的 X 相同，從 1 算起。存進流程時則是從 0 算起的陣列位置，0 就是影像的邊緣。 |
| X 結束 | -1 | 框在 X 方向保留的最後一張切片，這一張也會留下。面板上會直接顯示張數；流程中的 -1 表示一直到影像邊緣，影像大小不同時也適用。 |
| Y 起點 | 0 | 框在 Y 方向保留的第一張切片。面板上的數字與影像角落的 Y 相同，從 1 算起。存進流程時則是從 0 算起的陣列位置，0 就是影像的邊緣。 |
| Y 結束 | -1 | 框在 Y 方向保留的最後一張切片，這一張也會留下。面板上會直接顯示張數；流程中的 -1 表示一直到影像邊緣，影像大小不同時也適用。 |
| Z 起點 | 0 | 框在 Z 方向保留的第一張切片。面板上的數字與影像角落的 Z 相同，從 1 算起。存進流程時則是從 0 算起的陣列位置，0 就是影像的邊緣。 |
| Z 結束 | -1 | 框在 Z 方向保留的最後一張切片，這一張也會留下。面板上會直接顯示張數；流程中的 -1 表示一直到影像邊緣，影像大小不同時也適用。 |

**延伸閱讀** [Cropping (image)](https://en.wikipedia.org/wiki/Cropping_%28image%29)

### 非等向擴散

把亮度當成熱：每一步都讓相鄰的 voxel 互相拉近，但**亮度差越大，流動越慢**，所以均勻的地方變平滑，邊界保留下來。Perona 與 Malik 在 1990 年提出。

計算式：每一步加上 1/7 × Σ c(d)·d，d 是與六個鄰點的亮度差；c(d) = exp(−(d/K)²) 或 1 ÷ (1 + (d/K)²)。

**什麼時候用：** 分割之前去噪，速度快，影像很大時特別合適。

**要注意：** 孤立的雜訊尖點，亮度差大於 K 時會被當成邊界而留下，可先做一次中位數濾波。計算以 voxel 為單位，不考慮切片間距。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 16 位元或 8 位元整數影像；小數影像請先接「轉為整數影像」。 |
| 產生 | 影像 (int16) | 16 位元整數影像，亮度單位、尺寸與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 邊界強度 K | 75 | 亮度差大於 K 就當成邊界、幾乎不流動，是最重要的參數。**選法：** 從雜訊標準差的 3 倍開始（按「依這張影像建議」），並且要明顯小於目標與背景的亮度差。太小去不掉雜訊，太大邊界會糊掉。 |
| 步數 | 10 | 流動多少步，越多越平滑。5 到 20 適合多數影像。 |
| 擴散函數 | 指數（保留高對比邊界） | 指數函數對邊界的保護較強，先用它。二次函數在亮度差大時仍會慢慢流動，大片區域會更平。 |

**延伸閱讀** [Anisotropic diffusion](https://en.wikipedia.org/wiki/Anisotropic_diffusion)

**學術文獻**

- Perona, P., & Malik, J. (1990). Scale-space and edge detection using anisotropic diffusion. *IEEE Transactions on Pattern Analysis and Machine Intelligence, 12*(7), 629–639. [https://doi.org/10.1109/34.56205](https://doi.org/10.1109/34.56205)  
  提出此演算法與兩種擴散函數。

### 高斯平滑

把每個 voxel 換成周圍 voxel 的加權平均，越近權重越大，權重呈鐘形（高斯）分布。計算時三個方向分開做，範圍取到 4 倍 Sigma。

**優點**是單純、快，結果容易預期，沒有額外的假影。**缺點**是不分雜訊與邊緣，邊界與細小的結構都會跟著變模糊。

**什麼時候用：** 影像有均勻的細小雜訊，而且目標比 Sigma 大很多時；或在做邊緣強度之前先壓低雜訊。如果目標很細（小血管、鼻腔的薄骨片），改用**雙邊濾波**或 **Sigma 平滑**比較能保住邊界。

**影像邊緣：** 影像外面視為與最外圈的 voxel 相同。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 亮度為整數（int16 或 uint8）的影像。小數影像請先接「轉為整數影像」。 |
| 產生 | 影像 (int16) | 平滑後的影像，16 位元整數；尺寸、間距與亮度單位都與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| Sigma | 1.0 | 平滑的範圍。先用 1；雜訊仍明顯再試 1.5 或 2，超過 3 通常已經太模糊。小於 Sigma 兩倍寬的結構會明顯變淡，所以請拿它與您要保留的最細結構比較。 |
| 單位 | voxel | **voxel**：三個方向平滑相同的格數，適合切片間距與平面內相近的影像。**mm**：三個方向平滑相同的實際距離；切片較厚時，Z 方向會自動少混幾張，不同解析度的影像也能用同一個設定比較。 |

**延伸閱讀** [Gaussian blur](https://en.wikipedia.org/wiki/Gaussian_blur) · [Gaussian filter](https://en.wikipedia.org/wiki/Gaussian_filter) · [高斯模糊（中文）](https://zh.wikipedia.org/wiki/%E9%AB%98%E6%96%AF%E6%A8%A1%E7%B3%8A)

**學術文獻**

- Marr, D., & Hildreth, E. (1980). Theory of edge detection. *Proceedings of the Royal Society of London. Series B, Biological Sciences, 207*(1167), 187–217. [https://doi.org/10.1098/rspb.1980.0020](https://doi.org/10.1098/rspb.1980.0020)  
  說明為什麼用高斯函數平滑影像，以及平滑範圍與看得見的細節大小的關係。

### 套用遮罩

標籤以外的 voxel 都換成一個固定亮度，標籤以內不變。

**什麼時候用：** 血管增強或自動閾值之前，先排除骨頭、金屬、檢查床；或只把器官範圍送進深度學習模型。

**要注意：** 遮罩的邊緣會變成很明顯的亮度落差，之後的邊緣偵測與血管增強可能在那裡產生假的反應。可先用「標籤形態學」把遮罩擴大幾 mm，並讓填入值接近周圍組織的亮度。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 16 位元或 8 位元整數影像；小數影像請先接「轉為整數影像」。 |
| 接受 | 標籤 | 要保留的範圍：0 是範圍外，其他都是範圍內；大小與位置必須與影像相同。 |
| 產生 | 影像 (int16) | 16 位元整數影像，亮度單位、尺寸與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 外面填入 | -1000 | 範圍外換成的亮度。CT 用 -1000（空氣）；接著要做血管增強時，用周圍軟組織的亮度（約 40），邊緣較不會有假反應。 |
| 改為去掉標籤內 | 關 | 開啟後，標籤以內換成填入值，以外保留。例如用骨頭的標籤把骨頭去掉。 |

**延伸閱讀** [Region of interest](https://en.wikipedia.org/wiki/Region_of_interest)

**學術文獻**

- Isensee, F., Jaeger, P. F., Kohl, S. A. A., Petersen, J., & Maier-Hein, K. H. (2021). nnU-Net: A self-configuring method for deep learning-based biomedical image segmentation. *Nature Methods, 18*(2), 203–211. [https://doi.org/10.1038/s41592-020-01008-z](https://doi.org/10.1038/s41592-020-01008-z)  
  深度學習前處理的例子：周圍全是 0 的影像，只用非 0 的範圍計算正規化。

### 中位數濾波

把視窗內的亮度由小到大排好，取**正中間**的那一個。孤立的亮點或暗點永遠排在兩端，不會被選到，所以會完全消失；而整齊的邊界兩側各佔一半，邊界大致留在原位。

**什麼時候用：** 影像上有「椒鹽」般的零星雜點、壞點或金屬造成的小亮點時，效果比任何平均都好。也很適合放在閾值分割之前，減少零碎的小塊。

**要注意：** 比視窗一半還細的線與尖角會被抹掉。細血管、薄骨片請用 3，或改用雙邊濾波。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 亮度為整數（int16 或 uint8）的影像。小數影像請先接「轉為整數影像」。 |
| 產生 | 影像 (int16) | 平滑後的影像，16 位元整數；尺寸、間距與亮度單位都與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| X 視窗 | 3 | 在 X 方向看幾個 voxel，必須是奇數。先用 3；雜點較大時用 5。寬度不到視窗一半的結構會消失，所以不要超過目標寬度的兩倍。 |
| Y 視窗 | 3 | 在 Y 方向看幾個 voxel，必須是奇數。先用 3；雜點較大時用 5。寬度不到視窗一半的結構會消失，所以不要超過目標寬度的兩倍。 |
| Z 視窗 | 3 | 在 Z 方向看幾個 voxel，必須是奇數。先用 3；雜點較大時用 5。寬度不到視窗一半的結構會消失，所以不要超過目標寬度的兩倍。切片間距比平面內大很多時，Z 請用 1 或 3。 |

**延伸閱讀** [Median filter](https://en.wikipedia.org/wiki/Median_filter) · [Salt-and-pepper noise](https://en.wikipedia.org/wiki/Salt-and-pepper_noise) · [中值濾波器（中文）](https://zh.wikipedia.org/wiki/%E4%B8%AD%E5%80%BC%E6%BB%A4%E6%B3%A2%E5%99%A8)

**學術文獻**

- Huang, T., Yang, G., & Tang, G. (1979). A fast two-dimensional median filtering algorithm. *IEEE Transactions on Acoustics, Speech, and Signal Processing, 27*(1), 13–18. [https://doi.org/10.1109/TASSP.1979.1163188](https://doi.org/10.1109/TASSP.1979.1163188)  
  中位數濾波與快速計算法的經典文獻；這裡是三維視窗。

### 灰階形態學

用一顆球在影像上滑動，依**大小**處理亮或暗的結構：

- **開**：放不下這顆球的亮結構會被去掉。
- **閉**：放不下這顆球的暗結構會被填平。
- **取出細小的亮結構（白頂帽）**：原圖減去「開」的結果，只留下比球細的亮結構，同時去掉緩慢變化的背景。
- **取出細小的暗結構（黑頂帽）**：「閉」的結果減去原圖，留下比球細的暗結構。

**什麼時候用：** 背景明暗不均時，用白頂帽取出血管，再做閾值分割；用黑頂帽找細氣道或骨頭裡的細縫。

頂帽的輸出是**與背景的亮度差**，不是原本的亮度；閾值要重新選。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 16 位元或 8 位元整數影像；小數影像請先接「轉為整數影像」。 |
| 產生 | 影像 (int16) | 16 位元整數影像。開、閉、侵蝕、膨脹保持原來的亮度單位；頂帽是與背景的亮度差，從 0 開始。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 做法 | 取出細小的亮結構 | 要取出血管等細小亮結構，用第一項；細氣道等暗結構用第二項。 |
| 球的半徑 | 3 | 界定「細小」：比球的直徑細的結構才會被取出或去掉。請設成比目標最粗的半徑再大一些。半徑不能超過 32 個 voxel。 |

**延伸閱讀** [Top-hat transform](https://en.wikipedia.org/wiki/Top-hat_transform) · [Mathematical morphology](https://en.wikipedia.org/wiki/Mathematical_morphology)

**學術文獻**

- Sternberg, S. R. (1986). Grayscale morphology. *Computer Vision, Graphics, and Image Processing, 35*(3), 333–355. [https://doi.org/10.1016/0734-189X(86)90004-6](https://doi.org/10.1016/0734-189X%2886%2990004-6)  
  灰階影像以球做開、閉運算的出處。
- Haralick, R. M., Sternberg, S. R., & Zhuang, X. (1987). Image analysis using mathematical morphology. *IEEE Transactions on Pattern Analysis and Machine Intelligence, PAMI-9*(4), 532–550. [https://doi.org/10.1109/TPAMI.1987.4767941](https://doi.org/10.1109/TPAMI.1987.4767941)  
  各種運算的定義與性質。

### 非局部平均

一般的平滑只看距離近的 voxel，因此會把細節一起抹掉。非局部平均改看**長得像不像**：以每個 voxel 為中心取一個小方塊，在搜尋範圍內找相似的小方塊，越像的權重越大，再平均。Buades 等人在 2005 年提出。

計算式：權重 = exp(−max(d² − 2σ², 0) ÷ h²)，d² 是兩個小方塊的平均平方差，σ 是雜訊標準差，h = 強度 × σ。

**什麼時候用：** CT、micro-CT 雜訊明顯，又要保留薄骨板、細血管的時候。去噪效果通常比雙邊濾波好，但慢很多。

**怎麼判讀：** 用「影像品質比較」看處理前後的差異；差異影像應該像雜訊，看得到血管或骨頭輪廓就表示強度太大。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 16 位元或 8 位元整數影像；小數影像請先接「轉為整數影像」。 |
| 產生 | 影像 (int16) | 16 位元整數影像，亮度單位、尺寸與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 雜訊標準差 | 25 | 影像雜訊的標準差，單位與亮度相同，是最重要的參數。**選法：** 按「依這張影像建議」自動估計，或在應該均勻的地方（例如肌肉、空氣）量標準差。設太小幾乎沒有效果，太大會抹掉細節。 |
| 強度 | 0.8 | h 等於這個數乘上雜訊。0.8 適合多數影像；細節被抹掉就降到 0.5，仍有雜訊就升到 1.2。 |
| 小方塊半徑 | 1 | 比較用的小方塊半徑，單位是 voxel；1 表示 3×3×3。1 適合細小結構；雜訊很強時可用 2，但會慢一些。 |
| 搜尋半徑 | 3 | 在多遠以內找相似的小方塊，單位是 voxel。3 是合理的起點；加大到 5 時，時間約變成 4 倍，效果只好一點。 |

**延伸閱讀** [Non-local means](https://en.wikipedia.org/wiki/Non-local_means)

**學術文獻**

- Buades, A., Coll, B., & Morel, J.-M. (2005). A non-local algorithm for image denoising. In *2005 IEEE Computer Society Conference on Computer Vision and Pattern Recognition (CVPR’05)* (Vol. 2, pp. 60–65). IEEE. [https://doi.org/10.1109/CVPR.2005.38](https://doi.org/10.1109/CVPR.2005.38)  
  提出此演算法。
- Coupé, P., Yger, P., Prima, S., Hellier, P., Kervrann, C., & Barillot, C. (2008). An optimized blockwise nonlocal means denoising filter for 3-D magnetic resonance images. *IEEE Transactions on Medical Imaging, 27*(4), 425–441. [https://doi.org/10.1109/TMI.2007.906087](https://doi.org/10.1109/TMI.2007.906087)  
  用於三維醫學影像的依據。

### 亮度正規化

深度學習模型只認得訓練時看過的亮度範圍，因此輸入前要用**與訓練時相同的方法**轉換：

- **固定範圍**：把下限到上限換成 0 到 1，超出的截斷。CT 有絕對的 HU，最常用這種。
- **Z 分數**：減去平均、除以標準差，結果的平均為 0、標準差為 1。
- **依百分位**：把影像本身的低、高百分位換成 0 到 1，適合沒有絕對單位的影像，例如 MRI、micro-CT。

接上「區域」時，平均、標準差與百分位只用區域內的 voxel 計算，但整張影像都會轉換。

**請以模型的說明為準。** 用錯方法時模型不會報錯，只會悄悄變差。輸出是小數，要接只收整數影像的工具時，先用「轉為整數影像」放大（例如倍率 1000）。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8, float32) | 任何數值影像，整數或小數都可以。 |
| 接受 (可不接) | 標籤 | 可省略。只用這個標籤內的 voxel 計算平均、標準差與百分位；大小與位置必須與影像相同。 |
| 產生 | 影像 (float32) | 小數影像：固定範圍與百分位為 0 到 1，Z 分數的平均為 0、標準差為 1。尺寸與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 方法 | 固定範圍換成 0 到 1 | 用模型訓練時的方法。沒有說明時，CT 用固定範圍，其他用百分位。 |
| 下限 | -1000 | 只用於固定範圍。肺部常用 -1000，腹部軟組織常用 -160。 |
| 上限 | 400 | 只用於固定範圍。肺部常用 400，腹部軟組織常用 240；要看骨頭請用 1000 以上。 |
| 兩端截去 | 0.5 | 只用於 Z 分數與百分位：最暗與最亮各截去百分之幾，避免金屬等極端值影響。0.5 是常用值，0 表示不截。 |

**延伸閱讀** [Feature scaling](https://en.wikipedia.org/wiki/Feature_scaling) · [Standard score](https://en.wikipedia.org/wiki/Standard_score)

**學術文獻**

- Isensee, F., Jaeger, P. F., Kohl, S. A. A., Petersen, J., & Maier-Hein, K. H. (2021). nnU-Net: A self-configuring method for deep learning-based biomedical image segmentation. *Nature Methods, 18*(2), 203–211. [https://doi.org/10.1038/s41592-020-01008-z](https://doi.org/10.1038/s41592-020-01008-z)  
  CT 截斷極端值後做 Z 分數，是這篇採用的前處理。

### 重新取樣

用內插算出新間距下的影像。實際大小與位置不變，只有 voxel 的大小與數目改變。

**什麼時候用：**
- 切片比平面內厚很多時，先變成三軸相同，再做細線化、去噪或血管增強；這些方法都以 voxel 計算。
- 深度學習模型要求固定間距時。
- 影像太大時，加大間距以節省時間。

**內插不會增加解析度：** 切片間原本沒拍到的細節，不會因為變成 0.5 mm 就出現。

模型在新間距上得到的標籤，可用「對齊到影像格點」放回原始影像。第一個 voxel 的中心位置保持不變。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 16 位元或 8 位元整數影像；小數影像請先接「轉為整數影像」。 |
| 產生 | 影像 (int16) | 16 位元整數影像，亮度單位不變，但尺寸與間距改變，因此不能直接與原始影像的標籤一起使用。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| X 間距 | 0 | 新的 X 間距。0 表示用原本三軸中最小的間距；三項都是 0 就會變成等向。模型有指定間距時請照填。 |
| Y 間距 | 0 | 新的 Y 間距。0 表示用原本三軸中最小的間距；三項都是 0 就會變成等向。間距減半，voxel 數就加倍。 |
| Z 間距 | 0 | 新的 Z 間距。0 表示用原本三軸中最小的間距；三項都是 0 就會變成等向。常見的厚切片 CT 是 1 到 5 mm，平面內約 0.7 mm。 |
| 內插方法 | 線性 | 線性快而穩，不會超出原本的亮度範圍。三次較銳利，但在骨頭或金屬邊緣可能出現一圈過亮或過暗。 |
| 縮小前先平滑 | 開 | 間距變大時先平滑，避免細結構變成雜亂的點。只對變大的軸作用，建議保持開啟。 |

**延伸閱讀** [Trilinear interpolation](https://en.wikipedia.org/wiki/Trilinear_interpolation) · [Bicubic interpolation](https://en.wikipedia.org/wiki/Bicubic_interpolation)

**學術文獻**

- Keys, R. (1981). Cubic convolution interpolation for digital image processing. *IEEE Transactions on Acoustics, Speech, and Signal Processing, 29*(6), 1153–1160. [https://doi.org/10.1109/TASSP.1981.1163711](https://doi.org/10.1109/TASSP.1981.1163711)  
  「三次」所用的卷積內插。
- Lehmann, T. M., Gönner, C., & Spitzer, K. (1999). Survey: Interpolation methods in medical image processing. *IEEE Transactions on Medical Imaging, 18*(11), 1049–1075. [https://doi.org/10.1109/42.816070](https://doi.org/10.1109/42.816070)  
  各種內插方法在醫學影像上的比較。

### Sigma 平滑

把每個 voxel 換成附近 voxel 的平均，但**只平均亮度相近的鄰居**。雜訊的亮度與中心差不多，所以會被平均掉；邊界另一側的亮度差很多，不會被算進來，邊界因此不會糊掉。這是 Lee 在 1983 年提出的 sigma 濾波器，想法與後來的雙邊濾波器相近，但只有「算」或「不算」，沒有漸變的權重。

具體做法是：在視窗內，亮度與中心相差不超過 **2 × Sigma** 的鄰點才平均（不含中心自己）。合格的鄰點不到視窗的 9% 時，保留原值。

**什麼時候用：** 分割或細線化之前。雜訊減少後，閾值分割的邊緣較平順，中心線也較少毛刺。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 亮度為整數（int16 或 uint8）的影像。小數影像請先接「轉為整數影像」。 |
| 產生 | 影像 (int16) | 平滑後的影像，16 位元整數；尺寸、間距與亮度單位都與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| X 視窗 | 3 | 在 X 方向看幾個 voxel，必須是奇數。先用 3；雜訊仍明顯再試 5 或 7。視窗越大越平滑也越慢，寬度超過血管直徑時，細血管會變淡。 |
| Y 視窗 | 3 | 在 Y 方向看幾個 voxel，必須是奇數。先用 3；雜訊仍明顯再試 5 或 7。視窗越大越平滑也越慢，寬度超過血管直徑時，細血管會變淡。 |
| Z 視窗 | 3 | 在 Z 方向看幾個 voxel，必須是奇數。先用 3；雜訊仍明顯再試 5 或 7。視窗越大越平滑也越慢，寬度超過血管直徑時，細血管會變淡。切片間距比平面內大很多時，Z 請用 1 或 3。 |
| Sigma | 10 | 雜訊的大小，單位與影像亮度相同，是最重要的參數。**選法：** 把滑鼠移到一塊應該均勻的區域，看亮度上下跳動多少，跳動的標準差就是 Sigma；大約是最大值與最小值相差的四分之一。太小看不出效果，太大（2 × Sigma 接近血管與背景的差距）邊界就會開始模糊。 |
| 逐點更新 | 關 | 打開後，已經處理過的 voxel 會影響後面的 voxel，平滑較強，但結果與掃描方向有關，而且影像最外圈不處理。一般請關閉；重現舊結果時才打開。 |
| 版本 | 標準（修正版） | **標準**是修正過的版本，平常都用它。**經典**刻意保留 2000 年系統的行為，只有在要重現舊論文的數字時才選。 |

**延伸閱讀** [Edge-preserving smoothing](https://en.wikipedia.org/wiki/Edge-preserving_smoothing) · [Bilateral filter](https://en.wikipedia.org/wiki/Bilateral_filter) · [雙邊濾波器（中文）](https://zh.wikipedia.org/wiki/%E9%9B%99%E9%82%8A%E6%BF%BE%E6%B3%A2%E5%99%A8)

**學術文獻**

- Lee, J.-S. (1983). Digital image smoothing and the sigma filter. *Computer Vision, Graphics, and Image Processing, 24*(2), 255–269. [https://doi.org/10.1016/0734-189X(83)90047-6](https://doi.org/10.1016/0734-189X%2883%2990047-6)  
  提出此演算法；「標準」與「經典」兩種版本都依此實作。

### Sobel 邊緣強度

計算每個位置的**亮度變化有多劇烈**：均勻的地方接近 0（黑），組織交界處數值高（亮）。結果是一張新影像，不是標籤。

這裡用的是 **Sobel 算子**，而且是 3D 版：在 X、Y、Z 三個方向各用一個 3×3×3 的 Sobel 遮罩算出差值，再合成 √(Gx² + Gy² + Gz²)。Sobel 在相減的同時會對旁邊的 voxel 加權平均（1、2、1），所以比單純相減不怕雜訊。

**其他找邊緣的方法**（這個工具沒有做）：Prewitt 與 Sobel 相似但不加權；Laplacian 用二次微分，對雜訊更敏感；Canny 會再把邊緣細化成一條線並去掉弱的邊緣。

**判讀：** 遮罩沒有除以權重總和，也沒有考慮 voxel 間距。亮度相差 h 的清楚邊界，結果約為 16 × h，所以數值比原圖大很多，只適合互相比較，不是「每 mm 的變化」。雜訊多時請先用 Sigma 平滑。這個工具沒有參數。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 亮度為整數（int16 或 uint8）的影像。小數影像請先接「轉為整數影像」。 |
| 產生 | 影像 (float32) | 邊緣強度，是有小數的影像（float32），不再是原來的亮度。要接其他只收整數的工具，請先接「轉為整數影像」。 |

**延伸閱讀** [Sobel operator](https://en.wikipedia.org/wiki/Sobel_operator) · [索伯算子（中文）](https://zh.wikipedia.org/wiki/%E7%B4%A2%E4%BC%AF%E7%AE%97%E5%AD%90) · [Canny edge detector](https://en.wikipedia.org/wiki/Canny_edge_detector) · [Image derivative](https://en.wikipedia.org/wiki/Image_derivative)

**學術文獻**

- Kanopoulos, N., Vasanthavada, N., & Baker, R. L. (1988). Design of an image edge detection filter using the Sobel operator. *IEEE Journal of Solid-State Circuits, 23*(2), 358–367. [https://doi.org/10.1109/4.996](https://doi.org/10.1109/4.996)  
  說明 Sobel 運算子與它的權重；這裡把相同的權重擴充到三個方向。
- Zucker, S. W., & Hummel, R. A. (1981). A three-dimensional edge operator. *IEEE Transactions on Pattern Analysis and Machine Intelligence, PAMI-3*(3), 324–331. [https://doi.org/10.1109/TPAMI.1981.4767105](https://doi.org/10.1109/TPAMI.1981.4767105)  
  三維邊緣運算子的依據。它推導的權重與 Sobel 不同，這裡使用的是 Sobel 的權重。

### 轉為整數影像

把影像換成 16 位元整數：**新值 = 原值 × 倍率 + 位移**，再四捨五入。超出 -32768 到 32767 的值會停在上下限。

**什麼時候用：** 有些工具（閾值分割、區域成長、平滑、等值面）只接受整數影像。如果它們說影像格式不對，先用這個工具轉換。Sobel 邊緣強度的結果就是小數，要再做閾值分割前需要轉換。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (任何數值格式) | 任何數值格式的影像，包括有小數的。 |
| 產生 | 影像 (int16) | 16 位元整數影像，數值 = 原值 × 倍率 + 位移，可以接所有收影像的工具。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 倍率 | 1 | 乘上的倍數。看影像的最大、最小值來決定：範圍是 0 到 1 時用 1000，才不會全部變成 0 或 1；最大值超過 32767 時用小於 1 的數，例如最大 100000 就用 0.3。原本就在範圍內則保持 1。 |
| 位移 | 0 | 乘完之後再加上的數，用來整體平移。一般保持 0。例如 CT 的原始值要換成 HU 時常用 -1024，但匯入 DICOM 時已經換算過，不必再做。 |

**延伸閱讀** [Quantization (image processing)](https://en.wikipedia.org/wiki/Quantization_%28image_processing%29)

### 全變分去噪

找一張新影像，同時滿足兩個條件：**與原圖相差不大**，而且**亮度起伏的總量（全變分）最小**。雜訊有很多小起伏，會被去掉；清楚的邊界只算一次起伏，因此保留。模型由 Rudin、Osher、Fatemi 在 1992 年提出，這裡用 Chambolle 2004 年的方法求解。

**什麼時候用：** 目標與背景各自大致均勻的影像，例如骨頭與軟組織、micro-CT 的骨樑，去噪後很適合直接做閾值分割。

**要注意：** 權重太大時，影像會像一塊塊色塊（階梯現象），比權重還細的血管會變淡甚至消失。計算以 voxel 為單位，不考慮切片間距；切片很厚時請先用「重新取樣」。

需要的記憶體約為影像的 9 倍，影像很大時請先裁切。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 16 位元或 8 位元整數影像；小數影像請先接「轉為整數影像」。 |
| 產生 | 影像 (int16) | 16 位元整數影像，亮度單位、尺寸與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 權重 | 20 | 平滑的程度，單位與影像亮度相同。**選法：** 從雜訊標準差的 0.7 倍開始（按「依這張影像建議」）。還有雜訊就加大；出現色塊或細血管變淡就減小。 |
| 最多疊代次數 | 100 | 變化很小時會自動提早停止，100 次通常足夠。權重很大時可加到 200。 |

**延伸閱讀** [Total variation denoising](https://en.wikipedia.org/wiki/Total_variation_denoising)

**學術文獻**

- Chambolle, A. (2004). An algorithm for total variation minimization and applications. *Journal of Mathematical Imaging and Vision, 20*(1–2), 89–97. [https://doi.org/10.1023/B:JMIV.0000011325.36760.1e](https://doi.org/10.1023/B:JMIV.0000011325.36760.1e)  
  實際使用的求解方法。
- Rudin, L. I., Osher, S., & Fatemi, E. (1992). Nonlinear total variation based noise removal algorithms. *Physica D: Nonlinear Phenomena, 60*(1–4), 259–268. [https://doi.org/10.1016/0167-2789(92)90242-F](https://doi.org/10.1016/0167-2789%2892%2990242-F)  
  提出全變分去噪的模型。

### 血管增強（Frangi）

判斷每個位置的形狀**像不像一條管子**。先用不同大小的高斯平滑，再看亮度在三個方向上的彎曲程度（Hessian 矩陣的特徵值）：沿著管子幾乎不彎，另外兩個方向彎得很明顯，就是管子。板狀與團狀結構因此被壓低。Frangi 等人在 1998 年提出。

**輸出是 0 到 1000 的整數**，代表論文中的 0 到 1，越大越像管子。它不是亮度，不能當成 HU。可以直接接「閾值分割」（從 50 到 200 試起）或「區域成長」。

**什麼時候用：** 血管或氣道粗細不一、亮度不均，單用閾值分不出來的時候。

**要注意：** 分叉處與血管末端的反應會變弱，可能斷開；骨頭邊緣也可能有反應，最好先裁切或用「套用遮罩」排除。粗細會隨尺度改變，因此**不要用這個結果量直徑**，量測請回到原本的影像分割。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 16 位元或 8 位元整數影像；小數影像請先接「轉為整數影像」。 |
| 產生 | 影像 (int16) | 0 到 1000 的整數，越大越像管子；不是亮度，也不是 HU。尺寸與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 目標 | 比周圍亮 | 目標比周圍亮還是暗。骨頭、顯影的血管選亮；CT 裡的氣道、鼻腔選暗。 |
| 最細直徑 | 2 | 要找的最細管徑。不要小於 2 個 voxel，否則會把雜訊當成血管。micro-CT 的單位也是 mm，例如 50 µm 請填 0.05。 |
| 最粗直徑 | 8 | 要找的最粗管徑。設太大會變慢，也會讓相鄰的血管連在一起。 |
| 尺度數 | 4 | 在最細與最粗之間分成幾種大小。最粗是最細的 4 倍以內用 4；相差更多時用 6 到 8。 |
| 對比門檻 | 0 | 用來壓低雜訊的參數 c。0 表示自動：取各尺度中最大彎曲強度的一半，也就是論文的做法。影像裡有金屬或很亮的骨頭時，自動值會偏大，細血管會變弱，這時請先遮掉它們，或改填一個固定值。要比較不同影像的結果，也請用固定值。 |

**延伸閱讀** [Hessian matrix](https://en.wikipedia.org/wiki/Hessian_matrix) · [Ridge detection](https://en.wikipedia.org/wiki/Ridge_detection)

**學術文獻**

- Frangi, A. F., Niessen, W. J., Vincken, K. L., & Viergever, M. A. (1998). Multiscale vessel enhancement filtering. In *Medical Image Computing and Computer-Assisted Intervention—MICCAI’98* (pp. 130–137). Springer. [https://doi.org/10.1007/BFb0056195](https://doi.org/10.1007/BFb0056195)  
  提出此演算法；α、β 用論文的 0.5。
- Lindeberg, T. (1998). Feature detection with automatic scale selection. *International Journal of Computer Vision, 30*(2), 79–116. [https://doi.org/10.1023/A:1008045108935](https://doi.org/10.1023/A:1008045108935)  
  以尺度正規化比較不同粗細的依據。

## 分割

### 自動閾值

由整份影像的亮度直方圖自動決定閾值，**不需要人工挑數值，因此可以重現**，適合一次處理很多個案。

- **Otsu**：讓兩群各自最集中的分界。目標與背景的 voxel 數相差不太懸殊時最可靠。
- **Otsu 三群**：一次分成暗、中、亮三群。CT 中大致對應空氣、軟組織、骨頭。
- **最小交叉熵（Li）**：目標只佔一小部分時，通常比 Otsu 寬鬆。
- **三角法**：直方圖只有一個大峰、目標是拖在一側的尾巴時使用，例如背景佔絕大多數的顯影血管。

「閾值」表列出實際選到的亮度範圍，**請記在論文的方法裡**。如果數值與您的經驗差很多，表示這個假設不適合這張影像；先裁切掉檢查床與體外空氣常常就會改善。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 16 位元或 8 位元整數影像；小數影像請先接「轉為整數影像」。 |
| 產生 | 標籤 (uint8) | 標籤：0 是背景，1 是目標；尺寸與輸入相同。 |
| 產生 | 表格 | 實際使用的亮度上下限（含），以及選到的百分比。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 方法 | Otsu（兩群） | 先試 Otsu。CT 含有空氣、軟組織與骨頭時用三群。目標很少時試 Li 或三角法。 |
| 要哪一群 | 亮的 | 骨頭或顯影血管選亮的，氣道選暗的。中間只能與三群一起用，在 CT 中大致是軟組織。 |

**延伸閱讀** [Otsu's method](https://en.wikipedia.org/wiki/Otsu%27s_method) · [Thresholding (image processing)](https://en.wikipedia.org/wiki/Thresholding_%28image_processing%29)

**學術文獻**

- Otsu, N. (1979). A threshold selection method from gray-level histograms. *IEEE Transactions on Systems, Man, and Cybernetics, 9*(1), 62–66. [https://doi.org/10.1109/TSMC.1979.4310076](https://doi.org/10.1109/TSMC.1979.4310076)  
  Otsu 與三群延伸的出處。
- Li, C. H., & Tam, P. K. S. (1998). An iterative algorithm for minimum cross entropy thresholding. *Pattern Recognition Letters, 19*(8), 771–776. [https://doi.org/10.1016/S0167-8655(98)00057-9](https://doi.org/10.1016/S0167-8655%2898%2900057-9)  
  最小交叉熵的疊代解法。
- Zack, G. W., Rogers, W. E., & Latt, S. A. (1977). Automatic measurement of sister chromatid exchange frequency. *Journal of Histochemistry & Cytochemistry, 25*(7), 741–753. [https://doi.org/10.1177/25.7.70454](https://doi.org/10.1177/25.7.70454)  
  三角法的出處。
- Sezgin, M., & Sankur, B. (2004). Survey over image thresholding techniques and quantitative performance evaluation. *Journal of Electronic Imaging, 13*(1), 146–165. [https://doi.org/10.1117/1.1631315](https://doi.org/10.1117/1.1631315)  
  各種自動閾值方法的比較。

### 組合標籤

把兩個標籤逐點組合：

- **合併**：任一個有就算，例如左右肺合成全肺。
- **交集**：兩個都有才算，例如只看肺裡面的血管。
- **A 減 B**：在 A 而不在 B，例如從骨頭去掉牙齒。
- **不同處**：只在其中一個，用來看兩個結果差在哪裡。

兩個標籤必須來自同一張影像；間距不同時，先用「對齊到影像格點」。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標籤 A：0 是背景，其他都當作目標。 |
| 接受 | 標籤 | 標籤 B；大小與位置必須與 A 相同。 |
| 產生 | 標籤 (uint8) | 標籤：0 是背景，1 是目標；尺寸與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 做法 | 交集（A 且 B） | 只看某個範圍內的目標用「交集」；排除某個範圍用「A 減 B」。 |

**延伸閱讀** [Boolean algebra](https://en.wikipedia.org/wiki/Boolean_algebra)

**學術文獻**

- Haralick, R. M., Sternberg, S. R., & Zhuang, X. (1987). Image analysis using mathematical morphology. *IEEE Transactions on Pattern Analysis and Machine Intelligence, PAMI-9*(4), 532–550. [https://doi.org/10.1109/TPAMI.1987.4767941](https://doi.org/10.1109/TPAMI.1987.4767941)  
  以集合運算（聯集、交集、差集）處理影像形狀的基礎。

### 連通區標記

分割後，標籤裡常有一個主要物體和許多零星小塊。這個工具找出**互相不相連的每一塊**，各給一個編號與顏色，也可以順便去掉小塊，或只留最大的幾塊。

**什麼時候用：** 閾值分割之後清除雜點；或只要主要的血管樹、不要旁邊的骨頭時。

**注意：** 如果兩個構造之間只要有一個 voxel 相連，就會被當成同一塊。這時請提高閾值，或用手動編輯切開。輸入中原有的編號會先合併，再重新編號。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標籤：0 是背景，其他數字都當成目標。 |
| 產生 | 標籤 (int32) | 每一塊各有自己的編號（1、2、3…），0 是背景；尺寸與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 連通性 | 26 | 判斷兩個 voxel 算不算「相連」：6 只算共用一個面的鄰居，18 再加上共用邊的，26 連只碰到一個角也算。細血管請用 26，斜向的血管才不會斷開；想把只碰到一角的物體分開時改用 6。 |
| 最小區域 | 1 | 小於這個 voxel 數的塊會去掉。1 表示全部保留。清除雜點可從 50 到 200 開始；若重要的小血管也不見了就調小。 |
| 只留最大幾個 | 0 | 只留最大的幾塊。只要主要的血管樹時填 1，要左右兩側時填 2。0 表示不限制。 |

**延伸閱讀** [Connected-component labeling](https://en.wikipedia.org/wiki/Connected-component_labeling) · [連通分量標記（中文）](https://zh.wikipedia.org/wiki/%E8%BF%9E%E9%80%9A%E5%88%86%E9%87%8F%E6%A0%87%E8%AE%B0) · [Pixel connectivity](https://en.wikipedia.org/wiki/Pixel_connectivity)

**學術文獻**

- Rosenfeld, A., & Pfaltz, J. L. (1966). Sequential operations in digital picture processing. *Journal of the ACM, 13*(4), 471–494. [https://doi.org/10.1145/321356.321357](https://doi.org/10.1145/321356.321357)  
  提出掃描兩次標記連通區的作法。
- Wu, K., Otoo, E., & Suzuki, K. (2009). Optimizing two-pass connected-component labeling algorithms. *Pattern Analysis and Applications, 12*(2), 117–135. [https://doi.org/10.1007/s10044-008-0109-y](https://doi.org/10.1007/s10044-008-0109-y)  
  以並查集加速兩次掃描；這裡採用同類作法。

### 填補空腔

把物體內部**完全封閉的空洞**補滿。做法是找出背景中碰不到影像邊緣的部分，全部改成物體。

**什麼時候用：** 細線化之前一定要檢查。血管內部的小洞會讓中心線繞著洞形成一個殼或迴圈，補滿後才會是乾淨的一條線。

**補不到的：** 只要洞有一個開口通到外面，就不算封閉。血管兩端開口的管腔也不會被填滿。所有編號會合併成一個。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標籤：0 是背景，其他數字都當成目標。 |
| 產生 | 標籤 (uint8) | 0 是背景，1 是目標；尺寸與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 背景連通性 | 6 | 判斷「空洞有沒有通到外面」的標準。6 只有共用一個面才算通，因此較多洞會被當成封閉而補滿，一般用 6。26 連斜角的縫隙都算通，只補非常確定封閉的洞。 |

**延伸閱讀** [Flood fill](https://en.wikipedia.org/wiki/Flood_fill) · [Pixel connectivity](https://en.wikipedia.org/wiki/Pixel_connectivity)

**學術文獻**

- Kong, T. Y., & Rosenfeld, A. (1989). Digital topology: Introduction and survey. *Computer Vision, Graphics, and Image Processing, 48*(3), 357–393. [https://doi.org/10.1016/0734-189X(89)90147-3](https://doi.org/10.1016/0734-189X%2889%2990147-3)  
  三維空腔與 6、26 連通的定義；這裡把不接觸影像邊界的背景區視為空腔。
- Vincent, L. (1993). Morphological grayscale reconstruction in image analysis: Applications and efficient algorithms. *IEEE Transactions on Image Processing, 2*(2), 176–201. [https://doi.org/10.1109/83.217222](https://doi.org/10.1109/83.217222)  
  填補孔洞常用的形態學作法，對二值影像的結果與這裡相同，計算方式不同。

### 局部閾值（Niblack）

整張影像用同一個閾值時，如果背景明暗不均，一邊會多選、另一邊會漏掉。局部閾值讓**每個 voxel 與自己周圍比較**：亮度大於「視窗內平均 + k × 標準差」就選取（找暗的目標時方向相反）。由 Niblack 提出，在閾值方法的比較研究中屬於局部方法的代表。

**什麼時候用：** micro-CT 的骨樑、有射束硬化或明暗漸層的影像。

**要注意：** 在完全沒有目標的均勻區域，它仍會把一部分雜訊當成目標，因此請設定「最小局部對比」；比視窗大的實心目標，中間會變成空的，請加大視窗或用「填補空洞」。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 16 位元或 8 位元整數影像；小數影像請先接「轉為整數影像」。 |
| 產生 | 標籤 (uint8) | 標籤：0 是背景，1 是目標；尺寸與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 目標 | 比周圍亮 | 目標比周圍亮還是暗。骨頭、顯影的血管選亮；CT 裡的氣道、鼻腔選暗。 |
| X 視窗 | 31 | 在 X 方向看幾個 voxel，必須是奇數。視窗要比目標粗，至少是目標寬度的 2 倍。 |
| Y 視窗 | 31 | 在 Y 方向看幾個 voxel，必須是奇數。視窗要比目標粗，至少是目標寬度的 2 倍。 |
| Z 視窗 | 5 | 在 Z 方向看幾個 voxel，必須是奇數。視窗要比目標粗，至少是目標寬度的 2 倍。切片很厚時用 1 或 3。 |
| k | 0.2 | 門檻離平均多少個標準差。加大會選得較少、較嚴格；0.2 是常見的起點，雜訊多時試 0.5 到 1。 |
| 最小局部對比 | 50 | 視窗內的標準差小於這個值，就當作沒有目標。**選法：** 用雜訊標準差的 2 倍（按「依這張影像建議」）；0 表示不檢查。 |

**延伸閱讀** [Thresholding (image processing)](https://en.wikipedia.org/wiki/Thresholding_%28image_processing%29)

**學術文獻**

- Sezgin, M., & Sankur, B. (2004). Survey over image thresholding techniques and quantitative performance evaluation. *Journal of Electronic Imaging, 13*(1), 146–165. [https://doi.org/10.1117/1.1631315](https://doi.org/10.1117/1.1631315)  
  列出 Niblack 局部閾值的公式並比較其表現；原始出處是 1986 年的書，沒有 DOI。

### 對齊到影像格點

依照兩份資料在空間中的實際位置，把標籤換到參考影像的大小、間距與方向。每個 voxel 取位置最近的標籤編號，因此**不會產生不存在的編號**；超出原標籤範圍的地方是 0。

**什麼時候用：** 模型或流程在重新取樣後的影像上做完分割，要放回原始影像量測或比較時。

**要注意：** 它只換格點，**不做對位**：兩份資料必須本來就在同一個座標中，例如同一次掃描。由粗的間距換回細的，邊界會呈現階梯狀。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 要換算的標籤，保留原來的編號。 |
| 接受 | 影像 (int16, uint8, float32) | 參考影像：只用它的大小、間距、位置與方向，不看亮度。 |
| 產生 | 標籤 | 與輸入相同的編號；尺寸、間距與位置同參考影像。 |

**延伸閱讀** [Nearest-neighbor interpolation](https://en.wikipedia.org/wiki/Nearest-neighbor_interpolation)

**學術文獻**

- Lehmann, T. M., Gönner, C., & Spitzer, K. (1999). Survey: Interpolation methods in medical image processing. *IEEE Transactions on Medical Imaging, 18*(11), 1049–1075. [https://doi.org/10.1109/42.816070](https://doi.org/10.1109/42.816070)  
  最近鄰等內插方法的說明與比較。

### 標籤形態學

用指定半徑的球修整標籤，半徑以 **mm** 計算，因此切片厚度不同也正確：

- **擴大（膨脹）**：往外長一圈，例如做一個比器官大 5 mm 的範圍。
- **縮小（侵蝕）**：往內縮一圈，例如避開邊緣的部分體積效應。
- **去細橋（開）**：先縮再擴，去掉比球細的突起與連接。
- **補縫（閉）**：先擴再縮，填平比球窄的縫隙與小洞。

這是深度學習分割最常用的後處理。

**要注意：** 「去細橋」會把比球細的血管整條刪掉；「補縫」可能把相鄰的兩條血管黏在一起。請用能解決問題的最小半徑。影像邊緣不當作目標的邊界。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標籤：0 是背景，其他都當作目標，不分編號。 |
| 產生 | 標籤 (uint8) | 標籤：0 是背景，1 是目標；尺寸與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 做法 | 去細橋（開） | 兩個東西黏在一起用「去細橋」；表面有縫或小洞用「補縫」。 |
| 半徑 | 1 | 球的半徑。小於一個 voxel 時沒有作用。從 1 到 2 個 voxel 的實際大小開始。 |

**延伸閱讀** [Mathematical morphology](https://en.wikipedia.org/wiki/Mathematical_morphology)

**學術文獻**

- Haralick, R. M., Sternberg, S. R., & Zhuang, X. (1987). Image analysis using mathematical morphology. *IEEE Transactions on Pattern Analysis and Machine Intelligence, PAMI-9*(4), 532–550. [https://doi.org/10.1109/TPAMI.1987.4767941](https://doi.org/10.1109/TPAMI.1987.4767941)  
  四種運算的定義與性質。
- Felzenszwalb, P. F., & Huttenlocher, D. P. (2012). Distance transforms of sampled functions. *Theory of Computing, 8*(1), 415–428. [https://doi.org/10.4086/toc.2012.v008a019](https://doi.org/10.4086/toc.2012.v008a019)  
  以精確距離計算球形範圍的方法。

### 區域成長

先找出**很有把握是目標**的亮點（種子），再從種子向旁邊擴張到較暗但仍相連的地方。與閾值分割的差別是：同樣亮度的東西，要與種子相連才會被選到，因此背景的雜點會少很多。

**規則：** 亮度在「種子範圍」內的 voxel 是種子。亮度在「成長範圍」內的 voxel，若與鄰居都是種子，或亮度相差不超過「相鄰容許差」，就屬於同一區。最後去掉種子太少或太小的區域。

**四個強度的順序必須是：** 成長下限 ≤ 種子下限 ≤ 種子上限 ≤ 成長上限。

**建議步驟：** 先看血管中心與背景的亮度。種子下限取血管最亮的部分，成長下限取血管與背景的中間，再調相鄰容許差。如果長到骨頭或旁邊的組織，把成長下限調高或容許差調小；血管斷掉則相反。預設值是給 0 到 255 的影像用的，CT 需要重新設定。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 亮度為整數（int16 或 uint8）的影像。小數影像請先接「轉為整數影像」。 |
| 產生 | 標籤 | 0 是背景，1 是目標。開啟「各區分開編號」時，每一塊各有自己的編號（1、2、3…）。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 種子下限 | 200 | 亮度至少要多少才算「一定是目標」。取血管中心最亮部分的數值，寧可高一點：種子不必多，每條血管有幾個就夠。太低會從雜訊開始長。 |
| 種子上限 | 255 | 種子的最高亮度。一般設成影像的最大值。骨頭或金屬比血管還亮時，設在兩者之間，才不會從骨頭開始長。 |
| 成長下限 | 140 | 擴張時最暗可以到多少，決定結果的粗細。取血管與背景的中間值；調低會變粗並可能外漏，調高會變細並可能斷開。 |
| 成長上限 | 255 | 擴張時最亮可以到多少，不可小於種子上限。一般設成影像的最大值；要擋住骨頭時與種子上限一起調低。 |
| 相鄰容許差 | 10 | 相鄰兩個 voxel 的亮度最多差多少還算相連（兩者都是種子時不檢查）。雜訊大就要調大，可從雜訊標準差的 2 到 3 倍開始。太小血管會有缺口，太大則等於只剩成長範圍在作用。切片較厚時，Z 方向的容許差會自動放寬。 |
| 連通性 | 26 | 6 只算共用一個面的鄰居，26 連只碰到一個角也算。細血管用 26 較不會斷；外漏到旁邊的組織時改用 6。 |
| 最少種子數 | 5 | 一個區域至少要有幾個種子才保留。預設 5 可以排除因單一雜點開始的區域。雜點多時加到 20 以上；很細的血管不見時減到 1。 |
| 最小區域 | 100 | 小於這個 voxel 數的區域會去掉。100 適合一般情況；只要主要血管樹可用 1000 以上。 |
| 各區分開編號 | 關 | 打開後，每個不相連的區域有自己的編號與顏色，方便挑選。關閉則全部是同一個標籤。後面要做細線化時，開或關都可以。 |
| 版本 | 標準（修正版） | **標準**是修正過的版本，平常都用它。**經典**刻意保留 2000 年系統的行為，只有在要重現舊論文的數字時才選。 |

**延伸閱讀** [Region growing](https://en.wikipedia.org/wiki/Region_growing) · [Flood fill](https://en.wikipedia.org/wiki/Flood_fill) · [Image segmentation](https://en.wikipedia.org/wiki/Image_segmentation)

**學術文獻**

- Wan, S.-Y., & Higgins, W. E. (2003). Symmetric region growing. *IEEE Transactions on Image Processing, 12*(9), 1007–1015. [https://doi.org/10.1109/TIP.2003.815258](https://doi.org/10.1109/TIP.2003.815258)  
  對稱區域成長：結果不受起點與掃描順序影響。「標準」版本採用它的對稱條件。
- Adams, R., & Bischof, L. (1994). Seeded region growing. *IEEE Transactions on Pattern Analysis and Machine Intelligence, 16*(6), 641–647. [https://doi.org/10.1109/34.295913](https://doi.org/10.1109/34.295913)  
  由種子開始成長的基本概念。它依相似程度排隊成長，與這裡的規則不同。

### 移除邊界區域

去掉**碰到影像邊緣**的區域，只留完整落在影像內的物體。

**什麼時候用：** 去除被影像邊界切斷的構造、檢查床或影像外框，或只想統計完整的細胞、顆粒時。

**注意：** 血管樹多半會通到影像邊緣，用了這個工具會整棵消失。所有編號會合併成一個。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標籤：0 是背景，其他數字都當成目標。 |
| 產生 | 標籤 (uint8) | 0 是背景，1 是目標；尺寸與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 連通性 | 26 | 判斷兩個 voxel 算不算「相連」：6 只算共用一個面的鄰居，18 再加上共用邊的，26 連只碰到一個角也算。用 26 時，與邊緣物體只碰到一角的東西也會一起去掉；想保留它們時改用 6。 |

**延伸閱讀** [Connected-component labeling](https://en.wikipedia.org/wiki/Connected-component_labeling) · [連通分量標記（中文）](https://zh.wikipedia.org/wiki/%E8%BF%9E%E9%80%9A%E5%88%86%E9%87%8F%E6%A0%87%E8%AE%B0) · [Pixel connectivity](https://en.wikipedia.org/wiki/Pixel_connectivity)

**學術文獻**

- Vincent, L. (1993). Morphological grayscale reconstruction in image analysis: Applications and efficient algorithms. *IEEE Transactions on Image Processing, 2*(2), 176–201. [https://doi.org/10.1109/83.217222](https://doi.org/10.1109/83.217222)  
  移除接觸邊界物體的形態學作法；這裡以連通區標記得到相同結果。
- Kong, T. Y., & Rosenfeld, A. (1989). Digital topology: Introduction and survey. *Computer Vision, Graphics, and Image Processing, 48*(3), 357–393. [https://doi.org/10.1016/0734-189X(89)90147-3](https://doi.org/10.1016/0734-189X%2889%2990147-3)  
  連通性（6 或 26）的定義。

### 閾值分割

最簡單的分割：亮度在**下限與上限之間**的 voxel 標為 1，其餘為 0（上下限本身也包含）。每個 voxel 只看自己的亮度，不看位置，所以同樣亮的雜訊和其他組織也會被選到。

**怎麼選：** 打開「即時預覽」，慢慢移動下限，直到綠色剛好蓋滿目標。也可以在下限按「用目前窗寬窗位」，先以您看得最清楚的對比為起點。

**之後：** 用「連通區標記」去掉雜點。如果怎麼調都會選到別的組織，改用「區域成長」。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 亮度為整數（int16 或 uint8）的影像。小數影像請先接「轉為整數影像」。 |
| 產生 | 標籤 (uint8) | 0 是背景，1 是目標；尺寸與輸入相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 下限 | 200 | 最暗到多少還算目標，是最重要的參數。用滑鼠看目標與旁邊背景的亮度，取中間值開始。選到太多雜訊就調高，目標變細或斷開就調低。CT 骨頭可從 200 到 300 HU 開始。 |
| 上限 | 32767 | 最亮到多少還算目標。目標是影像中最亮的東西時，保持最大值即可。有更亮的東西要排除（例如血管旁的骨頭或金屬）時才調低。 |

**延伸閱讀** [Thresholding (image processing)](https://en.wikipedia.org/wiki/Thresholding_%28image_processing%29) · [Otsu's method](https://en.wikipedia.org/wiki/Otsu's_method) · [大津演算法（中文）](https://zh.wikipedia.org/wiki/%E5%A4%A7%E6%B4%A5%E7%AE%97%E6%B3%95) · [Image segmentation](https://en.wikipedia.org/wiki/Image_segmentation)

**學術文獻**

- Sezgin, M., & Sankur, B. (2004). Survey over image thresholding techniques and quantitative performance evaluation. *Journal of Electronic Imaging, 13*(1), 146–165. [https://doi.org/10.1117/1.1631315](https://doi.org/10.1117/1.1631315)  
  閾值分割各種作法的比較與評估。
- Otsu, N. (1979). A threshold selection method from gray-level histograms. *IEEE Transactions on Systems, Man, and Cybernetics, 9*(1), 62–66. [https://doi.org/10.1109/TSMC.1979.4310076](https://doi.org/10.1109/TSMC.1979.4310076)  
  「依這張影像建議」的亮暗分界由此方法計算。

## 骨架與拓撲

### 修剪分支

清理中心線：去掉太短的末端分支，再去掉太小的整棵樹。

細線化時，表面的每個小突起都可能長出一條短毛刺，它們不是真正的血管，卻會使分支數變多、把一條血管切成好幾段。這個工具每次從最短的末端開始去除，並把剩下的兩段重新接成一條，直到沒有過短的末端為止。中間的短分支不會被去掉。

**注意：** 「樹的最少分支數」與「樹的最少長度」只要有一項不足，整棵樹就會移除。**如果結果是空的，請先把樹的最少分支數改成 1。**

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 中心線 | 由「建立骨架樹」得到的中心線。 |
| 產生 | 中心線 | 去掉毛刺後的中心線；如果全部都太短，可能是空的。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 最短分支 | 20 | 末端分支少於這麼多 voxel 就去掉。毛刺的長度通常不超過血管的半徑，所以取最粗血管的半徑（以 voxel 計）再多一點。預設 20 偏大，血管細或影像小時先試 5 到 10。0 表示不去除分支。 |
| 樹的最少分支數 | 10 | 一棵樹至少要有幾條分支才保留。要留下沒有分岔的單一血管時設 1；只要大的血管樹時用 10 以上。 |
| 樹的最少長度 | 30 | 一棵樹的中心線至少要有幾個 voxel 才保留，用來去除雜點產生的小碎段。30 適合多數情況；0 表示不限制。 |

**延伸閱讀** [Pruning (morphology)](https://en.wikipedia.org/wiki/Pruning_%28morphology%29) · [Tree (graph theory)](https://en.wikipedia.org/wiki/Tree_%28graph_theory%29)

**學術文獻**

- Saha, P. K., Borgefors, G., & Sanniti di Baja, G. (2016). A survey on skeletonization algorithms and their applications. *Pattern Recognition Letters, 76*, 3–12. [https://doi.org/10.1016/j.patrec.2015.04.006](https://doi.org/10.1016/j.patrec.2015.04.006)  
  說明細線化為什麼會長出毛刺，以及各種修剪作法。這裡用的是最直接的一種：依長度修剪末端。
- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  在血管樹分析中先修剪再量測的作法。

### 依世代修剪

血管樹每分岔一次就多一「代」：根部是第 0 代，它的分支是第 1 代，再往下是第 2 代。這個工具只保留前幾代，用來比較不同樣本的主要血管，或去掉影像解析度不足以相信的末端小血管。

**先確認根部正確。** 世代從根部算起，根部選錯，世代就全錯；請先用「指定根部」。毛刺也會使世代變多，建議先「修剪分支」。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 中心線 | 已經指定根部的中心線；世代從根部算起。 |
| 產生 | 中心線 | 只留下前幾代分支的中心線。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 世代 | 3 | 保留到第幾代。「合併」打開時，這一代也會留下，例如 3 會留下第 0 到 3 代。「合併」關閉時，這一代會去掉，3 只留第 0 到 2 代。先從 3 開始，看 3D 畫面再增減。 |
| 合併剩下的分支 | 開 | 去掉一條分支後，原本的分岔只剩一條路時，是否接成同一條分支。打開後分支較長，長度和直徑較有意義，一般請打開。關閉則直接切掉，保留原有的分段。 |

**延伸閱讀** [Tree (graph theory)](https://en.wikipedia.org/wiki/Tree_%28graph_theory%29) · [Strahler number](https://en.wikipedia.org/wiki/Strahler_number)

**學術文獻**

- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  依世代分析血管樹；這裡的世代由根部往末端編號。
- Horsfield, K., & Cumming, G. (1968). Morphology of the bronchial tree in man. *Journal of Applied Physiology, 24*(3), 373–383. [https://doi.org/10.1152/jappl.1968.24.3.373](https://doi.org/10.1152/jappl.1968.24.3.373)  
  另一種編號方式：由末端往根部編「級」。與其他論文比較前，請先確認對方用哪一種。

### 指定根部

血管樹需要一個起點，才能分出哪條是主幹、哪條是分支、各是第幾代。這個工具把您指定的末端設為根部，再重新排列整棵樹的方向。中心線的形狀不變。

**怎麼用：** 按 \`C\` 選十字線，移到血管的入口（例如主動脈端），按「用十字線位置」，再執行。它會選**離這一點最近的末端**，不必點得很準。只會改動那一端所在的樹。

世代、與根部的距離、與上一段的夾角都以根部為準，所以請在量測之前做。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 中心線 | 由「建立骨架樹」得到的中心線。 |
| 接受 (可不接) | 標籤 | 產生這條中心線的標籤；只有「自動」選根時需要。 |
| 產生 | 中心線 | 同一條中心線，重新以選定的末端為根部排列方向與世代。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 方式 | 最靠近的端點 | **最近的末端**：由您以十字線指定，最可靠。**自動**：選周圍標籤最多（最粗）的末端，需要同時選標籤；適合主幹明顯最粗的樹，做完請在 3D 確認。 |
| X | 0 | 指定點在 X 方向的位置，從 0 算起的 voxel 位置。不必自己填，按上面的「用十字線位置」就會帶入。選「自動」時不使用。 |
| Y | 0 | 指定點在 Y 方向的位置，從 0 算起的 voxel 位置。不必自己填，按上面的「用十字線位置」就會帶入。選「自動」時不使用。 |
| Z | 0 | 指定點在 Z 方向的位置，從 0 算起的 voxel 位置。不必自己填，按上面的「用十字線位置」就會帶入。選「自動」時不使用。 |

**延伸閱讀** [Tree (graph theory)](https://en.wikipedia.org/wiki/Tree_%28graph_theory%29)

**學術文獻**

- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  以根部為起點為血管樹定出方向與世代的作法。

### 建立骨架樹

細線化的結果只是一堆排成線的 voxel，電腦還不知道哪些屬於同一條血管。這個工具沿著線走一遍，找出**末端**與**分岔點**，把兩點之間的 voxel 整理成一條分支，並記下誰是誰的上一段。結果稱為中心線，可以修剪、指定根部和量測。

**輸入必須是「細線化」的結果**，不可以直接用分割標籤。

**注意：** 血管樹不能有迴圈。遇到迴圈時會在某處切開；單獨一個 voxel 不會成為樹。迴圈多半來自標籤裡的空洞，請先「填補空腔」。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 必須是「細線化」的結果。一般的分割標籤雖然接得上，結果會沒有意義。 |
| 產生 | 中心線 | 中心線：每條分支的路徑，以及它的上一段是哪一條。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 版本 | 標準（修正版） | **標準**是修正過的版本，平常都用它。**經典**刻意保留 2000 年系統的行為，只有在要重現舊論文的數字時才選。 |

**延伸閱讀** [Topological skeleton](https://en.wikipedia.org/wiki/Topological_skeleton) · [Tree (graph theory)](https://en.wikipedia.org/wiki/Tree_%28graph_theory%29)

**學術文獻**

- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  由細線化結果建立血管樹並分析分支的流程。
- Wan, S.-Y., Kiraly, A. P., Ritman, E. L., & Higgins, W. E. (2000). Extraction of the hepatic vasculature in rats using 3-D micro-CT images. *IEEE Transactions on Medical Imaging, 19*(9), 964–971. [https://doi.org/10.1109/42.887843](https://doi.org/10.1109/42.887843)  
  同一套流程用於大鼠肝臟血管 micro-CT 的例子。

### 細線化

把物體從表面一層一層剝掉，直到只剩**一個 voxel 寬的線**，也就是血管的中心線。每次去掉一個 voxel 前都會檢查：去掉後物體會不會斷開、多出洞或少掉一個迴圈。會改變的就不去，所以結果的分岔與連接方式與原來相同（拓撲不變）。

這裡用的是 Saha 等人的 3D 方法：先得到面狀骨架，再得到線狀骨架。

**之前：** 先用「填補空腔」，並去除雜點；否則中心線會繞著洞，或到處都是碎段。標籤表面越平順，毛刺越少。
**之後：** 用「建立骨架樹」整理成分支。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標籤：0 是背景，其他數字都當成目標。 |
| 產生 | 標籤 (uint8) | 一個 voxel 寬的線：0 是背景，1 是線。用標籤的格式存放，下一步接「建立骨架樹」。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 毛刺長度 | 5 | 短於這麼多 voxel 的毛刺會在最後去掉。5 適合細血管；血管較粗或表面不平時加到 10 左右。設太大會去掉真正的短分支。0 表示不去除，之後仍可用「修剪分支」處理。 |
| 版本 | 標準（修正版） | **標準**是修正過的版本，平常都用它。**經典**刻意保留 2000 年系統的行為，只有在要重現舊論文的數字時才選。 |

**延伸閱讀** [Thinning (morphology)](https://en.wikipedia.org/wiki/Thinning_%28morphology%29) · [Topological skeleton](https://en.wikipedia.org/wiki/Topological_skeleton) · [Digital topology](https://en.wikipedia.org/wiki/Digital_topology)

**學術文獻**

- Saha, P. K., Chaudhuri, B. B., & Dutta Majumder, D. (1997). A new shape preserving parallel thinning algorithm for 3D digital images. *Pattern Recognition, 30*(12), 1939–1955. [https://doi.org/10.1016/S0031-3203(97)00016-2](https://doi.org/10.1016/S0031-3203%2897%2900016-2)  
  提出此演算法：先得到面狀骨架，再得到線狀骨架。
- Saha, P. K., & Chaudhuri, B. B. (1994). Detection of 3-D simple points for topology preserving transformations with application to thinning. *IEEE Transactions on Pattern Analysis and Machine Intelligence, 16*(10), 1028–1032. [https://doi.org/10.1109/34.329007](https://doi.org/10.1109/34.329007)  
  判斷去掉一個 voxel 會不會改變拓撲（簡單點）的依據。
- Kong, T. Y., & Rosenfeld, A. (1989). Digital topology: Introduction and survey. *Computer Vision, Graphics, and Image Processing, 48*(3), 357–393. [https://doi.org/10.1016/0734-189X(89)90147-3](https://doi.org/10.1016/0734-189X%2889%2990147-3)  
  三維拓撲與連通性的基本定義。

## 表面

### 等值面

把影像中**亮度剛好等於某個值**的位置連成一張表面，像地圖上的等高線，只是在 3D 裡。比這個值亮的在表面裡面，暗的在外面。

做法是 marching tetrahedra：把每個 voxel 小方塊分成四面體，在每個四面體內找出表面通過的位置並畫三角形。結果是封閉的，碰到影像邊緣的地方也會封起來。

**什麼時候用：** 想快速看一個對比清楚的構造，不想先做分割時。要排除雜訊或只留一個物體時，請先分割，再用「產生表面」。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8) | 亮度為整數（int16 或 uint8）的影像。小數影像請先接「轉為整數影像」。 |
| 產生 | 表面 | 封閉的三角網格，座標單位是 mm。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 強度 | 200 | 表面要落在哪個亮度。**選法：** 用滑鼠看構造內部與旁邊背景的數值，取兩者的中間，例如血管 300、背景 60，就用 180。太低會包進雜訊，太高構造會變細或斷開。CT 的骨頭可從 200 到 300 HU 開始試。 |
| 平滑次數 | 5 | 讓表面變平順的次數，去掉 voxel 造成的階梯。使用 Taubin 方法，一次收縮配一次放大，所以管徑不會明顯變小；請用偶數或 5 以上。0 表示不平滑，5 到 20 適合多數情況。次數太多時，細小的分支和尖角會變圓。要量測體積或直徑時請以標籤為準，不要用平滑後的表面。 |

**延伸閱讀** [Isosurface](https://en.wikipedia.org/wiki/Isosurface) · [Marching tetrahedra](https://en.wikipedia.org/wiki/Marching_tetrahedra) · [Marching cubes](https://en.wikipedia.org/wiki/Marching_cubes) · [Laplacian smoothing](https://en.wikipedia.org/wiki/Laplacian_smoothing)

**學術文獻**

- Lorensen, W. E., & Cline, H. E. (1987). Marching cubes: A high resolution 3D surface construction algorithm. In *Proceedings of the 14th Annual Conference on Computer Graphics and Interactive Techniques* (pp. 163–169). ACM. [https://doi.org/10.1145/37401.37422](https://doi.org/10.1145/37401.37422)  
  用一個一個小方塊取出等值面的基礎作法。
- Payne, B. A., & Toga, A. W. (1990). Surface mapping brain function on 3D models. *IEEE Computer Graphics and Applications, 10*(5), 33–41. [https://doi.org/10.1109/38.59034](https://doi.org/10.1109/38.59034)  
  把方塊再切成四面體的作法；這裡依此方式，因此表面不會有破洞。
- Taubin, G. (1995). A signal processing approach to fair surface design. In *Proceedings of the 22nd Annual Conference on Computer Graphics and Interactive Techniques* (pp. 351–358). ACM. [https://doi.org/10.1145/218380.218473](https://doi.org/10.1145/218380.218473)  
  「平滑」參數使用的方法：一縮一放，不會讓物體越磨越小。

### 產生表面

把分割得到的標籤變成 3D 表面（三角網格），可以在 3D 畫面檢視。

所有非 0 的 voxel 都算在物體內，表面落在物體與背景的交界，用的是與「等值面」相同的 marching tetrahedra。多個編號會合成同一張表面；要分開時，請先用「連通區標記」只留需要的部分。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標籤：0 是背景，其他數字都當成目標。 |
| 產生 | 表面 | 封閉的三角網格，座標單位是 mm。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 平滑次數 | 10 | 讓表面變平順的次數，去掉 voxel 造成的階梯。使用 Taubin 方法，一次收縮配一次放大，所以管徑不會明顯變小；請用偶數或 5 以上。0 表示不平滑，5 到 20 適合多數情況。次數太多時，細小的分支和尖角會變圓。要量測體積或直徑時請以標籤為準，不要用平滑後的表面。 |

**延伸閱讀** [Marching tetrahedra](https://en.wikipedia.org/wiki/Marching_tetrahedra) · [Marching cubes](https://en.wikipedia.org/wiki/Marching_cubes) · [Laplacian smoothing](https://en.wikipedia.org/wiki/Laplacian_smoothing)

**學術文獻**

- Lorensen, W. E., & Cline, H. E. (1987). Marching cubes: A high resolution 3D surface construction algorithm. In *Proceedings of the 14th Annual Conference on Computer Graphics and Interactive Techniques* (pp. 163–169). ACM. [https://doi.org/10.1145/37401.37422](https://doi.org/10.1145/37401.37422)  
  用一個一個小方塊取出等值面的基礎作法。
- Payne, B. A., & Toga, A. W. (1990). Surface mapping brain function on 3D models. *IEEE Computer Graphics and Applications, 10*(5), 33–41. [https://doi.org/10.1109/38.59034](https://doi.org/10.1109/38.59034)  
  把方塊再切成四面體的作法；這裡依此方式，因此表面不會有破洞。
- Taubin, G. (1995). A signal processing approach to fair surface design. In *Proceedings of the 22nd Annual Conference on Computer Graphics and Interactive Techniques* (pp. 351–358). ACM. [https://doi.org/10.1145/218380.218473](https://doi.org/10.1145/218380.218473)  
  「平滑」參數使用的方法：一縮一放，不會讓物體越磨越小。

## 量測

### 血管分割評估（clDice 等）

補足「比較標籤」沒有的評估數值，特別適合**血管、氣道等細長目標**，也是深度學習論文常報告的項目。**A 是標準答案，B 是要檢查的結果。**

- **clDice**：看中心線是否互相落在對方裡面。Dice 主要由粗血管決定；clDice 對細血管斷掉或漏掉更敏感。
- **中心線正確比例、找到比例**：前者低表示多了不存在的分支，後者低表示漏掉分支。
- **表面 Dice**：兩個表面有多少比例相距在容許誤差以內。這裡以表面 voxel 的個數計算，不是以面積加權。
- **最大表面距離（Hausdorff）**：最糟的一點差多遠。一顆雜點就會讓它很大，請與 HD95 一起看。
- **MCC**：同時考慮四種對錯，目標很小時仍然公平；1 最好，0 等於亂猜。
- **塊數、通道、空腔的差（B − A）**：正數表示斷成更多塊、多了黏連或空洞；0 最好。

沒有標準答案時，也可以比較兩種方法，但只代表一致，不代表正確。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標準答案：0 是背景，其他都當作目標。 |
| 接受 | 標籤 | 要檢查的結果；大小與位置必須與 A 相同。 |
| 產生 | 表格 | 一列評估數值；距離為 mm，其他比例都是 0 到 1。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 容許誤差 | 1 | 表面 Dice 用：相距多少以內算吻合。請設成可接受的誤差，例如兩位醫師手動描繪的平均差距；至少一個 voxel。論文中要寫明這個值。 |

**延伸閱讀** [Hausdorff distance](https://en.wikipedia.org/wiki/Hausdorff_distance) · [Phi coefficient (MCC)](https://en.wikipedia.org/wiki/Phi_coefficient) · [Topological skeleton](https://en.wikipedia.org/wiki/Topological_skeleton)

**學術文獻**

- Shit, S., Paetzold, J. C., Sekuboyina, A., Ezhov, I., Unger, A., Zhylka, A., Pluim, J. P. W., Bauer, U., & Menze, B. H. (2021). clDice—A novel topology-preserving loss function for tubular structure segmentation. In *2021 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)* (pp. 16555–16564). IEEE. [https://doi.org/10.1109/CVPR46437.2021.01629](https://doi.org/10.1109/CVPR46437.2021.01629)  
  提出 clDice；這裡以本系統的細線化取得中心線。
- Nikolov, S., Blackwell, S., Zverovitch, A., Mendes, R., Livne, M., De Fauw, J., Patel, Y., Meyer, C., Askham, H., Romera-Paredes, B., Kelly, C., Karthikesalingam, A., Chu, C., Carnell, D., Boon, C., D’Souza, D., Moinuddin, S. A., Garie, B., McQuinlan, Y., … Ronneberger, O. (2021). Clinically applicable segmentation of head and neck anatomy for radiotherapy: Deep learning algorithm development and validation study. *Journal of Medical Internet Research, 23*(7), Article e26151. [https://doi.org/10.2196/26151](https://doi.org/10.2196/26151)  
  提出以容許誤差計算的表面 Dice；原文以面積加權。
- Matthews, B. W. (1975). Comparison of the predicted and observed secondary structure of T4 phage lysozyme. *Biochimica et Biophysica Acta (BBA) - Protein Structure, 405*(2), 442–451. [https://doi.org/10.1016/0005-2795(75)90109-9](https://doi.org/10.1016/0005-2795%2875%2990109-9)  
  MCC 的出處。
- Taha, A. A., & Hanbury, A. (2015). Metrics for evaluating 3D medical image segmentation: Analysis, selection, and tool. *BMC Medical Imaging, 15*, Article 29. [https://doi.org/10.1186/s12880-015-0068-x](https://doi.org/10.1186/s12880-015-0068-x)  
  Hausdorff 距離等分割評估方法的定義與選用。

### 分支量測

沿著中心線，為每一條分支量出長度、直徑、截面積、表面積、體積和與上一段的夾角，結果是一張表，單位都是 mm。voxel 的實際間距已計算在內。

**怎麼量的：** 在中心線的每一點，做一個與血管方向垂直的平面，計算平面上與中心相連的標籤面積。直徑是相同面積的圓的直徑。體積與表面積把相鄰兩個截面當成圓錐台來累加。夾角 180° 表示直直接下去，數字越小彎得越多。

**需要：** 中心線，以及產生它的那個標籤。

**判讀：** 「截面數」為 0 或很少時，那條分支的直徑不可靠。截面碰到影像邊緣或超出搜尋半徑時會略過，不會用切斷的截面充數。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 中心線 | 由「建立骨架樹」得到的中心線。 |
| 接受 | 標籤 | 產生這條中心線的標籤，尺寸與間距必須相同。 |
| 產生 | 表格 | 每條分支一列：長度、直徑、截面積、體積與夾角，單位 mm。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 最大搜尋半徑 | 0 | 量截面時，從中心往外最多找多遠。0 表示自動（影像最短邊的一半），多數情況用 0 就好。如果兩條血管黏在一起，使某些直徑大得不合理，請填比最粗血管半徑略大的值，例如最粗直徑 10 mm 就填 7，超出的截面會略過。 |
| 方向平滑 | 3 | 用前後各幾個點來估計血管的方向。3 適合多數情況。中心線彎彎曲曲、直徑忽大忽小時，加到 5 到 8；分支很短或轉彎很急時，用 2 到 3，否則截面會切歪而使直徑偏大。 |

**延伸閱讀** [Cross section (geometry)](https://en.wikipedia.org/wiki/Cross_section_%28geometry%29) · [Tree (graph theory)](https://en.wikipedia.org/wiki/Tree_%28graph_theory%29)

**學術文獻**

- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  沿中心線逐分支量測血管樹的作法。
- Palágyi, K., Tschirren, J., Hoffman, E. A., & Sonka, M. (2006). Quantitative analysis of pulmonary airway tree structures. *Computers in Biology and Medicine, 36*(9), 974–996. [https://doi.org/10.1016/j.compbiomed.2005.05.004](https://doi.org/10.1016/j.compbiomed.2005.05.004)  
  以垂直截面量測樹狀構造的長度、直徑、表面積與體積。
- Kassab, G. S., Rider, C. A., Tang, N. J., & Fung, Y. C. (1993). Morphometry of pig coronary arterial trees. *American Journal of Physiology-Heart and Circulatory Physiology, 265*(1), H350–H365. [https://doi.org/10.1152/ajpheart.1993.265.1.H350](https://doi.org/10.1152/ajpheart.1993.265.1.H350)  
  冠狀動脈樹的實測數據，可用來判斷結果是否合理。

### 經典報表

產生與 2000 年系統**相同格式**的截面報表，用來與舊論文或舊檔案逐行對照。單位是 voxel，不是 mm，也不考慮 X、Y、Z 間距不同。

它把每條分支切成固定長度的小段，在每段中點取與方向垂直的截面，計算落在強度範圍內的 voxel 數。

**一般分析請改用「分支量測」**，它使用 mm，截面算法也比較準確。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 中心線 | 由「建立骨架樹」得到的中心線。 |
| 接受 | 標籤 | 產生這條中心線的標籤，或強度範圍內代表血管的整數資料。 |
| 產生 | 表格 | 2000 年系統格式的文字報表，單位是 voxel。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 分段長度 | 5 | 每一小段有幾個 voxel 長。要對照舊檔案時，填當時使用的值。小的值段數多而細，方向較不穩定；大的值較平均。5 是舊系統常用的值。 |
| 截面半徑 | 20 | 截面從中心往外看幾個 voxel。要比最粗血管的半徑大，但不要大到碰到旁邊的血管，因為這個舊方法會把範圍內的其他血管也算進面積。 |
| 強度下限 | 1 | 計入面積的最低數值。輸入是標籤時，1 就是標籤本身，保持 1 即可。 |
| 強度上限 | 1 | 計入面積的最高數值。標籤只有一個編號時保持 1；有多個編號而且都要算時，填最大的編號。 |
| 比照版本 | 2000-07 | 舊系統有兩個版本，因小數計算順序不同，面積會有些微差異。2000-07 是原始碼對應的版本；要對照論文中較早產生的檔案時選 2000-01。不確定時兩個都跑，看哪個與舊檔相同。 |

**延伸閱讀** [Cross section (geometry)](https://en.wikipedia.org/wiki/Cross_section_%28geometry%29)

**學術文獻**

- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  2000 年系統的分段與截面分析所依據的研究。

### 比較標籤

把一個分割結果與**標準答案**比較，或比較兩組參數的結果。**A 請選標準答案**（例如您手動畫的），**B 選要檢查的結果**。每個標籤編號各列一行：

- **Dice**：重疊程度，0 完全不重疊，1 完全相同。大物體 0.9 以上算很接近；細血管即使只差一層 voxel，Dice 也會明顯下降，請與表面距離一起看。
- **Jaccard**：另一種重疊程度，一定比 Dice 小，論文中兩種都常見。
- **找到比例（敏感度）**：標準答案裡有多少被找到。偏低表示漏掉了，閾值範圍要放寬。
- **正確比例（精確率）**：結果裡有多少是對的。偏低表示多選了，範圍要縮小或去掉雜點。
- **平均表面距離、HD95（mm）**：兩個表面平均差多遠，以及 95% 的表面點都在多遠以內。小於一個 voxel 表示已經到影像解析度的極限。
- **體積 A、B 與差值**：差值是 B 減 A，正數表示結果比標準答案大。

兩個標籤必須來自同一張影像（大小、間距、位置相同）。不需要畫整份影像：先用「裁切」取一小塊，在小塊上手動畫好，再把同樣的步驟用在小塊上比較。這個工具沒有參數。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標準答案（參考），例如專家手動描的標籤。 |
| 接受 | 標籤 | 要檢查的標籤；尺寸與間距必須和標準答案相同。 |
| 產生 | 表格 | 每個標籤編號一列：Dice、HD95（mm）、體積差等。 |

**延伸閱讀** [Dice-Sørensen coefficient](https://en.wikipedia.org/wiki/Dice-S%C3%B8rensen_coefficient) · [Dice係數（中文）](https://zh.wikipedia.org/wiki/Dice%E7%B3%BB%E6%95%B0) · [Hausdorff distance](https://en.wikipedia.org/wiki/Hausdorff_distance) · [Jaccard index](https://en.wikipedia.org/wiki/Jaccard_index) · [Precision and recall](https://en.wikipedia.org/wiki/Precision_and_recall)

**學術文獻**

- Dice, L. R. (1945). Measures of the amount of ecologic association between species. *Ecology, 26*(3), 297–302. [https://doi.org/10.2307/1932409](https://doi.org/10.2307/1932409)  
  Dice 係數的出處。
- Jaccard, P. (1912). The distribution of the flora in the alpine zone. *New Phytologist, 11*(2), 37–50. [https://doi.org/10.1111/j.1469-8137.1912.tb05611.x](https://doi.org/10.1111/j.1469-8137.1912.tb05611.x)  
  Jaccard 係數的出處。
- Huttenlocher, D. P., Klanderman, G. A., & Rucklidge, W. J. (1993). Comparing images using the Hausdorff distance. *IEEE Transactions on Pattern Analysis and Machine Intelligence, 15*(9), 850–863. [https://doi.org/10.1109/34.232073](https://doi.org/10.1109/34.232073)  
  以 Hausdorff 距離比較形狀。這裡報告第 95 百分位（HD95），較不受少數離群點影響。
- Taha, A. A., & Hanbury, A. (2015). Metrics for evaluating 3D medical image segmentation: Analysis, selection, and tool. *BMC Medical Imaging, 15*, Article 29. [https://doi.org/10.1186/s12880-015-0068-x](https://doi.org/10.1186/s12880-015-0068-x)  
  說明各項指標的意義、限制，以及怎麼選。

### 距離圖

計算每個 voxel 到標籤邊界的**精確直線距離**，單位是 mm，並正確處理切片厚度。

- **內部**：目標內的點離外面多遠。管子中心的數值大約就是半徑。
- **外部**：目標外的點離目標多遠，例如腫瘤離血管多近。
- **內外（帶正負號）**：外面為正、裡面為負；深度學習常以它當作訓練目標。

距離是到最近的另一側 voxel **中心**，因此緊貼表面的點約為一個 voxel，不是 0。輸出是小數，要接只收整數影像的工具時，先用「轉為整數影像」（例如倍率 100）。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標籤：0 是背景，其他都當作目標，不分編號。 |
| 產生 | 影像 (float32) | 小數影像，單位 mm；不計算的那一側為 0，內外模式的內側為負。尺寸與標籤相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 計算哪一側 | 內部 | 看管子多粗用內部；看離目標多遠用外部；當作模型訓練目標用內外。 |

**延伸閱讀** [Distance transform](https://en.wikipedia.org/wiki/Distance_transform)

**學術文獻**

- Felzenszwalb, P. F., & Huttenlocher, D. P. (2012). Distance transforms of sampled functions. *Theory of Computing, 8*(1), 415–428. [https://doi.org/10.4086/toc.2012.v008a019](https://doi.org/10.4086/toc.2012.v008a019)  
  實際使用的精確距離演算法。

### 碎形維度

用越來越大的格子蓋住目標，數需要幾格。格子加倍時格數減少得越快，維度越高：直線是 1，平面是 2，實心方塊是 3，**分支多的血管樹在中間**。這稱為盒計數法。

「結果」表列出維度與 R²；「各尺度」表列出每種格子大小的格數，可以改成圖表檢查是不是一條直線。

**怎麼判讀：** R² 應該在 0.99 以上，而且各尺度的局部維度相近，維度才有意義。

**要注意：** 數值會受解析度、分割粗細與目標大小影響，**只能比較相同掃描條件、相同流程的個案**。想看分支型態而不是粗細時，請先細線化再計算。論文中請一併報告使用的尺度範圍。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標籤：0 是背景，其他都當作目標，不分編號。 |
| 產生 | 表格 | 維度、R² 與使用的尺度範圍（mm）。 |
| 產生 | 表格 | 每種格子大小一列：格子邊長（mm）、格數與局部維度。 |

**延伸閱讀** [Box counting](https://en.wikipedia.org/wiki/Box_counting) · [Fractal dimension](https://en.wikipedia.org/wiki/Fractal_dimension)

**學術文獻**

- Liebovitch, L. S., & Toth, T. (1989). A fast algorithm to determine fractal dimensions by box counting. *Physics Letters A, 141*(8–9), 386–390. [https://doi.org/10.1016/0375-9601(89)90854-2](https://doi.org/10.1016/0375-9601%2889%2990854-2)  
  以格子大小加倍計數的方法。

### 影像品質比較

比較同一範圍的兩張影像，每個數值看的面向不同：

- **平均差、MAE、RMSE**：亮度差多少，單位與影像相同。平均差不接近 0，表示整體變亮或變暗。
- **PSNR（dB）**：以亮度範圍為基準的誤差，越大越接近；兩張完全相同時留空。
- **SSIM**：局部的亮度、對比與結構是否相似，1 表示相同，比 PSNR 接近人眼的判斷。
- **相關係數**：不受整體亮度與倍率影響。

**什麼時候用：**
- 有低雜訊的參考影像時，選去噪方法與參數，或評估深度學習的去噪、超解析模型。
- 只有原圖時，可以看去噪改變了多少：RMSE 應該接近雜訊標準差，明顯更大表示連結構也被改掉。

**要注意：** 沒有乾淨的參考影像時，與原圖越像**不代表**品質越好，因為原圖本身有雜訊。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 影像 (int16, uint8, float32) | 參考影像，例如低雜訊或處理前的影像。長與寬至少 11 個 voxel。 |
| 接受 | 影像 (int16, uint8, float32) | 要評估的影像；大小、位置與亮度單位必須與參考影像相同。 |
| 產生 | 表格 | 一列比較結果；MAE 與 RMSE 的單位與影像相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 亮度範圍 | 0 | 計算 PSNR 與 SSIM 用的亮度範圍。0 表示用參考影像的最大減最小。要比較不同個案時請用固定值，例如 CT 用 2000。 |

**延伸閱讀** [Structural similarity index measure](https://en.wikipedia.org/wiki/Structural_similarity_index_measure) · [Peak signal-to-noise ratio](https://en.wikipedia.org/wiki/Peak_signal-to-noise_ratio)

**學術文獻**

- Wang, Z., Bovik, A. C., Sheikh, H. R., & Simoncelli, E. P. (2004). Image quality assessment: From error visibility to structural similarity. *IEEE Transactions on Image Processing, 13*(4), 600–612. [https://doi.org/10.1109/TIP.2003.819861](https://doi.org/10.1109/TIP.2003.819861)  
  SSIM 的定義與參數（1.5 voxel 的高斯窗、K1 = 0.01、K2 = 0.03）；這裡用在三維。

### 標籤內亮度統計

統計每個標籤編號內的影像亮度，也就是影像體學（radiomics）中的一階特徵：

- **平均、標準差、最小、最大、10／50／90 百分位**：有極端值時，中位數與百分位比平均可靠。
- **偏度**：0 表示左右對稱，正值表示有較亮的尾巴。
- **峰度**：0 相當於常態分布，正值表示尾巴較重。
- **熵**：亮度的雜亂程度，單位為 bit，受「區間寬度」影響。

**什麼時候用：** 量組織的 HU、結節密度，或計算統計與機器學習常用的特徵。

**要注意：** 請接**原始影像**，不要接平滑或增強過的影像。邊緣的 voxel 混有兩種組織，可先用「標籤形態學」往內縮一圈。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標籤：0 是背景，每個編號分別計算。最多 256 個編號，太多時先用「連通區標記」去掉小碎塊。 |
| 接受 | 影像 (int16, uint8, float32) | 要統計的影像，通常是原始影像；大小與位置必須與標籤相同。 |
| 產生 | 表格 | 每個標籤編號一列；亮度單位與影像相同。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 熵的區間寬度 | 25 | 只影響熵：把多大的亮度範圍算成同一級。CT 常用 25 HU；0 到 1 的影像請用 0.02。要比較的個案必須用相同的值。 |

**延伸閱讀** [Radiomics](https://en.wikipedia.org/wiki/Radiomics) · [Skewness](https://en.wikipedia.org/wiki/Skewness) · [Kurtosis](https://en.wikipedia.org/wiki/Kurtosis) · [Entropy (information theory)](https://en.wikipedia.org/wiki/Entropy_%28information_theory%29)

**學術文獻**

- Zwanenburg, A., Vallières, M., Abdalah, M. A., Aerts, H. J. W. L., Andrearczyk, V., Apte, A., Ashrafinia, S., Bakas, S., Beukinga, R. J., Boellaard, R., Bogowicz, M., Boldrini, L., Buvat, I., Cook, G. J. R., Davatzikos, C., Depeursinge, A., Desseroit, M.-C., Dinapoli, N., Dinh, C. V., … Löck, S. (2020). The Image Biomarker Standardization Initiative: Standardized quantitative radiomics for high-throughput image-based phenotyping. *Radiology, 295*(2), 328–338. [https://doi.org/10.1148/radiol.2020191145](https://doi.org/10.1148/radiol.2020191145)  
  各項特徵的標準定義。

### 分割檢查

手邊沒有標準答案時，用這張表先判斷結果**合不合理**。每個標籤編號一列：

- **體積（mL）**：與您知道的正常範圍比較。差十倍以上，多半是閾值不對或選到別的東西。
- **分成幾塊、最大一塊佔幾 %**：目標應該是一整塊卻分成幾百塊，表示混入雜點，請加「連通區標記」。最大一塊只佔一半，可能有兩樣東西。
- **碰到影像邊緣的 voxel**：不是 0 表示結果一直延伸到影像外，例如選到身體外的空氣，或目標沒有拍完整。這時體積不可信。
- **內部空洞 voxel**：實心的器官或血管應該接近 0，否則請用「填補空洞」。
- **裡面與外圍的平均亮度、分離度**：外圍是緊貼著標籤外側兩層 voxel。分離度是兩者平均的差除以標準差；3 以上表示邊界兩側分得很清楚，1 以下表示畫在幾乎沒有對比的地方，請特別檢查。

**它只能發現明顯的錯誤，不能證明結果正確。** 要證明正確，請手動畫一小段當標準答案，再用「比較標籤」。這個工具沒有參數。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 要檢查的標籤；每個編號分開檢查。 |
| 接受 | 影像 (任何數值格式) | 分割時用的影像，尺寸與間距必須和標籤相同。 |
| 產生 | 表格 | 每個標籤編號一列：體積、碎片數、是否碰到邊緣、裡外亮度。 |

**延伸閱讀** [Image segmentation](https://en.wikipedia.org/wiki/Image_segmentation) · [Contrast-to-noise ratio](https://en.wikipedia.org/wiki/Contrast-to-noise_ratio)

**學術文獻**

- Zhang, H., Fritts, J. E., & Goldman, S. A. (2008). Image segmentation evaluation: A survey of unsupervised methods. *Computer Vision and Image Understanding, 110*(2), 260–280. [https://doi.org/10.1016/j.cviu.2007.08.003](https://doi.org/10.1016/j.cviu.2007.08.003)  
  沒有標準答案時如何評估分割的回顧，包括比較區域內外的亮度。

### 截面積曲線

沿 X、Y 或 Z 軸，計算目標在每張切面上的面積，並找出**最窄的位置**。

- 「結果」表：最小、平均與最大截面積，最窄處在第幾張，以及全長與體積。
- 「各切面」表：每張的面積與等效直徑（同面積的圓的直徑），可以改成圖表看沿途的變化。

**什麼時候用：** 氣道、鼻腔或血管的狹窄處；比較手術前後的變化。

**要注意：** 切面垂直於影像的軸，**不是垂直於氣道走向**；通道傾斜時面積會偏大，傾斜 30 度約大 15%。彎曲的血管請用「分支量測」，它垂直於中心線。同一張切面上的所有部分會加總，因此請先只留下要量的那一段。頭尾的切面常常不完整，可以略過。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標籤：0 是背景，其他都當作目標，不分編號。 |
| 產生 | 表格 | 最窄處與整體的摘要；面積為 mm²，長度為 mm。 |
| 產生 | 表格 | 每張切面一列：切面編號（從 1 開始）、位置、面積與等效直徑。 |

| 參數 | 預設值 | 意思與選法 |
|---|---|---|
| 沿哪個軸 | Z（上下） | 選最接近通道走向的軸：氣管用 Z；鼻腔前後走向用 Y。括號內是一般軸向掃描的方向。 |
| 略過頭尾 | 5 | 找最窄處時，頭尾各略過全長的百分之幾，避免把不完整的切面當成最窄。0 表示不略過。 |

**延伸閱讀** [Cross section (geometry)](https://en.wikipedia.org/wiki/Cross_section_%28geometry%29)

**學術文獻**

- Bouxsein, M. L., Boyd, S. K., Christiansen, B. A., Guldberg, R. E., Jepsen, K. J., & Müller, R. (2010). Guidelines for assessment of bone microstructure in rodents using micro–computed tomography. *Journal of Bone and Mineral Research, 25*(7), 1468–1486. [https://doi.org/10.1002/jbmr.141](https://doi.org/10.1002/jbmr.141)  
  骨骼微結構的量測指引，逐切片的截面積是其中的標準量測。

### 形狀量測

每個標籤編號一列，描述它的大小與形狀：

- **體積、表面積**：表面積用 Crofton 公式，沿 13 個方向數直線穿過邊界的次數。半徑 5 個 voxel 以上的球與橢球誤差約 3% 以內；筆直且與座標軸平行的管子會低估 3% 到 12%，與座標軸平行的大平面低估約一成，切片比平面解析度厚很多時可達近兩成。直接數 voxel 的面則會高估約五成。
- **球形度**：同體積的球表面積除以實際表面積。正球是 1，越扁、越長或表面越崎嶇越小。
- **最長徑**：任意兩點間最遠的直線距離，誤差小於 0.1%。
- **長、中、短軸**：換算成同樣分布的實心橢球的三個軸長，也就是 2√(5λ)，λ 是座標標準差的平方；有些軟體用 4√λ，數值會小約一成。長軸遠大於另外兩個表示細長，短軸遠小於另外兩個表示扁平。
- **中心位置**：在病人座標中的位置（mm）。

**什麼時候用：** 量腫瘤、結節、孔洞、骨塊。要分別量每一塊，先用「連通區標記」編號。只有幾個 voxel 的小塊，表面積與球形度不可靠。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標籤：0 是背景，每個編號分別計算。最多 256 個編號，太多時先用「連通區標記」去掉小碎塊。 |
| 產生 | 表格 | 每個標籤編號一列；體積為 mL，面積為 cm²，長度與位置為 mm。 |

**延伸閱讀** [Sphericity](https://en.wikipedia.org/wiki/Sphericity) · [Crofton formula](https://en.wikipedia.org/wiki/Crofton_formula) · [Principal component analysis](https://en.wikipedia.org/wiki/Principal_component_analysis)

**學術文獻**

- Legland, D., Kiêu, K., & Devaux, M.-F. (2007). Computation of Minkowski measures on 2D and 3D binary images. *Image Analysis & Stereology, 26*(2), 83–92. [https://doi.org/10.5566/ias.v26.p83-92](https://doi.org/10.5566/ias.v26.p83-92)  
  以 Crofton 公式計算數位影像表面積的方法。
- Wadell, H. (1935). Volume, shape, and roundness of quartz particles. *The Journal of Geology, 43*(3), 250–280. [https://doi.org/10.1086/624298](https://doi.org/10.1086/624298)  
  球形度的定義。

### 局部厚度

每個位置的厚度，定義為**包含這一點、而且完全在目標內的最大球的直徑**。不需要先假設目標是管子或板子，因此血管、氣道、骨板、鼻甲都能用。Hildebrand 與 Rüegsegger 在 1997 年提出，是 micro-CT 骨骼分析的標準方法。

結果有兩份：表格列出平均、標準差、最小、中位數與最大厚度；厚度圖可以疊在影像上看哪裡粗、哪裡細。

**與「分支量測」的差別：** 這裡看整個目標的分布，不需要骨架；要逐條血管的直徑與長度，請用「分支量測」。

**準確度：** 目標至少要有 5 個 voxel 厚。平面薄板最多可能偏厚一個 voxel。被影像邊緣沿長軸切開的目標會偏厚，最好讓目標完整在影像內。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標籤：0 是背景，其他都當作目標，不分編號。 |
| 產生 | 表格 | 整個目標的厚度統計（mm），以每個 voxel 的厚度計算。 |
| 產生 | 影像 (float32) | 小數影像：每個位置的厚度（mm），目標外為 0。尺寸與標籤相同。 |

**延伸閱讀** [X-ray microtomography](https://en.wikipedia.org/wiki/X-ray_microtomography) · [Distance transform](https://en.wikipedia.org/wiki/Distance_transform)

**學術文獻**

- Hildebrand, T., & Rüegsegger, P. (1997). A new method for the model-independent assessment of thickness in three-dimensional images. *Journal of Microscopy, 185*(1), 67–75. [https://doi.org/10.1046/j.1365-2818.1997.1340694.x](https://doi.org/10.1046/j.1365-2818.1997.1340694.x)  
  提出此方法。
- Bouxsein, M. L., Boyd, S. K., Christiansen, B. A., Guldberg, R. E., Jepsen, K. J., & Müller, R. (2010). Guidelines for assessment of bone microstructure in rodents using micro–computed tomography. *Journal of Bone and Mineral Research, 25*(7), 1468–1486. [https://doi.org/10.1002/jbmr.141](https://doi.org/10.1002/jbmr.141)  
  建議以此方法量測骨骼微結構。
- Felzenszwalb, P. F., & Huttenlocher, D. P. (2012). Distance transforms of sampled functions. *Theory of Computing, 8*(1), 415–428. [https://doi.org/10.4086/toc.2012.v008a019](https://doi.org/10.4086/toc.2012.v008a019)  
  其中距離計算的方法。

### 拓撲數量

用三個整數描述每個標籤的連接方式；它們不受拉長、彎曲或粗細影響：

- **塊數**：分成幾個不相連的部分。
- **通道數**：有幾個可以穿過去的環。甜甜圈有 1 個，實心球是 0。
- **空腔數**：有幾個完全封閉的空洞。
- **歐拉示性數**：塊數 − 通道數 + 空腔數。

**什麼時候用：**
- 建立骨架樹之前檢查血管或氣道：正常的樹應該是 1 塊、0 個通道、0 個空腔。通道不是 0，表示有兩支黏在一起或表面有洞。
- 比較分割品質：Dice 很高，血管仍可能斷成很多段，這裡一看就知道。
- 骨小樑的連接程度：看「每 mm³ 通道數」；這裡以目標本身的體積計算。以分析範圍計算的 Conn.D 請用「骨小樑分析」。

前景以 26 連通、背景以 6 連通計算。雜訊會產生很多小塊與通道，請先清理。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 標籤：0 是背景，每個編號分別計算。最多 256 個編號，太多時先用「連通區標記」去掉小碎塊。 |
| 產生 | 表格 | 每個標籤編號一列，都是個數；只有最後一欄是每 mm³ 的密度。 |

**延伸閱讀** [Betti number](https://en.wikipedia.org/wiki/Betti_number) · [Euler characteristic](https://en.wikipedia.org/wiki/Euler_characteristic)

**學術文獻**

- Kong, T. Y., & Rosenfeld, A. (1989). Digital topology: Introduction and survey. *Computer Vision, Graphics, and Image Processing, 48*(3), 357–393. [https://doi.org/10.1016/0734-189X(89)90147-3](https://doi.org/10.1016/0734-189X%2889%2990147-3)  
  數位影像中連通、通道與空腔的定義。
- Odgaard, A., & Gundersen, H. J. G. (1993). Quantification of connectivity in cancellous bone, with special emphasis on 3-D reconstructions. *Bone, 14*(2), 173–182. [https://doi.org/10.1016/8756-3282(93)90245-6](https://doi.org/10.1016/8756-3282%2893%2990245-6)  
  以歐拉示性數量測連接程度。

### 骨小樑分析

計算 micro-CT 骨微結構的標準參數，名稱與定義依照 Bouxsein 等人 2010 年的指引：

- **BV/TV**：骨體積佔分析範圍的百分比。
- **Tb.Th、Tb.Sp**：骨小樑的平均厚度與間隔，用「局部厚度」的方法直接量，不假設板狀或桿狀。
- **Tb.N**：每 mm 的骨小樑數。這裡以 1 ÷ (Tb.Th + Tb.Sp) 計算，與以中軸距離計算的軟體可能略有不同。
- **BS/BV**：骨表面積除以骨體積；切面不算表面。
- **Conn.D**：連接密度，每 mm³ 有多少條多餘的連接。先用「連通區標記」留下最大一塊，數值才可靠。

**分析範圍很重要：** 請接上只含骨小樑的範圍，離皮質骨幾個 voxel。沒接時用整個影像方塊，連骨頭外面也會算進去。

**解析度：** voxel 最好小於骨小樑厚度的一半到三分之一。臨床 CT（約 0.5 mm）看不到單一骨小樑，數值不能與 micro-CT 比較。

| 接受與產生 | 種類 | 說明 |
|---|---|---|
| 接受 | 標籤 | 骨頭的標籤：0 不是骨頭，其他都是骨頭。 |
| 接受 (可不接) | 標籤 | 可省略。要分析的範圍；大小與位置必須與骨頭標籤相同。 |
| 產生 | 表格 | 一列骨微結構參數；長度單位都是 mm。 |

**延伸閱讀** [Trabecula](https://en.wikipedia.org/wiki/Trabecula) · [X-ray microtomography](https://en.wikipedia.org/wiki/X-ray_microtomography)

**學術文獻**

- Bouxsein, M. L., Boyd, S. K., Christiansen, B. A., Guldberg, R. E., Jepsen, K. J., & Müller, R. (2010). Guidelines for assessment of bone microstructure in rodents using micro–computed tomography. *Journal of Bone and Mineral Research, 25*(7), 1468–1486. [https://doi.org/10.1002/jbmr.141](https://doi.org/10.1002/jbmr.141)  
  各項參數的名稱、定義與報告方式。
- Hildebrand, T., & Rüegsegger, P. (1997). A new method for the model-independent assessment of thickness in three-dimensional images. *Journal of Microscopy, 185*(1), 67–75. [https://doi.org/10.1046/j.1365-2818.1997.1340694.x](https://doi.org/10.1046/j.1365-2818.1997.1340694.x)  
  Tb.Th 與 Tb.Sp 的量測方法。
- Odgaard, A., & Gundersen, H. J. G. (1993). Quantification of connectivity in cancellous bone, with special emphasis on 3-D reconstructions. *Bone, 14*(2), 173–182. [https://doi.org/10.1016/8756-3282(93)90245-6](https://doi.org/10.1016/8756-3282%2893%2990245-6)  
  連接密度的定義。
`;export{e as default};