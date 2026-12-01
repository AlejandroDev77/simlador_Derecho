import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.core.config import settings

logger = logging.getLogger("simulador_judicial.db")

db_url = settings.normalized_database_url
connect_args = {"check_same_thread": False} if db_url.startswith("sqlite") else {}

try:
    if db_url.startswith("sqlite"):
        engine = create_engine(
            db_url,
            connect_args=connect_args,
            echo=False
        )
    else:
        # Configuración optimizada para PostgreSQL / pgAdmin (bd: derecho)
        engine = create_engine(
            db_url,
            pool_pre_ping=True,
            pool_size=10,
            max_overflow=20,
            pool_recycle=1800,
            echo=False
        )
        # Verificar conectividad inmediata
        with engine.connect() as conn:
            pass
        logger.info("[DB] Conexión establecida con éxito a PostgreSQL.")
except Exception as exc:
    # Si PostgreSQL no está activo o aún no se configuró la contraseña en .env,
    # se activa SQLite local de respaldo para garantizar continuidad operativa
    print(f"[AVISO BASE DE DATOS] No se pudo conectar a PostgreSQL ({exc}). Utilizando SQLite local de contingencia.")
    engine = create_engine(
        "sqlite:///./simulador.db",
        connect_args={"check_same_thread": False},
        echo=False
    )

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

