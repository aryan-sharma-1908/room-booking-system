module.exports = (err, req, res, next) => {
  console.error(err)
  res.status(err.status || 500).json({
    message: err.status ? err.message : 'Something went wrong'
  });
};
