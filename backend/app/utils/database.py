
import sqlite3
import json
import os


def initialize_database(db_path):

    os.makedirs(os.path.dirname(db_path), exist_ok=True)

    connection = sqlite3.connect(db_path)

    connection.execute("""
        CREATE TABLE IF NOT EXISTS ingested_data (
            name TEXT PRIMARY KEY,
            payload TEXT NOT NULL,
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()


def save_dataset(db_path, name, data):

    connection = sqlite3.connect(db_path)

    connection.execute("""
        INSERT OR REPLACE INTO ingested_data (name, payload, updated_at)
        VALUES (?, ?, CURRENT_TIMESTAMP)
    """, (name, json.dumps(data)))

    connection.commit()
    connection.close()


def load_dataset(db_path, name):

    connection = sqlite3.connect(db_path)

    cursor = connection.execute(
        "SELECT payload FROM ingested_data WHERE name = ?",
        (name,)
    )

    result = cursor.fetchone()
    connection.close()

    if result is None:
        return None

    return json.loads(result[0])
