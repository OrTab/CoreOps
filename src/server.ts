import { EMAIL_SENDER_QUEUE_NAME } from "./workers/message-queue-constants";
import { RABBITMQ_CONNECTION_STRING, PORT } from "./config/env";
import express from "express";
import amqp from "amqplib";

const app = express();
app.use(express.json());

const sendEmail = async ({
  to,
  subject,
  text,
}: {
  to: string;
  subject: string;
  text: string;
}) => {
  try {
    const connection = await amqp.connect(RABBITMQ_CONNECTION_STRING);
    const channel = await connection.createChannel();
    await channel.assertQueue(EMAIL_SENDER_QUEUE_NAME, { durable: true });
    await channel.sendToQueue(
      EMAIL_SENDER_QUEUE_NAME,
      Buffer.from(JSON.stringify({ to, subject, text }))
    );
    console.log(`Email sent to ${to} with subject ${subject}`);

    // Close connection after sending
    await channel.close();
    await connection.close();
  } catch (error) {
    console.error("Error sending email:", error);
  }
};

app.post("/send-email", (req, res) => {
  const { to, subject, text } = req.body;
  sendEmail({ to, subject, text });
  res.status(200).send("Email sent");
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server started at http://localhost:${PORT}`);
});
