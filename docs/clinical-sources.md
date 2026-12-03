# Clinical Source Survey (Shoulder MVP)

First survey of published sources for the shoulder assessment content (D-82, DF-01). This document lists candidate sources and their reuse terms. It contains **no clinical content**: no rules, criteria, or claims have been extracted yet.

- **Status:** Draft, 2026-11-30. Waiting for the project owner's review.
- **Scope:** Sources only. Extraction starts after the owner reviews this list.
- **Storage (D-84):** Source files are not kept; sources are only recorded. This table is the source register until sources are entered as `EvidenceSource` rows in Django Admin. Extraction notes go in [content/](../content/README.md).
- **Caution:** Details below come from abstracts, publisher pages, and the Europe PMC API. Full texts were not read. Every source must be checked against its original before use. License notes are not legal advice (T-02).

## Reuse rules (D-82)

Rehavelis may become a paid service, so every source is treated as if the use were commercial.

| Source license | What we may do |
|---|---|
| CC BY | Reuse text, tables, and figures with attribution, including commercial use. |
| CC BY-NC, CC BY-NC-ND, "all rights reserved", or unclear | Use the facts only. Write everything in our own words and cite the source. Never copy text, tables, figures, or images. |
| Terms that forbid commercial use without a licence (for example NICE CKS) | Do not use, unless a licence is obtained. |

Images and videos of tests and exercises are always produced by us (T-34).

## Source priority (P-21)

1. Clinical practice guidelines and care pathways
2. Systematic reviews and meta-analyses
3. Individual studies (for example on self-performed tests)
4. Textbooks, for facts only
5. Physiopedia and similar wikis: background reading only, never cited as the source of a rule

## Candidate sources

### 1. Clinical practice guidelines and pathways

| Source | Covers (from abstract or summary) | License | Status |
|---|---|---|---|
| Mitchell C, Adebajo A, Hay E, Carr A. *Shoulder pain: diagnosis and management in primary care.* BMJ 2005;331:1124. doi:10.1136/bmj.331.7525.1124. PMC1283277 | Primary-care overview, including red flags | © BMJ. Facts only | Full text download not allowed by the publisher; not read |
| `desmeules-2025-jospt-rotator-cuff`: Desmeules F et al. *Rotator Cuff Tendinopathy Diagnosis, Nonsurgical Medical Care, and Rehabilitation: A Clinical Practice Guideline.* JOSPT 2025;55(4):235-274. doi:10.2519/jospt.2025.13182 | Rotator cuff tendinopathy, with or without calcification, and partial-thickness tears: diagnosis, care, rehabilitation | © JOSPT, Inc. Facts only | **Accepted.** Full text read (PDF from orthopt.org) |
| `kelley-2013-jospt-adhesive-capsulitis`: Kelley MJ et al. *Shoulder Pain and Mobility Deficits: Adhesive Capsulitis.* JOSPT 2013;43(5):A1-A31 | Adhesive capsulitis (frozen shoulder) | © JOSPT. Facts only | **Accepted.** Full text read (PDF from orthopt.org). No newer revision found |
| Rees JL et al. *Shoulder Pain Diagnosis, Treatment and Referral Guidelines for Primary, Community and Intermediate Care.* Shoulder & Elbow 2021. PMC7905504 | Primary-care assessment, red flags and urgent referral, imaging, referral | © The British Elbow & Shoulder Society 2021. Facts only | The publisher does not allow full text download; not read |
| `pandey-2025-bess-subacromial`: Pandey RA, Singh HP, BESS Subacromial Pain Working Group. *BESS Patient Care Pathway: Subacromial Pain.* Shoulder & Elbow 2025;17(6S):713-724. doi:10.1177/17585732251374282. PMC12611748 | Subacromial pain, GRADE-based; includes red flags for the shoulder and referral routes | © The Author(s) 2025; reuse through SAGE permissions. Facts only | **Accepted.** Full text read (PDF from bess.ac.uk) |
| `nel-icb-2025-shoulder-pathway`: NHS North East London ICB. *Shoulder Pathway Guidelines.* Final version, circulated June 2025 | Local NHS primary-care pathway; red flag list that refers to BESS | No license stated. Facts only | **Accepted** as a corroborating source. Full text read |
| `rangan-2015-bess-frozen-shoulder`: Rangan A et al. *BESS/BOA Patient Care Pathways: Frozen Shoulder.* Shoulder & Elbow 2015;7(4):299-307. doi:10.1177/1758573215601779 | Frozen shoulder: definition, phases, assessment, red flags | © The Author(s) 2015; SAGE permissions. Facts only | **Accepted.** Full text read (PDF from bess.ac.uk) |
| `thomas-2016-bess-glenohumeral-oa`: Thomas M et al. *BESS/BOA Patient Care Pathways: Glenohumeral osteoarthritis.* Shoulder & Elbow 2016;8(3):203-214. doi:10.1177/1758573216644183 | Glenohumeral osteoarthritis: definition, assessment, red flags | © The Author(s); SAGE permissions. Facts only | **Accepted.** Full text read (PDF from bess.ac.uk) |
| `noorani-2019-bess-atraumatic-instability`: Noorani A et al. *BESS/BOA patient care pathways: Atraumatic shoulder instability.* Shoulder & Elbow 2019;11(1):60-70. doi:10.1177/1758573218815002 | Atraumatic instability: definition, assessment, red flags | © The Author(s); SAGE permissions. Facts only | **Accepted.** Full text read (PDF from bess.ac.uk) |
| BESS/BOA Patient Care Pathways (bess.ac.uk): Subacromial Shoulder Pain (2025), Atraumatic Shoulder Instability (2019), Glenohumeral Osteoarthritis (2016), Traumatic Anterior Instability (2015), Frozen Shoulder (2015) | Care pathways per condition | © British Elbow & Shoulder Society; public access, no reuse license. Facts only | Full texts needed |
| Diercks R et al. *Guideline for diagnosis and treatment of subacromial pain syndrome* (Dutch Orthopaedic Association, with the Royal Dutch Society for Physical Therapy). Acta Orthop 2014. PMC4062801 | Subacromial pain syndrome | CC BY-NC-ND. Facts only | Open access |
| NICE CKS: Shoulder pain | Primary-care summary | The CKS licence requires a commercial licence for commercial use outside the NHS | Not used without a licence |

