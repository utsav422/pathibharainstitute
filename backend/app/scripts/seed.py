"""Seed initial reference data, roles, and draft content.

Usage:
    python -m app.scripts.seed              # create reference data + draft courses/services
    python -m app.scripts.seed --demo       # additionally publish demo content for local preview

Production note: courses and services are seeded as drafts because advertised accreditation and
affiliation claims must be verified by the institute before they are shown publicly.
"""
import argparse
import os
import secrets

from sqlalchemy import select

from app.core.config import settings
from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.career import CareerOpening
from app.models.content import (
    BlogCategory,
    BlogPost,
    Course,
    CourseCategory,
    CourseModule,
    GalleryAlbum,
    GalleryCategory,
    Service,
    ServiceCategory,
)
from app.models.site import (
    ContactInformation,
    HomepageSection,
    Notice,
    SiteSetting,
)
from app.models.user import AdminUser, Permission, Role
from app.utils.time import utcnow

UNSPLASH = "https://images.unsplash.com"
IMAGES = {
    "hero1": f"{UNSPLASH}/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1600&q=80",
    "hero2": f"{UNSPLASH}/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=1600&q=80",
    "hero3": f"{UNSPLASH}/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1600&q=80",
    "classroom": f"{UNSPLASH}/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1200&q=80",
    "practical": f"{UNSPLASH}/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1200&q=80",
    "elderly": f"{UNSPLASH}/photo-1581579438747-104c53d7fbc4?auto=format&fit=crop&w=1200&q=80",
    "student": f"{UNSPLASH}/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=1200&q=80",
    "counsel": f"{UNSPLASH}/photo-1573497491208-6b1acb260507?auto=format&fit=crop&w=1200&q=80",
    "course": f"{UNSPLASH}/photo-1516841273335-e39b37888115?auto=format&fit=crop&w=1200&q=80",
    "course2": f"{UNSPLASH}/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=1200&q=80",
    "blog": f"{UNSPLASH}/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1200&q=80",
}


def _get_or_create(db, model, defaults=None, **filters):
    obj = db.execute(select(model).filter_by(**filters)).scalar_one_or_none()
    if obj:
        return obj, False
    obj = model(**filters, **(defaults or {}))
    db.add(obj)
    db.flush()
    return obj, True


def seed_roles(db):
    roles = {
        "SUPER_ADMIN": "Full access to every module, users, and settings.",
        "ADMIN": "Manage all content and inquiries.",
        "EDITOR": "Create and edit content (reserved for future use).",
        "STAFF": "Limited operational access (reserved for future use).",
    }
    for name, description in roles.items():
        _get_or_create(db, Role, defaults={"description": description}, name=name)

    permissions = [
        "courses.manage", "services.manage", "blog.manage", "gallery.manage",
        "notices.manage", "inquiries.manage", "testimonials.manage", "media.manage",
        "homepage.manage", "settings.manage", "users.manage", "audit.view",
    ]
    for name in permissions:
        _get_or_create(db, Permission, defaults={"description": None}, name=name)


def seed_admin(db):
    email = os.getenv("INITIAL_ADMIN_EMAIL", "admin@pathibharainstitute.org.np").lower()
    password = os.getenv("INITIAL_ADMIN_PASSWORD")
    name = os.getenv("INITIAL_ADMIN_NAME", "Super Administrator")

    existing = db.execute(select(AdminUser).where(AdminUser.email == email)).scalar_one_or_none()
    if existing:
        return existing, False

    generated = False
    if not password:
        password = secrets.token_urlsafe(12)
        generated = True

    role = db.execute(select(Role).where(Role.name == "SUPER_ADMIN")).scalar_one()
    user = AdminUser(
        email=email,
        full_name=name,
        hashed_password=hash_password(password),
        role_id=role.id,
    )
    db.add(user)
    db.flush()
    if generated:
        print(f"\n[seed] Created super admin: {email}\n[seed] Temporary password: {password}\n")
    else:
        print(f"\n[seed] Created super admin: {email}\n")
    return user, True


