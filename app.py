
from flask import Flask, jsonify, request
from flask_cors import CORS
from database import get_connection

app = Flask(__name__)
CORS(app)

# ==========================================
# HOME
# ==========================================

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "PC Expert Backend API is running!"
    })

# ==========================================
# TEST DATABASE
# ==========================================

@app.route("/api/test-db", methods=["GET"])
def test_db():
    connection = None

    try:
        connection = get_connection()

        with connection.cursor() as cursor:
            cursor.execute("SELECT current_database() AS db_name")
            result = cursor.fetchone()

        return jsonify({
            "success": True,
            "message": "Supabase connected successfully!",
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

# ==========================================
# GET ALL SYMPTOMS
# ==========================================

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

# ==========================================
# GET ALL DAMAGES
# ==========================================

@app.route("/api/damages", methods=["GET"])
def get_damages():
    connection = None

    try:
        connection = get_connection()

        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT id, code, name, description, recommendation
                FROM damages
                ORDER BY code ASC
            """)

            damages = cursor.fetchall()

        return jsonify({
            "success": True,
            "total": len(damages),
            "data": damages
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()



# ==========================================
# GET ALL RULES WITH SYMPTOMS AND DAMAGES
# ==========================================

@app.route("/api/rules", methods=["GET"])
def get_rules():
    connection = None

    try:
        connection = get_connection()

        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT
                    r.id AS rule_id,
                    r.rule_code,
                    r.operator,
                    r.description AS rule_description,
                    d.id AS damage_id,
                    d.code AS damage_code,
                    d.name AS damage_name,
                    s.id AS symptom_id,
                    s.code AS symptom_code,
                    s.name AS symptom_name
                FROM rules r
                JOIN damages d ON d.id = r.damage_id
                LEFT JOIN rule_details rd ON rd.rule_id = r.id
                LEFT JOIN symptoms s ON s.id = rd.symptom_id
                WHERE r.is_active = TRUE
                ORDER BY r.rule_code, s.code
            """)

            rows = cursor.fetchall()

        rules = {}

        for row in rows:
            rule_code = row["rule_code"]

            if rule_code not in rules:
                rules[rule_code] = {
                    "rule_id": row["rule_id"],
                    "rule_code": rule_code,
                    "operator": row["operator"],
                    "description": row["rule_description"],
                    "damage": {
                        "id": row["damage_id"],
                        "code": row["damage_code"],
                        "name": row["damage_name"]
                    },
                    "symptoms": []
                }

            if row["symptom_code"]:
                rules[rule_code]["symptoms"].append({
                    "id": row["symptom_id"],
                    "code": row["symptom_code"],
                    "name": row["symptom_name"]
                })

        return jsonify({
            "success": True,
            "total": len(rules),
            "data": list(rules.values())
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()


# ==========================================
# FORWARD CHAINING DIAGNOSIS
# ==========================================

@app.route("/api/diagnose", methods=["POST"])
def diagnose():
    connection = None

    try:
        payload = request.get_json(silent=True)

        if not isinstance(payload, dict):
            return jsonify({
                "success": False,
                "message": "Request body harus berupa JSON."
            }), 400

        symptom_codes = payload.get("symptom_codes")

        if not isinstance(symptom_codes, list):
            return jsonify({
                "success": False,
                "message": "symptom_codes harus berupa array."
            }), 400

        # Normalisasi kode gejala
        selected_codes = {
            code.strip().upper()
            for code in symptom_codes
            if isinstance(code, str) and code.strip()
        }

        # Tidak ada gejala yang dipilih
        if not selected_codes:
            return jsonify({
                "success": True,
                "status": "no_match",
                "message": "Belum ada gejala yang dipilih.",
                "selected_symptoms": [],
                "total_matches": 0,
                "results": []
            })

        connection = get_connection()

        with connection.cursor() as cursor:

            # Validasi kode gejala
            cursor.execute("""
                SELECT code
                FROM symptoms
                WHERE code = ANY(%s)
            """, (list(selected_codes),))

            valid_codes = {
                row["code"] for row in cursor.fetchall()
            }

            invalid_codes = sorted(selected_codes - valid_codes)

            if invalid_codes:
                return jsonify({
                    "success": False,
                    "message": "Terdapat kode gejala yang tidak valid.",
                    "invalid_codes": invalid_codes
                }), 400

            # Ambil seluruh aturan aktif beserta syarat gejalanya
            cursor.execute("""
                SELECT
                    r.id AS rule_id,
                    r.rule_code,
                    r.operator,
                    d.code AS damage_code,
                    d.name AS damage_name,
                    d.recommendation,
                    ARRAY_AGG(s.code ORDER BY s.code)
                        FILTER (WHERE s.code IS NOT NULL)
                        AS required_symptoms
                FROM rules r
                JOIN damages d
                    ON d.id = r.damage_id
                LEFT JOIN rule_details rd
                    ON rd.rule_id = r.id
                LEFT JOIN symptoms s
                    ON s.id = rd.symptom_id
                WHERE r.is_active = TRUE
                GROUP BY
                    r.id,
                    r.rule_code,
                    r.operator,
                    d.code,
                    d.name,
                    d.recommendation
                ORDER BY r.rule_code
            """)

            rules = cursor.fetchall()

        # ==================================
        # PROSES FORWARD CHAINING
        # ==================================

        matched_rules = []

        for rule in rules:
            required = set(rule["required_symptoms"] or [])

            # Semua syarat AND harus terpenuhi
            if not required:
                continue

            if rule["operator"] == "AND":
                is_matched = required.issubset(selected_codes)
            else:
                is_matched = False

            if is_matched:
                matched_rules.append({
                    "rule_code": rule["rule_code"],
                    "damage": {
                        "code": rule["damage_code"],
                        "name": rule["damage_name"],
                        "recommendation": rule["recommendation"]
                    },
                    "matched_symptoms": sorted(required)
                })

        # ==================================
        # HASIL DIAGNOSIS
        # ==================================

        if matched_rules:
            return jsonify({
                "success": True,
                "status": "diagnosed",
                "message": "Diagnosis berhasil ditemukan.",
                "selected_symptoms": sorted(selected_codes),
                "total_matches": len(matched_rules),
                "results": matched_rules
            })

        return jsonify({
            "success": True,
            "status": "no_match",
            "message": "Tidak ditemukan aturan yang memenuhi seluruh gejala.",
            "selected_symptoms": sorted(selected_codes),
            "total_matches": 0,
            "results": []
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()


# ==========================================
# RUN APPLICATION
# ==========================================


if __name__ == "__main__":
    app.run(debug=True, port=5000)