### 2. Diagnostic accuracy of physical tests

| Source | Covers | License | Status |
|---|---|---|---|
| `gismervik-2017-shoulder-tests`: Gismervik SØ et al. *Physical examination tests of the shoulder: a systematic review and meta-analysis of diagnostic test performance.* BMC Musculoskelet Disord 2017;18:41. doi:10.1186/s12891-017-1400-0. PMC5267375 | Ranks single tests by diagnostic odds ratio across common shoulder diagnoses | **CC BY 4.0** | **Accepted.** Full text read (NCBI) |
| Hegedus EJ et al. Systematic review with meta-analysis of shoulder physical examination tests. Br J Sports Med 2008, updated 2012;46(14):964-978 | Pooled accuracy of individual tests and combinations | © BMJ. Facts only | Full text needed |
| Hanchard NC et al. *Physical tests for shoulder impingements and local lesions of bursa, tendon or labrum that may accompany impingement.* Cochrane 2013, CD007427. PMC6464770 | Tests for impingement and related lesions | © Cochrane/Wiley. Facts only | Open access copy in PMC |

### 2b. Exercise programs from trials

Trial protocols that describe their home exercises. All CC BY, so descriptions may be reused with attribution, including commercial use. Photos in the trial leaflets are third-party stock images and are **not** covered; we never reuse them. Trial results are in 2c.

| Source | Covers | License | Status |
|---|---|---|---|
| `clausen-2018-sexsi-protocol`: Clausen MB et al. *The Strengthening Exercises in Shoulder Impingement trial (SExSI): study protocol.* Trials 2018;19:154. doi:10.1186/s13063-018-2509-7. PMC5833202. Including Additional file 3 (intervention description) | Three home elastic band exercises for long-lasting subacromial pain, dosage, pain guidance | **CC BY 4.0** | **Accepted.** Full text and Additional file 3 read |
| `littlewood-2012-self-protocol`: Littlewood C et al. *Protocol for the SELF study.* BMC Musculoskelet Disord 2012;13:62. doi:10.1186/1471-2474-13-62. PMC3406993 | Self-managed loaded exercise for rotator cuff disorders, typical progression (Box 1), pain guidance | **CC BY 2.0** | **Accepted.** Full text read |
| `hopewell-2017-grasp-protocol`: Hopewell S et al. *Protocol for the GRASP trial.* BMJ Open 2017;7:e018004. doi:10.1136/bmjopen-2017-018004. PMC5683303 | Progressive home exercise for rotator cuff disorders, pain guidance; exercises not listed in the protocol | **CC BY 4.0** | **Accepted.** Full text read |
| `brealey-2017-uk-frost-protocol`: Brealey S et al. *United Kingdom Frozen Shoulder Trial (UK FROST): study protocol.* Trials 2017;18:614. doi:10.1186/s13063-017-2352-2. PMC5741880 | Frozen shoulder physiotherapy: graded home program from gentle pendular exercises to firm stretching; exercises not described | **CC BY 4.0** | **Accepted.** Full text read |
| `sheu-2026-frozen-shoulder-app`: Sheu YJ et al. *Mobile App-Guided Home Exercise Versus Conventional Pamphlet-Based Instruction After Corticosteroid Injection in Patients with Frozen Shoulder: A Pilot Randomized Trial.* Healthcare 2026;14:2647. doi:10.3390/healthcare14162647. PMC13512706 | Seven home exercises for frozen shoulder (named, with figures); pilot trial after injection | **CC BY 4.0** | **Accepted.** Full text read |

