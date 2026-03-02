# Negative Workflow Triage — Product Specification

## Overview

The **Negative Workflow Triage** is a core automation component of the SeqOne interpretation platform. It enables clinical genomics laboratories to automatically identify and label analyses that contain no clinically significant findings — commonly referred to as *negative cases* — eliminating the need for manual review on every single result.

In practice, a significant proportion of NGS analyses yield no actionable variants. Without automation, each of these negative cases still requires an analyst to open the analysis, review the filtered variants, confirm the absence of findings, and manually mark the case as negative. This repetitive, low-value task consumes hours of expert time every day.

The Negative Workflow Triage removes that bottleneck.

---

## The Problem

Clinical genomics laboratories face a growing volume of analyses. Sequencing costs are declining, panels are expanding, and referral volumes are increasing. Yet the number of qualified analysts remains limited.

Today, the interpretation workflow looks the same for every case:

1. An analysis completes sequencing and bioinformatics processing.
2. An analyst opens the case in the interpretation platform.
3. The analyst applies relevant filters (by variant type, inheritance model, clinical indication).
4. The analyst reviews the results.
5. If no clinically significant variants are found, the analyst marks the case as negative and moves on.

**The issue**: steps 2 through 5 are performed identically whether the case has 0 findings or 15 findings. Analysts spend the same cognitive overhead on cases that ultimately require no interpretation as they do on complex positive cases.

For laboratories processing hundreds of analyses per week, this means a substantial portion of analyst capacity is absorbed by confirming the absence of results rather than interpreting present ones.

---

## The Solution

The Negative Workflow Triage is a **configurable, no-code automation workflow** that runs immediately after an analysis completes. It applies the laboratory's own filtering criteria to the variant data and, when no results are returned, automatically labels the case as **Negative** — without any analyst intervention.

### How It Works

The workflow follows a four-stage pipeline:

```
Trigger → Filter → Condition → Action
```

| Stage | What happens |
|-------|-------------|
| **Trigger** | An analysis completes its bioinformatics pipeline and becomes available for interpretation. |
| **Filter** | The system applies one or more predefined filter presets to the variant data (e.g., Short Variants with a Rare Disease panel, CNVs with a Carrier Screening panel). These are the exact same filters analysts would apply manually. |
| **Condition** | The system evaluates the filter output. The primary condition for negative triage is: *"If no results are returned."* |
| **Action** | When the condition is met, the system applies the **Negative** label to the analysis and records it as `auto_negative`. |

Cases that do not meet the negative condition — meaning the filters return one or more variants — are routed to a different path: they may be labeled `auto_positive`, flagged as `manual_needed`, or directed to another workflow branch for further evaluation.

---

## Target Personas

### Dr. Claire Morel — Laboratory Director

Claire oversees a molecular genetics laboratory that processes 400+ analyses per week across oncology, rare disease, and carrier screening pipelines. She needs to ensure her team of 6 analysts can handle the growing volume without compromising turnaround times or quality. She is responsible for defining the clinical validation of the automation rules and approving them before they go live.

**What she needs**: Confidence that the automation applies clinically validated criteria. Visibility into how many cases are auto-triaged versus manually reviewed. The ability to audit any automated decision.

### Thomas Lefèvre — Senior Bioinformatics Analyst

Thomas configures the interpretation workflows. He defines which filter presets apply to which clinical indications, sets the thresholds, and tests new workflows before deploying them. He is the primary user of the Workflow Builder interface.

**What he needs**: A visual, intuitive workflow editor where he can assemble filter-condition-action pipelines without writing code. The ability to test workflows against historical data. Clear validation rules that prevent misconfiguration (e.g., connecting an action directly to a trigger without a filter step).

### Sarah Dumont — Clinical Analyst

Sarah reviews 50 to 70 analyses per day. Before the Negative Workflow Triage, she spent approximately 40% of her time opening cases, applying filters, finding nothing, and closing them as negative. She is the primary beneficiary of the automation.

**What she needs**: A clear, trustworthy indication that a case was auto-triaged. The ability to quickly verify the automated decision if needed. A focused work queue that surfaces only the cases that require her expertise.

---

## User Interactions

