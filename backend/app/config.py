import os
from pydantic import BaseModel

class Settings(BaseModel):
    PROJECT_NAME: str = "E-Commerce & Digital Payments Fraud Detection API"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    
    BASE_DIR: str = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    
    @property
    def DATABASE_URL(self) -> str:
        return f"sqlite:///{os.path.join(self.BASE_DIR, 'sql_app.db')}"
        
    @property
    def MODEL_PATH(self) -> str:
        return os.path.join(self.BASE_DIR, "models", "fraud_model.pkl")
        
    @property
    def PREPROCESSOR_PATH(self) -> str:
        return os.path.join(self.BASE_DIR, "models", "preprocessor.pkl")
        
    @property
    def METADATA_PATH(self) -> str:
        return os.path.join(self.BASE_DIR, "models", "model_metadata.json")
        
    LOW_RISK_THRESHOLD: float = 0.30
    HIGH_RISK_THRESHOLD: float = 0.70
    MAX_CSV_UPLOAD_BYTES: int = 10 * 1024 * 1024  # 10 MB

settings = Settings()