### 2c. Trial results (abstracts read)

| Source | Finding (our words) | License | Status |
|---|---|---|---|
| `clausen-2021-sexsi-results`: Clausen MB et al. *Effectiveness of Adding a Large Dose of Shoulder Strengthening to Current Nonoperative Care for Subacromial Impingement (SExSI Trial).* Am J Sports Med 2021. doi:10.1177/03635465211016008. PMC8411479 | Adding the SExSI home program to usual exercise-based care gave no clinically relevant extra benefit at 4 months; both groups improved | CC BY-NC-ND. Facts only | **Accepted.** Abstract read |
| `clausen-2025-sexsi-1-year`: Clausen MB et al. *1-Year Results From the SExSI trial.* Orthop J Sports Med 2025. doi:10.1177/23259671251374314. PMC12552776 | No difference at 1 year in disability, quality of life, sick leave, or surgery | CC BY-NC-ND. Facts only | **Accepted.** Abstract read |
| `clausen-2023-sexsi-catastrophising`: Clausen MB et al. Br J Sports Med 2023. doi:10.1136/bjsports-2022-106383. PMC10439263 | Secondary analysis: the extra exercise helped people with less pain catastrophising | CC BY-NC. Facts only | **Accepted.** Abstract read |
| `littlewood-2016-self-results`: Littlewood C et al. *A self-managed single exercise programme versus usual physiotherapy treatment for rotator cuff tendinopathy (SELF).* Clin Rehabil 2016. doi:10.1177/0269215515593784 | No significant difference between self-managed single exercise and usual physiotherapy at 3, 6, and 12 months; small trial with many missing follow-ups | Not open access. Facts only | **Accepted.** Abstract read |

### 3. Tests performed without a clinician

| Source | Covers | Status |
|---|---|---|
| Telehealth versus in-person shoulder examination for rotator cuff tears, 2021 (PubMed 32871264) | Clinician-guided remote exam compared with in-person exam | Abstract only; license not checked |
| Bari Shoulder Telemedicine Examination Protocol (B-STEP). PMC10381873 | Standard protocol for remote shoulder examination | License not checked |
| Shoulder Self-Administered Motion Evaluation, Orthopedics 2018 | Motion assessed by the patient, compared with the physician's exam | Citation to verify |

### 4. Supplementary

| Source | Note |
|---|---|
| StatPearls (NCBI Bookshelf) | Free, regularly updated reference chapters, for example on the shoulder examination and on single conditions. Believed to be CC BY-NC-ND; verify. Facts only. Useful for structure; the primary studies it cites are recorded as the evidence. **Automated access is blocked** (bot checks on NCBI and Europe PMC, 2026-12-01); it can only be read in a browser. |
| PEDro (pedro.org.au) | Free database of physiotherapy trials, systematic reviews, and guidelines. A search tool, not a source to cite. |
| Physiopedia | License for reuse is unclear (the copyright page could not be read). Its terms restrict commercial use and bulk extraction. Background reading only. |
| Textbooks | Optional. The MVP uses free primary sources. If needed, read through a library, not bought: Magee, *Orthopedic Physical Assessment*; Cleland et al., *Netter's Orthopaedic Clinical Examination: An Evidence-Based Approach*; Kisner & Colby, *Therapeutic Exercise*. Facts only, cited, never copied. Unlicensed copies (shared PDFs) are never used. |

## Findings that affect the product

1. **Most sources allow facts only.** Of the sources checked, only Gismervik 2017 is CC BY. Content must be written in our own words, with citations kept for every item (traceability, P-22).
2. **Single tests are weak.** The reviews above report that no single physical test can be recommended on its own to identify a condition, and the Cochrane review found insufficient evidence for choosing tests in primary care. This supports the existing rule that no condition becomes supported without findings from at least two different tests (D-54). Results must stay non-diagnostic.
3. **Self-performed tests are barely validated.** Almost all evidence comes from tests done by a clinician. Studies of remote exams are clinician-guided, and validation of fully self-performed tests is limited. This is the largest clinical risk for the movement-test UX. The reviewer must judge which tests are safe and meaningful without a clinician (P-21 constraint).
4. **Safety screening has a clear starting point.** The primary-care guideline (Rees 2021) and the BESS/BOA pathways include red flags and urgent referral.
5. **Exercises and media.** The guidelines describe kinds of exercise, not ready-made exercise programs with media. Specific exercises need review, and images and videos must be produced by us (T-34).

## Next steps

1. **Owner:** Review this list. Add, remove, or reprioritize sources.
2. Not now (owner, 2026-12-01): getting full texts that cannot be downloaded (for example Rees 2021, Mitchell 2005, JOSPT, BJSM).
3. Verify the license fields marked "verify" against each publisher.
4. Done: evidence storage is decided (D-84).
5. Proposed extraction order: safety screening (red flags) → MVP conditions (T-24) → movement tests (T-25) → interpretation rules → exercises.
6. **Owner:** Find a qualified reviewer (T-06) before public release.

