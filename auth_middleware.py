
from functools import wraps

from flask import request, jsonify, g
from database import get_connection
from supabase_client import supabase


def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):

        # 1. Ambil Authorization Header
        auth_header = request.headers.get("Authorization", "")

        if not auth_header.startswith("Bearer "):
            return jsonify({
                "success": False,
                "message": "Access token diperlukan."
            }), 401

        token = auth_header.split(" ", 1)[1].strip()

        if not token:
            return jsonify({
                "success": False,
                "message": "Access token tidak boleh kosong."
            }), 401

        # 2. Verifikasi token ke Supabase Auth
        try:
            auth_response = supabase.auth.get_user(token)

            if not auth_response.user:
                return jsonify({
                    "success": False,
                    "message": "Token tidak valid."
                }), 401

            auth_user_id = str(auth_response.user.id)

        except Exception:
            return jsonify({
                "success": False,
                "message": "Token tidak valid atau sudah kedaluwarsa."
            }), 401

        # 3. Ambil profil dan role dari database
        connection = None

        try:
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
                return jsonify({
                    "success": False,
                    "message": "Profil pengguna tidak ditemukan."
                }), 403

            # Simpan identitas pengguna untuk endpoint
            g.current_user = user

        except Exception:
            return jsonify({
                "success": False,
                "message": "Gagal memeriksa profil pengguna."
            }), 500

        finally:
            if connection:
                connection.close()

        return f(*args, **kwargs)

    return decorated


def admin_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):

        user = getattr(g, "current_user", None)

        if not user:
            return jsonify({
                "success": False,
                "message": "Autentikasi diperlukan."
            }), 401

        if user["role"] != "admin":
            return jsonify({
                "success": False,
                "message": "Akses ditolak. Khusus Admin."
            }), 403

        return f(*args, **kwargs)

    return decorated
