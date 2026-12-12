# Modificado en 2026 para el portafolio de Marcelo Enrique Martinez Rocha.

import json
from pathlib import Path


class Media:
    def __init__(self, email, cv, github, linkedin=None, likedin="", whatsapp="", cv_es="", cv_en=""):
        self.email = email
        self.cv = cv
        self.github = github
        self.linkedin = linkedin if linkedin is not None else likedin
        self.whatsapp = whatsapp
        self.cv_es = cv_es
        self.cv_en = cv_en


class Technology:
    def __init__(self, icon, name):
        self.icon = icon
        self.name = name


class Service:
    def __init__(self, icon, title, description):
        self.icon = icon
        self.title = title
        self.description = description


class TextItem:
    def __init__(self, title, description):
        self.title = title
        self.description = description


class CaseStudy:
    def __init__(self, title, summary, role, problem, solution, outcome, decisions=None, technologies=None, demo_url="", image="", image_alt="", demo_note=""):
        self.title = title
        self.summary = summary
        self.role = role
        self.problem = problem
        self.solution = solution
        self.outcome = outcome
        self.decisions = [TextItem(**item) for item in decisions or []]
        self.technologies = [Technology(**tech) for tech in technologies or []]
        self.demo_url = demo_url
        self.image = image
        self.image_alt = image_alt
        self.demo_note = demo_note


class Info:
    def __init__(self, icon, title, subtitle, description, date="", certificate="", technologies=None, image="", url="", github="", client="", featured=False, implementation="", delivery_note=""):
        self.icon = icon
        self.title = title
        self.subtitle = subtitle
        self.client = client
        self.description = description
        self.date = date
        self.certificate = certificate
        self.technologies = [Technology(**tech) for tech in technologies or []]
        self.image = image
        self.url = url
        self.github = github
        self.featured = featured
        self.implementation = implementation
        self.delivery_note = delivery_note


class Extra:
    def __init__(self, image, title, description, url):
        self.image = image
        self.title = title
        self.description = description
        self.url = url


class Data:
    def __init__(
        self,
            title,
            description,
            image,
            avatar,
            name,
            skill,
            location,
            media,
            about,
            technologies,
            experience,
            projects,
            training,
            extras,
            services=None,
            languages=None,
            work_mode="",
            case_study=None,
            work_process=None,
            locale="es"
    ):
        self.title = title
        self.description = description
        self.image = image
        self.avatar = avatar
        self.name = name
        self.skill = skill
        self.location = location
        self.media = Media(**media)
        self.about = about
        self.technologies = [Technology(**tech) for tech in technologies]
        self.experience = [Info(**info) for info in experience]
        self.projects = [Info(**info) for info in projects]
        self.training = [Info(**info) for info in training]
        self.extras = [Extra(**info) for info in extras]
        self.services = [Service(**service) for service in services or []]
        self.languages = languages or []
        self.work_mode = work_mode
        self.case_study = CaseStudy(**case_study) if case_study else None
        self.work_process = [TextItem(**item) for item in work_process or []]
        self.locale = locale


DATA_DIRECTORY = Path(__file__).resolve().parent.parent / "assets" / "data"
DATA_PATH = DATA_DIRECTORY / "data.json"

def load_data(locale: str = "es") -> Data:
    """Carga el contenido público del idioma solicitado sin depender del directorio actual."""
    if locale not in ("es", "en"):
        raise ValueError(f"Idioma no disponible: {locale}")
    path = DATA_DIRECTORY / ("data.json" if locale == "es" else "data.en.json")
    with path.open(encoding="utf-8") as file:
        values = json.load(file)
    return Data(**values, locale=locale)

data = load_data()