## Neck (D-91)

First survey for the neck, the second region in D-91. Same reuse rules and priority as above. Contains **no clinical content** yet.

- **Status:** Draft, 2026-12-02. Waiting for the project owner's review.
- **Caution:** Details come from search results, abstracts, and publisher pages. Full texts were not read unless stated.

### Guidelines and reviews

| Source | Covers (from abstract or summary) | License | Status |
|---|---|---|---|
| `blanpied-2017-jospt-neck-pain`: Blanpied PR et al. *Neck Pain: Revision 2017.* JOSPT 2017;47(7):A1-A83. doi:10.2519/jospt.2017.0302 | Neck pain guideline: classification into neck pain with mobility deficits, with movement coordination impairments (including whiplash), with headaches, and with radiating pain; examination and interventions | © 2017 Orthopaedic Section, APTA, and JOSPT; reproduction allowed for educational purposes. Facts only | **Accepted** as the main source. Full text read in the official Chinese translation hosted on orthopt.org (recommendations, classification figure with symptoms and expected findings per category, interventions). The reviewer should check extracted items against the English original |
| `feller-2024-aop-neck-red-flags`: Feller D, Chiarotto A, Koes B, Maselli F, Mourad F. *Red flags for potential serious pathologies in people with neck pain: a systematic review of clinical practice guidelines.* Arch Physiother 2024;14:105-115. doi:10.33393/aop.2024.3245 | 114 red flags from 12 of 29 guidelines (fracture, cancer, infection, myelopathy, others); very little agreement between guidelines; mostly expert opinion | CC BY-NC 4.0. Facts only | **Accepted** for safety screening. Full text read. Red flags named by most guidelines: history of cancer and unexplained weight loss (cancer); fever and recent infection (infection); history of osteoporosis, corticosteroid use, and older age (osteoporotic fracture); Canadian C-Spine rule after trauma. The supplementary PDF (titled "Supplementary material 5" on the site) lists every red flag per guideline with its evidence level; read 2026-12-02 |
| `rushton-2023-jospt-ifompt-cervical`: Rushton A et al. *International Framework for Examination of the Cervical Region for Potential of Vascular Pathologies of the Neck Prior to Musculoskeletal Intervention.* JOSPT 2023;53(1):7-22. doi:10.2519/jospt.2022.11147 | Recognising possible vascular causes of neck pain and headache from the history | © JOSPT. Facts only | Candidate for safety screening. Full text needed (the IFOMPT PDF links return 404) |
| Côté P et al. *Management of neck pain and associated disorders: a clinical practice guideline from the OPTIMa Collaboration.* Eur Spine J 2016;25(7):2000-2022. doi:10.1007/s00586-016-4467-7 | Neck pain under six months: exclude serious pathology, reassure, stay active; recommends against some treatments | Not confirmed open access. Facts only | Candidate, corroborating |
| Childress MA, Stuek SJ. *Neck Pain: Initial Evaluation and Management.* Am Fam Physician 2020;102(3):150-156 | Primary-care overview including red flags | © AAFP. Facts only | Optional, corroborating |

### Exercise programs from trials

| Source | Covers | License | Status |
|---|---|---|---|
| `kashfi-2019-neck-exercise-protocol`: Kashfi P, Karimi N, Peolsson A, Rahnama L. *Deep neck muscle-specific training versus general exercises in chronic non-specific neck pain: protocol for an RCT.* BMC Musculoskelet Disord 2019;20:540. doi:10.1186/s12891-019-2880-x. PMC6857347 | Named specific and general neck exercises in tables, with dose (sets, repetitions, days per week, weekly progression) | **CC BY 4.0** | **Accepted** for neck exercises. Full text read 2026-12-03 (PMC): participants, both exercise tables, dose, and progression rule. Protocol only; trial results not read |
| Swiss office-worker neck exercise protocol, BMC Musculoskelet Disord 2020. doi:10.1186/s12891-020-03388-x | Workplace program with neck exercise | Likely CC BY (BMC); not confirmed | Not read; the publisher page needs a login for automated access |

### Notes

1. The safety review above reports that guidelines disagree on neck red flags and that most red flags rest on expert opinion. The neck safety questions will need the reviewer's attention (T-06).
2. Of the four JOSPT categories, only neck pain with mobility deficits clearly fits D-88 (muscle and tendon problems from exercise, posture, and work). Whiplash is already stopped by the injury question; radiating arm pain and headache need an owner decision.

## Lower back (D-91)

First survey for the lower back, the third region in D-91. Same reuse rules and priority as above. Contains **no clinical content** yet.

- **Status:** Draft, 2026-12-03. Waiting for the project owner's review.
- **Caution:** Details come from search results, abstracts, and publisher pages. Full texts were not read unless stated.

### Guidelines and reviews

