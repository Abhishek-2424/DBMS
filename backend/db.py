import os
from pathlib import Path
from dotenv import load_dotenv
import mysql.connector
from mysql.connector.pooling import MySQLConnectionPool

load_dotenv(Path(__file__).resolve().parent / '.env')

DATABASE_CONFIG = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'port': int(os.getenv('DB_PORT', 3306)),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', ''),
    'database': os.getenv('DB_NAME', 'recipe_db'),
    'autocommit': True,
}

pool = MySQLConnectionPool(
    pool_name='recipe_pool',
    pool_size=5,
    **DATABASE_CONFIG,
)


def execute_query(query, params=None, fetch_one=False):
    connection = pool.get_connection()
    try:
        cursor = connection.cursor(dictionary=True)
        cursor.execute(query, params or [])
        if query.strip().lower().startswith('select'):
            result = cursor.fetchone() if fetch_one else cursor.fetchall()
        else:
            connection.commit()
            result = cursor.lastrowid
        return result
    finally:
        cursor.close()
        connection.close()


def execute_non_query(query, params=None):
    connection = pool.get_connection()
    try:
        cursor = connection.cursor()
        cursor.execute(query, params or [])
        connection.commit()
        return cursor.rowcount
    finally:
        cursor.close()
        connection.close()