### For the Workflow Builder (Thomas)

1. **Navigate to the Workflows tab** in the SeqOne platform.
2. **Open or create a workflow**. The platform ships with a default "Negative Case Triage" workflow as a starting template.
3. **Configure nodes** on the visual canvas:
   - The **Start** node is pre-set to trigger on analysis completion.
   - Add a **Filter** node and select the variant type (Short Variants, CNVs, Structural Variants) and the filter preset (Rare Disease, Oncology Somatic, Carrier Screening, Pharmacogenomics).
   - Add a **Condition** node and set it to "If no results."
   - Add an **Action** node and select "Apply Label → Negative."
4. **Connect the nodes** by dragging edges between them. The system enforces valid connections: Start → Filter → Condition → Action.
5. **Add branches** for non-negative outcomes. For example, if the filter returns results, route to an "Apply Label → Needs Review" action, or chain into a second filter for further refinement.
6. **Save and activate** the workflow.

### For the Analyst (Sarah)

1. **Open the Analyses tab**. The dashboard displays summary statistics: total analyses, auto-triaged count, negative count, cases needing review.
2. **Filter the view** using the tab bar:
   - *Needs Review* — shows only cases flagged as `manual_needed`. This is Sarah's primary work queue.
   - *Auto-Triaged* — shows all cases processed by automation (both negative and positive).
   - *Negative* — shows confirmed negative cases.
3. **Review auto-triaged cases** (optional). Each auto-triaged analysis displays a clear badge indicating it was processed by automation. Sarah can click into any case to verify the applied filters and confirm the absence of findings.
4. **Focus on meaningful work**. With negative cases handled automatically, Sarah's queue contains only cases with actual variants to interpret.

### For the Laboratory Director (Claire)

1. **Monitor automation metrics** on the Analyses dashboard. The statistics panel shows how many cases were auto-triaged versus manually reviewed.
2. **Audit automated decisions**. Every auto-triaged case retains a full trace: which workflow ran, which filters were applied, what the filter output was, and what action was taken.
3. **Approve workflow changes**. Before a new or modified workflow goes live, Claire reviews the configuration and validates that it aligns with the laboratory's clinical protocols.

---

## Use Cases

### Use Case 1 — Rare Disease Panel, High Negative Rate

A laboratory runs a 300-gene rare disease panel. Historically, 65% of cases return no pathogenic or likely pathogenic variants after standard filtering. The Negative Workflow Triage automatically labels these cases, saving analysts approximately 25 hours per week.

### Use Case 2 — Carrier Screening at Scale

A reproductive genomics laboratory processes carrier screening for couples. The vast majority of carriers are identified through a small number of well-characterized variants. Cases where no carrier variants are detected are auto-triaged as negative, allowing analysts to focus on cases with identified carrier status that require genetic counseling follow-up.

### Use Case 3 — Oncology Somatic Pipeline with Branching Logic

An oncology laboratory uses a two-step triage workflow:
1. First filter: apply the somatic variant filter.
2. If no results → label as Negative.
3. If results exist → apply a second filter for actionable variants (known driver mutations).
4. If actionable variants are found → label as Positive and assign to the oncology analyst.
5. If variants exist but none are actionable → label as Needs Review.

This multi-branch workflow demonstrates the flexibility of the system beyond simple negative triage.

### Use Case 4 — Pharmacogenomics Reporting

A pharmacogenomics laboratory analyzes drug-gene interactions. Many patients carry only common, well-characterized alleles that produce standard metabolizer phenotypes. These cases are auto-triaged as negative (no unusual findings), while cases with rare or novel alleles are flagged for review.

---

## Value Proposition

| Metric | Without Automation | With Negative Workflow Triage |
|--------|-------------------|-------------------------------|
| Analyst time on negative cases | ~40% of daily workload | Near zero |
| Time to label a negative case | 3–5 minutes per case | Immediate (seconds after pipeline completion) |
| Turnaround time for negative results | 1–3 days (queued behind positive cases) | Same day |
| Analyst focus | Diluted across all cases | Concentrated on cases with findings |
| Risk of human error on negative labeling | Present (fatigue, oversight) | Eliminated for auto-triaged cases |
| Auditability | Depends on analyst documentation | Full automated trace for every decision |