| Source | Covers (from abstract or summary) | License | Status |
|---|---|---|---|
| `george-2021-jospt-low-back-pain`: George SZ, Fritz JM, Silfies SP, et al. *Interventions for the Management of Acute and Chronic Low Back Pain: Revision 2021.* JOSPT 2021;51(11):CPG1-CPG60. doi:10.2519/jospt.2021.0304 | Physical therapy interventions for acute and chronic low back pain, including exercise; grades A to C | © 2021 AOPT, APTA, and JOSPT; reproduction allowed for educational purposes. Facts only | **Accepted** for exercise recommendations. Summary of recommendations read 2026-12-03 (text extracted from the orthopt.org PDF); the body was not read |
| `delitto-2012-jospt-low-back-pain`: Delitto A, George SZ, Van Dillen L, et al. *Low Back Pain.* JOSPT 2012;42(4):A1-A57. PMID 22466247, PMC4893951 | Earlier version; classification into low back pain with mobility deficits, with movement coordination impairments, with related (referred) leg pain, and with radiating pain; examination | © JOSPT; no reuse statement in the PMC copy. Facts only | **Accepted** for classification, examination, and red flags. Full text read on PMC 2026-12-03 (author manuscript; journal page numbers not shown): Table 4 (red flags with accuracy), Table 5 and the classification section, examination measures, interventions with grades, clinical course |
| `verhagen-2016-esj-lbp-red-flags`: Verhagen AP, Downie A, Popal N, Maher C, Koes BW. *Red flags presented in current low back pain guidelines: a review.* Eur Spine J 2016;25:2788-2802. doi:10.1007/s00586-016-4684-0 | 16 guidelines, 46 red flags for cancer, fracture, cauda equina syndrome, and infection; little agreement and little accuracy evidence | **CC BY 4.0** | **Accepted** for safety screening. Full text read 2026-12-03, including Tables 1 to 3 (red flags per guideline). Named by most guidelines: history of cancer (all), unexplained weight loss (all but three), major trauma, steroid or immunosuppressant use, fever (12), intravenous drug use (11), saddle numbness and bladder problems (9 each, cauda equina) |
| `finucane-2020-jospt-spinal-red-flags`: Finucane LM, Downie A, Mercer C, et al. *International Framework for Red Flags for Potential Serious Spinal Pathologies.* JOSPT 2020;50(7):350-372. doi:10.2519/jospt.2020.9971 | IFOMPT framework: cauda equina syndrome, fracture, malignancy, infection; red flags as a reasoning tool, not a checklist | © JOSPT. Facts only | Candidate, corroborating. A repository copy was blocked for automated download |
| WHO. *Guideline for non-surgical management of chronic primary low back pain in adults in primary and community care settings.* 2023. ISBN 9789240081789 | Chronic primary low back pain: recommended and not recommended treatments, including exercise programmes | CC BY-NC-SA 3.0 IGO. Facts only (share-alike) | Candidate, corroborating |
| NICE NG59. *Low back pain and sciatica in over 16s: assessment and management.* 2016, updated 2020 | Assessment and management; exercise matched to the person; group exercise | © NICE; reuse terms not checked. Facts only | Optional, corroborating |

### Exercise programs from trials

| Source | Covers | License | Status |
|---|---|---|---|
| `magalhaes-2013-bmc-lbp-exercise-protocol`: Magalhães MO, França FJR, Burke TN, et al. *Efficacy of graded activity versus supervised exercises in patients with chronic non-specific low back pain: protocol of a randomised controlled trial.* BMC Musculoskelet Disord 2013;14:36. doi:10.1186/1471-2474-14-36. PMC3626692 | Supervised exercise group, Table 1: stretching, strengthening, and motor control exercises with positions and doses | **CC BY 2.0** | **Accepted** for lower back exercises. Methods and tables read 2026-12-03 (PMC) |
| `feng-2025-jpr-lbp-exercise-protocol`: Feng Y, Jia C, Liu H, et al. *Effect of Telemedicine-Supported Structured Exercise Program in Patients with Chronic Low Back Pain: Study Protocol for a Randomized Controlled Trial.* J Pain Res 2025;18:2809-2822. doi:10.2147/JPR.S518072. PMC12153955 | Home program, Table 2: core stability and motor control exercises with sets and repetitions for weeks 1-4 and 5-8 | CC BY-NC 4.0. Facts only | **Accepted** for exercise names and doses only. Methods and Table 2 read 2026-12-03 (PMC) |

Checked and not used: an F1000Research protocol (Islam et al., 11:1352, CC BY 4.0) lists exercise categories only and is supervised; a Trials protocol (Zheng et al. 2023, PMC10680338, CC BY 4.0) names no exercises. A BMJ Open protocol (Farragher et al.) is CC BY-NC.

### Notes

