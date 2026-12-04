
const payments = require("../config/paymentStore");

const MEDICINE_SERVICE_URL =
  process.env.MEDICINE_SERVICE_URL || "http://localhost:5002";

const AUTH_SERVICE_URL =
  process.env.AUTH_SERVICE_URL || "http://localhost:5001";

const PDFDocument = require("pdfkit");
const crypto = require("crypto");
const path = require("path");

// Process dummy payment using Auth and Medicine Services
const processPayment = async (req, res) => {
  const userId = req.user.id;
  const { paymentMethod } = req.body;

  // Validate payment method
  if (!paymentMethod) {
    return res.status(400).json({
      message: "Please provide a payment method",
    });
  }

  try {
    // Step 1: Retrieve registered customer details from Auth Service
    const profileResponse = await fetch(
      `${AUTH_SERVICE_URL}/api/auth/profile`,
      {
        method: "GET",
        headers: {
          Authorization: req.headers.authorization,
        },
      },
    );

    const profileData = await profileResponse.json();

    if (!profileResponse.ok || !profileData.user) {
      return res.status(profileResponse.status || 502).json({
        message: "Unable to retrieve customer profile",
      });
    }

    const customerName = profileData.user.name;
    const customerEmail = profileData.user.email;

    // Step 2: Retrieve customer's cart from Medicine Service
    const cartResponse = await fetch(`${MEDICINE_SERVICE_URL}/api/cart`, {
      method: "GET",
      headers: {
        Authorization: req.headers.authorization,
      },
    });

    const cartData = await cartResponse.json();

    if (!cartResponse.ok) {
      return res.status(cartResponse.status).json({
        message: "Unable to retrieve customer cart",
      });
    }

    const items = cartData.cart;

    // Step 3: Check whether cart is empty
    if (!items || items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty",
      });
    }

    // Step 4: Calculate total amount
    const totalAmount = items.reduce(
      (total, item) => total + item.price * item.quantity,
      0,
    );

    // Step 5: Generate transaction and order IDs
    const transactionId = `MED-${crypto.randomUUID()}`;
    const orderId = `ORDER-${crypto.randomUUID()}`;

    // Step 6: Simulate successful payment
    const payment = {
      transactionId,
      orderId,
      userId,
      customerName,
      customerEmail,
      items,
      totalAmount,
      paymentMethod,
      paymentStatus: "SUCCESS",
      transactionDate: new Date(),
    };

    // Step 7: Store payment transaction
    payments.push(payment);

    // Step 8: Clear customer's cart after successful payment
    try {
      const clearCartResponse = await fetch(
        `${MEDICINE_SERVICE_URL}/api/cart`,
        {
          method: "DELETE",
          headers: {
            Authorization: req.headers.authorization,
          },
        },
      );

      if (!clearCartResponse.ok) {
        console.error("Payment successful, but cart clearing failed");
      }
    } catch (error) {
      console.error("Payment successful, but cart clearing failed:", error);
    }

    return res.status(201).json({
      message: "Payment successful",
      payment,
    });
  } catch (error) {
    console.error("Payment processing error:", error);

    return res.status(500).json({
      message: "Payment processing failed",
    });
  }
};

// Generate downloadable PDF payment receipt
const downloadReceipt = (req, res) => {
  const userId = req.user.id;
  const { transactionId } = req.params;

  // Find payment transaction
  const payment = payments.find(
    (item) => item.transactionId === transactionId && item.userId === userId,
  );

  if (!payment) {
    return res.status(404).json({
      message: "Payment receipt not found",
    });
  }

  // Create PDF document
  const doc = new PDFDocument({ margin: 50 });

  // Set response headers
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename=MEDICAP-Receipt-${transactionId}.pdf`,
  );

  doc.pipe(res);

  // MEDICAP heading
  const logoPath = path.join(__dirname, "../../assets/medicap-logo.png");

  doc.image(logoPath, 185, 40, {
    width: 180,
  });

  doc.y = 145;

  doc.fontSize(11).fillColor("#172B3A").text("ONLINE MEDICINE STORE", {
    align: "center",
  });

  doc.moveDown();

  doc.fontSize(20).text("PAYMENT RECEIPT", {
    align: "center",
  });

  doc.moveDown();

  doc.fontSize(12).text("PAYMENT STATUS: SUCCESSFUL");
  doc.moveDown();

  // Customer details
  doc.fontSize(16).text("Customer Details");
  doc.moveDown(0.5);

  doc.fontSize(11);
  doc.text(`Customer Name: ${payment.customerName}`);
  doc.text(`Customer Email: ${payment.customerEmail}`);
  doc.text(`Customer ID: ${payment.userId}`);

  doc.moveDown();

  // Transaction details
  doc.fontSize(16).text("Transaction Details");
  doc.moveDown(0.5);

  doc.fontSize(11);
  doc.text(`Order ID: ${payment.orderId}`);
  doc.text(`Transaction ID: ${payment.transactionId}`);
  doc.text(`Payment Method: ${payment.paymentMethod}`);
  doc.text(
    `Transaction Date: ${payment.transactionDate.toLocaleString("en-IN")}`,
  );

  doc.moveDown();

  // Medicine details
  doc.fontSize(16).text("Order Summary");
  doc.moveDown(0.5);

  doc.fontSize(11);
  doc.text("Medicine             Qty       Price       Total");
  doc.moveDown(0.5);

  payment.items.forEach((item) => {
    const itemTotal = item.price * item.quantity;

    doc.text(
      `${item.name}             ${item.quantity}       Rs.${item.price}       Rs.${itemTotal}`,
    );
  });

  doc.moveDown();

  // Total amount
  doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();

  doc.moveDown();

  doc
    .fontSize(16)
    .text(`TOTAL AMOUNT: Rs.${payment.totalAmount}`, { align: "right" });

  doc.moveDown(3);

  // Footer
  doc.fontSize(11).text("Thank you for choosing MEDICAP!", { align: "center" });

  doc
    .fontSize(9)
    .text("This is a computer-generated payment receipt.", { align: "center" });

  // Finish PDF
  doc.end();
};

// Get payment history for the logged-in customer
const getPaymentHistory = (req, res) => {
  const userId = req.user.id;

  const customerPayments = payments.filter(
    (payment) => payment.userId === userId,
  );

  res.status(200).json({
    message: "Payment history retrieved successfully",
    totalOrders: customerPayments.length,
    payments: customerPayments,
  });
};

module.exports = {
  processPayment,
  downloadReceipt,
  getPaymentHistory,
};