def seed_course_categories(db):
    categories = [
        ("Basic Caregiving", "Foundational caregiver training for people starting their caregiving journey."),
        ("Professional Caregiving", "Advanced, career-oriented caregiver skills and professional practice."),
        ("Nursing Assistant Training", "Support skills for nursing assistants working in clinical and home settings."),
        ("Elderly and Geriatric Care", "Person-centred care for older adults and people living with age-related conditions."),
        ("Adult Care", "Everyday care and support for adults with health or mobility needs."),
        ("Health and Social Care", "Integrated health, wellbeing and social care knowledge."),
        ("International Caregiving Programs", "Preparation for internationally oriented caregiving learning pathways."),
    ]
    result = {}
    for idx, (name, description) in enumerate(categories):
        slug = name.lower().replace(" and ", "-").replace(" ", "-").replace("/", "-")
        cat, _ = _get_or_create(
            db, CourseCategory,
            defaults={"description": description, "display_order": idx, "is_active": True, "slug": slug},
            name=name,
        )
        result[name] = cat
    return result


def seed_service_categories(db):
    categories = [
        ("Training Services", "Structured caregiving training delivered by experienced instructors."),
        ("Home Care Services", "Care and support delivered in the comfort of home."),
        ("Nursing Care Services", "Nursing support and in-house care services."),
        ("Elderly Care Services", "Compassionate support for older adults and their families."),
        ("Career Counseling", "Guidance on caregiving career pathways and learning options."),
        ("International Training and Certification", "Information and preparation for international learning pathways."),
    ]
    result = {}
    for idx, (name, description) in enumerate(categories):
        slug = name.lower().replace(" and ", "-").replace(" ", "-")
        cat, _ = _get_or_create(
            db, ServiceCategory,
            defaults={"description": description, "display_order": idx, "is_active": True, "slug": slug},
            name=name,
        )
        result[name] = cat
    return result


