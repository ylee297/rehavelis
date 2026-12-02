"""Development only: load the sources and DRAFT public pages (D-89, D-90).

Sources are the accepted entries of docs/clinical-sources.md (metadata only,
D-84). Page texts are written in our own words from the notes in
content/shoulder/ (see content/shoulder/pages.md for where each part comes
from). They are NOT reviewed by a professional (T-06) and say so.

Run after `seed_shoulder_draft`, which creates the conditions the pages link to.
"""

import datetime

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from anatomy.models import BodyRegion
from clinical_knowledge.models import Condition, EvidenceSource
from content.models import EducationPage, EducationPageVersion
from core.versioning import VersionStatus

DRAFT = "Draft, not reviewed by a professional."
PUBLISHED = {"status": VersionStatus.PUBLISHED, "major": 0, "minor": 1, "patch": 0}
# The register records the survey dates, not a date per source.
ACCESSED = datetime.date(2026, 12, 1)

G = EvidenceSource.SourceType.GUIDELINE
R = EvidenceSource.SourceType.SYSTEMATIC_REVIEW
S = EvidenceSource.SourceType.STUDY
FACTS = EvidenceSource.Reuse.FACTS_ONLY
CC = EvidenceSource.Reuse.ATTRIBUTION

# key, citation, type, year, identifiers, reuse, license note
SOURCES = [
    (
        "desmeules-2025-jospt-rotator-cuff",
        "Desmeules F et al. Rotator Cuff Tendinopathy Diagnosis, Nonsurgical Medical Care, and "
        "Rehabilitation: A Clinical Practice Guideline. J Orthop Sports Phys Ther. "
        "2025;55(4):235-274.",
        G,
        2025,
        {"doi": "10.2519/jospt.2025.13182"},
        FACTS,
        "© JOSPT, Inc.",
    ),
    (
        "kelley-2013-jospt-adhesive-capsulitis",
        "Kelley MJ et al. Shoulder Pain and Mobility Deficits: Adhesive Capsulitis. "
        "J Orthop Sports Phys Ther. 2013;43(5):A1-A31.",
        G,
        2013,
        {
            "url": "https://www.orthopt.org/uploads/content_files/ICF/Updated_Guidelines/"
            "Shoulder_Guidelines_AdhesiveCapsulitis_JOSPT_May_2013.pdf"
        },
        FACTS,
        "© JOSPT",
    ),
    (
        "pandey-2025-bess-subacromial",
        "Pandey RA, Singh HP, BESS Subacromial Pain Working Group. BESS Patient Care Pathway: "
        "Subacromial Pain. Shoulder & Elbow. 2025;17(6S):713-724.",
        G,
        2025,
        {"doi": "10.1177/17585732251374282", "pmcid": "PMC12611748"},
        FACTS,
        "© The Author(s) 2025",
    ),
    (
        "nel-icb-2025-shoulder-pathway",
        "NHS North East London Integrated Care Board. Shoulder Pathway Guidelines. 2025.",
        G,
        2025,
        {
            "url": "https://primarycare.northeastlondon.icb.nhs.uk/wp-content/uploads/2025/09/"
            "Final-Shoulder-Pathway-Guidelines_May-2025-002.pdf"
        },
        FACTS,
        "",
    ),
    (
        "rangan-2015-bess-frozen-shoulder",
        "Rangan A et al. BESS/BOA Patient Care Pathways: Frozen Shoulder. Shoulder & Elbow. "
        "2015;7(4):299-307.",
        G,
        2015,
        {"doi": "10.1177/1758573215601779"},
        FACTS,
        "© The Author(s) 2015",
    ),
    (
        "thomas-2016-bess-glenohumeral-oa",
        "Thomas M et al. BESS/BOA Patient Care Pathways: Glenohumeral osteoarthritis. "
        "Shoulder & Elbow. 2016;8(3):203-214.",
        G,
        2016,
        {"doi": "10.1177/1758573216644183"},
        FACTS,
        "© The Author(s)",
    ),
    (
        "noorani-2019-bess-atraumatic-instability",
        "Noorani A et al. BESS/BOA patient care pathways: Atraumatic shoulder instability. "
        "Shoulder & Elbow. 2019;11(1):60-70.",
        G,
        2019,
        {"doi": "10.1177/1758573218815002"},
        FACTS,
        "© The Author(s)",
    ),
    (
        "gismervik-2017-shoulder-tests",
        "Gismervik SØ et al. Physical examination tests of the shoulder: a systematic review and "
        "meta-analysis of diagnostic test performance. BMC Musculoskelet Disord. 2017;18:41.",
        R,
        2017,
        {"doi": "10.1186/s12891-017-1400-0", "pmcid": "PMC5267375"},
        CC,
        "CC BY 4.0",
    ),
    (
        "clausen-2018-sexsi-protocol",
        "Clausen MB et al. The Strengthening Exercises in Shoulder Impingement trial (SExSI): "
        "study protocol. Trials. 2018;19:154.",
        S,
        2018,
        {"doi": "10.1186/s13063-018-2509-7", "pmcid": "PMC5833202"},
        CC,
        "CC BY 4.0",
    ),
    (
        "littlewood-2012-self-protocol",
        "Littlewood C et al. Protocol for the SELF study. BMC Musculoskelet Disord. 2012;13:62.",
        S,
        2012,
        {"doi": "10.1186/1471-2474-13-62", "pmcid": "PMC3406993"},
        CC,
        "CC BY 2.0",
    ),
    (
        "hopewell-2017-grasp-protocol",
        "Hopewell S et al. Protocol for the GRASP trial. BMJ Open. 2017;7:e018004.",
        S,
        2017,
        {"doi": "10.1136/bmjopen-2017-018004", "pmcid": "PMC5683303"},
        CC,
        "CC BY 4.0",
    ),
    (
        "brealey-2017-uk-frost-protocol",
        "Brealey S et al. United Kingdom Frozen Shoulder Trial (UK FROST): study protocol. "
        "Trials. 2017;18:614.",
        S,
        2017,
        {"doi": "10.1186/s13063-017-2352-2", "pmcid": "PMC5741880"},
        CC,
        "CC BY 4.0",
    ),
    (
        "sheu-2026-frozen-shoulder-app",
        "Sheu YJ et al. Mobile App-Guided Home Exercise Versus Conventional Pamphlet-Based "
        "Instruction After Corticosteroid Injection in Patients with Frozen Shoulder: A Pilot "
        "Randomized Trial. Healthcare. 2026;14:2647.",
        S,
        2026,
        {"doi": "10.3390/healthcare14162647", "pmcid": "PMC13512706"},
        CC,
        "CC BY 4.0",
    ),
    (
        "clausen-2021-sexsi-results",
        "Clausen MB et al. Effectiveness of Adding a Large Dose of Shoulder Strengthening to "
        "Current Nonoperative Care for Subacromial Impingement (SExSI Trial). "
        "Am J Sports Med. 2021.",
        S,
        2021,
        {"doi": "10.1177/03635465211016008", "pmcid": "PMC8411479"},
        FACTS,
        "CC BY-NC-ND",
    ),
    (
        "clausen-2025-sexsi-1-year",
        "Clausen MB et al. 1-Year Results From the SExSI trial. Orthop J Sports Med. 2025.",
        S,
        2025,
        {"doi": "10.1177/23259671251374314", "pmcid": "PMC12552776"},
        FACTS,
        "CC BY-NC-ND",
    ),
    (
        "clausen-2023-sexsi-catastrophising",
        "Clausen MB et al. SExSI trial, secondary analysis on pain catastrophising. "
        "Br J Sports Med. 2023.",
        S,
        2023,
        {"doi": "10.1136/bjsports-2022-106383", "pmcid": "PMC10439263"},
        FACTS,
        "CC BY-NC",
    ),
    (
        "littlewood-2016-self-results",
        "Littlewood C et al. A self-managed single exercise programme versus usual "
        "physiotherapy treatment for rotator cuff tendinopathy (SELF). Clin Rehabil. 2016.",
        S,
        2016,
        {"doi": "10.1177/0269215515593784"},
        FACTS,
        "",
    ),
]

