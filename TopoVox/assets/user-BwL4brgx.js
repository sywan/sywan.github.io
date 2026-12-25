var e=`# User guide

This is the web version of TopoVox. Files are read, processed and stored in your browser. **Your images are never uploaded.**

Rest the pointer on any button to see what it does. If you forget where something is, press \`Ctrl+K\` (\`⌘K\` on a Mac), type its name and run it from there.

## About the web version

- **Try it first.** On your first visit choose "Open the example". It downloads LCA40, an image of rat heart vessels, and opens the complete workflow from the thesis. Press "Run next step" to see the result of each step. You can open it again later under "About this web version" in the user menu at the top right.
- **Data stays in this browser.** You will not see it on another computer or in another browser. It is lost if you clear browsing data, use a private window, or if the browser cleans up after a long time without use.
- **Image size** depends on the memory of your device. Crop large images first.
- **One tab at a time.** If you open TopoVox in another tab, you can choose to use it there instead.
- **Delete your data.** The end of "Settings" has a button that deletes everything in this browser.
- **No export or download.** Images, intermediate results, tables, workflows and views can only be seen on this page. They cannot be saved as files.
- **Not in the web version:** plugins, AI models, user accounts and roles, 3D drawn by a server, and the connection to 3D Slicer.

For research and teaching. Not for clinical diagnosis.

## Open and import images

1. Choose or create a project at the top left.
2. Open "Library" on the left, choose "Import images", then pick files or a whole folder. DICOM, NIfTI, NRRD, MHA, Analyze files from the old system (\`.hdr\` + \`.img\`) and \`.ske\` centerlines are supported.
3. Enter a subject code. Do not use a name or a medical record number. Names, record numbers and similar DICOM tags are all dropped on import, and original file names are not kept.
4. Click an image in the library to open it, or drag it to any pane.

**Spacing (voxel size).** A spacing reliably recorded in the file (DICOM, NIfTI, NRRD, MHA) is used as it is. Files from the old system hold numbers without a unit: once you choose the files, the import screen lists the X, Y and Z values, suggests µm or mm, and shows the resulting spacing and the size of the whole image. Please confirm or change them. A value such as \`20.742\` is usually in µm. If a file has no spacing at all, such as \`.npy\`, enter it yourself.

A DICOM file marked as having text burned into the picture is refused. Unmarked ones cannot be detected automatically, so look at the images before you import them.

An image whose size is not plausible is marked "Too large, check the unit". Do not use its lengths, areas or volumes; import it again with the right unit.

## Library and cases

![The library](../img/en/library.jpg)

Images, labels, centerlines, surfaces and tables are all in the "Library" on the left. The list is grouped by case, and each case is divided into:

| Group | Content |
|---|---|
| Imported data | The images and files you imported, with a small picture |
| Name and time of a workflow | The results of that run. The number in front is the step, the same number as on the workflow box |
| Single tools and manual edits | Results of tools run on their own, and labels you edited by hand |

The icon color shows the kind of data and matches the connector colors in the workflow.

- **From a result to its step.** With the workflow open, click a result to select the step that made it. If the workflow is closed or another one is open, choose "Show this step in the workflow" under "⋮", or press "Open workflow" on the group.
- **From a step to its results.** Click a step and press "Mark in the library" on the right. While the library is open, selecting a step marks its results.
- A result that several runs used is listed under the most recent one.

**Several cases.** The "Subject code" you enter when importing is the case. Switch with the menu next to the project name; the library and the other lists then show that case only. Each case remembers its open images, layers and workflow until you close or reload the page. The results themselves are always kept. You don't need to rebuild a workflow for the next case: it stays open and uses the new image.

Put separate studies in separate projects. Click the name at the top left to switch.

## Import an export from the full version

Choose "Import images" and pick a \`.zip\` exported from the full TopoVox to add it to the current project or create a new project from it. The content of every file is checked, and if any file does not match, nothing is imported. Existing data is never overwritten: if a subject code already exists, the imported case gets a number, such as \`P001-2\`, because the same code does not always mean the same person. Reviews keep the name of the original reviewer and the time in their note. Steps made by plugins cannot be brought over, but their results are.

## Rename, delete and restore

| Item | Rename | Delete |
|---|---|---|
| Project | Project list at the top left → "⋮" | Same place; type the project name to confirm |
| Case | Pencil icon in "Manage cases" | Check one or more in "Manage cases", or "⋮" next to the case name |
| Image or result | "⋮" → "Details" | "⋮" → "Move to trash" |
| Workflow | Pencil icon in the "Open" list of the workflow area | Trash icon in the same place |

You can restore deleted items for 30 days. After that they are deleted for good. Restore projects, cases and workflows under "Recently deleted" below their lists, and single items from the trash in the library.

If results of another case use a case, for example when two cases' labels were compared, you can only delete them together. You cannot delete a project or case while something is still running or being imported.

## View

![The workspace](../img/en/view.jpg)

| Action | How |
|---|---|
| Change slice | Mouse wheel, up and down arrow keys |
| Window width and level | \`W\`, then drag |
| Move all three planes to one position | \`C\`, then click or drag |
| Tilt a plane | \`O\`, then drag. To set it straight, double-click the image or use the link at its upper right |
| Pan, zoom | Drag with the middle button, drag with the right button |
| Rotate 3D | Drag with the left button. A P L R S I at the lower right are the standard views |
| Maximize a pane | \`F\`, or double-click the title bar. Repeat to restore |
| Swap two panes | Drag a title bar onto the other pane |
| Change the layout | Layout buttons at the top, or \`1\`–\`6\`. You can also save your own |
| Move a pane to another screen | "⋮" on the title bar → Move to its own window |
| Undo, redo | \`Ctrl+Z\`, \`Ctrl+Shift+Z\` |

Text in the corners of each pane:

| Text | Meaning |
|---|---|
| Slice Z 59/96 | This pane shows slice 59 of 96 along Z. The axial pane steps through Z, the coronal pane Y and the sagittal pane X |
| Crosshair X Y Z | Where the crosshair is, the same in all panes. In the axial pane, dragging sideways changes X and dragging up or down changes Y |
| Pointer X Y Z, Value | The point under the mouse and its brightness |
| Window, Level | The range of brightness shown and its center, in other words contrast and brightness. They are not lengths |
| Voxel | The real size of one voxel |

X, Y and Z count voxels from 1. X rises towards the patient's left, Y towards the back and Z towards the head.

"Display" on the right sets layer colors and opacity, 3D colors and range, cropping and thick slabs.

3D drops its resolution while you turn it and returns to full quality when you stop. The lower left corner shows the current state. On a slower computer, set the 3D quality to "Smooth" in Settings.

## Play through the slices

Press the play button in the header of a slice pane to show the player below the image. Press it again to hide it, so it takes no space. Like a video player, it runs through the slices in that direction. Use it to find a structure, decide where to crop, or judge a setting.

| Button | What it does |
|---|---|
| Play, Play backwards | Steps through the slices in either direction. Press again to pause on the current slice |
| Stop | Stops and returns to the slice where playing began |
| Single and double arrows | Move by one slice, or jump several at once (choose 2 to 50 on the right) |
| Repeat | Continues from the first slice after the last one. When off, it stays on the last slice |
| Speed | 1 to 30 slices per second |
| Slider | Drag straight to a slice |

Only this pane changes slices. The images in the other panes stay the same and only the line marking the current position moves. One pane plays at a time. While the Crop tool is open, the player has two more buttons that make the current slice the start or the end of the part to keep.

## Measure

Open "Measure" on the left, choose length, angle, area, curve, point, plane or box, then click on the image. The unit is mm. Results are saved automatically.

## Analyze

Open "Analysis tools" on the left, choose a tool, set its values and choose "Run". The mouse tools on the slice views keep working while a tool is open.

![The Crop tool and its box on the three slice views](../img/en/tools.jpg)

**Not sure how to choose a setting?** Press "?" at the top right of the tool for a page on what it does, how it works, what every setting means and how to choose it, with further reading. The small "?" beside a setting opens just that part in place. All tools are described in [Analysis tools](tools.md).

**Live preview:** see the effect before you run. The dashed outline on a slice marks the preview. Only the slices on screen are calculated, they update when you change a setting or slice, and nothing is saved. Press and hold "Hold to see the original" to compare. When you are happy, choose "Apply to the whole image". Region growing, connected components and similar tools depend on the whole 3D volume, so their preview can differ from the final result; the panel says so.

**Crop:** the pink box on the three slice views is the part that is kept. Drag an edge or corner to resize it, drag ✥ to move it, press "Draw on the image" to draw a new one, or change the numbers in the panel; both always match. The numbers are the same X, Y and Z as in the image corners.

**Panel too narrow?** Drag its edge to change the width, or double-click the edge to reset it. The width is remembered. The Display panel and the workflow settings work the same way.

Results are saved as new items. The original image never changes. The tool name in a result's name follows the interface language, and names you type yourself stay as they are.

The usual order for vessels is: Sigma filter → Region growing → Fill cavities → Thinning → Build branch tree → Set root → Prune branches → Measure branches.

Some tools offer "standard" and "classic" versions. Standard is the corrected version. Classic behaves like the 2000 system and is there to reproduce the thesis.

### Which smoothing filter

| Tool | Good for | Keep in mind |
|---|---|---|
| Gaussian | Ordinary noise; the fastest | Edges blur too, and thin vessels fade |
| Bilateral | Removing noise but keeping edges, for example before segmentation | "Intensity sigma" should be above the noise and below the difference between the two tissues |
| Median | Single bright or dark specks | Structures thinner than half the window disappear |
| Sigma filter | Reproducing the thesis; same as the old system | Works much like the bilateral filter |

## Make a segmentation and check it

The example is the nasal airway on CT. Bone and vessels work the same way; only the choice in step 3 differs.

1. **Crop first.** Open the image and keep only the part you need with "Crop". The air outside the body is as dark as the airway and joins it through the nostrils, so put the front of the box close to the nostrils. A smaller part is also faster.
2. **Reduce noise** with the median or bilateral filter. Skip this if the image is clean.
3. **Choose the range.** Open "Threshold". If the panel says the values do not suit this image, press "Airway and air", "Bone" or another button and the values are filled in for this image. Turn on "Live preview" and move the lower and upper limits until the color just covers the target.
4. **Remove crumbs.** Keep the largest piece with "Connected components".
5. **Look through it.** Play all three slice views from end to end and watch the edges and the thinnest parts. Correct mistakes with "Edit labels".
6. **Check it.** Press "Check results" at the top right.

The workflow template "CT airway" joins steps 2 to 4 for you; run it one step at a time.

"Region growing" starts from places that are certain and spreads to their neighbors, which suits connected things such as vessels. The growth limits are what is acceptable; the seed limits are what is certain and must be narrower. When in doubt use the suggestion buttons, or use "Threshold" instead.

### Is my segmentation right?

"Check results → Is my segmentation right?" works in two ways.

![Check results](../img/en/verify.jpg)

**Without a reference** it can only tell whether the result is plausible.

| Item | What to look for |
|---|---|
| Volume | Is it close to the size you expect? |
| Pieces | Many pieces where there should be one means crumbs |
| Image border | Air around the body may be included, or the target is not fully scanned |
| Cavities | A solid object should have no holes |
| Separation | The brightness difference across the boundary divided by the standard deviation inside. Below 1 the boundary is not clear |

**With a reference** you get real validation. Crop a block of 20 to 30 slices, draw the target carefully with "Edit labels" as the reference, segment the same block with the tool, and compare the two.

| Measure | Meaning | Rule of thumb |
|---|---|---|
| Dice | How much the two overlap; 1 means identical | Above 0.9 is very close, below 0.7 very different |
| How much of the reference was found | Low means parts are missing; widen the range | 90% or more |
| How much of the result is right | Low means too much is included; narrow the range or remove crumbs | 90% or more |
| Mean distance of the boundary | In mm | Less than one voxel |
| Volume difference | How much larger or smaller than the reference | Within 5% |

These are common rules of thumb, not a medical standard. For small structures a single layer of voxels lowers Dice a lot. In a paper, say who drew the reference and for how many cases. If you can, have a second person draw it too: the Dice between the two people is the best any method can be expected to reach.

### Does the software compute correctly?

"Check results → Does the software compute correctly?" has two parts:

1. **Same as the full version:** every tool is computed again in your browser and compared point by point with the results of the full TopoVox.
2. **In line with established libraries:** compared with SciPy, OpenCV, scikit-image and SimpleITK. This one ran during development with the full version and the screen shows that record.

Correct software does not mean the settings were right. Check both.

## Workflows

![A workflow](../img/en/flow.jpg)

Join several steps into one workflow, save it and use it again.

**See the result of every step.** The bar above the workflow always says which step the panes show.

1. Choose the image under "Image for this workflow".
2. Press "Run next step". The first press shows the original image; each further press does one more step and shows its result in the panes.
3. Click any step to see its result. Use ‹ to go back.
4. "Compare with previous" puts this step on the left and the previous one on the right, with the same window and level, and both scroll together. Press it again to get your layout back.

**Run only part of it.** Click a step and press "Run to here" on the right. Later steps are not run. When you change a setting, that step and the ones after it get a dashed outline, which means the old results no longer apply. Run to here again and only what changed is computed.

**Height.** Drag the top edge of the workflow area; double-click it to reset.

**Floating.** Choose "Float" at the right of the workflow's title bar. The workflow leaves the bottom and sits on top of the images, which then use the whole area. Drag the title bar to move it, and drag the left, right or bottom edge or a corner to resize it. The position and size are remembered. "Dock at the bottom" brings it back. The workflow button at the lower left (\`Shift+W\`) hides and shows the workflow either way.

**Remembering the pane arrangement.** "Remember the current pane arrangement in this workflow" in the "More" menu stores which panes are open above and how they are placed. After you save the workflow, "Switch to the arrangement stored in this workflow" brings them back the next time. It does not affect any result.

### Which steps can be joined

The color and shape of a connector show the kind of data. What a step takes is on the left and what it makes is on the right. **Only the same color can be joined.** The legend is at the bottom left of the workflow; click it for a full explanation.

| Connector | Kind | Content |
|---|---|---|
| Blue circle | Image | One brightness per voxel |
| Red square | Label | One number per voxel; 0 is background |
| Green diamond | Centerline | The path of the branches and how they connect |
| Purple arch | Surface | A triangle mesh |
| Yellow bar | Table | Measured numbers; an end result |

Two images may still not join, because their number formats differ. Most tools take whole numbers only. "Edge strength (Sobel)" gives decimals, so add "Convert to integer" in between. An imported image with whole numbers between −32768 and 32767 works with every tool that takes an image; one with decimals has to be converted first.

Click any step to see, under "Input and output" on the right, what it takes and makes, what the numbers mean, and which tools can come before and after. Press a suggested next step to add and connect it. "Add a step" can also list only the tools that fit. If a connection is not possible, the screen says why.

- The templates "CT airway" and "CT bone" use HU values and suit CT directly. The thesis templates are set for images from 0 to 255 and do not suit CT.
- "Templates" contains the complete LCA40 and LCA146 workflows from the thesis.
- When you run a workflow again, steps that did not change reuse their earlier results.
- "Run on many images" applies one workflow to several images.
- Keep the tab open while something runs. Closing it stops the run; when you run it again, finished steps are not computed again.
- Choose "New workflow from the steps behind this" on any result to apply the same steps to another image.
- If the open image has already been through a step of the template, such as smoothing, the workflow starts from the image before that step, so nothing is done twice.

## Edit labels by hand

![Editing a label](../img/en/edit.jpg)

Open "Edit labels" on the left, choose a label to change or start a new one, then use the brush (\`B\`) and eraser (\`E\`). You can paint every few slices and use "Fill between slices" for the rest. Saving makes a new label and keeps the old one.

## Settings

Language (Traditional Chinese, Simplified Chinese, English), dark or light appearance, text size, 3D quality and shortcuts. It also shows how much data this browser holds and can delete all of it; do that when you finish on a shared computer.

## Own window and full screen

User menu at the top right → "Use in its own window" gives TopoVox its own window and icon, with no tabs or address bar. In Safari, use File → Add to Dock. The "Full screen" button at the top, or \`Shift+F\`, fills the screen with the workspace. Press \`Esc\` to leave.

## Take the manuals with you

The printer button at the top right of Help prints one manual or all of them, or saves them as a PDF.
`;export{e as default};