def seed_courses(db, categories, publish_demo: bool):
    base = [
        {
            "title": "Certificate in Certified Nursing Assistant",
            "category": "Nursing Assistant Training",
            "short": "Build the practical care skills and clinical support knowledge needed to assist nursing teams with confidence.",
            "overview": "This programme introduces learners to the core responsibilities of a nursing assistant, with an emphasis on safe practice, patient dignity and effective communication.",
            "objectives": [
                "Understand the role and responsibilities of a nursing assistant",
                "Apply safe patient handling and infection prevention practices",
                "Support patient comfort, mobility, nutrition and hygiene",
                "Communicate clearly with patients, families and care teams",
            ],
            "skills": ["Patient handling", "Infection prevention", "Vital signs support", "Communication", "Record keeping"],
            "featured": True,
        },
        {
            "title": "Certificate in Basic Caregiving",
            "category": "Basic Caregiving",
            "short": "A practical introduction to compassionate caregiving for home and community settings.",
            "overview": "The Certificate in Basic Caregiving is designed for new caregivers who want a solid grounding in everyday care, safety and respectful support.",
            "objectives": [
                "Provide respectful personal care and daily living support",
                "Recognise common health concerns and when to seek help",
                "Maintain safety, hygiene and dignity in care",
                "Build trust with clients and their families",
            ],
            "skills": ["Personal care", "Mobility support", "Nutrition support", "Safety awareness", "Empathy"],
            "featured": True,
        },
        {
            "title": "Certificate in Adult and Geriatric Care",
            "category": "Elderly and Geriatric Care",
            "short": "Person-centred care for adults and older people with changing health and mobility needs.",
            "overview": "This course brings together adult care and geriatric care principles, helping learners support older adults with dignity and understanding.",
            "objectives": [
                "Understand age-related health changes",
                "Support daily living and mobility for older adults",
                "Promote social connection and emotional wellbeing",
                "Work safely with families and care teams",
            ],
            "skills": ["Geriatric care basics", "Fall prevention", "Dementia awareness", "Emotional support", "Family communication"],
            "featured": True,
        },
        {
            "title": "Certificate in Health and Social Care",
            "category": "Health and Social Care",
            "short": "An integrated foundation in health, wellbeing and social care practice.",
            "overview": "This programme explores how health and social care work together to support individuals and communities, with a focus on ethical and person-centred practice.",
            "objectives": [
                "Understand health and social care systems and roles",
                "Apply person-centred and ethical care principles",
                "Support wellbeing and independence",
                "Communicate effectively across care settings",
            ],
            "skills": ["Person-centred care", "Ethical practice", "Wellbeing support", "Safeguarding awareness", "Teamwork"],
            "featured": False,
        },
        {
            "title": "Certificate in Elderly and Geriatric Care",
            "category": "Elderly and Geriatric Care",
            "short": "Specialised learning for learners who want to focus on caring for older adults.",
            "overview": "Focused on older adult care, this programme develops practical skills for supporting dignity, independence and quality of life.",
            "objectives": [
                "Deliver respectful personal and daily care",
                "Identify changes in health and wellbeing",
                "Support mobility, nutrition and hydration",
                "Promote a safe and comfortable environment",
            ],
            "skills": ["Elderly care", "Nutrition and hydration", "Mobility support", "Observation", "Compassion"],
            "featured": False,
        },
        {
            "title": "Aged Care Course",
            "category": "Elderly and Geriatric Care",
            "short": "Practical aged care training for learners preparing to support older adults in care settings.",
            "overview": "The Aged Care Course introduces the principles and everyday practices of aged care, with an emphasis on safety, respect and person-centred support.",
            "objectives": [
                "Understand the needs of older adults",
                "Provide safe daily living support",
                "Promote dignity and independence",
                "Recognise when to escalate concerns",
            ],
            "skills": ["Daily living support", "Safe environment", "Observation", "Respectful communication"],
            "featured": False,
        },
        {
            "title": "Basic Caregiving Course (CTEVT)",
            "category": "Basic Caregiving",
            "short": "A 390-hour basic caregiving course advertised as affiliated with CTEVT.",
            "overview": "This advertised 390-hour course is listed from the institute's promotional material. Affiliation and current accreditation status must be verified and confirmed by the institute before public publication.",
            "objectives": [],
            "skills": [],
            "featured": True,
            "duration": "390",
            "duration_unit": "hours",
            "accreditation_name": "CTEVT",
            "accreditation_status": "Advertised affiliation — pending administrative verification",
            "training_mode": "Theory and practical",
        },
    ]

    for idx, item in enumerate(base):
        slug = item["title"].lower().replace(" (", "-").replace(")", "").replace(" ", "-")
        defaults = {
            "slug": slug,
            "short_description": item["short"],
            "overview": item["overview"],
            "full_description": item["overview"],
            "category_id": categories[item["category"]].id,
            "cover_image": IMAGES["course"] if idx % 2 == 0 else IMAGES["course2"],
            "learning_objectives": item["objectives"] or None,
            "skills": item["skills"] or None,
            "duration": item.get("duration"),
            "duration_unit": item.get("duration_unit"),
            "accreditation_name": item.get("accreditation_name"),
            "accreditation_status": item.get("accreditation_status"),
            "training_mode": item.get("training_mode"),
            "is_featured": item["featured"],
            "is_published": publish_demo and item.get("accreditation_name") is None,
            "display_order": idx,
            "seo_title": item["title"],
            "seo_description": item["short"],
        }
        course, created = _get_or_create(db, Course, defaults=defaults, title=item["title"])
        if created and item["objectives"]:
            for m_idx, module_title in enumerate(item["objectives"]):
                db.add(CourseModule(
                    course_id=course.id,
                    title=module_title,
                    description=None,
                    order_index=m_idx,
                    is_practical=m_idx % 2 == 1,
                ))


