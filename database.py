import psycopg
from psycopg.rows import dict_row
from config import Config

def get_connection():
    return psycopg.connect(
        Config.DATABASE_URL,
        row_factory=dict_row,
        sslmode="require"
    )