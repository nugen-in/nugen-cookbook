// ---------- Step 1: client and helpers ----------

import { create } from '@nugen-in/sdk';

// Initialize Nugen SDK
const apiKey = process.env.NUGEN_API_KEY;

if (!apiKey) {
  throw new Error('Please set your NUGEN_API_KEY environment variable.');
}

const api = create({ apiKey });

console.log('Nugen TypeScript SDK initialized successfully!');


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

// ---------- Step 2: choose, validate and upload documents ----------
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

// ---------- Step 3: generate a benchmark ----------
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

// ---------- Step 4: base model and alignment project ----------
const baseModels = await unwrap(api.modelsListBase({ query: { limit: 100 } }), "Base model list");

const availableModels = baseModels.models.filter(
  (model) => model.alignment_ready === true && model.inference_ready === true,
);
if (availableModels.length === 0) {
  throw new Error("No eligible base models found.");
}

console.log("Available base models:\n");
availableModels.forEach((model, index) => console.log(`${index + 1}. ${model.model_id}`));

const BASE_MODEL_ID = "Qwen/Qwen2.5-1.5B-Instruct"; // choose one ID from the list above
if (!availableModels.some((model) => model.model_id === BASE_MODEL_ID)) {
  throw new Error(`${BASE_MODEL_ID} is not in the list. Pick one of the IDs printed above.`);
}
console.log("Selected base model:", BASE_MODEL_ID);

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

// ---------- Step 5: deploy the aligned model ----------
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

// ---------- Step 6: evaluate the aligned model ----------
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

// ---------- Step 7: run a chat completion ----------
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