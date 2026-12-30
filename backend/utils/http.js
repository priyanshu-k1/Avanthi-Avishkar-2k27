class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const unwrap = ({ data, error }) => {
  if (error) throw error;
  return data;
};

module.exports = { HttpError, unwrap };
