from flask import Flask, render_template, jsonify
import sqlite3
import requests
from pathlib import Path
from datetime import datetime

app = Flask(__name__)
DB = Path(__file__).with_name("quotes.db")
API_URL = "https://dummyjson.com/quotes/random"

def connect_db():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    return conn

def initialize_db():
    with connect_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS quote_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                quote TEXT NOT NULL,
                author TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
        """)

@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/quote", methods=["GET"])
def get_random_quote():
    try:
        response = requests.get(API_URL, timeout=10)
        response.raise_for_status()
        data = response.json()

        quote = data.get("quote", "").strip()
        author = data.get("author", "Unknown").strip()

        if not quote:
            return jsonify({"error": "The API returned an empty quote."}), 502

        created_at = datetime.now().strftime("%d %b %Y, %I:%M %p")

        with connect_db() as conn:
            cursor = conn.execute(
                "INSERT INTO quote_history (quote, author, created_at) VALUES (?, ?, ?)",
                (quote, author, created_at)
            )
            quote_id = cursor.lastrowid

        return jsonify({
            "success": True,
            "quote": {
                "id": quote_id,
                "quote": quote,
                "author": author,
                "created_at": created_at
            }
        })

    except requests.RequestException:
        return jsonify({
            "error": "Unable to connect to the quote API. Please try again."
        }), 502

@app.route("/api/history", methods=["GET"])
def get_history():
    with connect_db() as conn:
        history = conn.execute(
            "SELECT * FROM quote_history ORDER BY id DESC"
        ).fetchall()

    return jsonify([dict(item) for item in history])

@app.route("/api/history", methods=["DELETE"])
def clear_history():
    with connect_db() as conn:
        conn.execute("DELETE FROM quote_history")
        conn.execute(
            "DELETE FROM sqlite_sequence WHERE name = 'quote_history'"
        )

    return jsonify({
        "success": True,
        "message": "Quote history cleared successfully."
    })

@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({"status": "running", "database": "connected"})

initialize_db()

if __name__ == "__main__":
    app.run(debug=True, host="127.0.0.1", port=5000)
