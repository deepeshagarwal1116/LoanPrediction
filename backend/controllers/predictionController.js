const axios = require("axios");
const Prediction = require("../models/Prediction");

const predictLoan = async (req, res) => {
  try {
    const applicantData = req.body;

    const mlApiUrl = process.env.ML_API_URL || "http://127.0.0.1:8000";

    const response = await axios.post(`${mlApiUrl}/predict`, applicantData);

    const predictionData = response.data.prediction;

    const savedPrediction = await Prediction.create({
      applicantData,
      predictionResult: predictionData
    });

    return res.status(200).json({
      success: true,
      message: "Prediction fetched and saved successfully",
      data: savedPrediction
    });
  } catch (error) {
    console.error("Prediction error:", error.message);

    if (error.response) {
      return res.status(error.response.status).json({
        success: false,
        message: "ML service returned an error",
        error: error.response.data
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to process prediction"
    });
  }
};

const getPredictionHistory = async (req, res) => {
  try {
    const history = await Prediction.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    console.error("History fetch error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch prediction history"
    });
  }
};


const getPredictionStats = async (req, res) => {
  try {
    const allPredictions = await Prediction.find();

    const totalPredictions = allPredictions.length;

    const approvedCount = allPredictions.filter(
      (item) => item.predictionResult?.approval_status === "Approved"
    ).length;

    const partialCount = allPredictions.filter(
      (item) => item.predictionResult?.approval_status === "Partially Approved"
    ).length;

    const rejectedCount = allPredictions.filter(
      (item) => item.predictionResult?.approval_status === "Rejected"
    ).length;

    const totalInterest = allPredictions.reduce(
      (sum, item) => sum + (item.predictionResult?.interest_rate || 0),
      0
    );

    const totalEligibleAmount = allPredictions.reduce(
      (sum, item) => sum + (item.predictionResult?.eligible_amount || 0),
      0
    );

    const averageInterestRate =
      totalPredictions > 0 ? totalInterest / totalPredictions : 0;

    const averageEligibleAmount =
      totalPredictions > 0 ? totalEligibleAmount / totalPredictions : 0;

    return res.status(200).json({
      success: true,
      data: {
        totalPredictions,
        approvedCount,
        partialCount,
        rejectedCount,
        averageInterestRate: Number(averageInterestRate.toFixed(2)),
        averageEligibleAmount: Number(averageEligibleAmount.toFixed(2))
      }
    });
  } catch (error) {
    console.error("Stats fetch error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch prediction statistics"
    });
  }
};


module.exports = {
  predictLoan,
  getPredictionHistory,
  getPredictionStats
};