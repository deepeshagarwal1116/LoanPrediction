const express = require("express");
const router = express.Router();

const {
  predictLoan,
  getPredictionHistory,
  getPredictionStats
} = require("../controllers/predictionController");

router.get("/test", (req, res) => {
  res.json({ message: "Prediction routes working" });
});

router.post("/predict", predictLoan);
router.get("/history", getPredictionHistory);
router.get("/stats", getPredictionStats);

module.exports = router;