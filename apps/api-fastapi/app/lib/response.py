def success(data, meta: dict | None = None) -> dict:
    """Return the same successful JSON envelope used by the Express API."""
    body = {"success": True, "data": data}
    if meta is not None:
        body["meta"] = meta
    return body
