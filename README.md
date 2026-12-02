# LOD pedigree simulator

An offline browser tool for teaching linkage analysis with an autosomal dominant condition. It generates a three-generation pedigree, lets students identify parental and recombinant transmissions, and calculates a two-point LOD score for one marker at a time.

Open `index.html` locally, or use the repository's GitHub Pages link after publishing.

## Start here

Open `index.html` in a modern browser. The tool needs no installation, account, network connection, or build step. A fresh page starts with a small example: **one marker, four generation II children, and four children in each of two affected generation II branches**. This gives 12 informative transmissions. The initial pedigree uses the **Full connection** view.

To make a new family, choose the number of markers and children, then click **Generate new pedigree**. Available sizes are:

| Setting | Choices |
| --- | --- |
| Markers | 1, 2, 3, or 4 |
| Generation II children | 4, 6, 8, 10, or 12 |
| Children per affected branch | 4, 6, 8, or 10 |

**Automatic** setup chooses the disease locus and marker positions. **Manual** setup lets you enter physical positions on a 0–100 chromosome; every marker must be to the right of the disease locus, and marker positions must increase from left to right.

## Use the pedigree

Filled symbols are affected individuals. Under the classroom assumptions, an affected person carries `D/d` at the disease locus and an unaffected person carries `d/d`. The two numbers below each symbol are the alleles of the selected marker. Unaffected spouses have distinct marker alleles so the affected parent's transmitted marker allele can be identified in every child.

Select **M1–M4** to view one marker at a time. The **Full connection** view draws the entire family as one pedigree; large families may scroll horizontally to keep labels legible. **Stacked branches** puts the two generation III branches on separate rows. In the stacked view, the affected generation II parent appears again above their children with the *same ID*: it is the same person, drawn twice for readability. In the full view, generation II siblings may be placed out of numerical ID order to keep their branch connections clear.

### Demonstration

The simulator shows the founder's disease-marker phase and marks each informative transmission as parental or recombinant. Set a proposed recombination fraction, **θ**, to see the specified-gamete probabilities, the LOD calculation, and the LOD at that θ. With more than one marker, the page plots each marker's LOD curve and shows a tentative order based on the two-point estimates.

### Student problem

This mode hides physical positions, crossover rate, transmission labels, and LOD curves while keeping the same family. Its table shows each child's phenotype and genotype, the affected parent's phenotype and genotype, and the unaffected parent's genotype. Students choose the founder's D-associated marker allele, infer transmitted gametes, and classify each transmission. **Show gamete** reveals a gamete as an intermediate step; it is initially hidden. **Check classifications and calculate LOD** reports the student's counts and LOD, marks each incorrect call with the expected classification, and lists missed children. **Show solution** reveals the simulated phase and the worked result.

## How the LOD calculation works

Let **N** be the number of parental transmissions and **R** the number of recombinant transmissions for the selected marker. For a *specified* gamete, the linked-model probability is `(1 − θ)/2` if parental and `θ/2` if recombinant. Under independent assortment, each specified gamete has probability `0.25`. Therefore:

```text
LOD(θ) = log10 { [((1 − θ)/2)^N × (θ/2)^R] / 0.25^(N+R) }
       = N log10[2(1 − θ)] + R log10(2θ)
```

The factors of `1/2` cancel in the likelihood ratio. Equivalently, after conditioning on the disease allele a child inherited, the marker probabilities are `1 − θ` or `θ`, compared with `0.5` under independent assortment. For example, five parental and one recombinant transmission at θ = 0.1 give LOD ≈ **0.58**.

The maximum two-point LOD uses `θ̂ = min[R/(N+R), 0.5]`. The optional inferred distance applies the Haldane conversion, `d = −50 ln(1 − 2θ̂)` centimorgans. An estimate of `θ̂ = 0.5` has no finite Haldane distance and is shown as unresolved. The proposed θ control changes the LOD being evaluated; it does not set the inferred distance.

## Simulation model and limits

- The chromosome spans 0–100 arbitrary physical units. CEN occupies 47.5–52.5 (5%); periCEN occupies 42.5–47.5 and 52.5–57.5 (5% on each side). Simulated crossover-switch intensity is zero in CEN, 0.0008 per physical unit in periCEN, and increases toward each arm tip to about 0.028 per unit.
- The same sampled switches determine the disease and all marker alleles in a gamete. The LOD analysis treats the underlying physical positions and crossover-rate pattern as unknown.
- The condition is autosomal dominant with complete penetrance and no phenocopies. Affected parents are heterozygous. Generation II is redrawn until two affected children can found the generation III branches.
- Markers are placed to the disease locus's right so the inferred order has a defined classroom orientation. Sampling error can change the apparent order. The Haldane distances are estimates from observed transmissions, not measurements of the physical positions.
- The classroom LOD calculation uses the simulated phase when checking answers. A real pedigree analysis may need to account for uncertain phase, penetrance, phenocopies, and other sources of uncertainty.

## Publish with GitHub Pages

Put these files together in the root of a GitHub repository: `index.html`, `app.js`, `style.css`, `README.md`, and `LICENSE`. The first three run the site; the last two explain and license it.

In the repository, open **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, select `main` and `/(root)`, then save. GitHub provides a **Visit site** link after publishing. See [GitHub's Pages setup instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).

## License

MIT. See [LICENSE](LICENSE). Copyright © 2026 Luca Comai.
