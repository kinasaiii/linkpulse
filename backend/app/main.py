from fastapi import FastAPI

app = FastAPI(title="LinkPulse API")


@app.get("/health")
def health():
    return {"status": "ok"}