def seed_services(db, categories, publish_demo: bool):
    services = [
        {
            "title": "Regular Practical Classes",
            "category": "Training Services",
            "short": "Hands-on practical classes that build confidence through repetition and guided practice.",
            "features": ["Supervised practical sessions", "Small-group learning", "Demonstration and practice", "Instructor feedback"],
            "audience": "Caregiver students who want to build practical confidence alongside theory.",
            "featured": True,
        },
        {
            "title": "In-House Nursing Care Services",
            "category": "Nursing Care Services",
            "short": "Nursing care support provided in the institute's in-house care environment.",
            "features": ["Skilled supervision", "Person-centred support", "Health monitoring", "Family communication"],
            "audience": "Individuals and families seeking supervised nursing care support.",
            "featured": True,
        },
        {
            "title": "Home Care Services",
            "category": "Home Care Services",
            "short": "Compassionate care and daily living support delivered in the home.",
            "features": ["Personal care support", "Mobility assistance", "Meal and hydration support", "Companionship"],
            "audience": "Older adults and people with health or mobility needs who prefer care at home.",
            "featured": True,
        },
        {
            "title": "Hands-On Training",
            "category": "Training Services",
            "short": "Practical, scenario-based training that reflects real caregiving situations.",
            "features": ["Scenario practice", "Safe technique coaching", "Peer learning", "Practical assessment"],
            "audience": "Students and care staff who want applied, job-ready skills.",
            "featured": False,
        },
        {
            "title": "Career Counseling",
            "category": "Career Counseling",
            "short": "Guidance to help learners understand caregiving roles, learning pathways and next steps.",
            "features": ["One-to-one guidance", "Course pathway advice", "Career information", "Application support"],
            "audience": "Prospective students and caregivers planning their next step.",
            "featured": True,
        },
        {
            "title": "Elderly Care",
            "category": "Elderly Care Services",
            "short": "Respectful, person-centred support for older adults and their families.",
            "features": ["Daily living support", "Mobility and safety", "Emotional wellbeing", "Family collaboration"],
            "audience": "Older adults and families who need dependable care support.",
            "featured": False,
        },
    ]
    for idx, item in enumerate(services):
        slug = item["title"].lower().replace(" ", "-")
        defaults = {
            "slug": slug,
            "short_description": item["short"],
            "overview": item["short"],
            "full_description": item["short"],
            "category_id": categories[item["category"]].id,
            "cover_image": [IMAGES["practical"], IMAGES["elderly"], IMAGES["counsel"]][idx % 3],
            "features": item["features"],
            "benefits": item["features"],
            "target_audience": item["audience"],
            "service_process": [
                "Contact the institute and share your needs",
                "Discuss options with our team",
                "Agree on a suitable support or training plan",
                "Begin your care or learning journey",
            ],
            "is_featured": item["featured"],
            "is_published": publish_demo,
            "display_order": idx,
            "seo_title": item["title"],
            "seo_description": item["short"],
        }
        _get_or_create(db, Service, defaults=defaults, title=item["title"])


def seed_blog(db):
    cat_names = ["Caregiving Insights", "Training and Learning", "Career Pathways"]
    cats = {}
    for idx, name in enumerate(cat_names):
        slug = name.lower().replace(" and ", "-").replace(" ", "-")
        cat, _ = _get_or_create(
            db, BlogCategory,
            defaults={"slug": slug, "display_order": idx, "is_active": True},
            name=name,
        )
        cats[name] = cat

    posts = [
        {
            "title": "What to Expect from Professional Caregiver Training",
            "category": "Training and Learning",
            "excerpt": "A practical look at how structured caregiver training combines knowledge, hands-on practice and compassionate communication.",
            "content": "<p>Professional caregiver training is about more than learning tasks. It brings together health knowledge, safe practice and the human skills that make care feel dignified.</p><h2>Learning the foundations</h2><p>Good programmes begin with the fundamentals: hygiene, infection prevention, mobility support, nutrition and observing changes in a person's wellbeing.</p><h2>Practising with guidance</h2><p>Skills become reliable through supervised practice. Demonstration, repetition and feedback help learners build confidence before they work with real clients.</p><h2>Communication and compassion</h2><p>Caregivers work with people at vulnerable moments. Listening, explaining clearly and respecting choice are central to professional practice.</p>",
        },
        {
            "title": "The Growing Role of Caregivers in Nepal's Health System",
            "category": "Caregiving Insights",
            "excerpt": "As families navigate ageing, chronic illness and mobility needs, trained caregivers are becoming an important part of everyday support.",
            "content": "<p>Caregivers support people of all ages, but demand is growing particularly for older adults and people living with long-term health conditions.</p><h2>Supporting families</h2><p>Trained caregivers help families manage daily routines, reduce stress and maintain quality of life at home.</p><h2>Working alongside health professionals</h2><p>Caregivers are not a replacement for medical treatment. Their role is to provide safe, respectful daily support and to recognise when professional help is needed.</p>",
        },
        {
            "title": "Skills That Make a Compassionate Caregiver",
            "category": "Career Pathways",
            "excerpt": "Beyond technical ability, the best caregivers develop patience, observation, reliability and respectful communication.",
            "content": "<p>Compassionate care is a combination of practical skill and human understanding. Some of the most important qualities can be learned and strengthened through training.</p><h2>Observation</h2><p>Noticing small changes in appetite, mood, mobility or skin condition can prevent bigger problems.</p><h2>Patience</h2><p>Care takes time. Patience allows caregivers to support people without taking away their independence.</p><h2>Reliability</h2><p>Families need to trust that care will be consistent, safe and respectful every day.</p>",
        },
    ]
    for idx, item in enumerate(posts):
        slug = item["title"].lower().replace(" ", "-").replace("'", "")
        defaults = {
            "slug": slug,
            "excerpt": item["excerpt"],
            "content": item["content"],
            "cover_image": IMAGES["blog"],
            "category_id": cats[item["category"]].id,
            "author_name": "Pathibhara Institute",
            "status": "published",
            "is_featured": idx == 0,
            "published_at": utcnow(),
            "reading_minutes": 4,
            "seo_title": item["title"],
            "seo_description": item["excerpt"],
        }
        _get_or_create(db, BlogPost, defaults=defaults, title=item["title"])


