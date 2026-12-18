export function validateIssueRequest(schemas) {
  return (req, res, next) => {
    const validated = {};
    const errors = [];

    for (const [source, schema] of Object.entries(schemas)) {
      const result = schema.safeParse(req[source]);

      if (!result.success) {
        errors.push(
          ...result.error.issues.map((issue) => ({
            source,
            field: issue.path.join(".") || source,
            message: issue.message,
          }))
        );

        continue;
      }

      validated[source] = result.data;
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors,
      });
    }

    req.validated = validated;

    next();
  };
}