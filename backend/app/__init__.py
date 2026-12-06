
import os

from flask import Flask
from flask_cors import CORS

from app.routes.health import health_bp
from app.routes.ingestion import ingestion_bp
from app.routes.analytics import analytics_bp

from app.utils.database import initialize_database


def create_app():

    app = Flask(__name__)

    CORS(app)

    # Configure SQLite database
    os.makedirs(app.instance_path, exist_ok=True)

    db_path = os.path.join(
        app.instance_path,
        "order_analytics.db"
    )

    app.config["DATABASE"] = db_path

    # Initialize database
    initialize_database(db_path)

    # Temporary in-memory store (we will replace this)
    app.extensions["data_store"] = {
        "orders": None,
        "products": None,
        "shipments": None
    }

    # Register API routes
    app.register_blueprint(health_bp)
    app.register_blueprint(ingestion_bp)
    app.register_blueprint(analytics_bp)

    return app
