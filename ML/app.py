from flask import Flask, request, jsonify
from flask_cors import CORS

import joblib
app = Flask(__name__)
CORS(app)


# Load the trained model
clf = joblib.load('flood_model.pkl')

# Define the prediction function with confidence score
def make_prediction(val):
    pred = clf.predict([[val]])
    confidence = clf.predict_proba([[val]])[0]  # Get confidence score (probabilities for each class)

    if pred[0] == 1:
        result = "Flood"
        confidence_score = confidence[1]  # Probability of class 1 (Flood)
    else:
        result = "No Flood"
        confidence_score = confidence[0]  # Probability of class 0 (No Flood)

    return result, confidence_score

# Route to predict based on rainfall input
@app.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()  # Get the JSON data (rainfall input)
    rainfall = float(data['rainfall'])  # Convert rainfall input to float
    result, confidence = make_prediction(rainfall)  # Get prediction and confidence

    return jsonify({'prediction': result, 'confidence': round(confidence, 2)})  # Return both result and confidence

if __name__ == '__main__':
    app.run(debug=True, port=5000)
