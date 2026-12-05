from fastapi import FastAPI

app = FastAPI()

@app.get("https://synergy-trimodel-14.onrender.com")
def home():
    return {"message": "Drug Synergy API is running"}
