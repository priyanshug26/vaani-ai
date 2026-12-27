import os
from dataclasses import dataclass, field
from pathlib import Path
from dotenv import load_dotenv

ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(dotenv_path=ENV_PATH)


@dataclass(frozen=True)
class Settings:
    sarvam_api_key: str = field(
        default_factory=lambda: os.getenv("SARVAM_API_KEY", "").strip(),
        repr=False,
    )
    sarvam_base_url: str = os.getenv("SARVAM_BASE_URL", "https://api.sarvam.ai").rstrip("/")
    stt_model: str = os.getenv("SARVAM_STT_MODEL", "saaras:v4")
    llm_model: str = os.getenv("SARVAM_LLM_MODEL", "sarvam-105b")
    tts_model: str = os.getenv("SARVAM_TTS_MODEL", "bulbul:v4-flash")
    tts_speaker: str = os.getenv("SARVAM_TTS_SPEAKER", "simran_en_edtech")
    tts_default_lang: str = os.getenv("SARVAM_TTS_DEFAULT_LANG", "en-IN")
    llm_max_tokens: int = int(os.getenv("SARVAM_LLM_MAX_TOKENS", "550"))
    cache_ttl_seconds: int = int(os.getenv("CACHE_TTL_SECONDS", "1800"))
    cors_origins_raw: str = os.getenv(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    )
    supabase_url: str = os.getenv("SUPABASE_URL", "").strip()
    supabase_service_role_key: str = field(
        default_factory=lambda: os.getenv("SUPABASE_SERVICE_ROLE_KEY", "").strip(),
        repr=False,
    )

    @property
    def sarvam_configured(self) -> bool:
        return bool(self.sarvam_api_key)

    @property
    def supabase_configured(self) -> bool:
        return bool(self.supabase_url and self.supabase_service_role_key)

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.cors_origins_raw.split(",") if o.strip()]


settings = Settings()
