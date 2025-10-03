import { Worker } from "bullmq";
import redis from "../config/redis.js";
import { sendEmail } from "../utils/emailUtil.js";

export const emailWorker = new Worker(
  "emailQueue",
  async (job) => {
    try {
      const { to, subject, html } = job.data;
      console.log(`Processing email job for: ${to}`);
      await sendEmail(to, subject, html);
      return { success: true, email: to };
    } catch (error) {
      console.error(`Error in email worker:`, error);
      throw error; // Re-throw to mark job as failed
    }
  },
  { 
    connection: redis,
    concurrency: 5, // Process 5 emails concurrently
    removeOnComplete: { count: 100 }, // Keep last 100 completed jobs
    removeOnFail: { count: 50 } // Keep last 50 failed jobs
  }
);

emailWorker.on("completed", (job) => {
  console.log(`✓ Email sent successfully to ${job.data.to}`);
});

emailWorker.on("failed", (job, err) => {
  console.error(`✗ Failed to send email to ${job?.data?.to}: ${err.message}`);
});

emailWorker.on("error", (err) => {
  console.error("Email worker error:", err);
});
