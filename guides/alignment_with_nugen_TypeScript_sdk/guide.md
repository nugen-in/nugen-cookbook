Nugen Intelligence
Domain-aligned foundational models at industry leading speeds and zero-data retention! To learn more, visit [Nugen](https://docs.nugen.in/introduction)
Overview and prerequisites
This cookbook walks you through the complete model alignment workflow using the Nugen TypeScript SDK (@nugen-in/sdk). You will set up the client, upload knowledge documents, generate a benchmark, create an alignment project, deploy the aligned model, evaluate its performance, and run a chat completion. Each step builds on the previous one, so follow them in order.
All code blocks below belong to one file, guide.ts. Later steps reuse variables from earlier ones, so paste them into the file in the order shown.

Before you start
- A Nugen API key. If you don't have a Nugen account, [sign up on Nugen Platform](https://nugen.in/signup) first, then create your API key from the [Nugen Platform](https://platform.nugen.in/signin).
- Node.js 20 or newer with npm installed. The upload step uses the built-in File class, which Node.js 20 provides.
- One or more .txt files from your domain. Each text file must contain at least 500 words. You can also use the sample dataset the cookbook downloads for you.
Project setup

Create a project folder, install the pinned SDK version, and switch the project to ES modules so guide.ts can use import and top-level await.
npm install @nugen-in/sdk@2026.12.1

npm pkg set type=module
When guide.ts is complete, run it with npx tsx guide.ts. The tsx tool runs TypeScript files directly. npx downloads it on first use, so you need no tsconfig.json and no build step.

Step 1: Initialize the Nugen client

Set up your Nugen API key. To get your Nugen API key, visit the Nugen Platform. Replace your-nugen-api-key with your actual API key, then create the client. Every later step reuses api.
import { create } from "@nugen-in/sdk";

const NUGEN_API_KEY = "your-nugen-api-key";

const api = create({ apiKey: NUGEN_API_KEY });
Your API key is required to authenticate requests to the Nugen API. If you leave apiKey out, create() reads the NUGEN_API_KEY environment variable instead, which keeps the key out of your code.

Add two helpers. SDK calls do not throw when the API returns an error. Each call resolves to an object with either data or error. unwrap returns the data or throws a readable error, for example Upload failed: Invalid token. waitForJob polls a job until it is READY, stops on FAILED or STOPPED, and gives up after a timeout so it never waits forever.
function errorMessage(error: unknown): string {
  if (error && typeof error === "object" && "detail" in error) {
    const detail = (error as { detail: unknown }).detail;
    return typeof detail === "string" ? detail : JSON.stringify(detail);
  }
  return typeof error === "string" ? error : JSON.stringify(error);
}

// Every SDK call resolves to { data, error }. Return the data or throw a readable error.
async function unwrap<T>(
  request: Promise<{ data: T | undefined; error?: unknown }>,
  what: string,
): Promise<T> {
  const result = await request;
  if (result.error !== undefined || result.data === undefined) {
    throw new Error(`${what} failed: ${errorMessage(result.error)}`);
  }
  return result.data;
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

interface JobState {
  status: string;
  error?: string | null;
}

async function waitForJob(
  name: string,
  getState: () => Promise<JobState>,
  timeoutMs = 30 * 60 * 1000,
  pollMs = 10_000,
): Promise<void> {
  const start = Date.now();
  let lastStatus = "";

  while (true) {
    const { status, error } = await getState();
    if (status !== lastStatus) {
      console.log(`${name} status: ${status}`);
      lastStatus = status;
    }

    if (status === "READY") return;

    if (status === "FAILED" || status === "STOPPED") {
      throw new Error(`${name} ended with status ${status}${error ? `: ${error}` : ""}`);
    }

    if (Date.now() - start >= timeoutMs) {
      throw new Error(`${name} timed out after ${timeoutMs / 60_000} minutes. Last status: ${status}`);
    }

    await sleep(pollMs);
  }
}
Step 2: Upload knowledge documents

Upload your domain-specific documents to give the model knowledge to align on.
- Option A: use the sample dataset. Leave YOUR_PATH as undefined. The script downloads the sample text file into a docs folder.
- Option B: use your own file. Set YOUR_PATH to a .txt file, or to a folder of .txt files. Nothing is downloaded.
  First choose the files and check them before uploading. The checks cover the file type and the 500-word minimum, so a short file fails here instead of failing the whole upload.
import { mkdir, readFile, readdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";

// Option A: sample dataset (the Constitution of India, plain text)
const SAMPLE_URL =
  "https://huggingface.co/datasets/prakas18h/Constitution.-of-India-TXT_File/resolve/main/Indian%20Constitution.txt";

// Option B: your own data. A .txt file, or a folder of .txt files.
// Leave as undefined to use the sample dataset.
const YOUR_PATH: string | undefined = undefined; // e.g. "./my_domain.txt"

async function resolveInputPaths(): Promise<string[]> {
  if (YOUR_PATH) {
    const info = await stat(YOUR_PATH);
    if (!info.isDirectory()) return [YOUR_PATH];
    const names = (await readdir(YOUR_PATH))
      .filter((name) => name.toLowerCase().endsWith(".txt"))
      .sort();
    return names.map((name) => path.join(YOUR_PATH, name));
  }

  await mkdir("docs", { recursive: true });
  const response = await fetch(SAMPLE_URL);
  if (!response.ok) {
    throw new Error(`Could not download the sample dataset: HTTP ${response.status}`);
  }
  const samplePath = path.join("docs", "sample_dataset.txt");
  await writeFile(samplePath, await response.text(), "utf-8");
  return [samplePath];
}

const paths = await resolveInputPaths();

if (paths.length === 0) {
  throw new Error("No input files found. Provide at least one .txt file.");
}

for (const filePath of paths) {
  const name = path.basename(filePath);
  if (path.extname(filePath).toLowerCase() !== ".txt") {
    throw new Error(`${name} is not a .txt file.`);
  }
  const text = await readFile(filePath, "utf-8");
  const wordCount = text.split(/\s+/).filter(Boolean).length;
  console.log(`${name}: ${wordCount} words`);
  if (wordCount < 500) {
    throw new Error(`${name} contains ${wordCount} words. Each text file must contain at least 500 words.`);
  }
}
console.log("All validation checks passed. Ready to upload!");
Then upload the files and wait until every document has finished processing. Processing runs in the background, so do not use a document ID before it is READY.
const files = await Promise.all(
  paths.map(
    async (filePath) =>
      new File([await readFile(filePath, "utf-8")], path.basename(filePath), { type: "text/plain" }),
  ),
);

const upload = await unwrap(api.knowledgeUpload({ body: { files } }), "Upload");
const documentIds = upload.document_ids;
console.log("Uploaded:", documentIds);

for (const documentId of documentIds) {
  await waitForJob(`Document processing (${documentId})`, async () => {
    const state = await unwrap(
      api.knowledgeStatus({ path: { document_id: documentId } }),
      "Document status check",
    );
    return { status: state.status };
  });
}
console.log("All documents processed successfully!");
Step 3: Generate a benchmark

Generate a benchmark from your uploaded documents. It is a set of question and answer pairs the service uses to evaluate the aligned model. n_samples sets how many pairs are generated; leave it out and the service decides from your content.
const benchmark = await unwrap(
  api.benchmarksCreate({
    body: { document_ids: documentIds, benchmark_name: "my-benchmark", n_samples: 20 },
  }),
  "Benchmark creation",
);
const benchmarkId = benchmark.benchmark_id;
console.log("Benchmark:", benchmarkId, benchmark.status);

await waitForJob("Benchmark generation", async () => {
  const state = await unwrap(
    api.benchmarksStatus({ path: { benchmark_id: benchmarkId } }),
    "Benchmark status check",
  );
  return { status: state.status };
});

const benchmarkData = await unwrap(
  api.benchmarksData({ path: { benchmark_id: benchmarkId } }),
  "Benchmark data",
);
const samples = benchmarkData.samples ?? [];
console.log(`${samples.length} samples generated`);
for (const sample of samples.slice(0, 3)) {
  console.log(sample.sample_num, sample.instruction, "->", sample.response);
}
Step 4: Create an alignment project

List available base models. Retrieve the base models your account can align, keeping only those ready for both alignment and inference.
const baseModels = await unwrap(api.modelsListBase({ query: { limit: 100 } }), "Base model list");

const availableModels = baseModels.models.filter(
  (model) => model.alignment_ready === true && model.inference_ready === true,
);
if (availableModels.length === 0) {
  throw new Error("No eligible base models found.");
}

console.log("Available base models:\n");
availableModels.forEach((model, index) => console.log(`${index + 1}. ${model.model_id}`));
If you want to use larger models, you can upgrade your account to the Professional edition from the Nugen Platform.

Select a base model. Set BASE_MODEL_ID to one of the IDs printed above. The check stops the script early if the ID is not on the list.
const BASE_MODEL_ID = "Qwen/Qwen2.5-1.5B-Instruct"; // choose one ID from the list above
if (!availableModels.some((model) => model.model_id === BASE_MODEL_ID)) {
  throw new Error(`${BASE_MODEL_ID} is not in the list. Pick one of the IDs printed above.`);
}
console.log("Selected base model:", BASE_MODEL_ID);
Create the alignment project. Use the selected base model, the uploaded documents and the generated benchmark. Alignment can take 15 to 20 minutes, and waitForJob allows up to 30. If the project ends as FAILED or STOPPED, the code fetches the project details and prints the service's error message.
const alignment = await unwrap(
  api.alignmentProjectsCreate({
    body: {
      alignment_name: "My Alignment",
      base_model_id: BASE_MODEL_ID,
      document_ids: documentIds,
      benchmark_id: benchmarkId,
    },
  }),
  "Alignment creation",
);
const alignmentId = alignment.alignment_id;
console.log("Alignment:", alignmentId, alignment.status);

await waitForJob("Alignment", async () => {
  const state = await unwrap(
    api.alignmentProjectsStatus({ path: { alignment_id: alignmentId } }),
    "Alignment status check",
  );
  if (state.status === "FAILED" || state.status === "STOPPED") {
    const details = await unwrap(
      api.alignmentProjectsGet({ path: { alignment_id: alignmentId } }),
      "Alignment details",
    );
    return { status: state.status, error: details.error };
  }
  return { status: state.status };
});
console.log("Alignment completed successfully!");
Step 5: Deploy the aligned model

Deploy the aligned model and check its deployment status. The project details give you the model ID and the evaluation ID, and the next step reuses the same project object.
const project = await unwrap(
  api.alignmentProjectsGet({ path: { alignment_id: alignmentId } }),
  "Alignment details",
);
if (project.status !== "READY") {
  throw new Error(`Alignment is not ready for deployment: ${project.status}`);
}

const modelId = project.model_id;
if (!modelId) {
  throw new Error("No model ID found for the alignment project.");
}
console.log("Model ID:", modelId);

await unwrap(api.modelsDeploy({ path: { model_id: modelId } }), "Deployment request");
console.log("Deployment initiated:", modelId);

const deployStart = Date.now();
let lastDeployStatus = "";

while (true) {
  const deployment = await unwrap(
    api.modelsDeploymentStatus({ path: { model_id: modelId } }),
    "Deployment status check",
  );

  if (deployment.status !== lastDeployStatus) {
    console.log("Deployment status:", deployment.status);
    lastDeployStatus = deployment.status;
  }

  if (deployment.error) {
    throw new Error(`Deployment failed: ${deployment.error}`);
  }

  if (deployment.status === "DEPLOYED") {
    console.log("Model deployed successfully!");
    break;
  }

  // UNDEPLOYED can appear briefly right after the request. Keep polling until DEPLOYED or timeout.
  if (Date.now() - deployStart >= 30 * 60 * 1000) {
    throw new Error(`Deployment timed out after 30 minutes. Last status: ${deployment.status}`);
  }

  await sleep(10_000);
}
Step 6: Evaluate the aligned model

Retrieve the evaluation results and compare the aligned model's performance with the baseline model. The alignment project started this evaluation against your benchmark, so you only wait for it and read the results.
const evaluationId = project.evaluation_id;
if (!evaluationId) {
  throw new Error("Evaluation ID not available");
}
console.log("Evaluation ID:", evaluationId);

await waitForJob("Evaluation", async () => {
  const state = await unwrap(
    api.evaluationsStatus({ path: { evaluation_id: evaluationId } }),
    "Evaluation status check",
  );
  return { status: state.status, error: state.error };
});

const results = await unwrap(
  api.evaluationsResults({ path: { evaluation_id: evaluationId } }),
  "Evaluation results",
);

type ComparisonMetric = {
  metric: string;
  base: number;
  evaluated: number;
  "improvement_%": number;
};
type Comparison = {
  metrics?: ComparisonMetric[];
  summary?: { avg_improvement?: number; max_improvement?: number; min_improvement?: number };
};

for (const label of ["model", "baseline"] as const) {
  const section = results[label] as { metrics?: Record<string, unknown> } | null | undefined;
  console.log(`\n${label.toUpperCase()} METRICS`);
  for (const [metric, value] of Object.entries(section?.metrics ?? {})) {
    console.log(`${metric}: ${value}`);
  }
}

const comparison = (results.comparison ?? {}) as Comparison;

console.log("\nEVALUATION COMPARISON");
for (const item of comparison.metrics ?? []) {
  console.log(
    `${item.metric}: Baseline=${item.base.toFixed(2)}, ` +
      `Aligned=${item.evaluated.toFixed(2)}, ` +
      `Improvement=${item["improvement_%"].toFixed(1)}%`,
  );
}

console.log("\nOVERALL SUMMARY");
console.log(`Average improvement: ${comparison.summary?.avg_improvement}%`);
console.log(`Maximum improvement: ${comparison.summary?.max_improvement}%`);
console.log(`Minimum improvement: ${comparison.summary?.min_improvement}%`);
The SDK types the model, baseline and comparison sections as open objects, so the two small types above describe the fields this step reads.

Step 7: Run a chat completion

Send a chat-completion request to your deployed model with stream: false to receive the complete response in one piece. Inference streams by default, so leave stream out only if you want to handle a streamed response.
The sample question below matches the sample dataset. If you aligned on your own documents, replace it with a question they can answer.
// Replace with a question about your own documents.
const QUESTION = "On what date did the Constitution come into effect?";

const completion = await unwrap(
  api.inferenceChatCompletions({
    body: {
      model: modelId,
      messages: [{ role: "user", content: QUESTION }],
      max_tokens: 200,
      temperature: 0.75,
      stream: false,
    },
  }),
  "Chat completion",
);

console.log(completion.choices[0]?.message.content);
console.log("Confidence:", completion.confidence_score);
confidence_score rates how sure the model is of its answer.
Conclusion
You have completed the end-to-end model alignment workflow using the Nugen TypeScript SDK. You can now upload domain-specific knowledge, create benchmarks, align and deploy models, evaluate their performance, and run inference using chat completions with your deployed model.
How this was checked. The full guide.ts type-checks with TypeScript against @nugen-in/sdk 2026.12.1, and it ran end to end against a local mock of the Nugen API. The mock confirmed the request shapes: the bearer header, the multipart upload, the paths and the query. It has not been run against the live API, so run it once with your key before publishing.