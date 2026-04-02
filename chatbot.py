import json
import random
import nltk
from nltk.stem import WordNetLemmatizer
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

lemmatizer = WordNetLemmatizer()

class ChatbotEngine:
    def __init__(self, intents_path="intents.json"):
        self.intents_path = intents_path
        self.vectorizer = TfidfVectorizer(tokenizer=self.custom_tokenizer, token_pattern=None)
        self.patterns = []
        self.pattern_to_intent = []
        self.intents_data = {}
        
        self.load_data()
        self.train()

    def load_data(self):
        with open(self.intents_path, 'r') as f:
            self.intents_data = json.load(f)
            
        for intent in self.intents_data['intents']:
            for pattern in intent['patterns']:
                self.patterns.append(pattern)
                self.pattern_to_intent.append({
                    "tag": intent['tag'],
                    "category": intent['category'],
                    "responses": intent['responses']
                })

    def custom_tokenizer(self, text):
        # Tokenize and lemmatize
        tokens = nltk.word_tokenize(text.lower())
        # Removing basic punctuation
        words = [lemmatizer.lemmatize(word) for word in tokens if word.isalnum()]
        return words

    def train(self):
        # Fit the TF-IDF vectorizer to the patterns
        if self.patterns:
            self.tfidf_matrix = self.vectorizer.fit_transform(self.patterns)

    def get_response(self, user_input, threshold=0.3):
        # Transform the user input
        user_vector = self.vectorizer.transform([user_input])
        
        # Calculate Cosine Similarity
        similarity_scores = cosine_similarity(user_vector, self.tfidf_matrix)
        
        # Get the maximum score and its index
        max_idx = np.argmax(similarity_scores)
        max_score = similarity_scores[0][max_idx]
        
        if max_score > threshold:
            intent = self.pattern_to_intent[max_idx]
            response = random.choice(intent['responses'])
            category = intent['category']
            return {
                "response": response,
                "category": category,
                "score": float(max_score)
            }
        else:
            return {
                "response": "I'm sorry, I don't understand that query. Could you please rephrase or ask about topics like Admissions, Fees, Placements, or Hostels?",
                "category": "Unknown",
                "score": float(max_score)
            }

# Initialize engine globally when imported
chatbot_engine = ChatbotEngine()

def get_chatbot_response(user_input):
    return chatbot_engine.get_response(user_input)