1. As for the neck, red flags differ between guidelines and rest mostly on consensus (Verhagen 2016). The lower back adds cauda equina signs (saddle numbness, new bladder or bowel problems, weakness or numbness in both legs), which D-91 names as part of safety screening.
2. Decisions needed from the owner before the next step:
   - **Which conditions.** The 2012 JOSPT classification has four groups, like the neck. Low back pain with mobility deficits is the closest match to the neck choice. Many guidelines (NICE, WHO) instead treat "non-specific low back pain" as one group.
   - **Leg pain.** Pain spreading down the leg (sciatica, radiating pain) could be handled like arm symptoms for the neck: a safety question that sends users to a professional.
   - **Exercise source.** A CC BY trial protocol still has to be found.

## Knee (D-91)

First survey for the knee, the fourth region in D-91. Same reuse rules and priority as above. Contains **no clinical content** yet.

- **Status:** Draft, 2026-12-03. Waiting for the project owner's review.
- **Caution:** Details come from search results, abstracts, and publisher pages. Full texts were not read unless stated.

### Guidelines and reviews

| Source | Covers (from abstract or summary) | License | Status |
|---|---|---|---|
| `willy-2019-jospt-patellofemoral-pain`: Willy RW, Hoglund LT, Barton CJ, et al. *Patellofemoral Pain: Clinical Practice Guidelines Linked to the ICF From the Academy of Orthopaedic Physical Therapy of the APTA.* JOSPT 2019;49(9):CPG1-CPG95. doi:10.2519/jospt.2019.0302. PMID 31475628 | Diagnosis, classification, examination, and interventions for patellofemoral pain; favours exercise therapy; no evidence for passive treatments alone | © JOSPT. Facts only | **Candidate, main source for patellofemoral pain** (condition chosen 2026-12-03). Full text not reachable by automated download (jospt.org 403, orthopt.org 404); the owner may need to provide a copy, or it can be read in a browser |
| `bunt-2018-afp-knee-pain`: Bunt CW, Jonas CE, Chang JG. *Knee Pain in Adults and Adolescents: The Initial Evaluation.* Am Fam Physician 2018;98(9):576-585. PMID 30325638 | Initial evaluation of knee pain: urgent causes, differential diagnosis by location (Table 1), Ottawa knee rule (grade A) | © AAFP; personal use only. Facts only | **Accepted** for safety screening and common causes. Read 2026-12-03 (about two thirds verbatim, the rest as a summary): urgent referral after trauma with severe pain, immediate swelling, instability, or inability to bear weight; fever, swelling, and redness with limited movement (possible joint infection); a knee locked in flexion; acute atraumatic pain (infection, gout); in adolescents, pain at rest or at night (possible tumour) and hip problems referring to the knee. Table 1: patellofemoral pain (anterior pain, worse with prolonged sitting and stairs) and knee osteoarthritis (age over 50, stiffness when starting to move, pain with weight bearing, crepitus) |
| `storari-2025-medicina-red-flag-definitions`: Storari L, Piai J, Zitti M, et al. *Standardized Definition of Red Flags in Musculoskeletal Care: A Comprehensive Review of Clinical Practice Guidelines.* Medicina 2025;61(6):1002. doi:10.3390/medicina61061002. PMC12195327 | How red flags are defined in musculoskeletal guidelines (14 documents); knee entries only from a hip and knee osteoarthritis guideline | **CC BY 4.0** | Candidate, corroborating. Knee entries (warm, swollen, red knee; severe locking) seen only in a summary, not verified |
| `marra-2020-afp-pfp-guideline-summary`: Marra J. *Patellofemoral Pain: Guidelines from the American Physical Therapy Association.* Am Fam Physician 2020;102(7):442-443 | Summary of the JOSPT 2019 patellofemoral pain guideline: diagnosis (squatting, stairs, prolonged sitting as the most accurate tests), risk factors, course, exercise and other treatments; no grades | © AAFP; personal use only. Facts only | **Accepted** as a stand-in for the JOSPT guideline. Read 2026-12-03 (PDF text extracted) |
| NICE NG226. *Osteoarthritis in over 16s: diagnosis and management.* 2022 | Clinical diagnosis of osteoarthritis without imaging; therapeutic exercise as core treatment; weight loss | © NICE. Facts only | Candidate for knee osteoarthritis. The page refused automated access (403) |
| Crossley KM, et al. *2016 Patellofemoral pain consensus statement from the 4th International Patellofemoral Pain Research Retreat.* Br J Sports Med 2016 | Consensus on terminology, assessment, and exercise for patellofemoral pain | Not confirmed (likely CC BY-NC). Facts only | Candidate, corroborating. Not read |

### Exercise programs from trials

| Source | Covers | License | Status |
|---|---|---|---|
| `hong-2023-bmc-pfp-home-exercise`: Hong QM, Wang HN, Liu XH, Zhou WQ, Zhang X, Luo XB. *Home-based exercise program and health education in patients with patellofemoral pain: a randomized controlled trial.* BMC Musculoskelet Disord 2023;24:896. doi:10.1186/s12891-023-07027-z | Six-week home program for patellofemoral pain, Table 1: hamstring stretch, bridge with deep abdominal contraction, standing balance on a cushion, side-lying hip abduction, clam with a band, calf raises, knee extension exercises, single-leg wall squat (0 to 60 degrees); doses; pain rule (reduce when pain exceeds 20 of 100 mm). Ages 18 to 40, anterior knee pain over 4 weeks without injury; results: less pain and better function than education alone | **CC BY 4.0** | **Accepted** for knee exercises. Full text read 2026-12-03 (PDF from the publisher) |

