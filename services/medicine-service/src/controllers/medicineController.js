const medicines = require("../config/medicineStore");

// Get all medicines
const getMedicines = (req, res) => {
  res.status(200).json({
    message: "Medicine catalog fetched successfully",
    count: medicines.length,
    medicines,
  });
};

// Get medicine by ID
const getMedicineById = (req, res) => {
  const medicine = medicines.find(
    (item) => item.id === Number(req.params.id)
  );

  if (!medicine) {
    return res.status(404).json({
      message: "Medicine not found",
    });
  }

  res.status(200).json({
    message: "Medicine details fetched successfully",
    medicine,
  });
};

module.exports = {
  getMedicines,
  getMedicineById,
};