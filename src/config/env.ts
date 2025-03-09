import dotenv from "dotenv";

dotenv.config();

export const RABBITMQ_URL = process.env.RABBITMQ_URL || "amqp://localhost";
export const RABBITMQ_USERNAME = process.env.RABBITMQ_USERNAME;
export const RABBITMQ_PASSWORD = process.env.RABBITMQ_PASSWORD;

export const RABBITMQ_CONNECTION_STRING = RABBITMQ_URL.startsWith("amqp://")
  ? `amqp://${RABBITMQ_USERNAME}:${RABBITMQ_PASSWORD}@${RABBITMQ_URL.substring(
      7
    )}`
  : `amqp://${RABBITMQ_USERNAME}:${RABBITMQ_PASSWORD}@${RABBITMQ_URL}`;

export const PORT = parseInt(process.env.PORT || "3000", 10);
