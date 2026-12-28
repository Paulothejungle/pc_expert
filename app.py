from flask import Flask, jsonify, request, g
from flask_cors import CORS
from database import get_connection
from supabase_client import supabase
from auth_middleware import login_required, admin_required

app = Flask(__name__)

CORS(
    app,
    resources={
        r"/api/*": {
            "origins": [
                "http://localhost:5173",
                "http://127.0.0.1:5173"
            ]
        }
    },
    methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=[
        "Content-Type",
        "Authorization",
        "ngrok-skip-browser-warning"
    ]
)



def evaluate_rules(rules, yes_codes, no_codes):
    matched_rules = []
    possible_rules = []
    eliminated_rules = []

    for rule in rules:
        required = set(rule["required_symptoms"] or [])

        if not required:
            continue

        # Hanya evaluasi rule yang memiliki
        # minimal satu gejala positif dari user.
        if not required.intersection(yes_codes):
            continue

        # Rule dieliminasi jika ada gejala wajib
        # yang dijawab Tidak.
        if required.intersection(no_codes):
            eliminated_rules.append({
                "rule_code": rule["rule_code"],
                "damage_name": rule["damage_name"]
            })
            continue

        # Seluruh gejala wajib sudah dijawab Ya.
        if required.issubset(yes_codes):
            matched_rules.append(rule)
            continue

        # Gejala yang masih belum dijawab.
        missing = required - yes_codes - no_codes

        possible_rules.append({
            "rule_id": rule["rule_id"],
            "rule_code": rule["rule_code"],
            "damage_id": rule["damage_id"],
            "damage_name": rule["damage_name"],
            "missing_symptoms": sorted(missing),
            "remaining_count": len(missing)
        })

    possible_rules.sort(
        key=lambda item: item["remaining_count"]
    )

    return {
        "matched_rules": matched_rules,
        "possible_rules": possible_rules,
        "eliminated_rules": eliminated_rules
    }

# ==========================================
# HOME
# ==========================================

@app.route("/api/test-supabase")
def test_supabase():
    return jsonify({
        "success": True,
        "message": "Supabase Client berhasil terhubung."
    })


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
@login_required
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
@login_required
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
@login_required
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
 

@app.route("/api/profile", methods=["GET"])
@login_required
def get_profile():

    user = g.current_user

    return jsonify({
        "success": True,
        "data": {
            "id": user["id"],
            "name": user["name"],
            "email": user["email"],
            "role": user["role"]
        }
    }), 200


