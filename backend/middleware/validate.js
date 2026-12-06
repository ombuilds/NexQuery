const AppError = require("../utils/AppError");

const validate = (schema, source = "body") => {
  return (req, res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }));

      return next(
        new AppError(errors[0]?.message || "Validation failed", 400, errors)
      );
    }

    // Express 5 makes req.query read-only, so validated data is stored
    // separately instead of replacing the original request object.
    req.validated = req.validated || {};
    req.validated[source] = result.data;

    return next();
  };
};

module.exports = { validate };
