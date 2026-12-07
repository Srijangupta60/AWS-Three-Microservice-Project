const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient } = require("@aws-sdk/lib-dynamodb");

// AWS region
const region = process.env.AWS_REGION || "us-east-2";

// DynamoDB Local endpoint is provided during local development.
// In AWS, leave DYNAMODB_ENDPOINT unset so the SDK uses IRSA credentials.
const endpoint = process.env.DYNAMODB_ENDPOINT;

const clientConfig = {
  region,
};

if (endpoint) {
  clientConfig.endpoint = endpoint;

  // Dummy credentials required by DynamoDB Local.
  // These are NOT AWS credentials.
  clientConfig.credentials = {
    accessKeyId: "local",
    secretAccessKey: "local",
  };
}

const client = new DynamoDBClient(clientConfig);

// Document client allows us to work with normal JavaScript objects.
const dynamoDB = DynamoDBDocumentClient.from(client, {
  marshallOptions: {
    removeUndefinedValues: true,
  },
});

module.exports = dynamoDB;
