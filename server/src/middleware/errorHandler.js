export function notFoundHandler(_req, res) {
  res.status(404).json({ error: 'API endpoint not found' })
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || err.status || 500
  const message =
    status >= 500
      ? 'An unexpected server error occurred. Please try again.'
      : err.message || 'Request failed'

  if (status >= 500) {
    console.error('[API Error]', err.message || err)
  }

  res.status(status).json({ error: message })
}