# content/shoulder/pages.md
PAGES = [
    (
        "shoulder",
        None,
        "Shoulder pain",
        "What Rehavelis covers about shoulder pain, and when to get medical help first.",
        [
            (
                "What this site covers",
                [
                    "Rehavelis looks at shoulder pain from the muscles and tendons around the "
                    "shoulder, such as pain linked to exercise, posture, or work. It does not "
                    "give a diagnosis and does not replace a professional.",
                ],
            ),
            (
                "Common kinds of shoulder pain",
                [
                    "Problems with the rotator cuff, the group of tendons around the shoulder, "
                    "make up more than half of shoulder conditions.",
                    "Another group is a shoulder that is both painful and stiff, as with a "
                    "frozen shoulder or wear of the joint.",
                ],
            ),
            (
                "Pain that may come from the neck",
                [
                    "Pain on top of the shoulder or around the shoulder blade can also come from "
                    "the neck, especially if moving the neck sets it off, or if it spreads below "
                    "the elbow, with or without tingling. A professional can check this.",
                ],
            ),
            (
                "When to get medical help first",
                [
                    "Do not use this site. Get medical help if your pain started with an injury "
                    "such as a fall or a blow, if you suddenly cannot lift your arm after an "
                    "injury, or if your shoulder has come out of its joint.",
                    "Also get medical help for redness over the shoulder with a fever or chills, "
                    "a new lump or swelling, a history of cancer, or pain and swelling in several "
                    "joints. This site is not for people under 18.",
                ],
            ),
        ],
    ),
    (
        "rotator-cuff-related-pain",
        "rotator-cuff-related-pain",
        "Rotator cuff related shoulder pain",
        "Pain from the tendons around the shoulder, the most common kind of shoulder pain.",
        [
            (
                "What it is",
                [
                    "The rotator cuff is a group of tendons around the shoulder. Pain can come "
                    "from these tendons and from the area under the top of the shoulder blade.",
                    "Guidelines group several names under this heading, including tendinopathy, "
                    "subacromial pain, and bursitis, as well as partial tears.",
                ],
            ),
            (
                "How common it is",
                ["Rotator cuff problems make up more than half of shoulder conditions."],
            ),
            (
                "What it often feels like",
                [
                    "Pain in the middle part of the movement when you lift your arm, made worse "
                    "by activities at or above shoulder height. It usually starts gradually, "
                    "without a clear injury.",
                ],
            ),
            (
                "How it usually goes",
                [
                    "It usually gets better with self-management and exercise. If it has not "
                    "improved after about 12 weeks of care, guidelines advise seeing a "
                    "specialist.",
                ],
            ),
            (
                "What else it can be",
                [
                    "Other problems can feel similar: a stiff shoulder, wear of the joint, a full "
                    "tear of a tendon, an unstable shoulder, or pain from the neck. A "
                    "professional can tell them apart.",
                ],
            ),
        ],
    ),
    (
        "stiff-painful-shoulder",
        "stiff-painful-shoulder",
        "Stiff, painful shoulder",
        "A shoulder that is painful and hard to move, as with a frozen shoulder or wear of the "
        "joint.",
        [
            (
                "What it is",
                [
                    "A frozen shoulder and wear of the shoulder joint (osteoarthritis) look alike "
                    "on examination. Both make the shoulder painful and stiff, with movement lost "
                    "in every direction, especially when turning the arm outward with the elbow "
                    "at the side.",
                    "An X-ray is usually needed to tell them apart, so Rehavelis shows them as "
                    "one group.",
                ],
            ),
            (
                "Frozen shoulder",
                [
                    "It usually affects people in their 40s to 60s. It starts gradually and gets "
                    "worse, and pain at night is common.",
                    "It often goes through a painful phase, a stiff phase, and a recovery phase, "
                    "which can take months to years. It is linked to diabetes and thyroid "
                    "disease.",
                ],
            ),
            (
                "Wear of the shoulder joint",
                [
                    "The joint surfaces wear, which causes pain, loss of movement, and difficulty "
                    "using the arm.",
                ],
            ),
            (
                "What to do",
                [
                    "See a professional to find out which one it is. This usually includes an "
                    "X-ray.",
                ],
            ),
        ],
    ),
]