@app.route("/api/profile", methods=["PUT"])
@login_required
def update_profile():

    connection = None

    try:
        payload = request.get_json(silent=True)

        if not isinstance(payload, dict):
            return jsonify({
                "success": False,
                "message": "Request harus berupa JSON."
            }), 400

        name = payload.get("name")
        email = payload.get("email")

        if not isinstance(name, str) or not name.strip():
            return jsonify({
                "success": False,
                "message": "Nama wajib diisi."
            }), 400

        if not isinstance(email, str) or not email.strip():
            return jsonify({
                "success": False,
                "message": "Email wajib diisi."
            }), 400

        name = name.strip()
        email = email.strip().lower()

        if len(name) > 100:
            return jsonify({
                "success": False,
                "message": "Nama maksimal 100 karakter."
            }), 400

        import re

        if not re.fullmatch(
            r"[^@\s]+@[^@\s]+\.[^@\s]+",
            email
        ):
            return jsonify({
                "success": False,
                "message": "Format email tidak valid."
            }), 400

        connection = get_connection()

        with connection.cursor() as cursor:

            # Cek email digunakan akun lain
            cursor.execute("""
                SELECT id
                FROM public.users
                WHERE LOWER(email) = %s
                AND id != %s
            """, (email, g.current_user["id"]))

            if cursor.fetchone():
                return jsonify({
                    "success": False,
                    "message": "Email sudah digunakan akun lain."
                }), 409

            # Update profil
            cursor.execute("""
                UPDATE public.users
                SET name = %s,
                    email = %s
                WHERE id = %s
                RETURNING id, name, email, role
            """, (
                name,
                email,
                g.current_user["id"]
            ))

            updated_user = cursor.fetchone()

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Profil berhasil diperbarui.",
            "data": updated_user
        }), 200

    except Exception as e:

        if connection:
            connection.rollback()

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
@login_required
def diagnose():
    connection = None

    try:
        # 1. Validasi request
        payload = request.get_json(silent=True)

        if not isinstance(payload, dict):
            return jsonify({
                "success": False,
                "message": "Request body harus berupa JSON."
            }), 400

        symptom_codes = payload.get("symptom_codes")

        if not isinstance(symptom_codes, list) or not symptom_codes:
            return jsonify({
                "success": False,
                "message": "Pilih minimal satu gejala."
            }), 400

        # 2. Normalisasi kode gejala
        selected_codes = {
            code.strip().upper()
            for code in symptom_codes
            if isinstance(code, str) and code.strip()
        }

        if not selected_codes:
            return jsonify({
                "success": False,
                "message": "Kode gejala tidak valid."
            }), 400

        connection = get_connection()

        # PENTING:
        # Transaksi utama dimulai sebelum query SELECT pertama.
        # Semua SELECT dan INSERT berada dalam satu transaksi.
        with connection.transaction():

            with connection.cursor() as cursor:

                # 3. Validasi gejala pilihan user
                cursor.execute("""
                    SELECT id, code, name, description
                    FROM symptoms
                    WHERE code = ANY(%s)
                """, (list(selected_codes),))

                symptom_rows = cursor.fetchall()

                symptom_id_map = {
                    row["code"]: row["id"]
                    for row in symptom_rows
                }

                invalid_codes = sorted(
                    selected_codes - set(symptom_id_map.keys())
                )

                if invalid_codes:
                    return jsonify({
                        "success": False,
                        "message": "Terdapat kode gejala yang tidak valid.",
                        "invalid_codes": invalid_codes
                    }), 400

                # 4. Ambil seluruh gejala
                cursor.execute("""
                    SELECT id, code, name, description
                    FROM symptoms
                    ORDER BY code ASC
                """)

                all_symptom_rows = cursor.fetchall()

                symptom_map = {
                    row["code"]: {
                        "code": row["code"],
                        "name": row["name"],
                        "description": row["description"]
                    }
                    for row in all_symptom_rows
                }

                # 5. Ambil seluruh rule aktif
                cursor.execute("""
                    SELECT
                        r.id AS rule_id,
                        r.rule_code,
                        r.operator,
                        d.id AS damage_id,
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
                        d.id,
                        d.code,
                        d.name,
                        d.recommendation
                    ORDER BY r.rule_code
                """)

                rules = cursor.fetchall()

                # 6. Evaluasi Forward Chaining
                # Gejala awal dianggap sebagai fakta YES.
                evaluation = evaluate_rules(
                    rules,
                    selected_codes,
                    set()
                )

                matched_rules = evaluation["matched_rules"]
                possible_rules = evaluation["possible_rules"]
                eliminated_rules = evaluation["eliminated_rules"]

                # 7. Tentukan status sesi dan diagnosis
                is_complete = len(possible_rules) == 0

                if is_complete and matched_rules:
                    status = "diagnosed"
                elif is_complete:
                    status = "no_match"
                else:
                    status = "in_progress"

                session_status = (
                    "completed" if is_complete
                    else "in_progress"
                )

                # 8. Simpan riwayat diagnosis
                cursor.execute("""
                    INSERT INTO diagnosis_history
                        (user_id, input_method, status)
                    VALUES (%s, %s, %s)
                    RETURNING id
                """, (
                    g.current_user["id"],
                    "manual",
                    status
                ))

                diagnosis_id = cursor.fetchone()["id"]

                # 9. Simpan gejala awal sebagai YES
                details_data = [
                    (
                        diagnosis_id,
                        symptom_id_map[code],
                        "yes",
                        "manual"
                    )
                    for code in sorted(selected_codes)
                ]

                cursor.executemany("""
                    INSERT INTO diagnosis_details
                        (diagnosis_id, symptom_id, answer, source)
                    VALUES (%s, %s, %s, %s)
                """, details_data)

                # 10. Simpan rule yang sudah terpenuhi
                if matched_rules:

                    results_data = [
                        (
                            diagnosis_id,
                            rule["rule_id"],
                            rule["damage_id"]
                        )
                        for rule in matched_rules
                    ]

                    cursor.executemany("""
                        INSERT INTO history_results
                            (diagnosis_id, rule_id, damage_id)
                        VALUES (%s, %s, %s)
                    """, results_data)

        # TRANSAKSI OTOMATIS COMMIT DI SINI
        # Jika terjadi exception, transaksi otomatis rollback.

        # 11. Bentuk daftar pemeriksaan lanjutan
        suggested_checks = []

        for rule in possible_rules:

            missing_symptoms = [
                symptom_map[code]
                for code in rule["missing_symptoms"]
                if code in symptom_map
            ]

            suggested_checks.append({
                "rule_id": rule["rule_id"],
                "rule_code": rule["rule_code"],
                "damage_name": rule["damage_name"],
                "remaining_count": rule["remaining_count"],
                "missing_symptoms": missing_symptoms
            })

        # 12. Bentuk hasil diagnosis
        results = [
            {
                "rule_code": rule["rule_code"],
                "damage": {
                    "code": rule["damage_code"],
                    "name": rule["damage_name"],
                    "recommendation": rule["recommendation"]
                },
                "matched_symptoms": sorted(
                    rule["required_symptoms"]
                )
            }
            for rule in matched_rules
        ]

        # 13. Response API
        return jsonify({
            "success": True,
            "history_id": diagnosis_id,
            "status": status,
            "session_status": session_status,
            "is_complete": is_complete,
            "message": (
                "Diagnosis selesai."
                if is_complete and matched_rules
                else (
                    "Tidak ditemukan kerusakan berdasarkan aturan yang tersedia."
                    if is_complete
                    else "Pemeriksaan lanjutan diperlukan."
                )
            ),
            "selected_symptoms": sorted(selected_codes),
            "total_matches": len(matched_rules),
            "total_possible_rules": len(possible_rules),
            "total_eliminated_rules": len(eliminated_rules),
            "results": results,
            "suggested_checks": suggested_checks,
            "eliminated_rules": eliminated_rules
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()


@app.route("/api/diagnose/continue", methods=["POST"])
@login_required
def continue_diagnosis():
    connection = None

    try:
        payload = request.get_json(silent=True)

        # 1. Validasi request
        if not isinstance(payload, dict):
            return jsonify({
                "success": False,
                "message": "Request body harus berupa JSON."
            }), 400

        diagnosis_id = payload.get("history_id")
        answers = payload.get("answers")

        if (
            not isinstance(diagnosis_id, int)
            or isinstance(diagnosis_id, bool)
            or diagnosis_id <= 0
        ):
            return jsonify({
                "success": False,
                "message": "history_id tidak valid."
            }), 400

        if not isinstance(answers, dict) or not answers:
            return jsonify({
                "success": False,
                "message": "answers harus berupa object dan tidak boleh kosong."
            }), 400

        # 2. Normalisasi jawaban
        normalized_answers = {}

        for code, answer in answers.items():

            if not isinstance(code, str) or not code.strip():
                return jsonify({
                    "success": False,
                    "message": "Kode gejala tidak valid."
                }), 400

            if not isinstance(answer, str):
                return jsonify({
                    "success": False,
                    "message": "Jawaban harus berupa yes atau no."
                }), 400

            code = code.strip().upper()
            answer = answer.strip().lower()

            if answer not in ("yes", "no"):
                return jsonify({
                    "success": False,
                    "message": "Jawaban hanya boleh yes atau no."
                }), 400

            normalized_answers[code] = answer

        connection = get_connection()

        with connection.transaction():

            with connection.cursor() as cursor:

                # 3. Validasi kepemilikan riwayat
                if g.current_user["role"] == "admin":

                    cursor.execute("""
                        SELECT id, user_id, status
                        FROM diagnosis_history
                        WHERE id = %s
                        FOR UPDATE
                    """, (diagnosis_id,))

                else:

                    cursor.execute("""
                        SELECT id, user_id, status
                        FROM diagnosis_history
                        WHERE id = %s
                          AND user_id = %s
                        FOR UPDATE
                    """, (
                        diagnosis_id,
                        g.current_user["id"]
                    ))

                history = cursor.fetchone()

                if not history:
                    return jsonify({
                        "success": False,
                        "message": "Riwayat diagnosis tidak ditemukan."
                    }), 404

                # 4. Cegah melanjutkan sesi yang sudah selesai
                if history["status"] != "in_progress":
                    return jsonify({
                        "success": False,
                        "message": "Sesi diagnosis sudah selesai."
                    }), 409

                # 5. Ambil seluruh data gejala
                cursor.execute("""
                    SELECT id, code, name, description
                    FROM symptoms
                    ORDER BY code ASC
                """)

                symptom_rows = cursor.fetchall()

                symptom_id_map = {
                    row["code"]: row["id"]
                    for row in symptom_rows
                }

                symptom_map = {
                    row["code"]: {
                        "code": row["code"],
                        "name": row["name"],
                        "description": row["description"]
                    }
                    for row in symptom_rows
                }

                invalid_codes = sorted(
                    set(normalized_answers) -
                    set(symptom_id_map.keys())
                )

                if invalid_codes:
                    return jsonify({
                        "success": False,
                        "message": "Terdapat kode gejala yang tidak valid.",
                        "invalid_codes": invalid_codes
                    }), 400

                # 6. Ambil jawaban yang sudah tersimpan
                cursor.execute("""
                    SELECT
                        s.code,
                        dd.answer
                    FROM diagnosis_details dd
                    JOIN symptoms s
                        ON s.id = dd.symptom_id
                    WHERE dd.diagnosis_id = %s
                """, (diagnosis_id,))

                existing_answers = cursor.fetchall()

                yes_codes = {
                    row["code"]
                    for row in existing_answers
                    if row["answer"] == "yes"
                }

                no_codes = {
                    row["code"]
                    for row in existing_answers
                    if row["answer"] == "no"
                }

                answered_codes = yes_codes | no_codes

                # 7. Ambil seluruh rule aktif
                cursor.execute("""
                    SELECT
                        r.id AS rule_id,
                        r.rule_code,
                        r.operator,
                        d.id AS damage_id,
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
                        d.id,
                        d.code,
                        d.name,
                        d.recommendation
                    ORDER BY r.rule_code
                """)

                rules = cursor.fetchall()

                # 8. Evaluasi sebelum menerima jawaban baru
                current_evaluation = evaluate_rules(
                    rules,
                    yes_codes,
                    no_codes
                )

                current_possible = current_evaluation[
                    "possible_rules"
                ]

                if not current_possible:
                    return jsonify({
                        "success": False,
                        "message": "Sesi diagnosis sudah selesai."
                    }), 409

                # 9. Tentukan gejala yang masih dibutuhkan
                pending_codes = set()

                for rule in current_possible:
                    pending_codes.update(
                        rule["missing_symptoms"]
                    )

                invalid_answers = sorted(
                    set(normalized_answers) - pending_codes
                )

                if invalid_answers:
                    return jsonify({
                        "success": False,
                        "message": (
                            "Gejala sudah dijawab atau tidak "
                            "termasuk pemeriksaan lanjutan."
                        ),
                        "invalid_answers": invalid_answers
                    }), 400

                # 10. Simpan jawaban baru
                details_data = [
                    (
                        diagnosis_id,
                        symptom_id_map[code],
                        answer,
                        "manual"
                    )
                    for code, answer in normalized_answers.items()
                ]

                cursor.executemany("""
                    INSERT INTO diagnosis_details
                        (diagnosis_id, symptom_id, answer, source)
                    VALUES (%s, %s, %s, %s)
                """, details_data)

                # 11. Gabungkan fakta lama dan fakta baru
                for code, answer in normalized_answers.items():

                    if answer == "yes":
                        yes_codes.add(code)
                    else:
                        no_codes.add(code)

                # 12. Jalankan Forward Chaining kembali
                evaluation = evaluate_rules(
                    rules,
                    yes_codes,
                    no_codes
                )

                matched_rules = evaluation["matched_rules"]
                possible_rules = evaluation["possible_rules"]
                eliminated_rules = evaluation["eliminated_rules"]

                # 13. Tentukan status sesi dan diagnosis
                is_complete = len(possible_rules) == 0

                if is_complete and matched_rules:
                    status = "diagnosed"
                elif is_complete:
                    status = "no_match"
                else:
                    status = "in_progress"

                session_status = (
                    "completed" if is_complete
                    else "in_progress"
                )

                # 14. Perbarui status riwayat
                cursor.execute("""
                    UPDATE diagnosis_history
                    SET status = %s
                    WHERE id = %s
                """, (
                    status,
                    diagnosis_id
                ))

                # 15. Sinkronisasi hasil rule
                cursor.execute("""
                    DELETE FROM history_results
                    WHERE diagnosis_id = %s
                """, (diagnosis_id,))

                if matched_rules:

                    results_data = [
                        (
                            diagnosis_id,
                            rule["rule_id"],
                            rule["damage_id"]
                        )
                        for rule in matched_rules
                    ]

                    cursor.executemany("""
                        INSERT INTO history_results
                            (diagnosis_id, rule_id, damage_id)
                        VALUES (%s, %s, %s)
                    """, results_data)

        # 16. Bentuk daftar rule yang masih memungkinkan
        suggested_checks = []

        for rule in possible_rules:

            missing_symptoms = [
                symptom_map[code]
                for code in rule["missing_symptoms"]
                if code in symptom_map
            ]

            suggested_checks.append({
                "rule_id": rule["rule_id"],
                "rule_code": rule["rule_code"],
                "damage_name": rule["damage_name"],
                "remaining_count": rule["remaining_count"],
                "missing_symptoms": missing_symptoms
            })

        # 17. Buat daftar pertanyaan unik
        next_questions_map = {}

        for rule in possible_rules:
            for code in rule["missing_symptoms"]:

                if code not in next_questions_map:
                    next_questions_map[code] = symptom_map[code]

        next_questions = list(next_questions_map.values())

        # 18. Bentuk hasil diagnosis
        results = [
            {
                "rule_code": rule["rule_code"],
                "damage": {
                    "code": rule["damage_code"],
                    "name": rule["damage_name"],
                    "recommendation": rule["recommendation"]
                },
                "matched_symptoms": sorted(
                    rule["required_symptoms"]
                )
            }
            for rule in matched_rules
        ]

        # 19. Response API
        return jsonify({
            "success": True,
            "history_id": diagnosis_id,
            "status": status,
            "session_status": session_status,
            "is_complete": is_complete,
            "message": (
                "Diagnosis selesai."
                if is_complete and matched_rules
                else (
                    "Tidak ditemukan kerusakan berdasarkan "
                    "aturan yang tersedia."
                    if is_complete
                    else "Pemeriksaan lanjutan diperlukan."
                )
            ),
            "answered_symptoms": {
                "yes": sorted(yes_codes),
                "no": sorted(no_codes)
            },
            "total_matches": len(matched_rules),
            "total_possible_rules": len(possible_rules),
            "total_eliminated_rules": len(eliminated_rules),
            "results": results,
            "suggested_checks": suggested_checks,
            "next_questions": next_questions,
            "eliminated_rules": eliminated_rules
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()

# ==========================================
# HISTORY
# ==========================================

@app.route("/api/history", methods=["GET"])
@login_required
def get_history():
    connection = None

    try:
        connection = get_connection()

        # Filter berdasarkan role pengguna
        history_filter = ""
        params = ()

        if g.current_user["role"] != "admin":
            history_filter = "WHERE dh.user_id = %s"
            params = (g.current_user["id"],)

        with connection.cursor() as cursor:
            cursor.execute(f"""
                SELECT
                    dh.id,
                    dh.user_id,
                    dh.input_method,
                    dh.status,
                    dh.notes,
                    dh.diagnosed_at,

                    COALESCE(
                        json_agg(
                            json_build_object(
                                'rule_code', r.rule_code,
                                'damage_code', d.code,
                                'damage_name', d.name
                            )
                        ) FILTER (WHERE hr.id IS NOT NULL),
                        '[]'::json
                    ) AS results

                FROM diagnosis_history dh

                LEFT JOIN history_results hr
                    ON hr.diagnosis_id = dh.id

                LEFT JOIN rules r
                    ON r.id = hr.rule_id

                LEFT JOIN damages d
                    ON d.id = hr.damage_id

                {history_filter}

                GROUP BY dh.id
                ORDER BY dh.diagnosed_at DESC
            """, params)

            history = cursor.fetchall()

        return jsonify({
            "success": True,
            "total": len(history),
            "data": history
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()


@app.route("/api/history/<int:history_id>", methods=["GET"])
@login_required
def get_history_detail(history_id):
    connection = None

    try:
        connection = get_connection()

        with connection.cursor() as cursor:

            # 1. Ambil informasi utama riwayat
            # Admin dapat melihat semua riwayat.
            # User hanya dapat melihat riwayat miliknya.
            if g.current_user["role"] == "admin":
                cursor.execute("""
                    SELECT
                        id,
                        user_id,
                        input_method,
                        status,
                        notes,
                        diagnosed_at
                    FROM diagnosis_history
                    WHERE id = %s
                """, (history_id,))
            else:
                cursor.execute("""
                    SELECT
                        id,
                        user_id,
                        input_method,
                        status,
                        notes,
                        diagnosed_at
                    FROM diagnosis_history
                    WHERE id = %s AND user_id = %s
                """, (
                    history_id,
                    g.current_user["id"]
                ))

            history = cursor.fetchone()

            # Riwayat tidak ditemukan atau bukan milik user
            if not history:
                return jsonify({
                    "success": False,
                    "message": "Riwayat diagnosis tidak ditemukan."
                }), 404

            # 2. Ambil gejala yang digunakan
            cursor.execute("""
                SELECT
                    s.code AS symptom_code,
                    s.name AS symptom_name,
                    s.description,
                    dd.answer,
                    dd.source
                FROM diagnosis_details dd
                JOIN symptoms s
                    ON s.id = dd.symptom_id
                WHERE dd.diagnosis_id = %s
                ORDER BY s.code
            """, (history_id,))

            symptoms = cursor.fetchall()

            # 3. Ambil hasil diagnosis
            cursor.execute("""
                SELECT
                    r.rule_code,
                    d.code AS damage_code,
                    d.name AS damage_name,
                    d.recommendation
                FROM history_results hr
                JOIN rules r
                    ON r.id = hr.rule_id
                JOIN damages d
                    ON d.id = hr.damage_id
                WHERE hr.diagnosis_id = %s
            """, (history_id,))

            results = cursor.fetchall()

        return jsonify({
            "success": True,
            "data": {
                "history": history,
                "symptoms": symptoms,
                "results": results
            }
        }), 200

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()


# ==========================================
# ADMIN - SYMPTOMS CRUD
# ==========================================

@app.route("/api/admin/symptoms", methods=["POST"])
@login_required
@admin_required
def create_symptom():
    connection = None

    try:
        # Ambil data JSON dari request
        payload = request.get_json(silent=True)

        if not isinstance(payload, dict):
            return jsonify({
                "success": False,
                "message": "Request harus berupa JSON."
            }), 400

        code = payload.get("code")
        name = payload.get("name")
        description = payload.get("description")

        # Validasi kode gejala
        if not isinstance(code, str) or not code.strip():
            return jsonify({
                "success": False,
                "message": "Kode gejala wajib diisi."
            }), 400

        # Validasi nama gejala
        if not isinstance(name, str) or not name.strip():
            return jsonify({
                "success": False,
                "message": "Nama gejala wajib diisi."
            }), 400

        code = code.strip().upper()
        name = name.strip()

        if description is not None:
            if not isinstance(description, str):
                return jsonify({
                    "success": False,
                    "message": "Deskripsi harus berupa teks."
                }), 400

            description = description.strip() or None

        connection = get_connection()

        with connection.cursor() as cursor:
            # Cek apakah kode sudah digunakan
            cursor.execute(
                "SELECT id FROM symptoms WHERE code = %s",
                (code,)
            )

            if cursor.fetchone():
                return jsonify({
                    "success": False,
                    "message": "Kode gejala sudah digunakan."
                }), 409

            # Simpan gejala baru
            cursor.execute("""
                INSERT INTO symptoms (code, name, description)
                VALUES (%s, %s, %s)
                RETURNING id, code, name, description
            """, (code, name, description))

            new_symptom = cursor.fetchone()

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Gejala berhasil ditambahkan.",
            "data": new_symptom
        }), 201

    except Exception as e:
        if connection:
            connection.rollback()

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()


@app.route("/api/admin/symptoms/<int:symptom_id>", methods=["PUT"])
@login_required
@admin_required
def update_symptom(symptom_id):
    connection = None

    try:
        payload = request.get_json(silent=True)

        if not isinstance(payload, dict):
            return jsonify({
                "success": False,
                "message": "Request harus berupa JSON."
            }), 400

        code = payload.get("code")
        name = payload.get("name")
        description = payload.get("description")

        if not isinstance(code, str) or not code.strip():
            return jsonify({
                "success": False,
                "message": "Kode gejala wajib diisi."
            }), 400

        if not isinstance(name, str) or not name.strip():
            return jsonify({
                "success": False,
                "message": "Nama gejala wajib diisi."
            }), 400

        code = code.strip().upper()
        name = name.strip()

        if description is not None:
            if not isinstance(description, str):
                return jsonify({
                    "success": False,
                    "message": "Deskripsi harus berupa teks."
                }), 400

            description = description.strip() or None

        connection = get_connection()

        with connection.cursor() as cursor:

            # Cek apakah gejala tersedia
            cursor.execute(
                "SELECT id FROM symptoms WHERE id = %s",
                (symptom_id,)
            )

            if not cursor.fetchone():
                return jsonify({
                    "success": False,
                    "message": "Gejala tidak ditemukan."
                }), 404

            # Cek kode duplikat pada gejala lain
            cursor.execute("""
                SELECT id
                FROM symptoms
                WHERE code = %s AND id != %s
            """, (code, symptom_id))

            if cursor.fetchone():
                return jsonify({
                    "success": False,
                    "message": "Kode gejala sudah digunakan."
                }), 409

            # Update gejala
            cursor.execute("""
                UPDATE symptoms
                SET code = %s,
                    name = %s,
                    description = %s
                WHERE id = %s
                RETURNING id, code, name, description
            """, (code, name, description, symptom_id))

            updated_symptom = cursor.fetchone()

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Gejala berhasil diperbarui.",
            "data": updated_symptom
        }), 200

    except Exception as e:
        if connection:
            connection.rollback()

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()


@app.route("/api/admin/symptoms/<int:symptom_id>", methods=["DELETE"])
@login_required
@admin_required
def delete_symptom(symptom_id):
    connection = None

    try:
        connection = get_connection()

        with connection.cursor() as cursor:

            # Cek apakah gejala tersedia
            cursor.execute(
                "SELECT id FROM symptoms WHERE id = %s",
                (symptom_id,)
            )

            if not cursor.fetchone():
                return jsonify({
                    "success": False,
                    "message": "Gejala tidak ditemukan."
                }), 404

            # Cek relasi dengan rule_details
            cursor.execute("""
                SELECT 1
                FROM rule_details
                WHERE symptom_id = %s
                LIMIT 1
            """, (symptom_id,))

            if cursor.fetchone():
                return jsonify({
                    "success": False,
                    "message": "Gejala tidak dapat dihapus karena masih digunakan dalam aturan diagnosis."
                }), 409

            # Cek relasi dengan diagnosis_details
            cursor.execute("""
                SELECT 1
                FROM diagnosis_details
                WHERE symptom_id = %s
                LIMIT 1
            """, (symptom_id,))

            if cursor.fetchone():
                return jsonify({
                    "success": False,
                    "message": "Gejala tidak dapat dihapus karena sudah digunakan dalam riwayat diagnosis."
                }), 409

            # Hapus gejala
            cursor.execute(
                "DELETE FROM symptoms WHERE id = %s",
                (symptom_id,)
            )

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Gejala berhasil dihapus."
        }), 200

    except Exception as e:
        if connection:
            connection.rollback()

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()