def seed_gallery(db):
    names = [
        "Classroom Training",
        "Practical Training",
        "Nursing Demonstrations",
        "Student Activities",
        "Institute Events",
        "Certificates and Achievements",
    ]
    cats = {}
    for idx, name in enumerate(names):
        slug = name.lower().replace(" and ", "-").replace(" ", "-")
        cat, _ = _get_or_create(
            db, GalleryCategory,
            defaults={"slug": slug, "display_order": idx, "is_active": True},
            name=name,
        )
        cats[name] = cat
        album_slug = f"{slug}-album"
        _get_or_create(
            db, GalleryAlbum,
            defaults={
                "slug": album_slug,
                "description": f"Photographs from {name.lower()} at Pathibhara Institute.",
                "category_id": cat.id,
                "display_order": idx,
                "is_published": True,
            },
            title=name,
        )


def seed_notices(db, publish_demo: bool):
    notices = [
        {
            "title": "Admissions and Course Inquiry Now Open",
            "short": "Prospective learners can now contact the institute to inquire about caregiver training programmes and upcoming intakes.",
            "content": "<p>Pathibhara Institute of Training and Skills welcomes inquiries from prospective students and families. Contact our team to discuss course options, eligibility and the next steps.</p><p>Please note that course availability, fees and intake dates are confirmed directly by the institute.</p>",
            "category": "Admissions",
            "priority": 10,
            "is_pinned": True,
            "show_as_popup": True,
        },
        {
            "title": "Welcome to Pathibhara Institute of Training and Skills",
            "short": "Learn about our practical approach to caregiver education in Damak, Jhapa.",
            "content": "<p>We are committed to building skilled, compassionate caregivers through practical training, experienced instruction and a person-centred approach to care.</p>",
            "category": "General",
            "priority": 5,
            "is_pinned": False,
            "show_as_popup": False,
        },
    ]
    for item in notices:
        slug = item["title"].lower().replace(" ", "-")
        defaults = {
            "slug": slug,
            "short_description": item["short"],
            "content": item["content"],
            "category": item["category"],
            "priority": item["priority"],
            "is_pinned": item["is_pinned"],
            "show_as_popup": item["show_as_popup"],
            "is_active": publish_demo,
            "published_at": utcnow(),
            "popup_start_at": utcnow() if item["show_as_popup"] else None,
        }
        _get_or_create(db, Notice, defaults=defaults, title=item["title"])


