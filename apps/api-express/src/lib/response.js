export function sendSuccess(res, status, data, meta) {
  const body = { success: true, data };
  if (meta) body.meta = meta;
  return res.status(status).json(body);
}

export function sendError(res, error) {
  return res.status(error.status ?? 500).json({
    success: false,
    error: {
      code: error.code ?? "INTERNAL_ERROR",
      message: error.status
        ? error.message
        : "An unexpected server error occurred.",
      ...(error.details ? { details: error.details } : {}),
    },
  });
}
