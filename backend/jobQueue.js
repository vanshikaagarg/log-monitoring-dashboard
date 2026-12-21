const jobQueue = [];

function addJob(data) {
    jobQueue.push({
        data,
        attempts: 0
    });

    processJobs();
}

async function processJobs() {
    if (jobQueue.length === 0) return;

    const job = jobQueue.shift();

    try {
        job.attempts++;

        console.log("Processing job:", job.data);

        // Simulate processing
        if (Math.random() < 0.3) {
            throw new Error("Processing failed");
        }

        console.log("Job completed successfully");

    } catch (error) {
        console.log("Job failed:", error.message);

        if (job.attempts < 3) {
            console.log("Retrying job...");
            jobQueue.push(job);
        } else {
            console.log("Job permanently failed");
        }
    }

    if (jobQueue.length > 0) {
        setTimeout(processJobs, 1000);
    }
}

module.exports = { addJob, processJobs };