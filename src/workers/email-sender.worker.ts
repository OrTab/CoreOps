import amqp from "amqplib";
import { EMAIL_SENDER_QUEUE_NAME } from "./message-queue-constants";
import { RABBITMQ_CONNECTION_STRING } from "../config/env";

// Configuration
const RECONNECT_TIMEOUT = 5000; // 5 seconds

console.log({ connectionString: RABBITMQ_CONNECTION_STRING });

async function startWorkerEmail() {
  let connection: amqp.ChannelModel;
  let channel: amqp.Channel;

  try {
    connection = await amqp.connect(RABBITMQ_CONNECTION_STRING);

    connection.on("error", (err) => {
      console.error("RabbitMQ connection error:", err);
    });

    connection.on("close", () => {
      console.warn("RabbitMQ connection closed, attempting to reconnect...");
      setTimeout(startWorkerEmail, RECONNECT_TIMEOUT);
    });

    channel = await connection.createChannel();
    await channel.assertQueue(EMAIL_SENDER_QUEUE_NAME, { durable: true });

    channel.prefetch(1);

    console.log(
      `Email worker connected successfully, waiting for messages in ${EMAIL_SENDER_QUEUE_NAME} queue...`
    );

    await channel.consume(EMAIL_SENDER_QUEUE_NAME, (message) => {
      if (!message) {
        return;
      }

      try {
        const data = JSON.parse(message.content.toString());
        console.log("Received message:", data);

        channel.ack(message);
      } catch (error) {
        console.error("Error processing message:", error);
        channel.nack(message, false, false);
      }
    });
  } catch (error) {
    console.error("Worker error:", error);

    console.log(`Reconnecting in ${RECONNECT_TIMEOUT / 1000} seconds...`);
    setTimeout(startWorkerEmail, RECONNECT_TIMEOUT);
  }
}

// Start the worker
console.log("Starting email worker...");
startWorkerEmail().catch((error) => {
  console.error("Fatal worker error:", error);
  process.exit(1);
});