def seed_careers(db, publish_demo: bool):
    openings = [
        {
            "title": "Caregiving Instructor",
            "department": "Academics",
            "location": "Damak-6, Jhapa",
            "employment_type": "Full-time",
            "experience_level": "2+ years",
            "salary_range": "Negotiable",
            "vacancies": 2,
            "short": "Deliver practical caregiver training and mentor students through supervised practice.",
            "description": "<p>We are looking for an experienced caregiving instructor to deliver practical and classroom training. You will guide students through demonstrations, supervised practice and assessments, helping them build the confidence and skills that real care settings demand.</p>",
            "responsibilities": [
                "Plan and deliver practical caregiving sessions",
                "Supervise student practice and provide constructive feedback",
                "Assess learner competence against course outcomes",
                "Maintain a safe, respectful learning environment",
            ],
            "requirements": [
                "Relevant caregiving or nursing qualification",
                "At least two years of practical care experience",
                "Strong communication and mentoring skills",
                "Commitment to person-centred, ethical care",
            ],
            "benefits": ["Supportive team", "Professional development", "Meaningful work"],
            "featured": True,
        },
        {
            "title": "Student Counsellor",
            "department": "Student Services",
            "location": "Damak-6, Jhapa",
            "employment_type": "Full-time",
            "experience_level": "1+ years",
            "salary_range": "Negotiable",
            "vacancies": 1,
            "short": "Guide prospective students through course options, eligibility and application steps.",
            "description": "<p>Join our student services team to support prospective learners as they explore caregiving training. You will answer inquiries, explain course pathways and help applicants complete their enrolment.</p>",
            "responsibilities": [
                "Respond to course and admission inquiries",
                "Explain programmes, eligibility and next steps",
                "Support applicants through enrolment",
                "Maintain accurate student records",
            ],
            "requirements": [
                "Strong interpersonal and communication skills",
                "Experience in counselling, admissions or customer service",
                "Organised and detail-oriented",
                "Fluency in Nepali and working English",
            ],
            "benefits": ["Training provided", "Friendly workplace", "Career growth"],
            "featured": False,
        },
        {
            "title": "Home Care Nurse (Part-time)",
            "department": "Care Services",
            "location": "Jhapa",
            "employment_type": "Part-time",
            "experience_level": "1+ years",
            "salary_range": "Per visit",
            "vacancies": 3,
            "short": "Provide compassionate in-home nursing support for older adults and families.",
            "description": "<p>We are seeking part-time home care nurses to deliver respectful, person-centred care in clients' homes. You will support daily living, monitor wellbeing and communicate with families and the care team.</p>",
            "responsibilities": [
                "Provide in-home nursing and personal care support",
                "Monitor and report changes in client wellbeing",
                "Support mobility, nutrition and hygiene",
                "Communicate with families and care coordinators",
            ],
            "requirements": [
                "Recognised nursing qualification",
                "Experience in elderly or home care preferred",
                "Reliable, compassionate and professional",
                "Valid practice documentation",
            ],
            "benefits": ["Flexible schedule", "Local assignments", "Supportive coordination"],
            "featured": True,
        },
    ]
    for idx, item in enumerate(openings):
        slug = item["title"].lower().replace(" (", "-").replace(")", "").replace(" ", "-")
        defaults = {
            "slug": slug,
            "department": item["department"],
            "location": item["location"],
            "employment_type": item["employment_type"],
            "experience_level": item["experience_level"],
            "salary_range": item["salary_range"],
            "vacancies": item["vacancies"],
            "short_description": item["short"],
            "description": item["description"],
            "responsibilities": item["responsibilities"],
            "requirements": item["requirements"],
            "benefits": item["benefits"],
            "cover_image": IMAGES["counsel"] if idx % 2 == 1 else IMAGES["classroom"],
            "is_featured": item["featured"],
            "is_published": publish_demo,
            "display_order": idx,
            "seo_title": item["title"],
            "seo_description": item["short"],
        }
        _get_or_create(db, CareerOpening, defaults=defaults, title=item["title"])


