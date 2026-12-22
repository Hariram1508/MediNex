
export const notFound = (req, res) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.originalUrl}`
  })
}

export const errorHandler = (error, req, res, next) => {
  console.error(error)

  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'This record already exists.'
    })
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: error.message
    })
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid database ID.'
    })
  }

  res.status(error.status || 500).json({
    success: false,
    message: error.message || 'Internal server error'
  })
}
