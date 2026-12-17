# Fictional sample résumés. Every name, employer and contact detail is invented.
SAMPLES = [
    {
        "id": "warehouse",
        "label": "Skilled trades and operations",
        "note": "Leads with scale and safety",
        "name": "Maria Lopez",
        "title": "Warehouse Lead",
        "contact": "Fort Worth, Texas · maria.lopez@example.com · (555) 010-0187",
        "summary": "Warehouse lead with eight years in distribution. Runs a shift crew, keeps inventory accurate and holds a clean safety record.",
        "jobs": [
            ("Warehouse Lead", "Lone Star Distribution, Fort Worth", "2021 – Present", [
                "Lead a 14-person evening shift across receiving, picking and outbound loading.",
                "Run weekly cycle counts and resolve inventory discrepancies with the day supervisor.",
                "Train new hires on forklift safety, scanner workflow and dock procedures.",
            ]),
            ("Forklift Operator", "Trinity Supply Co., Arlington", "2017 – 2021", [
                "Loaded and unloaded trailers on a three-door dock using sit-down and reach forklifts.",
                "Moved stock between receiving and racking and kept aisles clear for inspections.",
                "Promoted to lead after covering shift lead duties during peak season.",
            ]),
        ],
        "skills": "Forklift (sit-down, reach) · Cycle counting · RF scanners · Shift scheduling · OSHA 10",
        "education": ("Burleson High School", "Diploma, 2016"),
    },
    {
        "id": "healthcare",
        "label": "Healthcare and administration",
        "note": "Duties first, in the clinic's own language",
        "name": "Dana Whitfield",
        "title": "Medical Office Coordinator",
        "contact": "Cleburne, Texas · dana.whitfield@example.com · (555) 010-0244",
        "summary": "Front-office coordinator for a busy family practice. Keeps the schedule moving, insurance details accurate and patients informed.",
        "jobs": [
            ("Medical Office Coordinator", "Brazos Family Clinic, Cleburne", "2020 – Present", [
                "Check in patients, verify insurance and collect copays at a four-provider practice.",
                "Manage the appointment schedule and coordinate follow-ups and referrals.",
                "Answer patient calls and portal messages and route clinical questions to nursing staff.",
            ]),
            ("Patient Services Representative", "Johnson County Urgent Care, Joshua", "2017 – 2020", [
                "Registered walk-in patients and updated records in the electronic health record.",
                "Prepared daily payment reports and reconciled the front-desk cash drawer.",
                "Trained two new representatives on registration and privacy procedures.",
            ]),
        ],
        "skills": "Patient scheduling · Insurance verification · EHR data entry · HIPAA privacy · Bilingual English and Spanish",
        "education": ("Hill College", "Medical Office Administration Certificate, 2017"),
    },
    {
        "id": "retail",
        "label": "Retail and customer service",
        "note": "Volume and problem-solving, plainly stated",
        "name": "Marcus Reed",
        "title": "Customer Service Supervisor",
        "contact": "Burleson, Texas · marcus.reed@example.com · (555) 010-0319",
        "summary": "Customer service supervisor who keeps the front end calm on busy days, trains new staff and resolves problems the first time.",
        "jobs": [
            ("Customer Service Supervisor", "Hometown Market, Burleson", "2022 – Present", [
                "Supervise the service desk and eight checkout lanes during evening and weekend shifts.",
                "Resolve returns, price checks and order problems, and escalate fraud concerns to management.",
                "Coach new cashiers on registers, returns and store policy during their first two weeks.",
            ]),
            ("Cashier", "Hometown Market, Burleson", "2019 – 2022", [
                "Handled cash, card and benefits transactions accurately at a high-volume register.",
                "Helped customers locate products and placed special orders for out-of-stock items.",
                "Promoted to supervisor after covering service-desk shifts.",
            ]),
        ],
        "skills": "Point-of-sale systems · Returns and exchanges · Cash handling · Team coaching · Conflict resolution",
        "education": ("Joshua High School", "Diploma, 2019"),
    },
    {
        "id": "office",
        "label": "Early career and office",
        "note": "School and part-time work, given their due",
        "name": "Ava Chen",
        "title": "Office Assistant",
        "contact": "Arlington, Texas · ava.chen@example.com · (555) 010-0456",
        "summary": "Organized, early-career office assistant with front-desk and records experience, finishing an associate degree in business.",
        "jobs": [
            ("Office Assistant (part-time)", "Parkway Insurance Agency, Arlington", "2024 – Present", [
                "Greet visitors, answer phones and route calls to the right agent.",
                "Scan, file and update client records in the agency management system.",
                "Keep the shared calendar current and order office supplies.",
            ]),
            ("Student Worker", "Tarrant County College Library", "2023 – 2024", [
                "Checked out materials, processed returns and answered patron questions.",
                "Organized a semester book drive and tracked donations in a shared spreadsheet.",
                "Opened and closed the study room desk on weekend shifts.",
            ]),
        ],
        "skills": "Microsoft Office · Google Workspace · Data entry · Phone etiquette · Scheduling",
        "education": ("Tarrant County College", "Associate of Applied Science, Business (expected 2027)"),
    },
]


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def resume_html(s):
    jobs = []
    for title, where, dates, bullets in s["jobs"]:
        lis = "".join(f"<li>{esc(b)}</li>" for b in bullets)
        jobs.append(
            f'<div class="rs-job"><div class="rs-jh"><b>{esc(title)}</b><span>{esc(dates)}</span></div>'
            f'<p class="rs-at">{esc(where)}</p><ul>{lis}</ul></div>'
        )
    school, detail = s["education"]
    return (
        f'<article class="rs" aria-label="Sample résumé for {esc(s["name"])}, fictional">'
        f'<header class="rs-h"><h3>{esc(s["name"])}</h3><p class="rs-t">{esc(s["title"])}</p>'
        f'<p class="rs-c">{esc(s["contact"])}</p></header>'
        f'<p class="rs-k">Summary</p><p class="rs-s">{esc(s["summary"])}</p>'
        f'<p class="rs-k">Experience</p>{"".join(jobs)}'
        f'<p class="rs-k">Skills</p><p class="rs-s">{esc(s["skills"])}</p>'
        f'<p class="rs-k">Education</p><div class="rs-jh"><b>{esc(school)}</b><span>{esc(detail)}</span></div>'
        f'<p class="rs-fic">Sample résumé · fictional person</p>'
        f"</article>"
    )


def gallery_html():
    cards = []
    for i, s in enumerate(SAMPLES):
        cards.append(
            f'<li class="gx" data-i="{i}"><button class="gx-b" type="button" data-open="{i}" '
            f'aria-label="Open sample résumé: {esc(s["title"])}, {esc(s["label"])}">'
            f'<span class="gx-p" aria-hidden="true">{resume_html(s)}</span></button>'
            f'<p class="gx-c"><b>{esc(s["label"])}</b><span>{esc(s["note"])}</span></p></li>'
        )
    return "".join(cards)


def viewer_docs_html():
    return "".join(
        f'<div class="vw-doc" data-i="{i}" hidden>{resume_html(s)}</div>' for i, s in enumerate(SAMPLES)
    )
