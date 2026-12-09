worker_class = "gthread"
threads = 8
timeout = 120


def post_worker_init(worker):
    # Threads started before Gunicorn forks do not survive, so start indexing in the worker.
    from plant_rag_expert import plant_expert
    plant_expert.ensure_store_async()
