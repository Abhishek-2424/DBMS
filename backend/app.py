import os
from pathlib import Path
from flask import Flask, jsonify, request, send_from_directory
from dotenv import load_dotenv
from db import execute_query

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR.parent / 'frontend'

load_dotenv(BASE_DIR.parent / '.env')

app = Flask(__name__, static_folder=str(FRONTEND_DIR), static_url_path='')
app.config['JSON_SORT_KEYS'] = False

@app.route('/api/recipes', methods=['GET'])
def get_recipes():
    recipes = execute_query('SELECT * FROM recipes ORDER BY id DESC')
    return jsonify(recipes)

@app.route('/api/recipes', methods=['POST'])
def create_recipe():
    data = request.get_json(silent=True) or {}
    name = data.get('name', '').strip()
    category = data.get('category', 'Uncategorized').strip() or 'Uncategorized'
    ingredients = data.get('ingredients', '').strip()
    instructions = data.get('instructions', '').strip()

    if not name or not ingredients or not instructions:
        return jsonify({'error': 'Name, ingredients, and instructions are required'}), 400

    inserted_id = execute_query(
        'INSERT INTO recipes (name, category, ingredients, instructions) VALUES (%s, %s, %s, %s)',
        [name, category, ingredients, instructions],
    )
    recipe = execute_query('SELECT * FROM recipes WHERE id = %s', [inserted_id], fetch_one=True)
    return jsonify(recipe), 201

@app.route('/<path:path>')
def serve_static(path):
    if (FRONTEND_DIR / path).exists():
        return send_from_directory(FRONTEND_DIR, path)
    return send_from_directory(FRONTEND_DIR, 'index.html')

@app.route('/')
def index():
    return send_from_directory(FRONTEND_DIR, 'index.html')

if __name__ == '__main__':
    port = int(os.getenv('PORT', 4000))
    app.run(host='0.0.0.0', port=port, debug=True)
