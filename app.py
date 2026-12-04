from flask import Flask, jsonify
from flask_cors import CORS
from database import get_connection

app = Flask(__name__)
CORS(app)

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "PC Expert Backend API is running!"
    })

@app.route("/api/test-db", methods=["GET"])
def test_db():
    connection = None

    try:
        connection = get_connection()

        with connection.cursor() as cursor:
            cursor.execute("SELECT DATABASE() AS db_name")
            result = cursor.fetchone()

        return jsonify({
            "success": True,
            "message": "Database connected successfully!",
            "database": result["db_name"]
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()


@app.route("/api/symptoms", methods=["GET"])
def get_symptoms():
    connection = None

    try:
        connection = get_connection()

        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT id, code, name, description
                FROM symptoms
                ORDER BY code ASC
            """)

            symptoms = cursor.fetchall()

        return jsonify({
            "success": True,
            "total": len(symptoms),
            "data": symptoms
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()


if __name__ == "__main__":
    app.run(debug=True, port=5000)