# ==========================================
# AUTH
# ==========================================

@app.route("/api/admin/damages", methods=["POST"])
@login_required
@admin_required
def add_damage():
    connection = None

    try:
        data = request.get_json()

        if not isinstance(data, dict):
            return jsonify({
                "success": False,
                "message": "Data JSON tidak valid."
            }), 400

        code = data.get("code")
        name = data.get("name")
        recommendation = data.get("recommendation")
        description = data.get("description")

        if not isinstance(code, str) or not code.strip():
            return jsonify({
                "success": False,
                "message": "Kode kerusakan wajib diisi."
            }), 400

        if not isinstance(name, str) or not name.strip():
            return jsonify({
                "success": False,
                "message": "Nama kerusakan wajib diisi."
            }), 400

        if recommendation is not None and not isinstance(recommendation, str):
            return jsonify({
                "success": False,
                "message": "Rekomendasi harus berupa teks."
            }), 400

        if description is not None and not isinstance(description, str):
            return jsonify({
                "success": False,
                "message": "Deskripsi harus berupa teks."
            }), 400

        code = code.strip().upper()
        name = name.strip()

        connection = get_connection()

        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT id FROM damages
                WHERE code = %s
            """, (code,))

            if cursor.fetchone():
                return jsonify({
                    "success": False,
                    "message": "Kode kerusakan sudah digunakan."
                }), 409

            cursor.execute("""
                INSERT INTO damages
                    (code, name, recommendation, description, created_at)
                VALUES (%s, %s, %s, %s, NOW())
                RETURNING id, code, name, recommendation,
                          description, created_at
            """, (code, name, recommendation, description))

            damage = cursor.fetchone()

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Data kerusakan berhasil ditambahkan.",
            "data": damage
        }), 201

    except Exception as e:
        if connection:
            connection.rollback()

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()


@app.route("/api/admin/damages/<int:damage_id>", methods=["PUT"])
@login_required
@admin_required
def update_damage(damage_id):
    connection = None

    try:
        payload = request.get_json(silent=True)

        if not isinstance(payload, dict):
            return jsonify({
                "success": False,
                "message": "Request harus berupa JSON."
            }), 400

        allowed_fields = {
            "code",
            "name",
            "recommendation",
            "description"
        }

        updates = {}

        for field in allowed_fields:
            if field not in payload:
                continue

            value = payload[field]

            if field in ("code", "name"):
                if not isinstance(value, str) or not value.strip():
                    return jsonify({
                        "success": False,
                        "message": f"{field} wajib berupa teks dan tidak boleh kosong."
                    }), 400

                value = value.strip()

                if field == "code":
                    value = value.upper()

            else:
                if value is not None and not isinstance(value, str):
                    return jsonify({
                        "success": False,
                        "message": f"{field} harus berupa teks."
                    }), 400

                if isinstance(value, str):
                    value = value.strip() or None

            updates[field] = value

        if not updates:
            return jsonify({
                "success": False,
                "message": "Tidak ada data yang diperbarui."
            }), 400

        connection = get_connection()

        with connection.cursor() as cursor:

            # Cek apakah data kerusakan tersedia
            cursor.execute("""
                SELECT id FROM damages
                WHERE id = %s
            """, (damage_id,))

            if not cursor.fetchone():
                return jsonify({
                    "success": False,
                    "message": "Data kerusakan tidak ditemukan."
                }), 404

            # Cek kode duplikat jika code ikut diubah
            if "code" in updates:
                cursor.execute("""
                    SELECT id FROM damages
                    WHERE code = %s AND id != %s
                """, (updates["code"], damage_id))

                if cursor.fetchone():
                    return jsonify({
                        "success": False,
                        "message": "Kode kerusakan sudah digunakan."
                    }), 409

            # Bangun query berdasarkan kolom yang dikirim
            set_clause = ", ".join(
                f"{field} = %s" for field in updates
            )

            values = list(updates.values())
            values.append(damage_id)

            cursor.execute(f"""
                UPDATE damages
                SET {set_clause}
                WHERE id = %s
                RETURNING id, code, name,
                          recommendation, description, created_at
            """, values)

            updated_damage = cursor.fetchone()

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Data kerusakan berhasil diperbarui.",
            "data": updated_damage
        }), 200

    except Exception as e:
        if connection:
            connection.rollback()

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()


@app.route("/api/admin/damages/<int:damage_id>", methods=["DELETE"])
@login_required
@admin_required
def delete_damage(damage_id):
    connection = None

    try:
        connection = get_connection()

        with connection.cursor() as cursor:

            # Cek apakah data tersedia
            cursor.execute("""
                SELECT id, code, name
                FROM damages
                WHERE id = %s
            """, (damage_id,))

            damage = cursor.fetchone()

            if not damage:
                return jsonify({
                    "success": False,
                    "message": "Data kerusakan tidak ditemukan."
                }), 404

            # Hapus data kerusakan
            cursor.execute("""
                DELETE FROM damages
                WHERE id = %s
                RETURNING id, code, name
            """, (damage_id,))

            deleted_damage = cursor.fetchone()

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Data kerusakan berhasil dihapus.",
            "data": deleted_damage
        }), 200

    except Exception as e:
        if connection:
            connection.rollback()

        # PostgreSQL foreign key violation
        if getattr(e, "pgcode", None) == "23503":
            return jsonify({
                "success": False,
                "message": "Data kerusakan tidak dapat dihapus karena masih digunakan oleh data lain."
            }), 409

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()


@app.route("/api/admin/rules", methods=["POST"])
@login_required
@admin_required
def create_rule():
    connection = None

    try:
        payload = request.get_json(silent=True)

        if not isinstance(payload, dict):
            return jsonify({
                "success": False,
                "message": "Request harus berupa JSON."
            }), 400

        rule_code = payload.get("rule_code")
        operator = payload.get("operator")
        description = payload.get("description")
        damage_id = payload.get("damage_id")
        symptom_ids = payload.get("symptom_ids")

        # Validasi rule code
        if not isinstance(rule_code, str) or not rule_code.strip():
            return jsonify({
                "success": False,
                "message": "Kode rule wajib diisi."
            }), 400

        rule_code = rule_code.strip().upper()

        # Validasi operator
        if operator not in ["AND", "OR"]:
            return jsonify({
                "success": False,
                "message": "Operator harus AND atau OR."
            }), 400

        # Validasi description
        if description is not None:
            if not isinstance(description, str):
                return jsonify({
                    "success": False,
                    "message": "Deskripsi harus berupa teks."
                }), 400

            description = description.strip() or None

        # Validasi damage_id
        if type(damage_id) is not int or damage_id <= 0:
            return jsonify({
                "success": False,
                "message": "Damage ID harus berupa angka positif."
            }), 400

        # Validasi symptom_ids
        if not isinstance(symptom_ids, list) or not symptom_ids:
            return jsonify({
                "success": False,
                "message": "Minimal harus memilih satu gejala."
            }), 400

        if any(type(sid) is not int or sid <= 0 for sid in symptom_ids):
            return jsonify({
                "success": False,
                "message": "Semua symptom ID harus berupa angka positif."
            }), 400

        if len(symptom_ids) != len(set(symptom_ids)):
            return jsonify({
                "success": False,
                "message": "Gejala tidak boleh duplikat."
            }), 400

        connection = get_connection()

        with connection.cursor() as cursor:

            # Cek kode rule duplikat
            cursor.execute("""
                SELECT id
                FROM rules
                WHERE rule_code = %s
            """, (rule_code,))

            if cursor.fetchone():
                return jsonify({
                    "success": False,
                    "message": "Kode rule sudah digunakan."
                }), 409

            # Cek kerusakan
            cursor.execute("""
                SELECT id
                FROM damages
                WHERE id = %s
            """, (damage_id,))

            if not cursor.fetchone():
                return jsonify({
                    "success": False,
                    "message": "Data kerusakan tidak ditemukan."
                }), 404

            # Cek seluruh gejala
            cursor.execute("""
                SELECT id
                FROM symptoms
                WHERE id = ANY(%s)
            """, (symptom_ids,))

            existing_ids = {
                row["id"] for row in cursor.fetchall()
            }

            if existing_ids != set(symptom_ids):
                return jsonify({
                    "success": False,
                    "message": "Terdapat gejala yang tidak ditemukan."
                }), 404

            # Simpan rule utama
            cursor.execute("""
                INSERT INTO rules (
                    rule_code,
                    operator,
                    description,
                    damage_id,
                    is_active
                )
                VALUES (%s, %s, %s, %s, TRUE)
                RETURNING id, rule_code, operator,
                          description, damage_id, is_active
            """, (
                rule_code,
                operator,
                description,
                damage_id
            ))

            new_rule = cursor.fetchone()
            rule_id = new_rule["id"]

            # Simpan relasi gejala
            for symptom_id in symptom_ids:
                cursor.execute("""
                    INSERT INTO rule_details (
                        rule_id,
                        symptom_id
                    )
                    VALUES (%s, %s)
                """, (rule_id, symptom_id))

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Rule berhasil ditambahkan.",
            "data": {
                **new_rule,
                "symptom_ids": symptom_ids
            }
        }), 201

    except Exception as e:
        if connection:
            connection.rollback()

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()


@app.route("/api/admin/rules/<int:rule_id>", methods=["PUT"])
@login_required
@admin_required
def update_rule(rule_id):
    connection = None

    try:
        payload = request.get_json(silent=True)

        if not isinstance(payload, dict):
            return jsonify({
                "success": False,
                "message": "Request harus berupa JSON."
            }), 400

        rule_code = payload.get("rule_code")
        operator = payload.get("operator")
        description = payload.get("description")
        damage_id = payload.get("damage_id")
        symptom_ids = payload.get("symptom_ids")

        if not isinstance(rule_code, str) or not rule_code.strip():
            return jsonify({
                "success": False,
                "message": "Kode rule wajib diisi."
            }), 400

        rule_code = rule_code.strip().upper()

        if operator not in ["AND", "OR"]:
            return jsonify({
                "success": False,
                "message": "Operator harus AND atau OR."
            }), 400

        if description is not None:
            if not isinstance(description, str):
                return jsonify({
                    "success": False,
                    "message": "Deskripsi harus berupa teks."
                }), 400

            description = description.strip() or None

        if type(damage_id) is not int or damage_id <= 0:
            return jsonify({
                "success": False,
                "message": "Damage ID harus berupa angka positif."
            }), 400

        if not isinstance(symptom_ids, list) or not symptom_ids:
            return jsonify({
                "success": False,
                "message": "Minimal satu gejala harus dipilih."
            }), 400

        if any(type(sid) is not int or sid <= 0 for sid in symptom_ids):
            return jsonify({
                "success": False,
                "message": "Symptom ID harus berupa angka positif."
            }), 400

        if len(symptom_ids) != len(set(symptom_ids)):
            return jsonify({
                "success": False,
                "message": "Gejala tidak boleh duplikat."
            }), 400

        connection = get_connection()

        with connection.cursor() as cursor:

            # Cek rule
            cursor.execute("""
                SELECT id
                FROM rules
                WHERE id = %s
                FOR UPDATE
            """, (rule_id,))

            if not cursor.fetchone():
                return jsonify({
                    "success": False,
                    "message": "Rule tidak ditemukan."
                }), 404

            # Cek kode duplikat
            cursor.execute("""
                SELECT id
                FROM rules
                WHERE rule_code = %s AND id != %s
            """, (rule_code, rule_id))

            if cursor.fetchone():
                return jsonify({
                    "success": False,
                    "message": "Kode rule sudah digunakan."
                }), 409

            # Cek kerusakan
            cursor.execute("""
                SELECT id
                FROM damages
                WHERE id = %s
            """, (damage_id,))

            if not cursor.fetchone():
                return jsonify({
                    "success": False,
                    "message": "Kerusakan tidak ditemukan."
                }), 404

            # Cek gejala
            cursor.execute("""
                SELECT id
                FROM symptoms
                WHERE id = ANY(%s)
            """, (symptom_ids,))

            existing_ids = {
                row["id"] for row in cursor.fetchall()
            }

            if existing_ids != set(symptom_ids):
                return jsonify({
                    "success": False,
                    "message": "Terdapat gejala yang tidak ditemukan."
                }), 404

            # Update rule utama
            cursor.execute("""
                UPDATE rules
                SET rule_code = %s,
                    operator = %s,
                    description = %s,
                    damage_id = %s
                WHERE id = %s
                RETURNING id, rule_code, operator,
                          description, damage_id, is_active
            """, (
                rule_code,
                operator,
                description,
                damage_id,
                rule_id
            ))

            updated_rule = cursor.fetchone()

            # Perbarui relasi gejala
            cursor.execute("""
                DELETE FROM rule_details
                WHERE rule_id = %s
            """, (rule_id,))

            for symptom_id in symptom_ids:
                cursor.execute("""
                    INSERT INTO rule_details (
                        rule_id, symptom_id
                    )
                    VALUES (%s, %s)
                """, (rule_id, symptom_id))

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Rule berhasil diperbarui.",
            "data": {
                **updated_rule,
                "symptom_ids": symptom_ids
            }
        }), 200

    except Exception as e:
        if connection:
            connection.rollback()

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()

@app.route("/api/admin/rules/<int:rule_id>", methods=["DELETE"])
@login_required
@admin_required
def delete_rule(rule_id):
    connection = None

    try:
        connection = get_connection()

        with connection.cursor() as cursor:
            # Cek apakah rule tersedia
            cursor.execute("""
                SELECT id, rule_code, is_active
                FROM rules
                WHERE id = %s
                FOR UPDATE
            """, (rule_id,))

            rule = cursor.fetchone()

            if not rule:
                return jsonify({
                    "success": False,
                    "message": "Rule tidak ditemukan."
                }), 404

            if not rule["is_active"]:
                return jsonify({
                    "success": False,
                    "message": "Rule sudah tidak aktif."
                }), 409

            # Soft delete: ubah status menjadi tidak aktif
            cursor.execute("""
                UPDATE rules
                SET is_active = FALSE
                WHERE id = %s
                RETURNING id, rule_code, is_active
            """, (rule_id,))

            deleted_rule = cursor.fetchone()

        connection.commit()

        return jsonify({
            "success": True,
            "message": "Rule berhasil dinonaktifkan.",
            "data": deleted_rule
        }), 200

    except Exception as e:
        if connection:
            connection.rollback()

        return jsonify({
            "success": False,
            "message": str(e)
        }), 500

    finally:
        if connection:
            connection.close()

@app.route("/api/register", methods=["POST"])
def register():
    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({
                "success": False,
                "message": "Request harus berupa JSON."
            }), 400

        name = data.get("name")
        email = data.get("email")
        password = data.get("password")

        # Validasi input
        if not all([name, email, password]):
            return jsonify({
                "success": False,
                "message": "Nama, email, dan password wajib diisi."
            }), 400

        if not all(isinstance(v, str) for v in [name, email, password]):
            return jsonify({
                "success": False,
                "message": "Semua input harus berupa teks."
            }), 400

        name = name.strip()
        email = email.strip().lower()

        if not name or not email:
            return jsonify({
                "success": False,
                "message": "Nama dan email tidak boleh kosong."
            }), 400

        if len(password) < 8:
            return jsonify({
                "success": False,
                "message": "Password minimal 8 karakter."
            }), 400

        # Register melalui Supabase Auth
        response = supabase.auth.sign_up({
            "email": email,
            "password": password,
            "options": {
                "data": {
                    "name": name
                }
            }
        })

        if not response.user:
            return jsonify({
                "success": False,
                "message": "Registrasi gagal."
            }), 400

        return jsonify({
            "success": True,
            "message": "Registrasi berhasil.",
            "data": {
                "id": str(response.user.id),
                "name": name,
                "email": email
            }
        }), 201

    except Exception as e:
        print("REGISTER ERROR:", repr(e))

        return jsonify({
            "success": False,
            "message": "Registrasi gagal."
        }), 400

@app.route("/api/login", methods=["POST"])
def login():
    connection = None

    try:
        data = request.get_json(silent=True)

        if not isinstance(data, dict):
            return jsonify({
                "success": False,
                "message": "Request harus berupa JSON."
            }), 400

        email = data.get("email")
        password = data.get("password")

        # Validasi input
        if not isinstance(email, str) or not isinstance(password, str):
            return jsonify({
                "success": False,
                "message": "Email dan password wajib diisi."
            }), 400

        email = email.strip().lower()

        if not email or not password:
            return jsonify({
                "success": False,
                "message": "Email dan password wajib diisi."
            }), 400

        # Autentikasi melalui Supabase Auth
        auth_response = supabase.auth.sign_in_with_password({
            "email": email,
            "password": password
        })

        if not auth_response.user or not auth_response.session:
            return jsonify({
                "success": False,
                "message": "Login gagal atau akun belum terverifikasi."
            }), 401

        auth_user_id = str(auth_response.user.id)

        # Ambil profil dan role dari database
        connection = get_connection()

        with connection.cursor() as cursor:
            cursor.execute("""
                SELECT
                    id,
                    auth_user_id,
                    name,
                    email,
                    role
                FROM public.users
                WHERE auth_user_id = %s
            """, (auth_user_id,))

            user = cursor.fetchone()

        if not user:
            supabase.auth.sign_out()

            return jsonify({
                "success": False,
                "message": "Profil pengguna tidak ditemukan."
            }), 404

        return jsonify({
            "success": True,
            "message": "Login berhasil.",
            "data": {
                "user": {
                    "id": user["id"],
                    "auth_user_id": str(user["auth_user_id"]),
                    "name": user["name"],
                    "email": user["email"],
                    "role": user["role"]
                },
                "session": {
                    "access_token": auth_response.session.access_token,
                    "refresh_token": auth_response.session.refresh_token,
                    "expires_in": auth_response.session.expires_in,
                    "token_type": auth_response.session.token_type
                }
            }
        }), 200

    except Exception as e:
        print("LOGIN ERROR:", repr(e))

        return jsonify({
            "success": False,
            "message": "Email atau password salah, atau login tidak dapat diproses."
        }), 401

    finally:
        if connection:
            connection.close()


# ==========================================
# RUN APPLICATION
# ==========================================

if __name__ == "__main__":
    app.run(debug=True, port=5000)