class Command(BaseCommand):
    help = "Development only: load the sources and DRAFT public pages (not reviewed)."

    @transaction.atomic
    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError("Draft content is for development only (DEBUG must be on).")
        conditions = {c.key: c for c in Condition.objects.filter(key__in=[p[1] for p in PAGES])}
        if len(conditions) != 2:
            raise CommandError("Run seed_shoulder_draft first: it creates the conditions.")
        if EducationPage.objects.filter(key__in=[p[0] for p in PAGES]).exists():
            raise CommandError("Draft pages already exist. Nothing was changed.")

        for key, citation, kind, year, ids, reuse, note in SOURCES:
            EvidenceSource.objects.get_or_create(
                key=key,
                defaults={
                    "citation": citation,
                    "source_type": kind,
                    "year": year,
                    "reuse": reuse,
                    "license_note": note,
                    "accessed_on": ACCESSED,
                    **ids,
                },
            )

        region = BodyRegion.objects.get(key="shoulder")
        for key, condition, title, summary, sections in PAGES:
            page = EducationPage.objects.create(
                key=key, region=region, condition=conditions.get(condition)
            )
            EducationPageVersion.objects.create(
                item=page,
                title=title,
                summary=f"{summary} ({DRAFT})",
                sections=[{"heading": h, "paragraphs": p} for h, p in sections],
                **PUBLISHED,
            )
        self.stdout.write(f"Loaded {len(SOURCES)} sources and {len(PAGES)} draft pages.")
