from app.utils.database import save_dataset
import xml.etree.ElementTree as ET
from flask import Blueprint, request, jsonify, current_app

from app.processors.ingestion import (
    process_json,
    process_csv,
    process_xml
)


ingestion_bp = Blueprint("ingestion", __name__)


def get_uploaded_file():

    if "file" not in request.files:
        return None

    return request.files["file"]


@ingestion_bp.route("/ingest/json", methods=["POST"])
def ingest_json():

    file = get_uploaded_file()

    if not file or not file.filename:
        return jsonify({
            "status": "error",
            "message": "JSON file is required."
        }), 400

    try:
        data = process_json(file)

        save_dataset(
         current_app.config["DATABASE"],
         "orders",
         data
        )

        return jsonify({
            "status": "success",
            "message": "JSON data ingested successfully.",
            "record_count": len(data["orders"])
        }), 200

    except (ValueError, UnicodeDecodeError) as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400

    except Exception:
        current_app.logger.exception("JSON ingestion failed")

        return jsonify({
            "status": "error",
            "message": "Internal server error."
        }), 500


@ingestion_bp.route("/ingest/csv", methods=["POST"])
def ingest_csv():

    file = get_uploaded_file()

    if not file or not file.filename:
        return jsonify({
            "status": "error",
            "message": "CSV file is required."
        }), 400

    try:
        data = process_csv(file)

        save_dataset(
         current_app.config["DATABASE"],
         "products",
         data
        )

        return jsonify({
            "status": "success",
            "message": "CSV data ingested successfully.",
            "record_count": len(data)
        }), 200

    except (ValueError, UnicodeDecodeError) as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400

    except Exception:
        current_app.logger.exception("CSV ingestion failed")

        return jsonify({
            "status": "error",
            "message": "Internal server error."
        }), 500


@ingestion_bp.route("/ingest/xml", methods=["POST"])
def ingest_xml():

    file = get_uploaded_file()

    if not file or not file.filename:
        return jsonify({
            "status": "error",
            "message": "XML file is required."
        }), 400

    try:
        data = process_xml(file)

        save_dataset(
         current_app.config["DATABASE"],
         "shipments",
         data
        )

        return jsonify({
            "status": "success",
            "message": "XML data ingested successfully.",
            "record_count": len(data)
        }), 200

    except (ValueError, ET.ParseError) as error:
        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400

    except Exception:
        current_app.logger.exception("XML ingestion failed")

        return jsonify({
            "status": "error",
            "message": "Internal server error."
        }), 500
