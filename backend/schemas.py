#Define the API request and response schemas using Pydantic models. Pydantic is a library for data validation and settings management using Python type annotations. It allows you to define the structure of your data and validate it automatically.

from pydantic import BaseModel
from datetime import datetime

#The FeedbackCreate model will be used to validate the input data when a user submits swing data for feedback. It has a single field input_text which is a string that will store the raw data of the swing.
class FeedbackCreate(BaseModel):
    input_text: str

#The FeedbackResponse model will be used to define the structure of the response when the API returns feedback for a swing. It has fields for id, input_text, feedback_text, and created_at. The Config class with from_attributes = True allows us to return SQLAlchemy objects directly from the database without having to convert them to dictionaries first.
class FeedbackResponse(BaseModel):
    id: int
    input_text: str
    feedback_text: str
    created_at: datetime

    class Config:
        from_attributes = True  # allows returning SQLAlchemy objects directly