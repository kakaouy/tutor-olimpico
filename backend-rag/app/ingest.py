import os
import glob
import yaml
from dotenv import load_dotenv
from supabase import create_client, Client
from google import genai
from google.genai import types

load_dotenv()

SUPABASE_URL = os.environ["SUPABASE_URL"]
SUPABASE_KEY = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
GEMINI_API_KEY = os.environ["GEMINI_API_KEY"]

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
ai_client = genai.Client(api_key=GEMINI_API_KEY)


def get_embedding(text: str) -> list[float]:
    res = ai_client.models.embed_content(
        model="gemini-embedding-001",
        contents=text,
        config=types.EmbedContentConfig(output_dimensionality=768),
    )
    return res.embeddings[0].values


def ingest_yaml_capsules():
    yaml_files = sorted(glob.glob("/contenido/**/*.yaml", recursive=True))
    print(f"Encontrados {len(yaml_files)} archivos YAML para ingestar...")

    for filepath in yaml_files:
        with open(filepath, "r", encoding="utf-8") as f:
            data = yaml.safe_load(f)

        if not data or "id" not in data:
            print(f"Saltando archivo vacío o incompleto: {filepath}")
            continue

        capsula_id = data["id"]
        planeta = data["planeta"]

        # 1. Upsert de la cápsula completa en tabla relacional
        supabase.table("capsulas").upsert({
            "id": capsula_id,
            "planeta": planeta,
            "bloque": data.get("bloque", 1),
            "orden": data.get("orden", 1),
            "titulo": data["titulo"],
            "subtitulo": data["subtitulo"],
            "guardian_sprite": data.get("guardian_sprite", "alien_crab"),
            "contenido_json": data
        }).execute()

        # 2. Limpiar chunks previos de esta cápsula para evitar duplicados al re-ingestar
        supabase.table("documentos_rag").delete().eq("capsula_id", capsula_id).execute()

        # 3. Generar chunks pedagógicos para el RAG
        chunks = []

        if "pedagogia" in data:
            ped = data["pedagogia"]
            if ped.get("concepto_anep"):
                chunks.append({
                    "tipo": "concepto_anep",
                    "etapa": 2,
                    "nivel_arena": None,
                    "contenido": f"[{capsula_id} - {data['titulo']}] Marco ANEP: {ped['concepto_anep']}",
                    "metadata": {"fuente": "ANEP Tramo 4"}
                })
            if ped.get("error_aristas"):
                chunks.append({
                    "tipo": "error_aristas",
                    "etapa": 2,
                    "nivel_arena": None,
                    "contenido": f"[{capsula_id}] Error frecuente (Aristas): {ped['error_aristas']}",
                    "metadata": {"fuente": "INEEd Aristas"}
                })

        for carta in data.get("cartas_heuristicas", []):
            chunks.append({
                "tipo": "estrategia_ic",
                "etapa": 3,
                "nivel_arena": None,
                "contenido": f"Heurística ({carta['personaje']}): {carta['titulo']} — {carta['descripcion']}",
                "metadata": {"carta_id": carta["id"], "personaje": carta["personaje"]}
            })

        for idx, prob in enumerate(data.get("arena_problemas", []), start=1):
            chunks.append({
                "tipo": "problema_arena",
                "etapa": 4,
                "nivel_arena": idx,
                "contenido": f"Problema Nivel {idx} ({prob['titulo']}): {prob['enunciado']}",
                "metadata": {
                    "respuesta_correcta": prob["respuesta_correcta"],
                    "unidad": prob.get("unidad", ""),
                    "trampas_comunes": prob.get("trampas_comunes", [])
                }
            })
            for p_idx, pista in enumerate(prob.get("pistas", []), start=1):
                chunks.append({
                    "tipo": "pista",
                    "etapa": 4,
                    "nivel_arena": idx,
                    "contenido": f"Pista capa {p_idx} para Nivel {idx}: {pista}",
                    "metadata": {"capa": p_idx}
                })

        for ch in chunks:
            emb = get_embedding(ch["contenido"])
            supabase.table("documentos_rag").insert({
                "capsula_id": capsula_id,
                "planeta": planeta,
                "tipo": ch["tipo"],
                "etapa": ch["etapa"],
                "nivel_arena": ch["nivel_arena"],
                "contenido": ch["contenido"],
                "metadata": ch["metadata"],
                "embedding": emb
            }).execute()

        print(f"OK -> {capsula_id}: cápsula + {len(chunks)} vectores cargados.")


if __name__ == "__main__":
    ingest_yaml_capsules()