def seed_homepage(db):
    sections = [
        {
            "key": "hero",
            "title": "Building Skilled Caregivers. Creating Compassionate Futures.",
            "subtitle": "Empowering individuals with professional caregiver training, practical skills, and internationally oriented learning opportunities.",
            "content": None,
            "image": IMAGES["hero1"],
            "cta_label": "Explore Our Courses",
            "cta_url": "/courses",
            "data": {
                "eyebrow": "Pathibhara Institute of Training and Skills",
                "secondary_cta_label": "Contact Us",
                "secondary_cta_url": "/contact",
                "images": [IMAGES["hero1"], IMAGES["hero2"], IMAGES["hero3"]],
                "highlights": ["Practical training", "Experienced instructors", "Career-oriented learning"],
            },
            "display_order": 0,
        },
        {
            "key": "intro",
            "title": "Caregiving is a profession built on skill, patience and respect.",
            "subtitle": "WHO WE ARE",
            "content": "Pathibhara Institute of Training and Skills is a caregiver training institute based in Damak-6, Jhapa, Nepal. We prepare learners for the real demands of caregiving through practical instruction, supervised practice and a strong foundation in compassionate, person-centred care.\n\nWe believe that good care starts with understanding people. Our approach combines technical competence with communication, dignity and respect for every individual and family we serve.",
            "image": IMAGES["classroom"],
            "cta_label": "About the Institute",
            "cta_url": "/about",
            "data": {
                "pillars": [
                    {"title": "Practical education", "text": "Learning by doing, with guided practice and feedback."},
                    {"title": "Compassionate care", "text": "Respect, dignity and empathy at the centre of every lesson."},
                    {"title": "Career focus", "text": "Skills that prepare learners for meaningful caregiving roles."},
                ]
            },
            "display_order": 1,
        },
        {
            "key": "about",
            "title": "A local institute with an international outlook",
            "subtitle": "ABOUT PATHIBHARA",
            "content": "Pathibhara Institute of Training and Skills was established to strengthen caregiving education in eastern Nepal. Based in Damak-6, Jhapa, we bring together practical instruction, supervised practice and a strong ethical foundation in person-centred care.\n\nOur learners come from different backgrounds and share one goal: to care for people well. We support them with experienced instructors, hands-on training and guidance on the pathways available to trained caregivers.\n\nWe are committed to honesty in everything we publish. Course details, accreditation and career information are confirmed directly with the institute, and we do not promise employment, selection or foreign placement.",
            "image": IMAGES["classroom"],
            "data": {
                "mission": "To develop skilled, compassionate caregivers through practical education that prepares them for real care settings.",
                "vision": "To be a trusted centre of caregiving excellence in Nepal, recognised for quality training and human-centred values.",
                "values": [
                    {"title": "Compassion", "text": "We teach care that protects dignity and respects individual choice."},
                    {"title": "Competence", "text": "We build practical skills through repetition, supervision and feedback."},
                    {"title": "Integrity", "text": "We are transparent about our programmes, affiliations and limitations."},
                    {"title": "Community", "text": "We work with families and local partners to strengthen care at home."}
                ],
                "focus": [
                    {"title": "Practical instruction", "text": "Skills are demonstrated, practised and assessed in realistic scenarios."},
                    {"title": "Person-centred care", "text": "Learners understand the person behind the condition, not only the task."},
                    {"title": "Career readiness", "text": "Training focuses on the behaviours and knowledge care settings expect."},
                    {"title": "Ethical practice", "text": "Safety, consent, confidentiality and respect are embedded throughout."}
                ]
            },
            "cta_label": "Explore Courses",
            "cta_url": "/courses",
            "display_order": 1,
        },
        {
            "key": "why_us",
            "title": "Why choose Pathibhara Institute",
            "subtitle": "OUR APPROACH",
            "content": "We focus on the knowledge, practical ability and human qualities that caring for others demands.",
            "data": {
                "items": [
                    {"title": "Practical training", "text": "Hands-on classes, demonstrations and supervised practice.", "icon": "HandHeart"},
                    {"title": "Experienced instructors", "text": "Guidance from instructors who understand care in practice.", "icon": "GraduationCap"},
                    {"title": "Career-oriented education", "text": "Learning designed around the skills caregiving roles require.", "icon": "Briefcase"},
                    {"title": "Caregiver skill development", "text": "Build confidence in personal care, safety and communication.", "icon": "HeartPulse"},
                    {"title": "International learning pathways", "text": "Information and preparation for internationally oriented learning.", "icon": "Globe2"},
                    {"title": "Career counseling", "text": "Support to understand options and plan your next step.", "icon": "MessagesSquare"},
                ]
            },
            "display_order": 2,
        },
        {
            "key": "training_experience",
            "title": "Learning that feels like real caregiving",
            "subtitle": "THE TRAINING EXPERIENCE",
            "content": "From the classroom to practical demonstrations, students learn in an environment that reflects the realities of care work.",
            "image": IMAGES["practical"],
            "data": {
                "images": [
                    {"url": IMAGES["classroom"], "caption": "Classroom learning"},
                    {"url": IMAGES["practical"], "caption": "Practical nursing demonstrations"},
                    {"url": IMAGES["student"], "caption": "Hands-on training"},
                    {"url": IMAGES["elderly"], "caption": "Caregiving exercises"},
                ]
            },
            "display_order": 3,
        },
        {
            "key": "career",
            "title": "A career built on care",
            "subtitle": "CAREER OPPORTUNITIES",
            "content": "Trained caregivers can work in home care, residential care, hospitals and community support settings. Career pathways depend on qualifications, experience and the requirements of each employer and country.\n\nPathibhara Institute provides training and guidance. We do not recruit or guarantee foreign employment. Government schemes such as the Nepal-Israel G2G caregiver programme are administered by the relevant authorities; the institute can explain the difference between training and government recruitment, but does not control selection.",
            "data": {
                "paths": [
                    {"title": "Home care", "text": "Support individuals and families in everyday living and wellbeing."},
                    {"title": "Residential care", "text": "Work in care homes and supported living environments."},
                    {"title": "Hospital support", "text": "Assist nursing teams with patient comfort and daily care."},
                    {"title": "International pathways", "text": "Explore internationally oriented training and qualification pathways."},
                ],
                "disclaimer": "Employment and migration outcomes depend on government rules, employer requirements and individual eligibility. The institute does not promise employment or selection.",
            },
            "display_order": 4,
        },
        {
            "key": "cta",
            "title": "Start Your Journey Towards a Career in Caregiving.",
            "subtitle": "TAKE THE NEXT STEP",
            "content": "Speak with our team about courses, practical training and the pathway that is right for you.",
            "cta_label": "Explore Courses",
            "cta_url": "/courses",
            "data": {"secondary_cta_label": "Contact Our Institute", "secondary_cta_url": "/contact"},
            "display_order": 5,
        },
    ]
    for section in sections:
        defaults = {k: v for k, v in section.items() if k != "key"}
        defaults["is_active"] = True
        _get_or_create(db, HomepageSection, defaults=defaults, key=section["key"])


