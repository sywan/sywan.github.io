var e=`# Analysis tools

What every analysis tool does, how it works, and how to choose each setting. This is the same text you see when you press "?" at the top right of a tool. For plugins, press "?" in the platform.

## Filters and image processing

### Bilateral filter

Like Gaussian smoothing, nearer voxels weigh more, but there is a second weight: **the closer a voxel's intensity is to the center, the more it counts**. Across a boundary the intensity is very different, the weight is almost 0, and so the boundary survives. Published by Tomasi and Manduchi in 1998.

The formula: weight = exp(−distance² ÷ 2·distance sigma²) × exp(−difference² ÷ 2·intensity sigma²), divided by the sum of the weights.

**Compared with the sigma filter:** there a neighbor is either in or out; here the weight changes gradually, which looks more natural but takes longer.

**When to use it:** before segmentation, above all when the target is thin and must not blur. **The intensity sigma is the key setting**: larger than the noise, smaller than the contrast between target and background.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | An image with whole-number intensities (int16 or uint8). Convert images with decimals with "Convert to integer" first. |
| Makes | Image (int16) | The smoothed image in 16-bit integers; same size, spacing and intensity unit as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| X window | 5 | How many voxels to look at along X; must be odd. About 4 times the distance sigma plus 1 is enough; more changes almost nothing and only takes longer.  |
| Y window | 5 | How many voxels to look at along Y; must be odd. About 4 times the distance sigma plus 1 is enough; more changes almost nothing and only takes longer.  |
| Z window | 5 | How many voxels to look at along Z; must be odd. About 4 times the distance sigma plus 1 is enough; more changes almost nothing and only takes longer. If slices are much further apart than pixels, keep Z at 1 or 3. |
| Distance sigma | 1.5 | How quickly the weight falls with distance, in voxels. 1 to 2 suits most images. A larger value mixes in voxels further away, but only if the window grows with it. |
| Intensity sigma | 30 | How different two intensities may be and still count as the same thing, in the unit of the image. This is the setting that matters most. **How to choose:** start at twice the standard deviation of the noise (the suggestion for this image estimates it). Too small does nothing; too large blurs edges just like Gaussian smoothing. Keep it well below the contrast you want to preserve: bone and soft tissue differ by about 300 HU, so 60 to 100 is safe. |

**Further reading** [Bilateral filter](https://en.wikipedia.org/wiki/Bilateral_filter) · [Edge-preserving smoothing](https://en.wikipedia.org/wiki/Edge-preserving_smoothing)

**References**

- Tomasi, C., & Manduchi, R. (1998). Bilateral filtering for gray and color images. In *Sixth International Conference on Computer Vision* (pp. 839–846). IEEE. [https://doi.org/10.1109/ICCV.1998.710815](https://doi.org/10.1109/ICCV.1998.710815)  
  Proposed this algorithm; this is its 3D version.

### Local contrast (CLAHE)

Divides each slice into tiles and redistributes the intensities in every tile so that each uses the full range from dark to bright. The contrast is limited so that noise is not blown up, and neighboring tiles are blended. The method is described by Pizer and colleagues (1987).

**It is mainly for looking**, for example to see detail in the lungs and the mediastinum at once, or as input for a deep learning model.

**Do not measure intensities on it:** afterwards the same tissue has a different brightness in different places; the values are no longer HU, and a single threshold will not work. Every axial slice is handled separately, so brightness may jump slightly between slices.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | A 16-bit or 8-bit whole-number image; connect “Convert to integer” first if it has decimals. |
| Makes | Image (uint8) | Whole numbers from 0 to 255, for viewing or as model input; not HU. Same size as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Lower | -1000 | Everything below this counts as black. Narrow the range to the tissue you want to see: -1000 for a whole chest CT, -200 for soft tissue only. |
| Upper | 1000 | Everything above this counts as white. 1000 for a chest CT, 300 for soft tissue only. |
| Tiles per side | 8 | Into how many tiles each side of a slice is divided. 8 suits 512×512; more tiles stress smaller areas. |
| Contrast limit | 2 | Larger gives more contrast and more noise. 1 to 3 looks natural; 0 means no limit. |

**Further reading** [Adaptive histogram equalization](https://en.wikipedia.org/wiki/Adaptive_histogram_equalization)

**References**

- Pizer, S. M., Amburn, E. P., Austin, J. D., Cromartie, R., Geselowitz, A., Greer, T., ter Haar Romeny, B., Zimmerman, J. B., & Zuiderveld, K. (1987). Adaptive histogram equalization and its variations. *Computer Vision, Graphics, and Image Processing, 39*(3), 355–368. [https://doi.org/10.1016/S0734-189X(87)80186-X](https://doi.org/10.1016/S0734-189X%2887%2980186-X)  
  The source of the tiles, the blending and the contrast limit.

### Crop

Cuts a rectangular block out of the image and discards the rest. **No intensity changes** and nothing is resampled, so the result still lines up exactly with the original.

**When to use it:** when you only want to analyze one part (for example a single vessel), or when the image is large and later tools are slow. It also helps to remove the table or supports first, so that region growing cannot leak into them.

**How to use it:** opening this tool shows the same pink box on all three slice views. Drag an edge or corner to resize it, drag its size label to move it, or press "Draw on the image" to draw a new one. The box and the numbers always stay in step. Outside the box edges, the left mouse button keeps doing whatever tool you had selected.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (any number format) | An image in any number format. |
| Makes | Image (any number format) | The cropped image; intensities and number format are unchanged and it still lines up with the original. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| X start | 0 | The first slice kept along X. The panel shows the same X numbers as the image corners, counted from 1. In a workflow the stored value is the array position counted from 0, where 0 is the edge of the image. |
| X end | -1 | The last slice kept along X; this slice is included. The panel shows the slice number itself. In a workflow, -1 means "up to the edge of the image", which also works for images of other sizes. |
| Y start | 0 | The first slice kept along Y. The panel shows the same Y numbers as the image corners, counted from 1. In a workflow the stored value is the array position counted from 0, where 0 is the edge of the image. |
| Y end | -1 | The last slice kept along Y; this slice is included. The panel shows the slice number itself. In a workflow, -1 means "up to the edge of the image", which also works for images of other sizes. |
| Z start | 0 | The first slice kept along Z. The panel shows the same Z numbers as the image corners, counted from 1. In a workflow the stored value is the array position counted from 0, where 0 is the edge of the image. |
| Z end | -1 | The last slice kept along Z; this slice is included. The panel shows the slice number itself. In a workflow, -1 means "up to the edge of the image", which also works for images of other sizes. |

**Further reading** [Cropping (image)](https://en.wikipedia.org/wiki/Cropping_%28image%29)

### Anisotropic diffusion

Treats intensity as heat: at every step neighboring voxels move closer together, but **the larger the difference, the slower the flow**. Uniform areas become smooth and edges stay. Published by Perona and Malik in 1990.

The formula: each step adds 1/7 × Σ c(d)·d over the six neighbors, where d is the difference and c(d) = exp(−(d/K)²) or 1 ÷ (1 + (d/K)²).

**When to use it:** to remove noise before segmentation. It is fast, which helps with very large images.

**Watch out:** single noise spikes that differ by more than K are taken for edges and stay; run a median filter first. It works in voxels and ignores the slice distance.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | A 16-bit or 8-bit whole-number image; connect “Convert to integer” first if it has decimals. |
| Makes | Image (int16) | A 16-bit whole-number image with the same intensity unit and size as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Edge strength K | 75 | Differences larger than K count as an edge and hardly flow; the setting that matters most. **How to choose:** start at 3 times the noise (use the suggestion for this image) and stay well below the contrast of the target. Too small leaves noise; too large blurs edges. |
| Steps | 10 | How many steps to flow; more is smoother. 5 to 20 suits most images. |
| Function | Exponential (keeps strong edges) | The exponential function protects edges better; try it first. The quadratic one still flows slowly across large differences, which evens out large regions more. |

**Further reading** [Anisotropic diffusion](https://en.wikipedia.org/wiki/Anisotropic_diffusion)

**References**

- Perona, P., & Malik, J. (1990). Scale-space and edge detection using anisotropic diffusion. *IEEE Transactions on Pattern Analysis and Machine Intelligence, 12*(7), 629–639. [https://doi.org/10.1109/34.56205](https://doi.org/10.1109/34.56205)  
  Introduced the algorithm and both diffusion functions.

### Gaussian smoothing

Replaces each voxel with a weighted average of its surroundings. Nearer voxels weigh more, following a bell-shaped (Gaussian) curve. The three directions are computed one after another, out to 4 times Sigma.

**Its strengths** are simplicity, speed and predictable results without extra artifacts. **Its weakness** is that it cannot tell noise from edges, so boundaries and small structures blur as well.

**When to use it:** for even, fine noise when the target is much larger than Sigma, or to calm noise before computing edge strength. For thin targets (small vessels, the thin bones of the nose) the **bilateral filter** or the **sigma filter** keeps boundaries better.

**At the border:** outside the image, voxels are taken to equal the outermost ones.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | An image with whole-number intensities (int16 or uint8). Convert images with decimals with "Convert to integer" first. |
| Makes | Image (int16) | The smoothed image in 16-bit integers; same size, spacing and intensity unit as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Sigma | 1.0 | How far to smooth. Start with 1 and try 1.5 or 2 if noise remains; above 3 is usually too blurred. Structures narrower than about twice Sigma fade clearly, so compare it with the thinnest thing you want to keep. |
| Unit | voxel | **voxel** smooths the same number of voxels in all directions and suits images whose slice spacing is close to the pixel size. **mm** smooths the same real distance in all directions; with thick slices fewer of them are mixed, and images of different resolution can share one setting. |

**Further reading** [Gaussian blur](https://en.wikipedia.org/wiki/Gaussian_blur) · [Gaussian filter](https://en.wikipedia.org/wiki/Gaussian_filter)

**References**

- Marr, D., & Hildreth, E. (1980). Theory of edge detection. *Proceedings of the Royal Society of London. Series B, Biological Sciences, 207*(1167), 187–217. [https://doi.org/10.1098/rspb.1980.0020](https://doi.org/10.1098/rspb.1980.0020)  
  Explains why images are smoothed with a Gaussian, and how its width relates to the detail that remains.

### Apply a mask

Voxels outside the label get one fixed intensity; inside, nothing changes.

**When to use it:** to exclude bone, metal or the table before vessel enhancement or an automatic threshold, or to pass only one organ to a deep learning model.

**Watch out:** the rim of the mask becomes a strong step in intensity, and edge detection or vessel enhancement may respond there. Enlarge the mask by a few mm with “Label morphology” first, and choose a fill value close to the surrounding tissue.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | A 16-bit or 8-bit whole-number image; connect “Convert to integer” first if it has decimals. |
| Takes | Label | The area to keep: 0 is outside, everything else is inside; same size and position as the image. |
| Makes | Image (int16) | A 16-bit whole-number image with the same intensity unit and size as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Value outside | -1000 | The intensity used outside. -1000 (air) for CT; before vessel enhancement use that of soft tissue (about 40) so that the rim causes fewer false responses. |
| Remove the inside instead | off | When on, the inside is replaced and the outside kept, for example to remove bone with a label of the bone. |

**Further reading** [Region of interest](https://en.wikipedia.org/wiki/Region_of_interest)

**References**

- Isensee, F., Jaeger, P. F., Kohl, S. A. A., Petersen, J., & Maier-Hein, K. H. (2021). nnU-Net: A self-configuring method for deep learning-based biomedical image segmentation. *Nature Methods, 18*(2), 203–211. [https://doi.org/10.1038/s41592-020-01008-z](https://doi.org/10.1038/s41592-020-01008-z)  
  An example from deep-learning preprocessing: for images surrounded by zeros, only the non-zero region is used for normalization.

### Median filter

Sorts the intensities inside the window and takes the one **in the middle**. Isolated bright or dark specks always end up at the ends of the list, so they vanish completely, while a clean boundary stays roughly where it was.

**When to use it:** for scattered “salt and pepper” specks, dead pixels or small metal spots it works better than any averaging. It is also a good step before a threshold, leaving fewer crumbs.

**Be careful:** lines and corners thinner than half the window are wiped out. For small vessels and thin bones use 3, or the bilateral filter instead.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | An image with whole-number intensities (int16 or uint8). Convert images with decimals with "Convert to integer" first. |
| Makes | Image (int16) | The smoothed image in 16-bit integers; same size, spacing and intensity unit as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| X window | 3 | How many voxels to look at along X; must be odd. Start with 3; use 5 for larger specks. Structures narrower than half the window disappear, so keep it below twice the width of the target.  |
| Y window | 3 | How many voxels to look at along Y; must be odd. Start with 3; use 5 for larger specks. Structures narrower than half the window disappear, so keep it below twice the width of the target.  |
| Z window | 3 | How many voxels to look at along Z; must be odd. Start with 3; use 5 for larger specks. Structures narrower than half the window disappear, so keep it below twice the width of the target. If slices are much further apart than pixels, keep Z at 1 or 3. |

**Further reading** [Median filter](https://en.wikipedia.org/wiki/Median_filter) · [Salt-and-pepper noise](https://en.wikipedia.org/wiki/Salt-and-pepper_noise)

**References**

- Huang, T., Yang, G., & Tang, G. (1979). A fast two-dimensional median filtering algorithm. *IEEE Transactions on Acoustics, Speech, and Signal Processing, 27*(1), 13–18. [https://doi.org/10.1109/TASSP.1979.1163188](https://doi.org/10.1109/TASSP.1979.1163188)  
  The classic paper on median filtering and its fast computation; a 3D window is used here.

### Gray-scale morphology

Slides a ball over the image and treats bright or dark structures by their **size**:

- **Opening**: bright structures that cannot hold the ball are removed.
- **Closing**: dark structures that cannot hold the ball are filled.
- **Extract small bright structures (white top-hat)**: the image minus its opening. Only bright structures thinner than the ball remain, and a slowly varying background goes.
- **Extract small dark structures (black top-hat)**: the closing minus the image. Dark structures thinner than the ball remain.

**When to use it:** when the background is uneven, extract vessels with the white top-hat before a threshold; use the black top-hat for fine airways or gaps in bone.

A top-hat gives the **difference from the background**, not the original intensity, so choose a new threshold.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | A 16-bit or 8-bit whole-number image; connect “Convert to integer” first if it has decimals. |
| Makes | Image (int16) | A 16-bit whole-number image. Opening, closing, erosion and dilation keep the intensity unit; a top-hat is the difference from the background and starts at 0. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Operation | Extract small bright structures | Use the first for small bright structures such as vessels, the second for dark ones such as fine airways. |
| Ball radius | 3 | Defines “small”: only structures thinner than the ball's diameter are extracted or removed. Choose a little more than the radius of your thickest target, and no more than 32 voxels. |

**Further reading** [Top-hat transform](https://en.wikipedia.org/wiki/Top-hat_transform) · [Mathematical morphology](https://en.wikipedia.org/wiki/Mathematical_morphology)

**References**

- Sternberg, S. R. (1986). Grayscale morphology. *Computer Vision, Graphics, and Image Processing, 35*(3), 333–355. [https://doi.org/10.1016/0734-189X(86)90004-6](https://doi.org/10.1016/0734-189X%2886%2990004-6)  
  The source of opening and closing gray-scale images with a ball.
- Haralick, R. M., Sternberg, S. R., & Zhuang, X. (1987). Image analysis using mathematical morphology. *IEEE Transactions on Pattern Analysis and Machine Intelligence, PAMI-9*(4), 532–550. [https://doi.org/10.1109/TPAMI.1987.4767941](https://doi.org/10.1109/TPAMI.1987.4767941)  
  Definitions and properties of the operations.

### Non-local means

Ordinary smoothing averages voxels that are close, so detail is lost with the noise. Non-local means asks instead **how alike they look**: it takes a small patch around every voxel, searches the neighborhood for similar patches, and averages them, giving more weight to the more similar. Published by Buades and colleagues in 2005.

The formula: weight = exp(−max(d² − 2σ², 0) ÷ h²), where d² is the mean squared difference of two patches, σ is the noise, and h = strength × σ.

**When to use it:** noisy CT or micro-CT in which thin bone plates or fine vessels must survive. It usually removes more noise than the bilateral filter but takes much longer.

**How to judge the result:** compare before and after with “Image quality”. What was removed should look like noise; if you can see vessels or bone edges in the difference, the strength is too high.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | A 16-bit or 8-bit whole-number image; connect “Convert to integer” first if it has decimals. |
| Makes | Image (int16) | A 16-bit whole-number image with the same intensity unit and size as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Noise | 25 | The standard deviation of the noise, in the unit of the image; the setting that matters most. **How to choose:** use the suggestion for this image, or measure the standard deviation where the image should be uniform, such as muscle or air. Too small does almost nothing; too large removes detail. |
| Strength | 0.8 | h is this number times the noise. 0.8 suits most images; go down to 0.5 if detail disappears, up to 1.2 if noise remains. |
| Patch radius | 1 | Radius of the patches that are compared, in voxels; 1 means 3×3×3. Use 1 for fine structures, 2 if the noise is very strong; it takes a little longer. |
| Search radius | 3 | How far to look for similar patches, in voxels. 3 is a sensible start; 5 takes about 4 times as long for a small gain. |

**Further reading** [Non-local means](https://en.wikipedia.org/wiki/Non-local_means)

**References**

- Buades, A., Coll, B., & Morel, J.-M. (2005). A non-local algorithm for image denoising. In *2005 IEEE Computer Society Conference on Computer Vision and Pattern Recognition (CVPR’05)* (Vol. 2, pp. 60–65). IEEE. [https://doi.org/10.1109/CVPR.2005.38](https://doi.org/10.1109/CVPR.2005.38)  
  Introduced the algorithm.
- Coupé, P., Yger, P., Prima, S., Hellier, P., Kervrann, C., & Barillot, C. (2008). An optimized blockwise nonlocal means denoising filter for 3-D magnetic resonance images. *IEEE Transactions on Medical Imaging, 27*(4), 425–441. [https://doi.org/10.1109/TMI.2007.906087](https://doi.org/10.1109/TMI.2007.906087)  
  The basis for using it on 3D medical images.

### Normalize intensity

A deep learning model only knows the range of intensities it was trained on, so convert the input **in the same way as for training**:

- **Fixed range**: lower to upper becomes 0 to 1, the rest is cut off. The usual choice for CT, whose HU are absolute.
- **Z-score**: subtract the mean and divide by the standard deviation, giving mean 0 and standard deviation 1.
- **By percentile**: the low and high percentile of the image itself become 0 to 1. For images without an absolute unit, such as MRI or micro-CT.

If you connect a region, the mean, standard deviation and percentiles use only the voxels inside it, but the whole image is converted.

**Follow the documentation of the model.** The wrong method gives no error, only quietly worse results. The output has decimals; before tools that need whole numbers, scale it with “Convert to integer” (for example by 1000).

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8, float32) | Any numeric image, with or without decimals. |
| Takes (optional) | Label | Optional. Only voxels inside this label are used for the mean, standard deviation and percentiles; same size and position as the image. |
| Makes | Image (float32) | An image with decimals: 0 to 1 for the fixed range and percentiles, mean 0 and standard deviation 1 for the z-score. Same size as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Method | Fixed range to 0–1 | Use the method the model was trained with. Without documentation, use the fixed range for CT and percentiles otherwise. |
| Lower | -1000 | Only for the fixed range. Often -1000 for lungs and -160 for abdominal soft tissue. |
| Upper | 400 | Only for the fixed range. Often 400 for lungs and 240 for abdominal soft tissue; use 1000 or more for bone. |
| Clip at each end | 0.5 | Only for z-score and percentiles: how many percent to cut off at the dark and the bright end, so that extremes such as metal do not matter. 0.5 is common; 0 cuts nothing. |

**Further reading** [Feature scaling](https://en.wikipedia.org/wiki/Feature_scaling) · [Standard score](https://en.wikipedia.org/wiki/Standard_score)

**References**

- Isensee, F., Jaeger, P. F., Kohl, S. A. A., Petersen, J., & Maier-Hein, K. H. (2021). nnU-Net: A self-configuring method for deep learning-based biomedical image segmentation. *Nature Methods, 18*(2), 203–211. [https://doi.org/10.1038/s41592-020-01008-z](https://doi.org/10.1038/s41592-020-01008-z)  
  Uses clipping and then a z-score as its preprocessing for CT.

### Resample

Interpolates the image at a new spacing. Real size and position stay the same; only the size and the number of the voxels change.

**When to use it:**
- When slices are much thicker than pixels, make all three axes equal before thinning, denoising or vessel enhancement, which all work in voxels.
- When a deep learning model needs a fixed spacing.
- When an image is too large, a larger spacing saves time.

**Interpolation adds no resolution:** detail that was missed between slices does not appear at 0.5 mm.

Put a label that a model made at the new spacing back onto the original image with “Match to image grid”. The center of the first voxel stays where it is.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | A 16-bit or 8-bit whole-number image; connect “Convert to integer” first if it has decimals. |
| Makes | Image (int16) | A 16-bit whole-number image in the same unit, but with a new size and spacing, so it cannot be combined directly with labels of the original image. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| X spacing | 0 | The new X spacing. 0 means the smallest of the present three; leaving all at 0 makes the voxels isotropic. If a model prescribes a spacing, enter it. |
| Y spacing | 0 | The new Y spacing. 0 means the smallest of the present three; leaving all at 0 makes the voxels isotropic. Half the spacing means twice the voxels. |
| Z spacing | 0 | The new Z spacing. 0 means the smallest of the present three; leaving all at 0 makes the voxels isotropic. Thick-slice CT is often 1 to 5 mm along Z and about 0.7 mm in the plane. |
| Interpolation | Linear | Linear is quick and never leaves the original range of intensities. Cubic is sharper but can leave a bright or dark rim at bone or metal. |
| Smooth before shrinking | on | Smooths first where the spacing grows, so that fine structures do not turn into scattered dots. Affects only the axes that get coarser; best left on. |

**Further reading** [Trilinear interpolation](https://en.wikipedia.org/wiki/Trilinear_interpolation) · [Bicubic interpolation](https://en.wikipedia.org/wiki/Bicubic_interpolation)

**References**

- Keys, R. (1981). Cubic convolution interpolation for digital image processing. *IEEE Transactions on Acoustics, Speech, and Signal Processing, 29*(6), 1153–1160. [https://doi.org/10.1109/TASSP.1981.1163711](https://doi.org/10.1109/TASSP.1981.1163711)  
  The convolution interpolation behind “cubic”.
- Lehmann, T. M., Gönner, C., & Spitzer, K. (1999). Survey: Interpolation methods in medical image processing. *IEEE Transactions on Medical Imaging, 18*(11), 1049–1075. [https://doi.org/10.1109/42.816070](https://doi.org/10.1109/42.816070)  
  A comparison of interpolation methods for medical images.

### Sigma filter

Replaces each voxel with the average of its neighbors, but **only of neighbors with a similar intensity**. Noise is close to the center value, so it is averaged away; the far side of a boundary is very different, so it is left out and the boundary stays sharp. This is the sigma filter published by Lee in 1983. The idea is close to the later bilateral filter, except that a neighbor is simply in or out, without gradual weights.

In detail: within the window, neighbors that differ from the center by no more than **2 × Sigma** are averaged (the center itself is not included). If fewer than 9% of the window qualifies, the original value is kept.

**When to use it:** before segmentation or thinning. With less noise, a threshold gives smoother edges and the centerline has fewer spurs.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | An image with whole-number intensities (int16 or uint8). Convert images with decimals with "Convert to integer" first. |
| Makes | Image (int16) | The smoothed image in 16-bit integers; same size, spacing and intensity unit as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| X window | 3 | How many voxels to look at along X; must be odd. Start with 3 and try 5 or 7 if noise remains. Larger windows are smoother but slower, and thin vessels fade once the window is wider than they are. |
| Y window | 3 | How many voxels to look at along Y; must be odd. Start with 3 and try 5 or 7 if noise remains. Larger windows are smoother but slower, and thin vessels fade once the window is wider than they are. |
| Z window | 3 | How many voxels to look at along Z; must be odd. Start with 3 and try 5 or 7 if noise remains. Larger windows are smoother but slower, and thin vessels fade once the window is wider than they are. If slices are much further apart than pixels, keep Z at 1 or 3. |
| Sigma | 10 | The size of the noise, in the same unit as the image intensity. This is the setting that matters most. **How to choose:** move the pointer over an area that should be uniform and see how much the value jumps; Sigma is the standard deviation of that, roughly a quarter of the difference between the highest and lowest values. Too small does nothing; too large (when 2 × Sigma approaches the contrast between vessel and background) starts to blur edges. |
| Sequential update | off | When on, voxels that are already filtered influence the next ones. Smoothing is stronger, but the result depends on the scan direction and the outermost voxels are left unfiltered. Normally leave it off; turn it on only to reproduce old results. |
| Version | Standard (corrected) | **Standard** is the corrected version; use it for normal work. **Classic** deliberately keeps the behavior of the 2000 system; choose it only to reproduce numbers from the old thesis. |

**Further reading** [Edge-preserving smoothing](https://en.wikipedia.org/wiki/Edge-preserving_smoothing) · [Bilateral filter](https://en.wikipedia.org/wiki/Bilateral_filter)

**References**

- Lee, J.-S. (1983). Digital image smoothing and the sigma filter. *Computer Vision, Graphics, and Image Processing, 24*(2), 255–269. [https://doi.org/10.1016/0734-189X(83)90047-6](https://doi.org/10.1016/0734-189X%2883%2990047-6)  
  Proposed this algorithm; both the standard and the classic variant follow it.

### Edge strength (Sobel)

Measures **how sharply the intensity changes** at each position: uniform areas are near 0 (dark) and tissue boundaries are high (bright). The result is a new image, not a label.

It uses the **Sobel operator** in 3D: one 3×3×3 Sobel mask for each of X, Y and Z, combined as √(Gx² + Gy² + Gz²). While taking the difference, Sobel also averages the neighbors with weights 1, 2, 1, so it is less sensitive to noise than plain subtraction.

**Other edge methods** (not what this tool does): Prewitt is similar but unweighted; the Laplacian uses the second derivative and is more sensitive to noise; Canny goes on to thin edges to a single line and drops weak ones.

**Reading the result:** the masks are not divided by their weights and voxel spacing is not considered. A clean boundary with an intensity difference of h gives about 16 × h, so values are much larger than in the original. Use them to compare places, not as "change per mm". With a noisy image, run the Sigma filter first. This tool has no settings.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | An image with whole-number intensities (int16 or uint8). Convert images with decimals with "Convert to integer" first. |
| Makes | Image (float32) | Edge strength as an image with decimals (float32), no longer the original intensity. Add "Convert to integer" before tools that take whole numbers only. |

**Further reading** [Sobel operator](https://en.wikipedia.org/wiki/Sobel_operator) · [Canny edge detector](https://en.wikipedia.org/wiki/Canny_edge_detector) · [Image derivative](https://en.wikipedia.org/wiki/Image_derivative)

**References**

- Kanopoulos, N., Vasanthavada, N., & Baker, R. L. (1988). Design of an image edge detection filter using the Sobel operator. *IEEE Journal of Solid-State Circuits, 23*(2), 358–367. [https://doi.org/10.1109/4.996](https://doi.org/10.1109/4.996)  
  Describes the Sobel operator and its weights; here the same weights are extended to three directions.
- Zucker, S. W., & Hummel, R. A. (1981). A three-dimensional edge operator. *IEEE Transactions on Pattern Analysis and Machine Intelligence, PAMI-3*(3), 324–331. [https://doi.org/10.1109/TPAMI.1981.4767105](https://doi.org/10.1109/TPAMI.1981.4767105)  
  The basis for edge operators in 3D. It derives different weights; the Sobel weights are used here.

### Convert to integer

Turns an image into 16-bit whole numbers: **new value = old value × scale + offset**, then rounded. Values outside -32768 to 32767 stop at that limit.

**When to use it:** some tools (threshold, region growing, smoothing, isosurface) accept whole-number images only. If one of them says the image type is wrong, convert it here first. The result of Edge strength (Sobel) has decimals, so it needs this step before a threshold.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (any number format) | An image in any number format, including decimals. |
| Makes | Image (int16) | A 16-bit integer image, value = original × scale + offset. Every tool that takes an image accepts it. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Scale | 1 | The factor to multiply by. Look at the smallest and largest value of the image: for a range of 0 to 1 use 1000, otherwise everything becomes 0 or 1; if the maximum is above 32767 use a factor below 1, for example 0.3 for a maximum of 100000. If the values already fit, keep 1. |
| Offset | 0 | A number added after multiplying, to shift all values. Normally 0. Converting raw CT values to HU often uses -1024, but DICOM import has already done that. |

**Further reading** [Quantization (image processing)](https://en.wikipedia.org/wiki/Quantization_%28image_processing%29)

### Total variation denoising

Looks for a new image that meets two conditions at once: it **stays close to the original**, and the **sum of all its intensity changes (the total variation) is as small as possible**. Noise is made of many small changes and goes; a clear edge is a single change and stays. The model is from Rudin, Osher and Fatemi (1992), solved here with Chambolle's method (2004).

**When to use it:** when target and background are each roughly uniform, such as bone against soft tissue or trabeculae in micro-CT. The result is well suited to a simple threshold.

**Watch out:** with too much weight the image breaks into flat patches (staircasing), and fine vessels fade or vanish. It works in voxels and ignores the slice distance; use “Resample” first if slices are thick.

It needs about 9 times the memory of the image, so crop very large images first.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | A 16-bit or 8-bit whole-number image; connect “Convert to integer” first if it has decimals. |
| Makes | Image (int16) | A 16-bit whole-number image with the same intensity unit and size as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Weight | 20 | How strongly to smooth, in the unit of the image. **How to choose:** start at 0.7 times the noise (use the suggestion for this image). Increase it if noise remains; reduce it if flat patches appear or fine vessels fade. |
| Maximum iterations | 100 | It stops early once almost nothing changes, and 100 is usually enough. With a very large weight, try 200. |

**Further reading** [Total variation denoising](https://en.wikipedia.org/wiki/Total_variation_denoising)

**References**

- Chambolle, A. (2004). An algorithm for total variation minimization and applications. *Journal of Mathematical Imaging and Vision, 20*(1–2), 89–97. [https://doi.org/10.1023/B:JMIV.0000011325.36760.1e](https://doi.org/10.1023/B:JMIV.0000011325.36760.1e)  
  The solver that is used here.
- Rudin, L. I., Osher, S., & Fatemi, E. (1992). Nonlinear total variation based noise removal algorithms. *Physica D: Nonlinear Phenomena, 60*(1–4), 259–268. [https://doi.org/10.1016/0167-2789(92)90242-F](https://doi.org/10.1016/0167-2789%2892%2990242-F)  
  Introduced the total variation model.

### Vessel enhancement (Frangi)

Asks at every point **how much the shape looks like a tube**. After smoothing at several sizes it looks at how strongly the intensity bends in three directions (the eigenvalues of the Hessian matrix): almost no bending along a tube, strong bending in the two directions across it. Plates and blobs are therefore suppressed. Published by Frangi and colleagues in 1998.

**The output is a whole number from 0 to 1000**, standing for 0 to 1 in the paper; larger means more tube-like. It is not an intensity and not HU. Connect it straight to “Threshold” (start between 50 and 200) or to region growing.

**When to use it:** when vessels or airways vary in width and brightness and a threshold alone cannot separate them.

**Watch out:** the response weakens at branch points and ends, so tubes may break there; the edges of bone can respond too, so crop or use “Apply a mask” first. Apparent widths change with the scale, so **do not measure diameters on this result**; measure on a segmentation of the original image.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | A 16-bit or 8-bit whole-number image; connect “Convert to integer” first if it has decimals. |
| Makes | Image (int16) | Whole numbers from 0 to 1000, larger means more tube-like; not an intensity and not HU. Same size as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Target | Brighter than its surroundings | Is the target brighter or darker than what surrounds it? Bone and contrast-filled vessels are bright; airways and nasal passages in CT are dark. |
| Smallest diameter | 2 | The thinnest tube to look for. Stay above 2 voxels, otherwise noise is taken for vessels. Micro-CT is in mm as well: enter 0.05 for 50 µm. |
| Largest diameter | 8 | The thickest tube to look for. Too large takes longer and lets neighboring vessels merge. |
| Number of scales | 4 | How many sizes to try between the two diameters. 4 is enough up to a ratio of 4; use 6 to 8 for wider ranges. |
| Contrast level | 0 | The parameter c, which suppresses noise. 0 is automatic: half of the strongest bending at each scale, as in the paper. Metal or very bright bone makes the automatic value too large and fine vessels weak; mask them first or enter a fixed value. Also use a fixed value when you compare different images. |

**Further reading** [Hessian matrix](https://en.wikipedia.org/wiki/Hessian_matrix) · [Ridge detection](https://en.wikipedia.org/wiki/Ridge_detection)

**References**

- Frangi, A. F., Niessen, W. J., Vincken, K. L., & Viergever, M. A. (1998). Multiscale vessel enhancement filtering. In *Medical Image Computing and Computer-Assisted Intervention—MICCAI’98* (pp. 130–137). Springer. [https://doi.org/10.1007/BFb0056195](https://doi.org/10.1007/BFb0056195)  
  Introduced the algorithm; α and β are 0.5 as in the paper.
- Lindeberg, T. (1998). Feature detection with automatic scale selection. *International Journal of Computer Vision, 30*(2), 79–116. [https://doi.org/10.1023/A:1008045108935](https://doi.org/10.1023/A:1008045108935)  
  The basis for comparing sizes with scale normalization.

## Segmentation

### Automatic threshold

Derives the threshold from the histogram of the whole image. **Nobody has to pick a number, so it is reproducible**, which helps with many cases.

- **Otsu**: the cut-off that makes both groups as compact as possible. Most reliable if target and background are not too different in size.
- **Otsu, three groups**: dark, middle and bright at once. In CT roughly air, soft tissue and bone.
- **Minimum cross-entropy (Li)**: usually more generous than Otsu when the target is only a small part.
- **Triangle**: for a histogram with one large peak and the target in the tail, such as contrast-filled vessels in a large background.

The “threshold” table lists the range that was chosen; **report it in the methods section of your paper**. If it is far from what you expect, the assumption does not suit the image; cropping away the table and the air around the body often helps.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | A 16-bit or 8-bit whole-number image; connect “Convert to integer” first if it has decimals. |
| Makes | Label (uint8) | A label: 0 is background, 1 is the target; same size as the input. |
| Makes | Table | The lower and upper intensity that were used (inclusive) and the percentage selected. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Method | Otsu (two groups) | Try Otsu first. Use three groups for CT with air, soft tissue and bone. Try Li or triangle if the target is small. |
| Which group | Bright | Bright for bone or contrast-filled vessels, dark for airways. Middle works only with three groups and is roughly soft tissue in CT. |

**Further reading** [Otsu's method](https://en.wikipedia.org/wiki/Otsu%27s_method) · [Thresholding (image processing)](https://en.wikipedia.org/wiki/Thresholding_%28image_processing%29)

**References**

- Otsu, N. (1979). A threshold selection method from gray-level histograms. *IEEE Transactions on Systems, Man, and Cybernetics, 9*(1), 62–66. [https://doi.org/10.1109/TSMC.1979.4310076](https://doi.org/10.1109/TSMC.1979.4310076)  
  The source of Otsu's method and its extension to three groups.
- Li, C. H., & Tam, P. K. S. (1998). An iterative algorithm for minimum cross entropy thresholding. *Pattern Recognition Letters, 19*(8), 771–776. [https://doi.org/10.1016/S0167-8655(98)00057-9](https://doi.org/10.1016/S0167-8655%2898%2900057-9)  
  The iterative solution for minimum cross-entropy.
- Zack, G. W., Rogers, W. E., & Latt, S. A. (1977). Automatic measurement of sister chromatid exchange frequency. *Journal of Histochemistry & Cytochemistry, 25*(7), 741–753. [https://doi.org/10.1177/25.7.70454](https://doi.org/10.1177/25.7.70454)  
  The source of the triangle method.
- Sezgin, M., & Sankur, B. (2004). Survey over image thresholding techniques and quantitative performance evaluation. *Journal of Electronic Imaging, 13*(1), 146–165. [https://doi.org/10.1117/1.1631315](https://doi.org/10.1117/1.1631315)  
  A comparison of automatic threshold methods.

### Combine labels

Combines two labels voxel by voxel:

- **Union**: in either, for example left and right lung as one.
- **Intersection**: in both, for example only vessels inside the lung.
- **A minus B**: in A but not in B, for example bone without the teeth.
- **Differences**: in exactly one of them, to see where two results disagree.

Both labels must come from the same image; if the spacing differs, use “Match to image grid” first.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | Label A: 0 is background, everything else is the target. |
| Takes | Label | Label B; same size and position as A. |
| Makes | Label (uint8) | A label: 0 is background, 1 is the target; same size as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Operation | Intersection (A and B) | Use the intersection to look only inside an area, A minus B to exclude one. |

**Further reading** [Boolean algebra](https://en.wikipedia.org/wiki/Boolean_algebra)

**References**

- Haralick, R. M., Sternberg, S. R., & Zhuang, X. (1987). Image analysis using mathematical morphology. *IEEE Transactions on Pattern Analysis and Machine Intelligence, PAMI-9*(4), 532–550. [https://doi.org/10.1109/TPAMI.1987.4767941](https://doi.org/10.1109/TPAMI.1987.4767941)  
  The basis for treating image shapes with set operations (union, intersection, difference).

### Connected components

After segmentation, a label often holds one main object and many small bits. This tool finds **every piece that is not connected to the others** and gives each a number and color. It can also drop small pieces or keep only the largest ones.

**When to use it:** to clean up specks after a threshold, or to keep the main vessel tree and leave out nearby bone.

**Note:** two structures joined by even a single voxel count as one piece. Raise the threshold or cut them apart with manual editing. Existing label numbers are merged first and then numbered again.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | A label: 0 is background; every other number counts as the object. |
| Makes | Label (int32) | Each region has its own number (1, 2, 3…), 0 is background; same size as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Connectivity | 26 | Decides when two voxels count as touching: 6 means they share a face, 18 adds shared edges, and 26 also accepts voxels that meet only at a corner. Use 26 for thin vessels so that slanting ones do not fall apart; use 6 to separate objects that only touch at a corner. |
| Minimum size | 1 | Pieces with fewer voxels than this are removed. 1 keeps everything. To clean up specks start at 50 to 200, and lower it if small vessels you need disappear. |
| Keep largest | 0 | Keeps only this many of the largest pieces. Use 1 for just the main vessel tree, 2 for a left and right pair. 0 means no limit. |

**Further reading** [Connected-component labeling](https://en.wikipedia.org/wiki/Connected-component_labeling) · [Pixel connectivity](https://en.wikipedia.org/wiki/Pixel_connectivity)

**References**

- Rosenfeld, A., & Pfaltz, J. L. (1966). Sequential operations in digital picture processing. *Journal of the ACM, 13*(4), 471–494. [https://doi.org/10.1145/321356.321357](https://doi.org/10.1145/321356.321357)  
  Introduced labeling connected regions in two scans.
- Wu, K., Otoo, E., & Suzuki, K. (2009). Optimizing two-pass connected-component labeling algorithms. *Pattern Analysis and Applications, 12*(2), 117–135. [https://doi.org/10.1007/s10044-008-0109-y](https://doi.org/10.1007/s10044-008-0109-y)  
  Speeds up the two scans with union-find; the same kind of approach is used here.

### Fill cavities

Fills **holes that are completely enclosed** by the object. It finds the parts of the background that do not reach the edge of the image and turns them into object.

**When to use it:** always check this before thinning. A small hole inside a vessel makes the centerline wrap around it as a shell or loop; once it is filled you get one clean line.

**What it does not fill:** a hole with any opening to the outside is not enclosed, and neither is the inside of a tube that is open at its ends. All label numbers become one.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | A label: 0 is background; every other number counts as the object. |
| Makes | Label (uint8) | 0 is background, 1 is the object; same size as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Background connectivity | 6 | Decides whether a hole leads outside. With 6 only shared faces count as an opening, so more holes are treated as closed and filled; this is the usual choice. With 26 even a diagonal gap counts as an opening, so only clearly closed holes are filled. |

**Further reading** [Flood fill](https://en.wikipedia.org/wiki/Flood_fill) · [Pixel connectivity](https://en.wikipedia.org/wiki/Pixel_connectivity)

**References**

- Kong, T. Y., & Rosenfeld, A. (1989). Digital topology: Introduction and survey. *Computer Vision, Graphics, and Image Processing, 48*(3), 357–393. [https://doi.org/10.1016/0734-189X(89)90147-3](https://doi.org/10.1016/0734-189X%2889%2990147-3)  
  Defines 3D cavities and 6/26-connectivity; background regions that do not touch the image border are treated as cavities here.
- Vincent, L. (1993). Morphological grayscale reconstruction in image analysis: Applications and efficient algorithms. *IEEE Transactions on Image Processing, 2*(2), 176–201. [https://doi.org/10.1109/83.217222](https://doi.org/10.1109/83.217222)  
  The usual morphological way of filling holes; for binary images it gives the same result by a different computation.

### Local threshold (Niblack)

With one threshold for the whole image, an uneven background means too much on one side and too little on the other. A local threshold **compares every voxel with its own surroundings**: it is selected if it is brighter than “mean + k × standard deviation” in the window (the other way round for dark targets). Proposed by Niblack, and one of the standard local methods in comparative studies.

**When to use it:** trabeculae in micro-CT, and images with beam hardening or a gradual change of brightness.

**Watch out:** in uniform areas without any target it still picks up some noise, so set a minimum local contrast. Solid targets larger than the window become hollow; enlarge the window or use “Fill cavities”.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | A 16-bit or 8-bit whole-number image; connect “Convert to integer” first if it has decimals. |
| Makes | Label (uint8) | A label: 0 is background, 1 is the target; same size as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Target | Brighter than its surroundings | Is the target brighter or darker than what surrounds it? Bone and contrast-filled vessels are bright; airways and nasal passages in CT are dark. |
| X window | 31 | How many voxels to look at along X; must be odd. It has to be wider than the target, at least twice its width. |
| Y window | 31 | How many voxels to look at along Y; must be odd. It has to be wider than the target, at least twice its width. |
| Z window | 5 | How many voxels to look at along Z; must be odd. It has to be wider than the target, at least twice its width. Use 1 or 3 if slices are thick. |
| k | 0.2 | How many standard deviations the threshold is from the mean. Larger selects less; 0.2 is a common start, try 0.5 to 1 in noisy images. |
| Minimum local contrast | 50 | If the standard deviation in the window is below this, there is no target. **How to choose:** twice the noise (use the suggestion for this image); 0 turns the check off. |

**Further reading** [Thresholding (image processing)](https://en.wikipedia.org/wiki/Thresholding_%28image_processing%29)

**References**

- Sezgin, M., & Sankur, B. (2004). Survey over image thresholding techniques and quantitative performance evaluation. *Journal of Electronic Imaging, 13*(1), 146–165. [https://doi.org/10.1117/1.1631315](https://doi.org/10.1117/1.1631315)  
  Gives Niblack's formula and compares its performance; the original source is a book from 1986 without a DOI.

### Match to image grid

Uses the real position of both in space to bring a label to the size, spacing and orientation of the reference image. Every voxel takes the number of the nearest label voxel, so **no numbers appear that did not exist**; outside the original label it is 0.

**When to use it:** when a model or workflow segmented a resampled image and the result must return to the original image for measurement or comparison.

**Watch out:** it only changes the grid; it **does not register** the images. Both must already share the same coordinates, such as the same scan. Going from a coarse to a fine spacing leaves stair-stepped edges.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | The label to convert; its numbers are kept. |
| Takes | Image (int16, uint8, float32) | The reference image: only its size, spacing, position and orientation are used, not its intensities. |
| Makes | Label | The same numbers as the input; size, spacing and position of the reference image. |

**Further reading** [Nearest-neighbor interpolation](https://en.wikipedia.org/wiki/Nearest-neighbor_interpolation)

**References**

- Lehmann, T. M., Gönner, C., & Spitzer, K. (1999). Survey: Interpolation methods in medical image processing. *IEEE Transactions on Medical Imaging, 18*(11), 1049–1075. [https://doi.org/10.1109/42.816070](https://doi.org/10.1109/42.816070)  
  Describes and compares nearest-neighbor and other interpolation.

### Label morphology

Trims a label with a ball of the given radius. The radius is in **mm**, so it is correct whatever the slice thickness:

- **Grow (dilation)**: adds a layer, for example for a region 5 mm larger than an organ.
- **Shrink (erosion)**: removes a layer, for example to avoid the partial volume at the rim.
- **Cut bridges (opening)**: shrink, then grow; removes spurs and links thinner than the ball.
- **Close gaps (closing)**: grow, then shrink; fills gaps and small holes narrower than the ball.

These are the most common clean-up steps after a deep learning segmentation.

**Watch out:** cutting bridges deletes whole vessels thinner than the ball, and closing gaps can glue two neighboring vessels together. Use the smallest radius that solves the problem. The border of the image does not count as a boundary of the target.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | A label: 0 is background, everything else counts as the target, whatever its number. |
| Makes | Label (uint8) | A label: 0 is background, 1 is the target; same size as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Operation | Cut bridges (opening) | If two things stick together, cut bridges; if the surface has gaps or small holes, close them. |
| Radius | 1 | The radius of the ball. Less than one voxel does nothing. Start with the real size of 1 to 2 voxels. |

**Further reading** [Mathematical morphology](https://en.wikipedia.org/wiki/Mathematical_morphology)

**References**

- Haralick, R. M., Sternberg, S. R., & Zhuang, X. (1987). Image analysis using mathematical morphology. *IEEE Transactions on Pattern Analysis and Machine Intelligence, PAMI-9*(4), 532–550. [https://doi.org/10.1109/TPAMI.1987.4767941](https://doi.org/10.1109/TPAMI.1987.4767941)  
  Definitions and properties of the four operations.
- Felzenszwalb, P. F., & Huttenlocher, D. P. (2012). Distance transforms of sampled functions. *Theory of Computing, 8*(1), 415–428. [https://doi.org/10.4086/toc.2012.v008a019](https://doi.org/10.4086/toc.2012.v008a019)  
  The exact distances used to apply the ball.

### Region growing

First finds bright voxels that are **almost certainly the target** (seeds), then spreads from them to darker voxels that are still connected. Unlike a threshold, voxels of the same intensity are selected only if they connect to a seed, so there is much less background noise.

**The rules:** voxels inside the seed range are seeds. Voxels inside the growth range belong to the same region as a neighbor when both are seeds or when they differ by no more than the neighbor tolerance. Regions with too few seeds or voxels are removed at the end.

**The four intensities must be in this order:** growth lower ≤ seed lower ≤ seed upper ≤ growth upper.

**Suggested steps:** look at the intensity in the center of the vessel and in the background. Set seed lower to the brightest part of the vessel and growth lower half-way between vessel and background, then adjust the tolerance. If it leaks into bone or nearby tissue, raise growth lower or reduce the tolerance; if vessels break up, do the opposite. The defaults are meant for images from 0 to 255; set new values for CT.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | An image with whole-number intensities (int16 or uint8). Convert images with decimals with "Convert to integer" first. |
| Makes | Label | 0 is background, 1 is the object. With "Number regions separately" on, each region has its own number (1, 2, 3…). |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Seed lower | 200 | The least intensity that counts as certainly the target. Use the value of the brightest part of the vessel and rather a little high: a few seeds per vessel are enough. Too low and it starts growing from noise. |
| Seed upper | 255 | The highest intensity for seeds. Normally the maximum of the image. If bone or metal is brighter than the vessels, set it between the two so that growth does not start in bone. |
| Growth lower | 140 | How dark growth may go, which sets how thick the result is. Use the value half-way between vessel and background; lower makes it thicker and may leak, higher makes it thinner and may break. |
| Growth upper | 255 | How bright growth may go; it cannot be below seed upper. Normally the maximum of the image; lower it together with seed upper to keep bone out. |
| Neighbor tolerance | 10 | How much two neighboring voxels may differ and still connect (not checked when both are seeds). Noisy images need more; start at 2 to 3 times the standard deviation of the noise. Too small leaves gaps in vessels; too large leaves only the growth range in effect. For thick slices the tolerance along Z is widened automatically. |
| Connectivity | 26 | 6 counts only neighbors that share a face; 26 also accepts those that meet at a corner. For thin vessels 26 breaks less often; switch to 6 if it leaks into nearby tissue. |
| Minimum seeds | 5 | A region is kept only if it has at least this many seeds. The default 5 rejects regions that started from single noisy voxels. Raise it to 20 or more with many specks; lower it to 1 if very thin vessels disappear. |
| Minimum size | 100 | Regions with fewer voxels than this are removed. 100 suits most cases; use 1000 or more to keep only the main vessel tree. |
| Number regions separately | off | When on, every separate region gets its own number and color, which makes it easier to pick one. When off, all are one label. For thinning afterwards, either is fine. |
| Version | Standard (corrected) | **Standard** is the corrected version; use it for normal work. **Classic** deliberately keeps the behavior of the 2000 system; choose it only to reproduce numbers from the old thesis. |

**Further reading** [Region growing](https://en.wikipedia.org/wiki/Region_growing) · [Flood fill](https://en.wikipedia.org/wiki/Flood_fill) · [Image segmentation](https://en.wikipedia.org/wiki/Image_segmentation)

**References**

- Wan, S.-Y., & Higgins, W. E. (2003). Symmetric region growing. *IEEE Transactions on Image Processing, 12*(9), 1007–1015. [https://doi.org/10.1109/TIP.2003.815258](https://doi.org/10.1109/TIP.2003.815258)  
  Symmetric region growing: the result does not depend on the starting point or scan order. The standard variant uses its symmetry condition.
- Adams, R., & Bischof, L. (1994). Seeded region growing. *IEEE Transactions on Pattern Analysis and Machine Intelligence, 16*(6), 641–647. [https://doi.org/10.1109/34.295913](https://doi.org/10.1109/34.295913)  
  The general idea of growing from seeds. It grows in order of similarity, which differs from the rule used here.

### Remove border regions

Removes regions that **touch the edge of the image** and keeps only objects lying completely inside it.

**When to use it:** to drop structures cut off by the image border, the scanner table or an image frame, or to count only complete cells or particles.

**Note:** vessel trees usually run to the edge of the image, so this tool would remove the whole tree. All label numbers become one.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | A label: 0 is background; every other number counts as the object. |
| Makes | Label (uint8) | 0 is background, 1 is the object; same size as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Connectivity | 26 | Decides when two voxels count as touching: 6 means they share a face, 18 adds shared edges, and 26 also accepts voxels that meet only at a corner. With 26, anything that touches a border object even at a corner is removed too; use 6 to keep those. |

**Further reading** [Connected-component labeling](https://en.wikipedia.org/wiki/Connected-component_labeling) · [Pixel connectivity](https://en.wikipedia.org/wiki/Pixel_connectivity)

**References**

- Vincent, L. (1993). Morphological grayscale reconstruction in image analysis: Applications and efficient algorithms. *IEEE Transactions on Image Processing, 2*(2), 176–201. [https://doi.org/10.1109/83.217222](https://doi.org/10.1109/83.217222)  
  The morphological way of removing objects that touch the border; here the same result comes from labeling connected regions.
- Kong, T. Y., & Rosenfeld, A. (1989). Digital topology: Introduction and survey. *Computer Vision, Graphics, and Image Processing, 48*(3), 357–393. [https://doi.org/10.1016/0734-189X(89)90147-3](https://doi.org/10.1016/0734-189X%2889%2990147-3)  
  Defines connectivity (6 or 26).

### Threshold

The simplest segmentation: voxels with an intensity **between lower and upper** become 1 and all others 0 (the limits themselves are included). Each voxel is judged by its own intensity only, not its position, so noise and other tissue of the same brightness are selected too.

**How to choose:** turn on Live preview and move the lower limit slowly until the green just covers the target. You can also press "Use the current window" beside the lower limit to start from the contrast at which you see it best.

**Afterwards:** remove specks with Connected components. If other tissue is selected whatever you do, use Region growing instead.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | An image with whole-number intensities (int16 or uint8). Convert images with decimals with "Convert to integer" first. |
| Makes | Label (uint8) | 0 is background, 1 is the object; same size as the input. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Lower | 200 | The darkest value that still counts as target; this setting matters most. Point at the target and the background beside it and start half-way. Raise it if too much noise is selected, lower it if the target becomes thin or broken. For bone in CT start at 200 to 300 HU. |
| Upper | 32767 | The brightest value that still counts as target. If the target is the brightest thing in the image, keep the maximum. Lower it only to exclude something brighter, such as bone or metal beside a vessel. |

**Further reading** [Thresholding (image processing)](https://en.wikipedia.org/wiki/Thresholding_%28image_processing%29) · [Otsu's method](https://en.wikipedia.org/wiki/Otsu's_method) · [Image segmentation](https://en.wikipedia.org/wiki/Image_segmentation)

**References**

- Sezgin, M., & Sankur, B. (2004). Survey over image thresholding techniques and quantitative performance evaluation. *Journal of Electronic Imaging, 13*(1), 146–165. [https://doi.org/10.1117/1.1631315](https://doi.org/10.1117/1.1631315)  
  Compares and evaluates ways of thresholding.
- Otsu, N. (1979). A threshold selection method from gray-level histograms. *IEEE Transactions on Systems, Man, and Cybernetics, 9*(1), 62–66. [https://doi.org/10.1109/TSMC.1979.4310076](https://doi.org/10.1109/TSMC.1979.4310076)  
  The bright/dark split suggested for your image is computed with this method.

## Skeleton and topology

### Prune branches

Cleans up a centerline: it removes end branches that are too short, then whole trees that are too small.

During thinning, any small bump on the surface can grow a short spur. Spurs are not real vessels, but they raise the number of branches and cut one vessel into several pieces. This tool removes the shortest ends first and joins the two remaining pieces into one branch, until no end is too short. Short branches in the middle of the tree are never removed.

**Note:** a tree is removed if it falls short of either the minimum number of branches or the minimum length. **If the result is empty, first set the minimum branches per tree to 1.**

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Centerline | A centerline from "Build branch tree". |
| Makes | Centerline | The centerline without spurs; it can be empty if everything is too short. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Shortest branch | 20 | End branches with fewer voxels than this are removed. A spur is usually no longer than the radius of the vessel, so use the radius of the thickest vessel in voxels plus a little. The default 20 is on the large side; for thin vessels or small images try 5 to 10 first. 0 removes no branches. |
| Minimum branches per tree | 10 | A tree is kept only if it has at least this many branches. Set 1 to keep single vessels without a fork; use 10 or more to keep only large trees. |
| Minimum tree length | 30 | A tree is kept only if its centerline has at least this many voxels, which removes fragments caused by specks. 30 suits most cases; 0 means no limit. |

**Further reading** [Pruning (morphology)](https://en.wikipedia.org/wiki/Pruning_%28morphology%29) · [Tree (graph theory)](https://en.wikipedia.org/wiki/Tree_%28graph_theory%29)

**References**

- Saha, P. K., Borgefors, G., & Sanniti di Baja, G. (2016). A survey on skeletonization algorithms and their applications. *Pattern Recognition Letters, 76*, 3–12. [https://doi.org/10.1016/j.patrec.2015.04.006](https://doi.org/10.1016/j.patrec.2015.04.006)  
  Explains why thinning grows spurs and reviews pruning methods. The simplest one is used here: trimming end branches by length.
- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  Pruning before measuring in the analysis of vascular trees.

### Prune by generation

Each fork in a vessel tree adds one generation: the root is generation 0, its branches are generation 1, theirs are generation 2, and so on. This tool keeps only the first generations, to compare the main vessels of different samples or to drop tiny end vessels that the image resolution cannot support.

**Check the root first.** Generations count from the root, so a wrong root makes all of them wrong; use Set root before this. Spurs also add generations, so Prune branches first.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Centerline | A centerline whose root has been set; generations count from the root. |
| Makes | Centerline | The centerline with only the first generations of branches. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Generation | 3 | How many generations to keep. With merging on, this generation stays: 3 keeps generations 0 to 3. With merging off, it is removed: 3 keeps only 0 to 2. Start at 3 and adjust while looking at the 3D view. |
| Merge remaining branches | on | Whether to join two pieces into one branch when a removed branch leaves a fork with only one way on. When on, branches are longer and their length and diameter more meaningful, so it is normally on. When off, branches are simply cut away and the original pieces remain. |

**Further reading** [Tree (graph theory)](https://en.wikipedia.org/wiki/Tree_%28graph_theory%29) · [Strahler number](https://en.wikipedia.org/wiki/Strahler_number)

**References**

- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  Analyzes the vascular tree by generation; generations are numbered from the root outwards here.
- Horsfield, K., & Cumming, G. (1968). Morphology of the bronchial tree in man. *Journal of Applied Physiology, 24*(3), 373–383. [https://doi.org/10.1152/jappl.1968.24.3.373](https://doi.org/10.1152/jappl.1968.24.3.373)  
  A different numbering: orders counted from the ends towards the root. Check which one a paper uses before comparing.

### Set root

A vessel tree needs a starting point before you can say which branch is the trunk, which are its branches, and which generation each belongs to. This tool makes the end you choose the root and re-orders the tree from there. The shape of the centerline does not change.

**How to use it:** press \`C\` for the crosshair, move it to where the vessel enters (for example the aortic end), press "Use the crosshair position" and run. It takes **the end closest to that point**, so you need not hit it exactly. Only the tree with that end changes.

Generation, distance to the root and the angle to the parent all depend on the root, so do this before measuring.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Centerline | A centerline from "Build branch tree". |
| Takes (optional) | Label | The label the centerline came from; needed only for choosing the root automatically. |
| Makes | Centerline | The same centerline, with directions and generations rearranged from the chosen root. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Method | Nearest end | **Nearest end**: you point to it with the crosshair; the most reliable choice. **Automatic**: takes the end with the most label around it (the thickest) and needs a label as input; good for trees with a clearly thickest trunk, but check the result in 3D. |
| X | 0 | Position of the point along X, as a voxel index counted from 0. You need not type it: "Use the crosshair position" above fills it in. Not used with Automatic. |
| Y | 0 | Position of the point along Y, as a voxel index counted from 0. You need not type it: "Use the crosshair position" above fills it in. Not used with Automatic. |
| Z | 0 | Position of the point along Z, as a voxel index counted from 0. You need not type it: "Use the crosshair position" above fills it in. Not used with Automatic. |

**Further reading** [Tree (graph theory)](https://en.wikipedia.org/wiki/Tree_%28graph_theory%29)

**References**

- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  Orients the vascular tree and assigns generations starting from the root.

### Build branch tree

Thinning gives only a set of voxels lying in lines; the computer does not yet know which belong to the same vessel. This tool walks along the lines, finds **ends** and **forks**, groups the voxels between them into branches, and records which branch follows which. The result is called a centerline and can be pruned, given a root and measured.

**The input must be the result of Thinning**, not a segmentation label.

**Note:** a vessel tree cannot contain loops. A loop is cut open somewhere, and a single isolated voxel does not become a tree. Loops usually come from holes in the label, so run Fill cavities first.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | Must be the result of "Thinning". An ordinary label can be connected, but the result would be meaningless. |
| Makes | Centerline | A centerline: the path of every branch and which branch it comes from. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Version | Standard (corrected) | **Standard** is the corrected version; use it for normal work. **Classic** deliberately keeps the behavior of the 2000 system; choose it only to reproduce numbers from the old thesis. |

**Further reading** [Topological skeleton](https://en.wikipedia.org/wiki/Topological_skeleton) · [Tree (graph theory)](https://en.wikipedia.org/wiki/Tree_%28graph_theory%29)

**References**

- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  The procedure for building a vascular tree from a thinned image and analysing its branches.
- Wan, S.-Y., Kiraly, A. P., Ritman, E. L., & Higgins, W. E. (2000). Extraction of the hepatic vasculature in rats using 3-D micro-CT images. *IEEE Transactions on Medical Imaging, 19*(9), 964–971. [https://doi.org/10.1109/42.887843](https://doi.org/10.1109/42.887843)  
  The same procedure applied to micro-CT of rat liver vessels.

### Thinning

Peels the object layer by layer until only a **line one voxel wide** remains: the centerline of the vessel. Before removing a voxel it checks whether the object would break, gain a hole or lose a loop. If so, the voxel stays, so forks and connections remain the same as before (the topology is preserved).

It uses the 3D method of Saha and colleagues, which first makes a surface skeleton and then a line skeleton.

**Before:** run Fill cavities and remove specks, otherwise the line wraps around holes or breaks into fragments. The smoother the label surface, the fewer the spurs.
**After:** use Build branch tree to turn the lines into branches.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | A label: 0 is background; every other number counts as the object. |
| Makes | Label (uint8) | Lines one voxel wide: 0 is background, 1 is the line. Stored as a label; connect it to "Build branch tree" next. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Spur length | 5 | Spurs shorter than this many voxels are removed at the end. 5 suits thin vessels; use about 10 for thick vessels or a rough surface. Too large removes real short branches. 0 removes none; you can still use Prune branches later. |
| Version | Standard (corrected) | **Standard** is the corrected version; use it for normal work. **Classic** deliberately keeps the behavior of the 2000 system; choose it only to reproduce numbers from the old thesis. |

**Further reading** [Thinning (morphology)](https://en.wikipedia.org/wiki/Thinning_%28morphology%29) · [Topological skeleton](https://en.wikipedia.org/wiki/Topological_skeleton) · [Digital topology](https://en.wikipedia.org/wiki/Digital_topology)

**References**

- Saha, P. K., Chaudhuri, B. B., & Dutta Majumder, D. (1997). A new shape preserving parallel thinning algorithm for 3D digital images. *Pattern Recognition, 30*(12), 1939–1955. [https://doi.org/10.1016/S0031-3203(97)00016-2](https://doi.org/10.1016/S0031-3203%2897%2900016-2)  
  Proposed this algorithm: first a surface skeleton, then a curve skeleton.
- Saha, P. K., & Chaudhuri, B. B. (1994). Detection of 3-D simple points for topology preserving transformations with application to thinning. *IEEE Transactions on Pattern Analysis and Machine Intelligence, 16*(10), 1028–1032. [https://doi.org/10.1109/34.329007](https://doi.org/10.1109/34.329007)  
  How to decide whether removing a voxel changes the topology (simple points).
- Kong, T. Y., & Rosenfeld, A. (1989). Digital topology: Introduction and survey. *Computer Vision, Graphics, and Image Processing, 48*(3), 357–393. [https://doi.org/10.1016/0734-189X(89)90147-3](https://doi.org/10.1016/0734-189X%2889%2990147-3)  
  Basic definitions of 3D topology and connectivity.

## Surfaces

### Isosurface

Joins every position where the **intensity equals a chosen value** into a surface, like a contour line on a map but in 3D. Brighter voxels end up inside, darker ones outside.

It uses marching tetrahedra: each small cube of voxels is split into tetrahedra, and triangles are placed where the surface passes through them. The result is closed, including where it meets the edge of the image.

**When to use it:** for a quick look at a structure with clear contrast, without segmenting first. To leave out noise or keep one object, segment first and then use Make surface.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8) | An image with whole-number intensities (int16 or uint8). Convert images with decimals with "Convert to integer" first. |
| Makes | Surface | A closed triangle mesh in mm. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Intensity | 200 | The intensity where the surface should lie. **How to choose:** point at the inside of the structure and at the background next to it, and take the value half-way; for a vessel of 300 on a background of 60, use 180. Too low includes noise; too high makes the structure thin or broken. For bone in CT, start at 200 to 300 HU. |
| Smoothing | 5 | How many times to smooth the surface, which removes the staircase left by voxels. It uses Taubin's method, pairing one shrinking step with one growing step, so tubes do not get noticeably thinner; use an even number or at least 5. 0 means no smoothing, and 5 to 20 suits most cases. Very high values round off small branches and sharp corners. For volumes and diameters rely on the label, not on a smoothed surface. |

**Further reading** [Isosurface](https://en.wikipedia.org/wiki/Isosurface) · [Marching tetrahedra](https://en.wikipedia.org/wiki/Marching_tetrahedra) · [Marching cubes](https://en.wikipedia.org/wiki/Marching_cubes) · [Laplacian smoothing](https://en.wikipedia.org/wiki/Laplacian_smoothing)

**References**

- Lorensen, W. E., & Cline, H. E. (1987). Marching cubes: A high resolution 3D surface construction algorithm. In *Proceedings of the 14th Annual Conference on Computer Graphics and Interactive Techniques* (pp. 163–169). ACM. [https://doi.org/10.1145/37401.37422](https://doi.org/10.1145/37401.37422)  
  The basic idea of extracting an isosurface cube by cube.
- Payne, B. A., & Toga, A. W. (1990). Surface mapping brain function on 3D models. *IEEE Computer Graphics and Applications, 10*(5), 33–41. [https://doi.org/10.1109/38.59034](https://doi.org/10.1109/38.59034)  
  Splitting each cube into tetrahedra, as done here, so the surface has no holes.
- Taubin, G. (1995). A signal processing approach to fair surface design. In *Proceedings of the 22nd Annual Conference on Computer Graphics and Interactive Techniques* (pp. 351–358). ACM. [https://doi.org/10.1145/218380.218473](https://doi.org/10.1145/218380.218473)  
  The method behind the smoothing setting: alternate shrinking and expanding, so the object does not lose size.

### Make surface

Turns a label from segmentation into a 3D surface (a triangle mesh) that you can view in 3D.

Every voxel that is not 0 counts as inside, and the surface runs along the border with the background, using the same marching tetrahedra method as Isosurface. Several label numbers become one surface; to separate them, first keep only the part you need with Connected components.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | A label: 0 is background; every other number counts as the object. |
| Makes | Surface | A closed triangle mesh in mm. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Smoothing | 10 | How many times to smooth the surface, which removes the staircase left by voxels. It uses Taubin's method, pairing one shrinking step with one growing step, so tubes do not get noticeably thinner; use an even number or at least 5. 0 means no smoothing, and 5 to 20 suits most cases. Very high values round off small branches and sharp corners. For volumes and diameters rely on the label, not on a smoothed surface. |

**Further reading** [Marching tetrahedra](https://en.wikipedia.org/wiki/Marching_tetrahedra) · [Marching cubes](https://en.wikipedia.org/wiki/Marching_cubes) · [Laplacian smoothing](https://en.wikipedia.org/wiki/Laplacian_smoothing)

**References**

- Lorensen, W. E., & Cline, H. E. (1987). Marching cubes: A high resolution 3D surface construction algorithm. In *Proceedings of the 14th Annual Conference on Computer Graphics and Interactive Techniques* (pp. 163–169). ACM. [https://doi.org/10.1145/37401.37422](https://doi.org/10.1145/37401.37422)  
  The basic idea of extracting an isosurface cube by cube.
- Payne, B. A., & Toga, A. W. (1990). Surface mapping brain function on 3D models. *IEEE Computer Graphics and Applications, 10*(5), 33–41. [https://doi.org/10.1109/38.59034](https://doi.org/10.1109/38.59034)  
  Splitting each cube into tetrahedra, as done here, so the surface has no holes.
- Taubin, G. (1995). A signal processing approach to fair surface design. In *Proceedings of the 22nd Annual Conference on Computer Graphics and Interactive Techniques* (pp. 351–358). ACM. [https://doi.org/10.1145/218380.218473](https://doi.org/10.1145/218380.218473)  
  The method behind the smoothing setting: alternate shrinking and expanding, so the object does not lose size.

## Measurements

### Tubular agreement (clDice)

Adds to “Compare labels” and is meant for **long, thin targets such as vessels and airways**; these numbers are often reported in deep learning papers. **A is the reference, B the result to check.**

- **clDice**: do the centerlines lie inside each other? Dice is dominated by thick vessels; clDice reacts much more to thin vessels that are broken or missing.
- **Centerline precision and sensitivity**: low precision means branches that do not exist, low sensitivity means missed branches.
- **Surface Dice**: the share of both surfaces that lie within the tolerance of each other. Here it counts surface voxels and is not weighted by area.
- **Largest surface distance (Hausdorff)**: how far off the worst point is. One stray voxel makes it large, so read it with HD95.
- **MCC**: weighs all four kinds of right and wrong and stays fair for small targets; 1 is best, 0 is guessing.
- **Difference in pieces, tunnels and cavities (B − A)**: positive means more breaks, merges or holes; 0 is best.

Without a reference you can compare two methods, but that shows agreement, not correctness.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | The reference: 0 is background, everything else is the target. |
| Takes | Label | The result to check; same size and position as A. |
| Makes | Table | One row of numbers; distances in mm, shares from 0 to 1. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Tolerance | 1 | For surface Dice: how far apart still counts as a match. Set it to an acceptable error, such as the usual difference between two people drawing by hand, and at least one voxel. State it in your paper. |

**Further reading** [Hausdorff distance](https://en.wikipedia.org/wiki/Hausdorff_distance) · [Phi coefficient (MCC)](https://en.wikipedia.org/wiki/Phi_coefficient) · [Topological skeleton](https://en.wikipedia.org/wiki/Topological_skeleton)

**References**

- Shit, S., Paetzold, J. C., Sekuboyina, A., Ezhov, I., Unger, A., Zhylka, A., Pluim, J. P. W., Bauer, U., & Menze, B. H. (2021). clDice—A novel topology-preserving loss function for tubular structure segmentation. In *2021 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)* (pp. 16555–16564). IEEE. [https://doi.org/10.1109/CVPR46437.2021.01629](https://doi.org/10.1109/CVPR46437.2021.01629)  
  Introduced clDice; the centerlines here come from this system's thinning.
- Nikolov, S., Blackwell, S., Zverovitch, A., Mendes, R., Livne, M., De Fauw, J., Patel, Y., Meyer, C., Askham, H., Romera-Paredes, B., Kelly, C., Karthikesalingam, A., Chu, C., Carnell, D., Boon, C., D’Souza, D., Moinuddin, S. A., Garie, B., McQuinlan, Y., … Ronneberger, O. (2021). Clinically applicable segmentation of head and neck anatomy for radiotherapy: Deep learning algorithm development and validation study. *Journal of Medical Internet Research, 23*(7), Article e26151. [https://doi.org/10.2196/26151](https://doi.org/10.2196/26151)  
  Introduced surface Dice with a tolerance; the original weights by area.
- Matthews, B. W. (1975). Comparison of the predicted and observed secondary structure of T4 phage lysozyme. *Biochimica et Biophysica Acta (BBA) - Protein Structure, 405*(2), 442–451. [https://doi.org/10.1016/0005-2795(75)90109-9](https://doi.org/10.1016/0005-2795%2875%2990109-9)  
  The source of MCC.
- Taha, A. A., & Hanbury, A. (2015). Metrics for evaluating 3D medical image segmentation: Analysis, selection, and tool. *BMC Medical Imaging, 15*, Article 29. [https://doi.org/10.1186/s12880-015-0068-x](https://doi.org/10.1186/s12880-015-0068-x)  
  Defines and advises on segmentation metrics such as the Hausdorff distance.

### Measure branches

Follows the centerline and measures, for every branch, its length, diameter, cross-section area, surface, volume and the angle to its parent. The result is a table in mm; the real voxel spacing is taken into account.

**How it measures:** at each point of the centerline it places a plane at right angles to the vessel and takes the area of the label connected to the center. The diameter is that of a circle with the same area. Volume and surface add up truncated cones between neighboring sections. An angle of 180° means the branch continues straight on; smaller numbers mean a sharper turn.

**It needs** a centerline and the label it was made from.

**Reading the table:** if "sections" is 0 or very low, the diameter of that branch is not reliable. Sections that reach the image edge or the search radius are skipped instead of being counted cut off.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Centerline | A centerline from "Build branch tree". |
| Takes | Label | The label the centerline came from; size and spacing must match. |
| Makes | Table | One row per branch: length, diameter, area, volume and angle, in mm. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Search radius | 0 | How far from the center to look when measuring a section. 0 is automatic (half the shortest side of the image) and suits most cases. If vessels touch and some diameters come out far too large, enter a little more than the radius of the thickest vessel, for example 7 for a 10 mm vessel; larger sections are then skipped. |
| Direction smoothing | 3 | How many points before and after are used to estimate the direction of the vessel. 3 suits most cases. If the centerline is jittery and diameters jump, use 5 to 8; for short branches or tight bends use 2 to 3, otherwise sections are cut at a slant and diameters come out too large. |

**Further reading** [Cross section (geometry)](https://en.wikipedia.org/wiki/Cross_section_%28geometry%29) · [Tree (graph theory)](https://en.wikipedia.org/wiki/Tree_%28graph_theory%29)

**References**

- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  Measuring a vascular tree branch by branch along its centerline.
- Palágyi, K., Tschirren, J., Hoffman, E. A., & Sonka, M. (2006). Quantitative analysis of pulmonary airway tree structures. *Computers in Biology and Medicine, 36*(9), 974–996. [https://doi.org/10.1016/j.compbiomed.2005.05.004](https://doi.org/10.1016/j.compbiomed.2005.05.004)  
  Measures length, diameter, surface and volume of tree structures with perpendicular cross sections.
- Kassab, G. S., Rider, C. A., Tang, N. J., & Fung, Y. C. (1993). Morphometry of pig coronary arterial trees. *American Journal of Physiology-Heart and Circulatory Physiology, 265*(1), H350–H365. [https://doi.org/10.1152/ajpheart.1993.265.1.H350](https://doi.org/10.1152/ajpheart.1993.265.1.H350)  
  Measured data for coronary trees, useful for judging whether results are plausible.

### Classic report

Writes a cross-section report in **the same format as the 2000 system**, for line-by-line comparison with the old thesis or old files. Units are voxels, not mm, and different spacing along X, Y and Z is ignored.

It divides every branch into short pieces of fixed length, takes a section at right angles in the middle of each piece, and counts the voxels inside the intensity range.

**For normal analysis use Measure branches instead**: it works in mm and measures sections more accurately.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Centerline | A centerline from "Build branch tree". |
| Takes | Label | The label the centerline came from, in whole numbers; values within the intensity range count as vessel. |
| Makes | Table | A text report in the format of the 2000 system, in voxels. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Segment length | 5 | Length of each piece in voxels. To compare with an old file, enter the value used then. Small values give many detailed pieces with less stable directions; large values average more. 5 is the usual value of the old system. |
| Section radius | 20 | How many voxels the section extends from the center. It must be larger than the radius of the thickest vessel but not reach the vessel next to it, because this old method also counts other vessels inside the radius. |
| Lower intensity | 1 | The lowest value counted in the area. For a label, 1 is the label itself, so keep 1. |
| Upper intensity | 1 | The highest value counted in the area. Keep 1 when the label has a single number; if it has several and all should count, enter the largest. |
| Match build | 2000-07 | The old system exists in two builds whose areas differ slightly because of the order of decimal calculations. 2000-07 matches the source code; choose 2000-01 to compare with the older files made for the thesis. If unsure, run both and see which equals your file. |

**Further reading** [Cross section (geometry)](https://en.wikipedia.org/wiki/Cross_section_%28geometry%29)

**References**

- Wan, S.-Y., Ritman, E. L., & Higgins, W. E. (2002). Multi-generational analysis and visualization of the vascular tree in 3D micro-CT images. *Computers in Biology and Medicine, 32*(2), 55–71. [https://doi.org/10.1016/S0010-4825(01)00034-8](https://doi.org/10.1016/S0010-4825%2801%2900034-8)  
  The work behind the segment and cross-section analysis of the 2000 system.

### Compare labels

Compares a segmentation with a **reference**, or the results of two sets of settings. **Choose the reference as A** (for example one you drew by hand) and **the result to check as B**. Each label number gets a row:

- **Dice**: overlap, from 0 (none) to 1 (identical). For large objects, above 0.9 is very close. For thin vessels Dice drops clearly even when the edge is off by one voxel, so read it together with the surface distance.
- **Jaccard**: another overlap measure, always lower than Dice; papers use both.
- **Found (sensitivity)**: how much of the reference was found. If low, parts are missing; widen the threshold range.
- **Correct (precision)**: how much of the result is right. If low, too much was selected; narrow the range or remove specks.
- **Mean surface distance and HD95 (mm)**: how far apart the surfaces are on average, and the distance within which 95% of surface points lie. Below one voxel you have reached the resolution of the image.
- **Volume A, B and difference**: the difference is B minus A; positive means the result is larger than the reference.

Both labels must come from the same image (same size, spacing and position). You need not draw a whole scan: crop a small block, draw that by hand, and run the same steps on the block. This tool has no settings.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | The reference, such as a label drawn by an expert. |
| Takes | Label | The label to check; size and spacing must match the reference. |
| Makes | Table | One row per label number: Dice, HD95 (mm), volume difference and more. |

**Further reading** [Dice-Sørensen coefficient](https://en.wikipedia.org/wiki/Dice-S%C3%B8rensen_coefficient) · [Hausdorff distance](https://en.wikipedia.org/wiki/Hausdorff_distance) · [Jaccard index](https://en.wikipedia.org/wiki/Jaccard_index) · [Precision and recall](https://en.wikipedia.org/wiki/Precision_and_recall)

**References**

- Dice, L. R. (1945). Measures of the amount of ecologic association between species. *Ecology, 26*(3), 297–302. [https://doi.org/10.2307/1932409](https://doi.org/10.2307/1932409)  
  Origin of the Dice coefficient.
- Jaccard, P. (1912). The distribution of the flora in the alpine zone. *New Phytologist, 11*(2), 37–50. [https://doi.org/10.1111/j.1469-8137.1912.tb05611.x](https://doi.org/10.1111/j.1469-8137.1912.tb05611.x)  
  Origin of the Jaccard index.
- Huttenlocher, D. P., Klanderman, G. A., & Rucklidge, W. J. (1993). Comparing images using the Hausdorff distance. *IEEE Transactions on Pattern Analysis and Machine Intelligence, 15*(9), 850–863. [https://doi.org/10.1109/34.232073](https://doi.org/10.1109/34.232073)  
  Compares shapes with the Hausdorff distance. The 95th percentile (HD95) is reported here because it is less affected by a few outliers.
- Taha, A. A., & Hanbury, A. (2015). Metrics for evaluating 3D medical image segmentation: Analysis, selection, and tool. *BMC Medical Imaging, 15*, Article 29. [https://doi.org/10.1186/s12880-015-0068-x](https://doi.org/10.1186/s12880-015-0068-x)  
  Explains what each measure means, its limits, and how to choose.

### Distance map

The **exact straight-line distance** from every voxel to the edge of the label, in mm, with the slice thickness taken into account.

- **Inside**: how far points in the target are from the outside. In the middle of a tube this is about its radius.
- **Outside**: how far points are from the target, for example how close a tumour is to a vessel.
- **Signed**: positive outside and negative inside; a common training target in deep learning.

The distance is to the **center** of the nearest voxel on the other side, so points right at the surface have about one voxel, not 0. The output has decimals; before tools that need whole numbers, use “Convert to integer” (for example with a scale of 100).

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | A label: 0 is background, everything else counts as the target, whatever its number. |
| Makes | Image (float32) | An image with decimals, in mm; the side that is not measured is 0, and in signed mode the inside is negative. Same size as the label. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Which side | Inside | Inside for the size of tubes, outside for the distance to a target, signed as a training target. |

**Further reading** [Distance transform](https://en.wikipedia.org/wiki/Distance_transform)

**References**

- Felzenszwalb, P. F., & Huttenlocher, D. P. (2012). Distance transforms of sampled functions. *Theory of Computing, 8*(1), 415–428. [https://doi.org/10.4086/toc.2012.v008a019](https://doi.org/10.4086/toc.2012.v008a019)  
  The exact distance algorithm that is used.

### Fractal dimension

Covers the target with larger and larger boxes and counts how many are needed. The faster the count falls when boxes double, the higher the dimension: 1 for a line, 2 for a plane, 3 for a solid block, and **in between for a branching vessel tree**. This is called box counting.

The result table gives the dimension and R²; the scale table gives the count for every box size, which you can show as a chart to check that it is a straight line.

**How to read it:** the dimension only means something if R² is above 0.99 and the local dimension is similar at all scales.

**Watch out:** the value depends on resolution, on how generously the target was segmented, and on its size, so **compare only cases with the same scan settings and the same workflow**. To study the branching rather than the width, thin the label first. Report the range of scales in your paper.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | A label: 0 is background, everything else counts as the target, whatever its number. |
| Makes | Table | The dimension, R² and the range of scales in mm. |
| Makes | Table | One row per box size: side length in mm, count and local dimension. |

**Further reading** [Box counting](https://en.wikipedia.org/wiki/Box_counting) · [Fractal dimension](https://en.wikipedia.org/wiki/Fractal_dimension)

**References**

- Liebovitch, L. S., & Toth, T. (1989). A fast algorithm to determine fractal dimensions by box counting. *Physics Letters A, 141*(8–9), 386–390. [https://doi.org/10.1016/0375-9601(89)90854-2](https://doi.org/10.1016/0375-9601%2889%2990854-2)  
  The method of counting with doubling box sizes.

### Image quality

Compares two images of the same area; each number looks at something different:

- **Mean difference, MAE, RMSE**: how much the intensities differ, in the unit of the image. A mean difference away from 0 means the whole image became brighter or darker.
- **PSNR (dB)**: the error relative to the range of intensities; larger is closer. Empty if both are identical.
- **SSIM**: whether local brightness, contrast and structure agree; 1 is identical. Closer to human judgment than PSNR.
- **Correlation**: ignores overall brightness and scale.

**When to use it:**
- With a low-noise reference, to choose a denoising method and its settings, or to evaluate deep learning models for denoising or super-resolution.
- With only the original, to see how much denoising changed: RMSE should be close to the noise; much more means that structure was changed too.

**Watch out:** without a clean reference, being closer to the original does **not** mean better quality, because the original is noisy itself.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Image (int16, uint8, float32) | The reference, such as a low-noise image or the image before processing. At least 11 voxels wide and high. |
| Takes | Image (int16, uint8, float32) | The image to judge; same size, position and unit of intensity as the reference. |
| Makes | Table | One row of numbers; MAE and RMSE are in the unit of the image. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Range of intensities | 0 | The range used for PSNR and SSIM. 0 takes maximum minus minimum of the reference. Use a fixed value to compare cases, for example 2000 for CT. |

**Further reading** [Structural similarity index measure](https://en.wikipedia.org/wiki/Structural_similarity_index_measure) · [Peak signal-to-noise ratio](https://en.wikipedia.org/wiki/Peak_signal-to-noise_ratio)

**References**

- Wang, Z., Bovik, A. C., Sheikh, H. R., & Simoncelli, E. P. (2004). Image quality assessment: From error visibility to structural similarity. *IEEE Transactions on Image Processing, 13*(4), 600–612. [https://doi.org/10.1109/TIP.2003.819861](https://doi.org/10.1109/TIP.2003.819861)  
  The definition and settings of SSIM (Gaussian window of 1.5 voxels, K1 = 0.01, K2 = 0.03), used here in 3D.

### Intensity in a label

Statistics of the image intensities inside every label number, known in radiomics as first-order features:

- **Mean, standard deviation, minimum, maximum, 10th/50th/90th percentile**: with outliers, the median and percentiles are more reliable than the mean.
- **Skewness**: 0 is symmetric, positive means a tail towards bright values.
- **Kurtosis**: 0 matches a normal distribution, positive means heavier tails.
- **Entropy**: how disordered the intensities are, in bits; depends on the bin width.

**When to use it:** for the HU of a tissue, the density of a nodule, or to compute features used in statistics and machine learning.

**Watch out:** connect the **original image**, not a smoothed or enhanced one. Voxels at the rim mix two tissues; shrink the label by a layer with “Label morphology” first.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | A label: 0 is background, and every number is measured separately, up to 256. If there are more, drop small pieces with “Connected components” first. |
| Takes | Image (int16, uint8, float32) | The image to measure, usually the original; same size and position as the label. |
| Makes | Table | One row per label number, in the unit of the image. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Bin width for entropy | 25 | Affects the entropy only: how wide a range of intensities counts as one level. 25 HU is common for CT; use 0.02 for images from 0 to 1. Cases to be compared need the same value. |

**Further reading** [Radiomics](https://en.wikipedia.org/wiki/Radiomics) · [Skewness](https://en.wikipedia.org/wiki/Skewness) · [Kurtosis](https://en.wikipedia.org/wiki/Kurtosis) · [Entropy (information theory)](https://en.wikipedia.org/wiki/Entropy_%28information_theory%29)

**References**

- Zwanenburg, A., Vallières, M., Abdalah, M. A., Aerts, H. J. W. L., Andrearczyk, V., Apte, A., Ashrafinia, S., Bakas, S., Beukinga, R. J., Boellaard, R., Bogowicz, M., Boldrini, L., Buvat, I., Cook, G. J. R., Davatzikos, C., Depeursinge, A., Desseroit, M.-C., Dinapoli, N., Dinh, C. V., … Löck, S. (2020). The Image Biomarker Standardization Initiative: Standardized quantitative radiomics for high-throughput image-based phenotyping. *Radiology, 295*(2), 328–338. [https://doi.org/10.1148/radiol.2020191145](https://doi.org/10.1148/radiol.2020191145)  
  The standard definitions of the features.

### Segmentation check

When you have no reference, this table helps to judge whether a result is **plausible**. One row per label number:

- **Volume (mL)**: compare it with the normal range you know. Ten times off usually means a wrong threshold or the wrong object.
- **Pieces, and the share of the largest**: if the target should be one piece but there are hundreds, specks were included; add “Connected components”. If the largest is only half, there may be two objects.
- **Voxels at the image border**: anything but 0 means the result runs out of the image, for example because it includes the air around the body, or the target was not fully scanned. The volume is then not reliable.
- **Enclosed cavity voxels**: close to 0 for solid organs and vessels; otherwise use “Fill cavities”.
- **Mean intensity inside and just outside, separation**: outside means the two layers of voxels around the label. Separation is the difference of the means divided by the standard deviation; above 3 the two sides are clearly distinct, below 1 the boundary runs where there is almost no contrast and deserves a close look.

**It only reveals obvious mistakes; it cannot prove a result right.** For that, draw a small part by hand as a reference and use “Compare labels”. This tool has no settings.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | The label to check; each number is checked separately. |
| Takes | Image (any number format) | The image that was segmented; size and spacing must match the label. |
| Makes | Table | One row per label number: volume, pieces, contact with the border, brightness inside and outside. |

**Further reading** [Image segmentation](https://en.wikipedia.org/wiki/Image_segmentation) · [Contrast-to-noise ratio](https://en.wikipedia.org/wiki/Contrast-to-noise_ratio)

**References**

- Zhang, H., Fritts, J. E., & Goldman, S. A. (2008). Image segmentation evaluation: A survey of unsupervised methods. *Computer Vision and Image Understanding, 110*(2), 260–280. [https://doi.org/10.1016/j.cviu.2007.08.003](https://doi.org/10.1016/j.cviu.2007.08.003)  
  Reviews how to judge a segmentation without a reference, including comparing brightness inside and outside.

### Cross-sections

Computes the area of the target on every slice along X, Y or Z and finds the **narrowest point**.

- The result table: smallest, mean and largest area, the slice of the narrowest point, the length and the volume.
- The slice table: area and equivalent diameter (of a circle of the same area) for every slice, which you can show as a chart.

**When to use it:** for narrow points of airways, nasal passages or vessels, or to compare before and after surgery.

**Watch out:** the slices are perpendicular to the image axis, **not to the direction of the airway**; a slanted passage comes out too large, by about 15% at 30 degrees. For curved vessels use “Branch measurements”, which cuts perpendicular to the centerline. Everything on a slice is added up, so keep only the part you want to measure. The first and last slices are often incomplete and can be skipped.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | A label: 0 is background, everything else counts as the target, whatever its number. |
| Makes | Table | A summary with the narrowest point; areas in mm², lengths in mm. |
| Makes | Table | One row per slice: its number (from 1), position, area and equivalent diameter. |

| Setting | Default | Meaning and how to choose |
|---|---|---|
| Axis | Z (head–foot) | Choose the axis closest to the direction of the passage: Z for the trachea, Y for the nasal cavity. The directions in brackets apply to ordinary axial scans. |
| Skip at each end | 5 | How many percent of the length to skip at each end when looking for the narrowest point, so that incomplete slices are not picked. 0 skips nothing. |

**Further reading** [Cross section (geometry)](https://en.wikipedia.org/wiki/Cross_section_%28geometry%29)

**References**

- Bouxsein, M. L., Boyd, S. K., Christiansen, B. A., Guldberg, R. E., Jepsen, K. J., & Müller, R. (2010). Guidelines for assessment of bone microstructure in rodents using micro–computed tomography. *Journal of Bone and Mineral Research, 25*(7), 1468–1486. [https://doi.org/10.1002/jbmr.141](https://doi.org/10.1002/jbmr.141)  
  Guidelines for bone microstructure; slice-by-slice cross-sectional area is one of the standard measures.

### Shape

One row per label number, describing its size and shape:

- **Volume, surface**: the area uses the Crofton formula: count how often lines in 13 directions cross the boundary. Balls and ellipsoids with a radius of 5 voxels or more are within about 3%; straight tubes along an axis come out 3% to 12% too small, and large flat faces parallel to the axes about a tenth too small, up to nearly a fifth when slices are much thicker than the in-plane resolution. Counting voxel faces would give about half too much.
- **Sphericity**: the surface of a ball of the same volume divided by the actual surface. 1 for a perfect ball; smaller for flat, long or rough shapes.
- **Longest diameter**: the largest straight distance between any two points, within 0.1%.
- **Long, middle and short axis**: the axes of a solid ellipsoid with the same spread, 2√(5λ), where λ is the variance of the coordinates; some software uses 4√λ, which is about a tenth smaller. A long axis far above the others means elongated, a short axis far below them means flat.
- **Center**: its position in patient coordinates (mm).

**When to use it:** for tumours, nodules, pores or bone fragments. Number separate pieces with “Connected components” first. For pieces of only a few voxels, surface and sphericity are not reliable.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | A label: 0 is background, and every number is measured separately, up to 256. If there are more, drop small pieces with “Connected components” first. |
| Makes | Table | One row per label number; volume in mL, area in cm², lengths and positions in mm. |

**Further reading** [Sphericity](https://en.wikipedia.org/wiki/Sphericity) · [Crofton formula](https://en.wikipedia.org/wiki/Crofton_formula) · [Principal component analysis](https://en.wikipedia.org/wiki/Principal_component_analysis)

**References**

- Legland, D., Kiêu, K., & Devaux, M.-F. (2007). Computation of Minkowski measures on 2D and 3D binary images. *Image Analysis & Stereology, 26*(2), 83–92. [https://doi.org/10.5566/ias.v26.p83-92](https://doi.org/10.5566/ias.v26.p83-92)  
  The way surface area is computed here, with the Crofton formula on digital images.
- Wadell, H. (1935). Volume, shape, and roundness of quartz particles. *The Journal of Geology, 43*(3), 250–280. [https://doi.org/10.1086/624298](https://doi.org/10.1086/624298)  
  The definition of sphericity.

### Local thickness

The thickness at a point is **the diameter of the largest ball that contains the point and lies entirely inside the target**. No tube or plate has to be assumed, so it works for vessels, airways, bone plates and turbinates. Published by Hildebrand and Rüegsegger in 1997, and the standard method for bone in micro-CT.

There are two results: a table with mean, standard deviation, minimum, median and maximum, and a thickness map to overlay on the image.

**Compared with “Branch measurements”:** this gives the distribution over the whole target and needs no skeleton; for the diameter and length of each vessel use branch measurements.

**Accuracy:** the target should be at least 5 voxels thick. Flat plates can come out up to one voxel too thick. Targets cut lengthwise by the border of the image come out too thick, so keep the target fully inside the image.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | A label: 0 is background, everything else counts as the target, whatever its number. |
| Makes | Table | Statistics of the thickness over all voxels of the target, in mm. |
| Makes | Image (float32) | An image with decimals: the thickness at every point in mm, 0 outside. Same size as the label. |

**Further reading** [X-ray microtomography](https://en.wikipedia.org/wiki/X-ray_microtomography) · [Distance transform](https://en.wikipedia.org/wiki/Distance_transform)

**References**

- Hildebrand, T., & Rüegsegger, P. (1997). A new method for the model-independent assessment of thickness in three-dimensional images. *Journal of Microscopy, 185*(1), 67–75. [https://doi.org/10.1046/j.1365-2818.1997.1340694.x](https://doi.org/10.1046/j.1365-2818.1997.1340694.x)  
  Introduced the method.
- Bouxsein, M. L., Boyd, S. K., Christiansen, B. A., Guldberg, R. E., Jepsen, K. J., & Müller, R. (2010). Guidelines for assessment of bone microstructure in rodents using micro–computed tomography. *Journal of Bone and Mineral Research, 25*(7), 1468–1486. [https://doi.org/10.1002/jbmr.141](https://doi.org/10.1002/jbmr.141)  
  Recommends the method for bone microstructure.
- Felzenszwalb, P. F., & Huttenlocher, D. P. (2012). Distance transforms of sampled functions. *Theory of Computing, 8*(1), 415–428. [https://doi.org/10.4086/toc.2012.v008a019](https://doi.org/10.4086/toc.2012.v008a019)  
  The distance computation inside it.

### Topology

Three whole numbers describe how each label is connected; stretching, bending or changing the width does not affect them:

- **Pieces**: how many separate parts there are.
- **Tunnels**: how many loops you could pass a thread through. A doughnut has 1, a solid ball 0.
- **Cavities**: how many fully enclosed holes there are.
- **Euler characteristic**: pieces − tunnels + cavities.

**When to use it:**
- To check vessels or airways before building the skeleton tree: a proper tree has 1 piece, 0 tunnels and 0 cavities. Any tunnel means that two branches touch or the surface has a hole.
- To judge a segmentation: vessels can be broken into many parts although Dice is high; here you see it at once.
- For the connectivity of trabecular bone, look at tunnels per mm³, which here refers to the volume of the target itself. For Conn.D per analyzed region use “Trabecular bone”.

The target uses 26-connectivity, the background 6. Noise creates many small pieces and tunnels, so clean the label first.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | A label: 0 is background, and every number is measured separately, up to 256. If there are more, drop small pieces with “Connected components” first. |
| Makes | Table | One row per label number; all are counts except the last column, a density per mm³. |

**Further reading** [Betti number](https://en.wikipedia.org/wiki/Betti_number) · [Euler characteristic](https://en.wikipedia.org/wiki/Euler_characteristic)

**References**

- Kong, T. Y., & Rosenfeld, A. (1989). Digital topology: Introduction and survey. *Computer Vision, Graphics, and Image Processing, 48*(3), 357–393. [https://doi.org/10.1016/0734-189X(89)90147-3](https://doi.org/10.1016/0734-189X%2889%2990147-3)  
  Definitions of connectivity, tunnels and cavities in digital images.
- Odgaard, A., & Gundersen, H. J. G. (1993). Quantification of connectivity in cancellous bone, with special emphasis on 3-D reconstructions. *Bone, 14*(2), 173–182. [https://doi.org/10.1016/8756-3282(93)90245-6](https://doi.org/10.1016/8756-3282%2893%2990245-6)  
  Measures connectivity with the Euler characteristic.

### Trabecular bone

The standard indices of bone microstructure in micro-CT, named and defined as in the guidelines of Bouxsein and colleagues (2010):

- **BV/TV**: bone volume as a percentage of the analyzed region.
- **Tb.Th, Tb.Sp**: mean thickness and separation of the trabeculae, measured directly with local thickness, without assuming plates or rods.
- **Tb.N**: trabeculae per mm, computed here as 1 ÷ (Tb.Th + Tb.Sp); software that uses the distance between mid-axes may differ slightly.
- **BS/BV**: bone surface divided by bone volume; cut faces do not count.
- **Conn.D**: connectivity density, the number of redundant links per mm³. Keep only the largest piece with “Connected components” first, otherwise it is not reliable.

**The region matters:** connect a region that contains only trabecular bone, a few voxels away from the cortex. Without it the whole image block is used, including what lies outside the bone.

**Resolution:** voxels should be smaller than a half to a third of the trabecular thickness. Clinical CT (about 0.5 mm) does not resolve single trabeculae, and its values cannot be compared with micro-CT.

| In and out | Kind | Meaning |
|---|---|---|
| Takes | Label | A label of the bone: 0 is not bone, everything else is. |
| Takes (optional) | Label | Optional. The region to analyze; same size and position as the bone label. |
| Makes | Table | One row of bone indices; all lengths are in mm. |

**Further reading** [Trabecula](https://en.wikipedia.org/wiki/Trabecula) · [X-ray microtomography](https://en.wikipedia.org/wiki/X-ray_microtomography)

**References**

- Bouxsein, M. L., Boyd, S. K., Christiansen, B. A., Guldberg, R. E., Jepsen, K. J., & Müller, R. (2010). Guidelines for assessment of bone microstructure in rodents using micro–computed tomography. *Journal of Bone and Mineral Research, 25*(7), 1468–1486. [https://doi.org/10.1002/jbmr.141](https://doi.org/10.1002/jbmr.141)  
  Names, definitions and reporting of the indices.
- Hildebrand, T., & Rüegsegger, P. (1997). A new method for the model-independent assessment of thickness in three-dimensional images. *Journal of Microscopy, 185*(1), 67–75. [https://doi.org/10.1046/j.1365-2818.1997.1340694.x](https://doi.org/10.1046/j.1365-2818.1997.1340694.x)  
  How Tb.Th and Tb.Sp are measured.
- Odgaard, A., & Gundersen, H. J. G. (1993). Quantification of connectivity in cancellous bone, with special emphasis on 3-D reconstructions. *Bone, 14*(2), 173–182. [https://doi.org/10.1016/8756-3282(93)90245-6](https://doi.org/10.1016/8756-3282%2893%2990245-6)  
  The definition of connectivity density.
`;export{e as default};