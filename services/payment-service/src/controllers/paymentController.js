
const dynamoDB = require("../config/dynamodb");

const {
  PutCommand,
  QueryCommand,
  GetCommand,
} = require("@aws-sdk/lib-dynamodb");

const MEDICINE_SERVICE_URL =
  process.env.MEDICINE_SERVICE_URL || "http://localhost:5002";

const AUTH_SERVICE_URL =
  process.env.AUTH_SERVICE_URL || "http://localhost:5001";

const PAYMENTS_TABLE = process.env.PAYMENTS_TABLE || "medicap-payments";

const PDFDocument = require("pdfkit");
const crypto = require("crypto");
const path = require("path");

// Process dummy payment using Auth and Medicine Services
const processPayment = async (req, res) => {
  const userId = req.user.id;
  const { paymentMethod } = req.body;

  if (!paymentMethod) {
    return res.status(400).json({
      message: "Please provide a payment method",
    });
  }

  try {
    // Step 1: Retrieve customer details from Auth Service
    const profileResponse = await fetch(
      `${AUTH_SERVICE_URL}/api/auth/profile`,
      {
        method: "GET",
        headers: {
          Authorization: req.headers.authorization,
        },
      }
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
    const cartResponse = await fetch(
      `${MEDICINE_SERVICE_URL}/api/cart`,
      {
        method: "GET",
        headers: {
          Authorization: req.headers.authorization,
        },
      }
    );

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
      0
    );

    // Step 5: Generate transaction and order IDs
    const transactionId = `MED-${crypto.randomUUID()}`;
    const orderId = `ORDER-${crypto.randomUUID()}`;

    // Step 6: Simulate successful payment
    const payment = {
      userId,
      transactionId,
      orderId,
      customerName,
      customerEmail,
      items,
      totalAmount,
      paymentMethod,
      paymentStatus: "SUCCESS",
      transactionDate: new Date().toISOString(),
    };

    // Step 7: Save payment transaction in DynamoDB
    await dynamoDB.send(
      new PutCommand({
        TableName: PAYMENTS_TABLE,
        Item: payment,
      })
    );

    // Step 8: Clear customer's cart after successful payment
    try {
      const clearCartResponse = await fetch(
        `${MEDICINE_SERVICE_URL}/api/cart`,
        {
          method: "DELETE",
          headers: {
            Authorization: req.headers.authorization,
          },
        }
      );

      if (!clearCartResponse.ok) {
        console.error("Payment successful, but cart clearing failed");
      }
    } catch (error) {
      console.error(
        "Payment successful, but cart clearing failed:",
        error
      );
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
const downloadReceipt = async (req, res) => {
  const userId = req.user.id;
  const { transactionId } = req.params;

  try {
    // Find payment transaction in DynamoDB
    const result = await dynamoDB.send(
      new GetCommand({
        TableName: PAYMENTS_TABLE,
        Key: {
          userId,
          transactionId,
        },
      })
    );

    const payment = result.Item;

    if (!payment) {
      return res.status(404).json({
        message: "Payment receipt not found",
      });
    }

    // Create PDF document
    const doc = new PDFDocument({ margin: 50 });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=MEDICAP-Receipt-${transactionId}.pdf`
    );

    doc.pipe(res);

    // MEDICAP heading
    const logoPath = path.join(
      __dirname,
      "../../assets/medicap-logo.png"
    );

    doc.image(logoPath, 185, 40, {
      width: 180,
    });

    doc.y = 145;

    doc.fontSize(11).fillColor("#172B3A").text(
      "ONLINE MEDICINE STORE",
      { align: "center" }
    );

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
      `Transaction Date: ${new Date(
        payment.transactionDate
      ).toLocaleString("en-IN")}`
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
        `${item.name}             ${item.quantity}       Rs.${item.price}       Rs.${itemTotal}`
      );
    });

    doc.moveDown();

    // Total amount
    doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();

    doc.moveDown();

    doc.fontSize(16).text(
      `TOTAL AMOUNT: Rs.${payment.totalAmount}`,
      { align: "right" }
    );

    doc.moveDown(3);

    // Footer
    doc.fontSize(11).text(
      "Thank you for choosing MEDICAP!",
      { align: "center" }
    );

    doc.fontSize(9).text(
      "This is a computer-generated payment receipt.",
      { align: "center" }
    );

    doc.end();
  } catch (error) {
    console.error("Receipt generation error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        message: "Unable to generate payment receipt",
      });
    }
  }
};

// Get payment history for the logged-in customer
const getPaymentHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await dynamoDB.send(
      new QueryCommand({
        TableName: PAYMENTS_TABLE,
        KeyConditionExpression: "userId = :userId",
        ExpressionAttributeValues: {
          ":userId": userId,
        },
      })
    );

    const customerPayments = (result.Items || []).sort(
      (a, b) =>
        new Date(b.transactionDate) - new Date(a.transactionDate)
    );

    return res.status(200).json({
      message: "Payment history retrieved successfully",
      totalOrders: customerPayments.length,
      payments: customerPayments,
    });
  } catch (error) {
    console.error("Payment history error:", error);

    return res.status(500).json({
      message: "Unable to retrieve payment history",
    });
  }
};

module.exports = {
  processPayment,
  downloadReceipt,
  getPaymentHistory,
};
