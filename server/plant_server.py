import encodings.idna  # noqa: F401 - gthread workers fail with "unknown encoding: idna" unless preloaded
import json
import os

"localhost".encode("idna")

from flask import Flask, Response, jsonify, request, stream_with_context
from flask_cors import CORS
from plant_rag_expert import plant_expert

app = Flask(__name__)
CORS(app)


def _read_request():
    data = request.get_json(silent=True) or {}
    return (
        (data.get("query") or "").strip(),
        data.get("cropContext"),
        data.get("history") or [],
    )


@app.route("/ask", methods=["POST"])
def ask():
    query, crop_context, history = _read_request()
    if not query:
        return jsonify({"error": "No query"}), 400
    try:
        answer = plant_expert.chat(query, crop_context=crop_context, history=history)
        return jsonify({"answer": answer})
    except Exception as error:
        app.logger.exception("Plant RAG request failed")
        return jsonify({"error": "Plant RAG request failed", "details": str(error)}), 500


@app.route("/ask/stream", methods=["POST"])
def ask_stream():
    query, crop_context, history = _read_request()
    if not query:
        return jsonify({"error": "No query"}), 400

    def events():
        # Flushes headers right away so Render's proxy opens the stream.
        yield ": connected\n\n"
        try:
            for text in plant_expert.chat_stream(query, crop_context=crop_context, history=history):
                yield f"data: {json.dumps({'text': text})}\n\n"
            yield "event: done\ndata: {}\n\n"
        except Exception as error:
            app.logger.exception("Plant RAG stream failed")
            yield f"event: error\ndata: {json.dumps({'error': str(error)})}\n\n"

    return Response(
        stream_with_context(events()),
        mimetype="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )


@app.route("/health", methods=["GET"])
def health():
    plant_expert.ensure_store_async()
    return jsonify({
        "status": "ok",
        "rag_store": plant_expert.store_name or None,
        "indexed_docs": len(plant_expert.indexed_docs),
        "indexing": plant_expert.indexing,
        "step": plant_expert.bootstrap_step,
        "bootstrap_error": plant_expert.bootstrap_error,
        "last_model": plant_expert.last_model_used,
    })


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5002))
    app.run(debug=True, port=port, threaded=True)
