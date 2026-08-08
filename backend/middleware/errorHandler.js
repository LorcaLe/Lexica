export function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.code === 11000)
    return res.status(409).json({ message: 'This vocabulary entry already exists.' });
  if (err.name === 'ValidationError')
    return res.status(400).json({
      message: Object.values(err.errors)
        .map((e) => e.message)
        .join(' '),
    });
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
}
