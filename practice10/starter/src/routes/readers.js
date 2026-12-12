const express = require("express");

function readersRouter(service) {
  const router = express.Router();

  router.get("/:id/fines", (req, res, next) => {
    const readerId = Number(req.params.id);
    if (req.user.role === "reader" && req.user.readerId !== readerId) {
      return res.status(403).json({ error: "Недостатньо прав" });
    }
    if (req.user.role !== "reader" && req.user.role !== "librarian") {
      return res.status(403).json({ error: "Недостатньо прав" });
    }
    try {
      return res.json(service.readerFines(readerId));
    } catch (error) {
      return next(error);
    }
  });

  return router;
}

module.exports = { readersRouter };
