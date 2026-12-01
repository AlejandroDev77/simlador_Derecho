#!/usr/bin/env python
"""
Script de gestión y migración de base de datos para el Simulador Judicial.
Soporta:
1. Verificación de conexión a PostgreSQL (base de datos 'derecho' en pgAdmin).
2. Creación / actualización de todas las tablas con SQLAlchemy.
3. Migración opcional de datos existentes desde SQLite hacia PostgreSQL.
"""
import sys
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))

from app.core.config import settings
from app.core.database import Base, engine
import app.models.db_models  # noqa: F401
from sqlalchemy import create_engine, inspect

def run_migration():
    target_url = settings.normalized_database_url
    print("=" * 60)
    print("MIGRACIÓN DE BASE DE DATOS - SIMULADOR JUDICIAL")
    print("=" * 60)
    print(f"URL de conexión objetivo: {target_url}")

    try:
        # 1. Conectar y crear esquemas
        print("\n[1/3] Conectando a la base de datos...")
        with engine.connect() as conn:
            print(" -> Conexión exitosa a la base de datos.")

        print("\n[2/3] Generando tablas en la base de datos...")
        Base.metadata.create_all(bind=engine)
        print(" -> Tablas creadas/verificadas:")
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        for t in tables:
            print(f"    - {t}")

        # 3. Migración opcional de datos desde SQLite si target es PostgreSQL
        sqlite_file = BASE_DIR / "simulador.db"
        if not target_url.startswith("sqlite") and sqlite_file.exists():
            print("\n[3/3] Detectado archivo SQLite local (simulador.db).")
            print("¿Deseas migrar datos históricos desde SQLite a PostgreSQL? (s/n, por defecto 'n'):")
            # En ejecución automática no bloqueamos
            print(" -> Para copiar datos, utiliza la opción --copy-from-sqlite.")
            if "--copy-from-sqlite" in sys.argv:
                copy_sqlite_to_pg(str(sqlite_file), engine)
        else:
            print("\n[3/3] Estructura de base de datos lista para operar.")

        print("\n" + "=" * 60)
        print("MIGRACIÓN COMPLETADA SATISFACTORIAMENTE")
        print("=" * 60)
        return True

    except Exception as e:
        print(f"\n[ERROR EN MIGRACIÓN] {e}")
        print("\nConsejo para PostgreSQL / pgAdmin:")
        print("1. Abre pgAdmin y asegúrate de que el servidor PostgreSQL esté en ejecución.")
        print("2. Confirma que la base de datos 'derecho' exista (puedes crearla con clic derecho -> Create Database 'derecho').")
        print("3. Ajusta tu usuario y contraseña en 'backend/.env':")
        print("   DATABASE_URL=postgresql+psycopg2://postgres:TU_PASSWORD@localhost:5432/derecho")
        return False

def copy_sqlite_to_pg(sqlite_path: str, pg_engine):
    from sqlalchemy.orm import sessionmaker
    sqlite_engine = create_engine(f"sqlite:///{sqlite_path}")
    SqliteSession = sessionmaker(bind=sqlite_engine)
    PgSession = sessionmaker(bind=pg_engine)

    s_sqlite = SqliteSession()
    s_pg = PgSession()

    try:
        from app.models.db_models import (
            CaseFileModel, SimulationSessionModel, InterventionModel,
            UserDecisionModel, AcademicEvaluationModel
        )

        # Copiar case_files
        cases = s_sqlite.query(CaseFileModel).all()
        for c in cases:
            if not s_pg.query(CaseFileModel).filter_by(id=c.id).first():
                s_pg.merge(c)
        s_pg.commit()
        print(f" -> {len(cases)} expedientes copiados.")

        # Copiar sesiones
        sessions = s_sqlite.query(SimulationSessionModel).all()
        for s in sessions:
            if not s_pg.query(SimulationSessionModel).filter_by(id=s.id).first():
                s_pg.merge(s)
        s_pg.commit()
        print(f" -> {len(sessions)} sesiones de simulación copiadas.")

        # Copiar intervenciones
        interventions = s_sqlite.query(InterventionModel).all()
        for i in interventions:
            if not s_pg.query(InterventionModel).filter_by(id=i.id).first():
                s_pg.merge(i)
        s_pg.commit()
        print(f" -> {len(interventions)} intervenciones copiadas.")

        # Copiar decisiones
        decisions = s_sqlite.query(UserDecisionModel).all()
        for d in decisions:
            if not s_pg.query(UserDecisionModel).filter_by(id=d.id).first():
                s_pg.merge(d)
        s_pg.commit()
        print(f" -> {len(decisions)} decisiones y respuestas copiadas.")

        # Copiar evaluaciones
        evals = s_sqlite.query(AcademicEvaluationModel).all()
        for ev in evals:
            if not s_pg.query(AcademicEvaluationModel).filter_by(id=ev.id).first():
                s_pg.merge(ev)
        s_pg.commit()
        print(f" -> {len(evals)} evaluaciones académicas copiadas.")

    except Exception as e:
        print(f" -> Error durante la copia de datos: {e}")
        s_pg.rollback()
    finally:
        s_sqlite.close()
        s_pg.close()

if __name__ == "__main__":
    success = run_migration()
    sys.exit(0 if success else 1)
