"""
Configurações do back-end, lidas do arquivo .env (nunca coloque senhas no código).
Copie o .env.example para .env e preencha.
"""
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

PASTA_BACK = Path(__file__).resolve().parent.parent      # a pasta back/


class Configuracoes(BaseSettings):
    model_config = SettingsConfigDict(env_file=PASTA_BACK / ".env", env_file_encoding="utf-8", extra="ignore")

    # Banco (Supabase > Connect > Session pooler)
    database_url: str

    # Login (JWT)
    jwt_segredo: str
    jwt_horas: int = 8

    # Endereços
    cors_origens: str = "http://localhost:5173"      # endereço(s) do front, separados por vírgula
    url_publica: str = "http://localhost:8000"       # endereço deste back (para montar o link das fotos)
    url_front: str = "http://localhost:5173/#"       # para onde o pagamento devolve o padrinho

    # Pastas
    pasta_uploads: Path = PASTA_BACK / "uploads"
    pasta_ia: Path = PASTA_BACK.parent / "ia"

    # Pagamento: "simulado" (página de teste do próprio back) ou "desligado" (sem pagamento)
    pagamento_modo: str = "simulado"
    prazo_pagamento_min: int = 30                    # pagamento pendente além disso libera a cartinha

    @property
    def origens(self):
        return [o.strip() for o in self.cors_origens.split(",") if o.strip()]


config = Configuracoes()
