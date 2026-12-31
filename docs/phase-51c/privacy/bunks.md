# Individual berth curtains

Only the three stacked pairs in room 5 changed. Each tier now has its own rail, rings and gathered cloth. The upper hem reaches the upper fascia. The lower rail sits just under that fascia and carries a separate hem to the lower fascia. Both rails match the timber frame length, 1.837 m in the wardroom and 1.817 m on each side in the chiefs’ bay. Short sockets bridge the distance to the partitions. The captain, single port transom and WC retain their prior arrangements.

[Inspection photo 14](https://www.uboatarchive.net/U-570/U-570Photographs.htm) shows the guard and hanging fabric by a locker. The tier arrangement follows the [registered layout](../../phase-51b/registration.md). Individual curtains are the requested reconstruction. The mounting details and staggered gathering positions remain estimates. The curtains stay open and static.

The [camera file](views.json) and [previous capture settings](audit.md#comparison-method) apply to both columns. The previous images are from the merged privacy pass. In the close views the lower cloth sits behind the short locker edge in places. Its shallower folds fit between the cupboard back and frame. Geometry tests check panel bounds against furniture, independent hems and both track spans.

| Previous | Individual tiers |
| --- | --- |
| ![Previous pair](after-pair.jpg) | ![Revised pair](bunk-pair.jpg) |
| ![Previous ends](after-ends.jpg) | ![Revised ends](bunk-ends.jpg) |
| ![Previous upper](after-upper.jpg) | ![Revised upper](bunk-upper.jpg) |
| ![Previous chief](after-chief.jpg) | ![Revised chief](bunk-chief.jpg) |
| ![Previous locker](after-locker.jpg) | ![Revised locker](bunk-locker.jpg) |
| ![Previous hem](after-hem.jpg) | ![Revised hem](bunk-hem.jpg) |

All 95 tests, TypeScript and both production and portable builds passed. The existing Vite chunk warning remains. With the same SwiftShader setup as the previous audit, mean draw times in Low, Medium and High were 5432, 3801 and 2027 ms with other checks running. An isolated repeat took 1672, 2067 and 2048 ms versus the previous isolated 2132, 2866 and 4042 ms. Host variation limits comparison. No physical GPU was tested.