def seed_contact_and_settings(db):
    row = db.execute(select(ContactInformation).limit(1)).scalar_one_or_none()
    if not row:
        db.add(ContactInformation(
            address="Thana Road, Damak-6, Jhapa, Nepal",
            phone="+977 9709162274",
            telephone="023-580310",
            email="info@pathibharainstitute.org.np",
            website="pathibharainstitute.org.np",
            office_hours="Sunday - Friday, 9:00 AM - 5:00 PM",
        ))

    settings_data = {
        "site_name": ("Pathibhara Institute of Training and Skills", "Public site name"),
        "site_tagline": ("Building skilled caregivers. Creating compassionate futures.", "Short tagline"),
        "site_description": ("A caregiver training institute in Damak-6, Jhapa, Nepal, offering practical caregiving education and compassionate, person-centred training.", "Meta description"),
        "meta_keywords": ("caregiver training Nepal, nursing assistant course Jhapa, caregiving institute Damak, elderly care training", "SEO keywords"),
        "announcement": ("Admissions and course inquiries are open. Contact our team to learn more.", "Optional announcement banner"),
    }
    for key, (value, description) in settings_data.items():
        _get_or_create(db, SiteSetting, defaults={"value": value, "description": description}, key=key)


def main() -> None:
    parser = argparse.ArgumentParser(description="Seed the Pathibhara Institute database.")
    parser.add_argument("--demo", action="store_true", help="Publish demo courses, services and notices for local preview")
    args = parser.parse_args()

    db = SessionLocal()
    try:
        seed_roles(db)
        seed_admin(db)
        course_cats = seed_course_categories(db)
        service_cats = seed_service_categories(db)
        seed_courses(db, course_cats, args.demo)
        seed_services(db, service_cats, args.demo)
        seed_blog(db)
        seed_gallery(db)
        seed_notices(db, args.demo)
        seed_careers(db, args.demo)
        seed_homepage(db)
        seed_contact_and_settings(db)
        db.commit()
        print("[seed] Completed successfully.")
        if not args.demo:
            print("[seed] Courses, services and notices were created as drafts. Review and verify accreditation claims, then publish from the admin dashboard.")
    except Exception as exc:
        db.rollback()
        print(f"[seed] Failed: {exc}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    main()
