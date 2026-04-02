from flask import Flask, render_template, request, jsonify
from chatbot import get_chatbot_response

app = Flask(__name__)

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/api/message', methods=['POST'])
def message():
    data = request.json
    user_input = data.get('message', '')
    
    if not user_input:
        return jsonify({"error": "No message provided"}), 400
        
    response_data = get_chatbot_response(user_input)
    
    return jsonify(response_data)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
