#!/usr/bin/env python3
import json
import sys
from pathlib import Path

from graphify.extract import extract
from graphify.build import build_from_json
from graphify.cluster import cluster, score_all
from graphify.analyze import god_nodes, surprising_connections, suggest_questions
from graphify.report import generate
from graphify.export import to_json, to_html


def main() -> int:
    if len(sys.argv) < 4:
        print("usage: run_batch.py <batch-name> <input-label> <glob> [glob...]")
        return 2

    batch = sys.argv[1]
    input_label = sys.argv[2]
    patterns = sys.argv[3:]

    files = []
    for pattern in patterns:
        files.extend(
            str(p.resolve())
            for p in Path(".").glob(pattern)
            if p.is_file() and p.suffix in {".ts", ".tsx", ".js", ".jsx", ".go", ".sql", ".json", ".mjs"}
        )
    files = sorted(set(files))
    words = 0
    for f in files:
        try:
            words += len(Path(f).read_text(errors="ignore").split())
        except Exception:
            pass

    detection = {
        "total_files": len(files),
        "total_words": words,
        "files": {"code": files},
        "skipped_sensitive": [],
    }
    print(f"Corpus: {len(files)} files · ~{words:,} words")
    if not files:
        print("No supported files")
        return 1
    if len(files) > 200 or words > 2_000_000:
        print("Too large")
        return 3

    result = extract([Path(f) for f in files])
    print(f'AST: {len(result["nodes"])} nodes, {len(result["edges"])} edges')

    extraction = {
        "nodes": result.get("nodes", []),
        "edges": result.get("edges", []),
        "hyperedges": [],
        "input_tokens": 0,
        "output_tokens": 0,
    }

    G = build_from_json(extraction)
    communities = cluster(G)
    cohesion = score_all(G, communities)
    labels = {cid: f"{batch} {cid}" for cid in communities}
    gods = god_nodes(G)
    surprises = surprising_connections(G, communities)
    questions = suggest_questions(G, communities, labels)

    outdir = Path("graphify-out/batches") / batch
    outdir.mkdir(parents=True, exist_ok=True)
    report = generate(
        G,
        communities,
        cohesion,
        labels,
        gods,
        surprises,
        detection,
        {"input": 0, "output": 0},
        input_label,
        suggested_questions=questions,
    )
    (outdir / "GRAPH_REPORT.md").write_text(report)
    (outdir / "extract.json").write_text(json.dumps(extraction, indent=2))
    (outdir / "detect.json").write_text(json.dumps(detection, indent=2))
    to_json(G, communities, str(outdir / "graph.json"))
    to_html(G, communities, str(outdir / "graph.html"), community_labels=labels)
    print(f"Graph: {G.number_of_nodes()} nodes, {G.number_of_edges()} edges, {len(communities)} communities")
    print(f"Done: {outdir}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
