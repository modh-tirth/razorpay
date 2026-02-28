const express = require("express");
const axios = require("axios");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const base = "https://api-m.sandbox.paypal.com";

const generateAccessToken = async () => {
  const response = await axios({
    url: `${base}/v1/oauth2/token`,
    method: "post",
    auth: {
      username: process.env.PAYPAL_CLIENT_ID,
      password: process.env.PAYPAL_SECRET,
    },
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    data: "grant_type=client_credentials",
  });

  return response.data.access_token;
};

app.post("/create-order", async (req, res) => {
  const accessToken = await generateAccessToken();

  const response = await axios.post(
    `${base}/v2/checkout/orders`,
    {
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: "USD",
            value: "10.00",
          },
        },
      ],
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  res.json(response.data);
});

app.post("/capture-order", async (req, res) => {
  const { orderID } = req.body;
  const accessToken = await generateAccessToken();

  const response = await axios.post(
    `${base}/v2/checkout/orders/${orderID}/capture`,
    {},
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  res.json(response.data);
});

app.listen(5000, () => console.log("Server running on port 5000"));