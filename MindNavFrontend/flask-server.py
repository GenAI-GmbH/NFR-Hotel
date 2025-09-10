from flask import Flask, send_from_directory, jsonify, abort, request
import os
import json
from flask_cors import CORS


app = Flask(__name__)
CORS(app)

# Use an absolute path for clarity and reliability
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
JSON_DIRECTORY = os.path.join(BASE_DIR, 'src', 'assets')


@app.route('/update/<path:filepath>', methods=['POST'])
def update_json_file(filepath):
    content = request.json
    if not content or 'id' not in content or 'data' not in content:
        return jsonify({'error': 'Request must contain id and data'}), 400

    obj_id = content['id']
    new_data = content['data']
    print(filepath)
    # Normalize and construct the file path
    safe_filepath = os.path.normpath(filepath)
    print(safe_filepath)
    if not safe_filepath.endswith('.json'):
        return abort(400, description="Invalid file type. Only JSON files are allowed.")

    file_path = os.path.join(JSON_DIRECTORY, safe_filepath)
    print(file_path)
    if not os.path.isfile(file_path):
        return abort(404, description=f"File not found: {file_path}")

    # Load the JSON file, update the specific object within the 'services' array, and write it back
    try:
        with open(file_path, 'r+', encoding='utf-8') as file:
            data = json.load(file)
            # Assuming 'services' is an array of objects
            found = False
            for item in data['services']:
                if item.get('id') == obj_id:
                    item.update(new_data)
                    found = True
                    break
            if not found:
                return jsonify({'error': 'Object with given id not found within services'}), 404

            # Move to the beginning and truncate file after rewriting
            file.seek(0)
            json.dump(data, file, indent=4)
            file.truncate()
    except Exception as e:
        return jsonify({'error': str(e)}), 500

    return jsonify({'message': 'Service updated successfully'}), 200


@app.route('/files')
def list_json_files():
    try:
        files = [f for f in os.listdir(JSON_DIRECTORY) if f.endswith('.json')]
        if not files:
            return jsonify({'message': 'No JSON files found'}), 404
        return jsonify(files)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/<path:filepath>')  # Use the 'path:' converter to accept slashes
def serve_json_file(filepath):
    if not filepath.endswith('.json'):
        return abort(400, description="Invalid file type. Only JSON files are allowed.")

    # Normalize the filepath to prevent directory traversal attacks
    safe_filepath = os.path.normpath(filepath)
    file_path = os.path.join(JSON_DIRECTORY, safe_filepath)
    
    if not os.path.isfile(file_path):
        return abort(404, description=f"File not found: {file_path}")

    return send_from_directory(os.path.dirname(file_path), os.path.basename(file_path))

if __name__ == '__main__':
    app.run(debug=True)
