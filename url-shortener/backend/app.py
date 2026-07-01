import time
import string
from flask import Flask, request, jsonify, redirect
from flask_cors import CORS
from pymongo import MongoClient

app = Flask(__name__)
CORS(app)

# 1. MongoDB Connection Setup
MONGO_URI = "mongodb://localhost:27017/"
client = MongoClient(MONGO_URI)
db = client["url_shortener_db"]
urls_collection = db["urls"]

# Base62 Alphabet for encoding short codes
BASE62_ALPHABET = string.digits + string.ascii_lowercase + string.ascii_uppercase

def encode_base62(num):
    """Converts an integer to a Base62 string."""
    if num == 0:
        return BASE62_ALPHABET[0]
    arr = []
    base = len(BASE62_ALPHABET)
    while num:
        num, rem = divmod(num, base)
        arr.append(BASE62_ALPHABET[rem])
    arr.reverse()
    return ''.join(arr)

# 2. API Endpoint: Shorten a URL
@app.route('/api/shorten', methods=['POST'])
def shorten_url():
    data = request.get_json()
    long_url = data.get('long_url')

    if not long_url:
        return jsonify({"error": "URL is required"}), 400

    if not long_url.startswith(('http://', 'https://')):
        long_url = 'https://' + long_url

    existing = urls_collection.find_one({"long_url": long_url})
    if existing:
        return jsonify({"short_url": f"http://localhost:5000/{existing['short_code']}"}), 200

    unique_timestamp_id = int(time.time() * 100000)
    short_code = encode_base62(unique_timestamp_id)

    urls_collection.insert_one({
        "long_url": long_url,
        "short_code": short_code,
        "clicks": 0
    })

    return jsonify({"short_url": f"http://localhost:5000/{short_code}"}), 201

# 3. API Endpoint: Fetch Analytics Table Data
@app.route('/api/analytics', methods=['GET'])
def get_analytics():
    urls = list(urls_collection.find({}, {"_id": 0}))
    return jsonify(urls), 200

# 4. Core Redirect Endpoint
@app.route('/<short_code>', methods=['GET'])
def redirect_to_long(short_code):
    url_record = urls_collection.find_one({"short_code": short_code})
    
    if url_record:
        urls_collection.update_one(
            {"short_code": short_code},
            {"$inc": {"clicks": 1}}
        )
        return redirect(url_record['long_url'], code=301)
    
    return "<h1>Error 404: Short URL link breakdown code not found!</h1>", 404

if __name__ == '__main__':
    app.run(debug=True, port=5000)