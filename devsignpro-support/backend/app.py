from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import os, json, re
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FAQ_PATH = os.path.join(BASE_DIR, "faqs.json")

app = Flask(__name__, static_folder="../frontend", static_url_path="/")
CORS(app)

# Load FAQ data
with open(FAQ_PATH, "r", encoding="utf-8") as f:
    faq_data = json.load(f)

# Extract questions & answers
questions = [item["question"] for item in faq_data]
answers = [item["answer"] for item in faq_data]

# TF-IDF model
vectorizer = TfidfVectorizer()
question_vectors = vectorizer.fit_transform(questions)

# Serve index.html
@app.route("/")
def index():
    return send_from_directory(app.static_folder, "index.html")

# Chat endpoint
@app.route("/ask", methods=["POST"])
def ask():
    user_input = request.json.get("message", "").lower().strip()

    if not user_input:
        return jsonify({"reply": "Please ask something."})

    # 1️⃣ Keyword / pattern match
    for item in faq_data:
        for pattern in item.get("patterns", []):
            if re.search(r"\b" + re.escape(pattern.lower()) + r"\b", user_input):
                return jsonify({"reply": item["answer"]})

    # 2️⃣ TF-IDF similarity
    user_vector = vectorizer.transform([user_input])
    similarity_scores = cosine_similarity(user_vector, question_vectors)
    best_match_index = similarity_scores.argmax()
    best_score = similarity_scores[0, best_match_index]

    if best_score < 0.3:
        reply = "Sorry, I’m not sure about that. Please try asking in another way."
    else:
        reply = answers[best_match_index]

    return jsonify({"reply": reply})


if __name__ == "__main__":
    app.run(debug=True)