### Notes

1. No knee-specific review of red flags was found, unlike for the neck (Feller 2024) and lower back (Verhagen 2016). The safety questions would rest on a clinical review (Bunt 2018) and general musculoskeletal red flags.
2. Decisions needed from the owner before the next step:
   - **Which condition.** Patellofemoral pain (pain at the front of the knee with stairs, squatting, and sitting; younger and active people) fits D-88 best and has a CC BY home exercise program. Knee osteoarthritis is very common in people over about 50 and has exercise as core treatment, but it is recognised mainly from age and history rather than movement tests.
   - **Main guideline access.** The JOSPT patellofemoral pain guideline could not be downloaded automatically.

## Elbow (D-91)

Survey for the elbow, the fifth region in D-91. Same reuse rules as above. Status: draft, 2026-12-03. Choices made by Claude Code's recommendation, accepted in advance by the owner ("proceed as recommended until all regions are done", 2026-12-03).

| Source | Covers | License | Status |
|---|---|---|---|
| `lucado-2022-jospt-lateral-elbow-pain`: Lucado AM, Day JM, Vincent JI, et al. *Lateral Elbow Pain and Muscle Function Impairments: Clinical Practice Guidelines.* JOSPT 2022;52(12):CPG1-CPG111. doi:10.2519/jospt.2022.0302 | Lateral elbow tendinopathy: incidence, course, diagnosis (pain at the lateral epicondyle with palpation, resisted wrist or middle finger extension, and stretch; Tables 5 to 7), differential diagnosis, interventions with grades, exercise dosing | © 2022 AHUEPT, AOPT, APTA, and JOSPT; reproduction allowed for educational purposes. Facts only | **Accepted, main source.** Text extracted from the orthopt.org PDF 2026-12-03; summary of recommendations, prevalence, clinical course, diagnosis, differential diagnosis, and the therapeutic exercise section read |
| `swisher-2026-afp-elbow-pain`: Swisher J, Burbank K, Goldman JT. *Elbow Pain in Adults: Evaluation and Differential Diagnosis.* Am Fam Physician 2026;114(5):469-483 | Red flags for elbow pain; lateral elbow tendinopathy as the most common specific diagnosis; SORT recommendations | © AAFP; personal use only. Facts only | **Accepted** for red flags. Abstract, introduction, and SORT table read 2026-12-03; the body is paywalled. Red flags: fever or systemic illness, rapidly progressive swelling or redness, pain out of proportion to examination, inability to move the elbow, neurovascular compromise, progressive neurologic deficits, high-energy trauma |

No CC BY trial protocol with a home exercise program was found. The exercises are taken from the guideline's exercise section (facts only, our own descriptions).

## Hip (D-91)

Survey for the hip, the sixth region in D-91. Same reuse rules as above. Status: draft, 2026-12-03. Choices made by Claude Code's recommendation, accepted in advance by the owner.

| Source | Covers | License | Status |
|---|---|---|---|
| `mellor-2016-bmc-leap-protocol`: Mellor R, Grimaldi A, Wajswelner H, et al. *Exercise and load modification versus corticosteroid injection versus 'wait and see' for persistent gluteus medius/minimus tendinopathy (the LEAP trial): a protocol for a randomised clinical trial.* BMC Musculoskelet Disord 2016;17:196. doi:10.1186/s12891-016-1043-6 | Gluteal tendinopathy: background (prevalence, women 40 to 60, sleep disturbance, compression as a cause), selection criteria and clinical tests (palpation, single leg stance, FADER, FABER, adduction), home exercise program with doses (Table 3), pain rules | **CC BY 4.0** | **Accepted, main source.** Full text read 2026-12-03 (publisher PDF) |
| `grimaldi-2017-bjsm-gluteal-tendinopathy-tests`: Grimaldi A, Mellor R, Nicolson P, et al. *Utility of clinical tests to diagnose MRI-confirmed gluteal tendinopathy in patients presenting with lateral hip pain.* Br J Sports Med 2017;51(6):519-524. PMID 27633027 | Accuracy of clinical tests against MRI in 65 people: pain within 30 s of single leg stance (specificity 100%, positive likelihood ratio about 12); no pain on palpation (sensitivity 80%) helps rule it out | © BMJ. Facts only | **Accepted** for tests, from the abstract only (read via search results 2026-12-03) |
| `wilson-2014-afp-hip-pain`: Wilson JJ, Furukawa M. *Evaluation of the Patient with Hip Pain.* Am Fam Physician 2014;89(1):27-34 | Hip pain by location; fractures in older adults; septic arthritis (acute atraumatic anterior pain with impaired weight bearing; fever); lumbar radicular pain hard to separate from hip pain; greater trochanteric pain syndrome (lateral hip pain in 10% to 25%; cannot sleep on the affected side; insidious onset; female predominance) | © AAFP. Facts only | **Accepted** for red flags and background. Read 2026-12-03 on the AAFP site (about three quarters verbatim; the treatment part of the trochanteric section was not read). A red flag list first taken from a search excerpt (fever, night sweats, weight loss, and others) turned out not to be in this article and was removed |