---

## Triage Status Model

Every analysis in SeqOne carries a **triage status** that reflects how it was processed:

| Triage Status | Meaning |
|---------------|---------|
| `auto_negative` | Automatically triaged as negative by the workflow. No findings detected. |
| `auto_positive` | Automatically triaged as positive. Findings detected and labeled by automation. |
| `manual_needed` | The automation could not resolve the case. Requires analyst review. |
| `in_progress` | An analyst is currently reviewing the case. |
| `validated` | The case has been reviewed and confirmed by an analyst. |

This model ensures that automated and manual decisions coexist transparently. Every case has a clear provenance: either it was resolved by automation or it was resolved by a human — never ambiguously.

---

## Supported Variant Types and Clinical Panels

The Negative Workflow Triage supports filtering across all variant types managed by SeqOne:

- **Short Variants** — SNVs and small insertions/deletions
- **Copy Number Variants (CNVs)** — Deletions and duplications
- **Structural Variants** — Large chromosomal rearrangements

Each filter node can be configured with a clinical panel preset:

- Carrier Screening (Dominant)
- Carrier Screening (Recessive)
- Oncology Somatic
- Rare Disease
- Pharmacogenomics

Laboratories can combine multiple filter nodes in a single workflow to cover compound clinical scenarios (e.g., filtering for both short variants and CNVs on a rare disease panel before reaching a negative conclusion).

---

## Design Principles

1. **Analyst trust is non-negotiable.** Every automated decision is transparent, auditable, and reversible. Analysts can override any auto-triage label at any time.
2. **The laboratory defines the rules.** The platform provides the automation engine; the laboratory provides the clinical logic. Filter presets, condition thresholds, and actions are all configurable.
3. **No code required.** The visual Workflow Builder allows bioinformatics teams to create, modify, and test workflows without developer involvement.
4. **Safe by default.** The system enforces valid node connections (Start → Filter → Condition → Action). It is not possible to build a workflow that skips the filtering step or applies a label without evaluating a condition.
5. **Automation assists — it does not replace.** Negative triage handles the clear-cut cases. Ambiguous cases are always routed to a human analyst.

---

## What This Is Not

- **This is not an AI diagnostic tool.** The Negative Workflow Triage applies deterministic, rule-based filtering. It does not make clinical interpretations or predict pathogenicity.
- **This is not a replacement for clinical validation.** Every workflow must be validated by the laboratory according to their quality management system before being used in production.
- **This is not a black box.** Every automated decision is fully traceable and reversible.

---

## Prototype Node Reference

The visual Workflow Builder implements the following node types, connected in a directed pipeline on a drag-and-drop canvas.

### Node Types

| Node | Role | Allowed Children | Configuration |
|------|------|-----------------|---------------|
| **Start** | Entry point of the workflow. Triggers when an analysis completes its bioinformatics pipeline. | Filter | None (fixed trigger: "Analysis is completed") |
| **Filter** | Applies a variant filter to the analysis data. | Condition | **Filter type** — Short Variants, CNVs, Structural Variants. **Search preset** — Carrier Screening (Dominant), Carrier Screening (Recessive), Oncology Somatic, Rare Disease, Pharmacogenomics. |
| **Condition** | Evaluates the output of the preceding filter and branches the workflow. | Action, Filter | **Condition rule** — "If no results", "If has results", "If result count > threshold", "If confidence score > threshold". |
| **Action** | Terminal node that executes an operation on the analysis. | *(none — terminal)* | **Action type** — Apply Label, Add to Selection, Generate AI Comment, Assign Analyst, Send Notification. When *Apply Label*: Negative, Positive, VUS, Needs Review, Urgent, Validated. When *Generate AI Comment*: Default Model, Detailed Analysis, Clinical Summary. |

### Connection Rules

The builder enforces a strict node-connection grammar to prevent invalid workflows:

- **Start** → Filter only
- **Filter** → Condition only
- **Condition** → Action or Filter (enables branching and multi-step filtering)
- **Action** → *(nothing — actions are terminal)*
- Nothing can connect back to a Start node
