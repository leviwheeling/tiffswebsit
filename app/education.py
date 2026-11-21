"""Patient guides. A review records the clinician and ISO date after approval."""

import json
import os
from datetime import date
from ipaddress import ip_address
from pathlib import Path

from fastapi import HTTPException, Request
from fastapi.templating import Jinja2Templates

TOPICS = {
    "everyday-care": "Everyday care",
    "kids-and-families": "Kids & families",
    "common-concerns": "Common concerns",
    "dental-treatment": "Dental treatment",
    "visits-and-aftercare": "Your visit & aftercare",
}
CONTENT_PATH = Path(__file__).with_name("content") / "patient_education.json"
ARTICLES = {item["slug"]: item for item in json.loads(CONTENT_PATH.read_text(encoding="utf-8"))}


def review_date(article):
    review = article["review"]
    if not review or not review.get("reviewer", "").strip():
        return None
    try:
        approved = date.fromisoformat(review.get("date", ""))
    except (TypeError, ValueError):
        return None
    return approved if approved <= date.today() else None


def local_review(request: Request):
    if os.getenv("EDUCATION_REVIEW_PREVIEW") != "1" or not request.client:
        return False
    try:
        return ip_address(request.client.host).is_loopback
    except ValueError:
        return False


def register_education(app, templates: Jinja2Templates):
    @app.get("/education", include_in_schema=False)
    async def education(request: Request, topic: str = "everyday-care"):
        if topic not in TOPICS:
            raise HTTPException(404)
        return templates.TemplateResponse(request, "education.html", {
            "topic": topic,
            "topics": TOPICS,
            "articles": [article for article in ARTICLES.values() if article["topic"] == topic],
        })

    @app.get("/education/{slug}", include_in_schema=False)
    async def education_article(request: Request, slug: str):
        article = ARTICLES.get(slug)
        if article is None:
            raise HTTPException(404)
        reviewed = review_date(article)
        preview = local_review(request) and reviewed is None
        response = templates.TemplateResponse(request, "education_article.html", {
            "article": article,
            "topic_label": TOPICS[article["topic"]],
            "reviewed": reviewed,
            "preview": preview,
            "related": [item for item in ARTICLES.values()
                        if item["topic"] == article["topic"] and item["slug"] != slug][:2],
        })
        if preview:
            response.headers.update({"Cache-Control": "private, no-store", "X-Robots-Tag": "noindex"})
        return response
