
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient } = require("@aws-sdk/lib-dynamodb");

const region = process.env.AWS_REGION || "us-east-2";
const endpoint = process.env.DYNAMODB_ENDPOINT;

const clientConfig = {
  region,
};

// Use local endpoint and dummy credentials only for DynamoDB Local.
if (endpoint) {
  clientConfig.endpoint = endpoint;

  clientConfig.credentials = {
    accessKeyId: "local",
    secretAccessKey: "local",
  };
}

const client = new DynamoDBClient(clientConfig);

const dynamoDB = DynamoDBDocumentClient.from(client, {
  marshallOptions: {
    removeUndefinedValues: true,
  },
});

module.exports = dynamoDB;
