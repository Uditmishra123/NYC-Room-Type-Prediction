from fastapi import FastAPI
import pandas as pd
from pydantic import BaseModel,Field
from fastapi.middleware.cors import CORSMiddleware
import joblib

app = FastAPI()

# Add CORS middleware

#This helps in allowing cross-origin requests from different domains, 
#Which is especially useful when your frontend and backend are hosted on different domains or ports.
app.add_middleware( 
    CORSMiddleware,
    allow_origins=["*"],  # Replace with your frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = joblib.load("model_pipeline.pkl")

# Here we are defining the pydantic model for the input features
#Pydantic is a data validation and settings management library for Python
# ,which uses Python type annotations to validate data. 
# In this case, we are using it to define the expected input features for our prediction endpoint.

COLUMNS = ['latitude', 'longitude', 'price', 'minimum_nights', 
           'number_of_reviews', 'reviews_per_month', 
           'calculated_host_listings_count', 'neighbourhood_group', 
           'neighbourhood', 'availability_365']

class Features(BaseModel):
    latitude: float = Field(..., ge=-90 , le=90,description="Latitude of the location")
    longitude: float = Field(..., ge=-180 , le=180,description="Longitude of the location")
    price : float = Field(..., gt=0,description="Price of the property")
    minimum_nights: int = Field(..., gt=0,description="Minimum nights for booking")
    number_of_reviews: int = Field(..., ge=0,description="Number of reviews for the property")
    reviews_per_month: float = Field(..., ge=0,description="Average number of reviews per month")
    calculated_host_listings_count: int = Field(..., ge=0,description="Total number of listings by the host")
    neighbourhood_group: str = Field(..., description="Neighbourhood group of the property", example="Brooklyn") # type: ignore
    neighbourhood: str = Field(..., description="Neighbourhood of the property", example="Williamsburg") # type: ignore
    availability_365: int = Field(..., ge=0, le=365, description="Number of days the property is available in a year")

@app.get("/")

def greet():
    return {"message": "Hello, World!"}

@app.post("/predict")
def predict(features:Features):
    row = pd.DataFrame([features.dict()], columns=COLUMNS)
    prediction = model.predict(row)
    probability = model.predict_proba(row)
    return {"prediction": prediction[0], "probability": probability.tolist()}



