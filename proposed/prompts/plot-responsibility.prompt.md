# Plot Responsibility

Evaluates this section of the public draft for the supplied facts.

Keep the source intact and return traceable observations without settling other sections' rules.

**In short**
- Receives one shared case with prior observations.
- Returns only this section's cited findings and unknowns.

![Inputs, outputs and dependencies of prompts/plot-responsibility](../../.pdd/cards/proposed/prompts/plot-responsibility.prompt.svg)

<details>
<summary>Inputs, outputs &amp; dependencies</summary>

## Interface

| Operation | Takes | Returns | Errors | Calls |
|---|---|---|---|---|
| `assess_plot` | [PlotRequest](../contracts/garden-simulation.md#plotrequest) | [PlotCompliance](../contracts/garden-simulation.md#plotcompliance) | none | none |

## Dependencies

- [AssignmentTerm](../contracts/garden-simulation.md#assignmentterm)
- [MaintenanceException](../contracts/garden-simulation.md#maintenanceexception)
- [Draft glossary](../contracts/garden-terminology.md)

- [Source references](../contracts/source-cross-references.md)
- [FertilizerListCheck](../contracts/source-cross-references.md#fertilizerlistcheck)

</details>

## Evaluate this provision

Read PlotRequest as the operation argument itself. Return PlotCompliance as a JSON object directly, not a CLI wrapper. Apply only the verbatim provision below. For a fertilizer scenario, add fertilizer_list_check with the exact named VI.E result and its evidence; do not turn an unknown product into a known list match. Preserve missing facts as unknown. Each citation names the original section and quotes a short source phrase. Do not assume an input source conflict was resolved.

## Verbatim City text

VI. General Plot Responsibility
      A. Maintenance

              1. The licensed gardener is solely responsible for maintaining the assigned garden plot ensuring
                 compliance with all policies, procedures, rules, and regulations.

              2. Gardeners are responsible for maintaining their plots and the surrounding pathways year-round.

              3. The entire plot must be actively cultivated and maintained free of excessive weeds year-round.
                 Areas that are not planted must be covered with a cover crop, weed suppressant, tarped, or
                 covered with mulch to reduce weeds. If no winter crops are planted, gardeners must cover plot
                 with mulch, a cover-crop, or a plastic guard and ensure weed maintenance.

              4. Within the assigned plot preexisting garden beds and their maintenance are the sole responsibility
                 of the licensed gardener.

              5. Gardeners shall share responsibility for keeping the pathways and aisles between their assigned
                 plots and neighboring plots free of weeds.

                       a. Gardeners are to keep half of the width of the adjacent walkway free of weeds, plants,
                          trash, clutter, tools, and debris. If the pathway is 2 feet wide between two plots, each plot
                          will be responsible for maintaining up to 1 foot adjacent to the plot.

                       b.   Communal pathways must remain wide enough to accommodate a loaded
                            wheelbarrow.

              6. Gardeners who have plots that are adjacent to the exterior garden fence must maintain plots up
                 to the fence.

              7. Piles of pulled weeds and plant trimmings must be removed from plots within three weeks.

              8. All plants, planters, planter boxes and trellises must remain within the plot boundaries.
                 Plants may not extend into the pathways, neighboring plots, or over any fence adjacent to a

                                                         4
        playground. Plants that block pathways must be trimmed back.

       9. Crops must be harvested and may not be left on the ground to rot. Gardeners are strongly
          encouraged to use the Free Produce Kiosk if applicable at your garden site.

       10. Gardeners must report any pest or disease problems observed in the garden to the
           Community Garden Coordinator. Gardeners must remove any diseased plant from their plot
           once notified.


B. Watering

       1. Unattended or uncontrolled watering is prohibited. Gardeners may turn off water that has been
          left running unattended. Leaking water hoses must be repaired or replaced.

       2. Water timers are prohibited unless approved by the Community Garden Coordinator. If a spigot is
          shared by multiple gardeners a Y or T connector must be installed to allow shared use. Irrigation
          systems must be inspected weekly. Systems found leaking may be shut off and the gardener’s
          timer’s approval will be revoked.

       3. Unless directed by the Community Garden Coordinator, Gardners are prohibited from
          disconnecting, removing, relocating, or otherwise tampering with hoses attached to spigots that
          belong to another gardener.

       4. Flood irrigation* is prohibited.

       5. Hoses and other items may not obstruct pathways. Hoses may not be pulled across or placed on
          neighboring plots.

       6. All PVC pipes used for potable water or irrigation must be appropriately National Sanitation
          Foundation (NSF) rated.

       7. Stagnant water is prohibited. Open containers with liquid is prohibited. Water must be able to
          drain from any containers to prevent the gestation of mosquitoes.

C. Structures, Trellises, Fencing and Garden Material

       1. Natural materials, such as unpainted wood, are recommended for garden structures. Any new
          structure, including a trellis or archway, that exceeds five feet in height requires prior approval
          from the current Community Garden Coordinator. Gardeners are encouraged to confirm that the
          proposed materials are permitted before purchasing them. Structure heights guidelines are based
          on measurement from the existing grade of surrounding pathways).

       2. Trellises and other structures must be functional, orderly, safe, and consistent with the community
          garden’s overall visual continuity. Trellises must meet the following conditions:

               a. Made of material that allows visibility into the plot. Industrial fencing material is
                  prohibited.

               b. Must not shade any adjacent plot.

               c. Must be secured in plot, tidy, stable, and in good repair


                                                  5
        d. Must be safe, free of protruding nails, splintered wood, aged broken parts, sharp or
           rusty boards, or any other materials that could cause injury

3. Trellises or other garden structures may not exceed five feet in height or shade any
   neighboring plot.

4. PVC Trellises or other PVC structures five feet or less in height are permitted. PVC structures
   exceeding five feet are not permitted unless approved by the current Community Garden
   Coordinator in writing. Existing PVC structures may remain, but when they deteriorate, they
   must be replaced with permitted materials as determined by the Community Garden
   Coordinator.

5. Concrete footings are prohibited for trellises, planter beds, and similar installations. Gardeners
   must immediately remove all concrete installed.

6. Fully enclosed or fenced off* plots are prohibited unless approved in writing by the current
   Community Garden Coordinator. All garden plots must maintain at least one fully open side
   facing a shared pathway free of fencing, gates, or other barriers to allow unobstructed access
   to City staff if needed. Gardeners may have sections of fence* around their plot, provided it
   does not fully enclose the plot or restrict access. Existing plot fences may remain only if they
   meet the following conditions:

        a. Made of material that allows visibility into the plot. Industrial fencing material* is
           prohibited

        b. Must not shade any adjacent plot

        c. Must be secured in plot, safe, tidy, stable, and in good repair

        d. Must be safe, free of protruding nails, splintered wood, aged broken parts, sharp or
           rusty boards, or any other materials that could cause injury.

        e. Gates* are prohibited.

        f.   Water spigots may not be enclosed within individual plots.

        g. Locked fences are prohibited

7. Chemically treated wood and pressure treated wood are prohibited.

8. Structures, sheds, or lockboxes with an abundance or rat or rodent activity will be asked to be
   removed.

9. Excessive clutter within garden plots is prohibited. Clutter* includes, but is not limited to,
   unused or damaged planter boxes, plastic containers or jugs, crates, clothing, rags, and
   construction materials. All items stored within a garden plot must be maintained in an orderly
   manner and serve an appropriate gardening purpose.

        a. Any gardening debris (such as planter boxes, plant containers, fencing material) or
           personal items should be removed from the garden and not disposed of at the
           Community garden location, unless it qualifies for composting in the available Green
           Waste containers. No material should be disposed of next to Green Waste containers.

                                           6
             10. BBQ’s or patio furniture within the plot is prohibited. Small benches or chairs for sitting
                 purposes are allowed.

      D. Plantings

             1. Only vegetables, flowers, berries, and herbs may be grown in the plots.

             2. Selling produce form your plot for commercial profit is prohibited.

             3. Tall plants, such as corn, sunflower, and tall vines must be located so they do not produce
                shade on adjacent plots or extend into pathways.

             4. Permanent plants, such as roses or perennials such as berries must not exceed 5 feet in height.

             5. Trees of any kind or bushes are prohibited, unless grown in containers and maintained at no
                more than 5 feet in height.

             6. Only organic products are allowed for fertilizer and weed control. OMNI-listed products that are
                verified by the Organic Materials Review Institute are allowed. A full list of fertilizers can be
                found by visiting www.Paloalto.gov/ gardens

             7. Compost containers and fermentation containers are prohibited in the garden as they attract
                rodents.

             8. Miracle- Gro brand fertilizer is prohibited within the garden

      E. Approved and Prohibited Crops & Fertilizers

                         Crops
Approved               Common vegetables, flowers, fruit, berries, CA Native flowers and herbs
                       Chayote, Rosemary, Purslane,
Approved (Only if in   Edible Trees, Mint, Ice Plant
containers)


                        Trees (any kind not in a pot or container), Bermudagrass, opium poppy, peyote, salvia
                        divinorum, tobacco, coca, jimsonweed, hemlock, and any other invasive, toxic, noxious,
Prohibited              controlled plant




                         Fertilizers
Approved                Only products approved and labeled by either the U.S. Department of Agriculture’s
                        National Organic Program (ams.usda.gov) or by the Organics Materials Review Institute
                        (omri.org) are permitted in the Community Garden.
Prohibited              Ammonium sulfate or nitrate; muriate of potash; superphosphate; highly soluble
                        chemical fertilizers; human waste


   The City of Palo Alto reserves the right to update and amend the chart of allowed and prohibited forms of
   fertilizer, and crops as needed. Gardeners are responsible for complying with the most current version of the
   Community Garden Guidelines.
                                                       7