Not found: a guideline for greater trochanteric pain syndrome. The JOSPT hip guidelines (hip osteoarthritis 2017; nonarthritic hip joint pain 2014) cover groin and joint pain, which is not assessed here.

## Ankle and foot (D-91)

Survey for the ankle and foot, the seventh region in D-91. Status: draft, 2026-12-03. Choices made by Claude Code's recommendation, accepted in advance by the owner.

| Source | Covers | License | Status |
|---|---|---|---|
| `koc-2023-jospt-heel-pain`: Koc TA, Bise CG, Neville C, Carreira D, Martin RL, McDonough CM. *Heel Pain – Plantar Fasciitis: Revision 2023.* JOSPT 2023;53(12):CPG1-CPG39. doi:10.2519/jospt.2023.0303 | Plantar heel pain: risk factors, diagnosis (first-step pain, palpation of the plantar fascia insertion, windlass test, negative tarsal tunnel tests), differential diagnosis, examination, interventions with grades (stretching A, resistance training B) | © 2023 AOPT, APTA; reproduction allowed for educational purposes. Facts only | **Accepted, main source.** Published version from orthopt.org (not the draft file), text extracted 2026-12-03; summary, diagnosis, differential diagnosis, examination, and stretching sections read |
| `riel-2020-trials-fix-heel-protocol`: Riel H, Vicenzino B, Olesen JL, Jensen MB, Ehlers LH, Rathleff MS. *Corticosteroid injection plus exercise versus exercise, beyond advice and a heel cup for patients with plantar fasciopathy: protocol for a randomised clinical superiority trial (the FIX-Heel trial).* Trials 2020;21:5. doi:10.1186/s13063-019-3977-0 | Self-dosed heavy-slow heel raise with a towel under the toes (Table 1), every other day, tolerable pain allowed | **CC BY 4.0** | **Accepted** for the heel raise. Methods and Table 1 read 2026-12-03 (publisher PDF) |
| `franettovich-2020-jfar-feet-protocol`: Franettovich Smith MM, Collins NJ, Mellor R, et al. *Foot exercise plus education versus wait and see for the treatment of plantar heel pain (FEET trial): a protocol for a feasibility study.* J Foot Ankle Res 2020;13:20. doi:10.1186/s13047-020-00384-1 | Inclusion criteria for plantar heel pain; a 12-week foot muscle program (Table 1 not extracted) | **CC BY 4.0** | Accepted for inclusion criteria only; its exercise table could not be read from the PDF text |

No review of foot red flags was found; the safety questions use the guideline's differential diagnosis and the trials' exclusions.

## Wrist and hand (D-91)

Survey for the wrist and hand, the last region in D-91. Status: draft, 2026-12-03. Choices made by Claude Code's recommendation, accepted in advance by the owner.

| Source | Covers | License | Status |
|---|---|---|---|
| `shehab-2013-afp-wrist-pain`: Shehab RS, Mirabelli MH. *Evaluation and Diagnosis of Wrist Pain: A Case-Based Approach.* Am Fam Physician 2013;87(8):568-573 | Acute and chronic causes of wrist pain (Tables 1 and 2); scaphoid fracture (no reliable clinical test to rule it out); nerve symptoms; systemic causes; de Quervain tenosynovitis (women 30 to 50, new mothers, Finkelstein test with good sensitivity and specificity, grade C) | © AAFP; personal use only. Facts only | **Accepted.** Read 2026-12-03 on the AAFP site; it does not describe de Quervain treatment |
| `fakoya-2023-cureus-de-quervain`: Fakoya AO, Tarzian M, Sabater EL, Burgos DM, Maldonado Marty GI. *De Quervain's Disease: A Discourse on Etiology, Diagnosis, and Treatment.* Cureus 2023;15(4):e38079. doi:10.7759/cureus.38079. PMC10208847 | Narrative review: epidemiology (three times more common in women, pregnancy and after birth, repetitive thumb and wrist use), Finkelstein, Eichhoff, and WHAT tests with accuracy, conservative treatment (splint, injection, hand therapy with tendon gliding exercises starting with isometrics) | **CC BY** | **Accepted.** About 57% read verbatim 2026-12-03 (PMC); no exercise doses given |

No guideline for de Quervain tenosynovitis and no trial protocol with dosed home exercises were found. The exercises are therefore offered without a sourced dose.
