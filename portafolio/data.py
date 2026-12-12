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
    def __init__(self, title, summary, role, problem, solution, outcome, decisions=None, technologies=None, demo_url=""):
        self.title = title
        self.summary = summary
        self.role = role
        self.problem = problem
        self.solution = solution
        self.outcome = outcome
        self.decisions = [TextItem(**item) for item in decisions or []]
        self.technologies = [Technology(**tech) for tech in technologies or []]
        self.demo_url = demo_url


class Info:
    def __init__(self, icon, title, subtitle, description, date="", certificate="", technologies=None, image="", url="", github="", client=""):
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
            work_process=None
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


DATA_PATH = Path(__file__).resolve().parent.parent / "assets" / "data" / "data.json"

with DATA_PATH.open(encoding="utf-8") as file:
    json_data = json.load(file)

data = Data(**json_data)
