# Source cross-reference contract

Every explicit reference is evidence separate from the rule text. Preserve its original label, cite its source location, and record its target and type. Dependency links below are interface metadata, not amendments to the draft. Never silently convert a descriptive reference into legal priority.

## Messages

### SourceReference

| Field | Type | Req | Rules |
|---|---|---|---|
| source_clause | text | yes | Source section with subsection or table row |
| source_label | text | yes | Exact referenced label as printed |
| target | text or unknown | yes | Exact clause, glossary entry, external record, or unresolved |
| reference_kind | text | yes | internal, glossary, external, or local_note |
| resolution | text | yes | resolved, needs_external_version, ambiguous, or missing |
| evidence | text | yes | Source and target provenance when available |

## Reviewed source edges

| Source | Exact label | Target | Status and interface behavior |
|---|---|---|---|
| Front matter | Garden Terminology | Verbatim glossary | Discover glossary links, but scope matching locally where a different footnote applies. |
| II | Community Garden Coordinator* | Glossary: Community Garden Coordinator | Resolved term. |
| IV.3 | primary gardener* | Glossary: Primary Gardener | Resolved term. |
| IV.3 | good standing* | Glossary: Good Standing | Resolved term. The notice-history interface needs the count in the stated two-year span. A notice rule that does not yet terminate a license does not establish good standing. |
| IV.5 | Garden liaison* | Glossary: Garden Liaison | Resolved term. “Good standing” in the same item uses the shared definition even though that occurrence is unstarred. |
| V.A.1 | Adopted Municipal Fee Schedule | External dated schedule | Needs the applicable version at signing; missing source means amount unknown, not zero. |
| V.A.3 | Municipal Fee Schedule | External dated schedule | Needs the applicable version for the deposit amount. |
| V.B.3 | Fee Reduction Program | External City program | Needs program evidence; don't infer eligibility solely from this text. |
| VI.B.4 | Flood irrigation* | Glossary: Flood Irrigation | Resolved term. |
| VI.C.6 | fenced off* | Glossary, no exact entry under that label | Preserve the missing exact match; Fence is related, not a silently substituted definition. |
| VI.C.6 | fence* | Glossary: Fence | Resolved term. |
| VI.C.6(a) | Industrial fencing material* | Glossary: Industrial Fencing Material | Resolved term. |
| VI.C.6(e) | Gates* | Glossary: Gate | Resolved plural term. |
| VI.C.9 | Clutter* | Glossary: Clutter | Resolved term. |
| VI.E approved fertilizers table | National Organic Program / Organic Materials Review Institute | External referenced standards or listing | Needs applicable evidence when product approval is in issue. |
| VI.E closing paragraph | most current version of the Community Garden Guidelines | External to a frozen historical run | Record version; do not replace the approved test source with current text. |
| IX immediate termination item 6 | Prohibited Fertilizers list | VI.E, Fertilizers table, Prohibited row | Resolved named internal reference. Pass exact list/eligibility result from VI, not only a generic violation flag. |
| IX immediate termination items 1, 3, 4, 5 | leading asterisks | IX local police-reporting note | Local note explicitly says these violations will be reported; don't resolve the stars through the glossary convention. |

No numbered cross-citation such as 3.4.1 was found in the extracted garden draft on this scan. Keep numbered references as exact links when other rulebooks contain them. This inventory excludes inferred policy relationships (e.g. fee deadlines versus termination timing), which are kept separately in the section-dependency map.

### FertilizerListCheck

| Field | Type | Req | Rules |
|---|---|---|---|
| source_reference | SourceReference | yes | IX immediate termination item 6 → VI.E, Fertilizers table, Prohibited row |
| product_identity | text or unknown | yes | Preserve the reported product and classification |
| prohibited_list_match | true/false/unknown | yes | Only Section VI.E or a verified version of its named list can supply this observation |
| evidence_clauses | array of text | yes | Include VI.E and any applicable unresolved external standard |
