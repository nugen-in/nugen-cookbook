Nugen Intelligence --- Model Alignment Cookbook

Build, align, deploy, and evaluate a domain-specific model using the Nugen TypeScript SDK.

This guide walks through the complete model alignment workflow using
@nugen-in/sdk.
What You'll Do
1. Set up the Nugen SDK and authenticate.
2. Upload your domain knowledge.
3. Generate a question-and-answer benchmark.
4. Create an alignment project.
5. Deploy the aligned model.
6. Evaluate it against the baseline.
7. Run a chat completion.
Note: All code examples belong in one TypeScript file named guide.ts. Follow the steps in order because later steps reuse variables from earlier ones.

Prerequisites
- A Nugen API key. Create an account and get your API key from the Nugen Platform.
- Node.js 20 or newer.
- npm installed.
- One or more domain-specific .txt files containing at least 500 words each.

1. Project Setup
Create a project folder and install the SDK:
npm install @nugen-in/sdk@2026.12.1
npm pkg set type=module
After completing guide.ts, run:
npx tsx guide.ts
No separate build step or tsconfig.json is required.

2. Initialize the Nugen Client
Import the SDK and initialize the client using your API key:
import { create } from "@nugen-in/sdk";

const api = create({ apiKey: "your-nugen-api-key" });
Tip: For better security, use the NUGEN_API_KEY environment variable instead of hard-coding your API key.

The example also includes two helper functions:
- unwrap() handles API responses and throws readable errors.
- waitForJob() checks background job status until completion,failure, or timeout.

3. Upload Knowledge Documents
Choose your knowledge source:
- Upload your own files.
Set YOUR_PATH to your file. 

Before uploading, the script validates:
- Minimum word count (500 words per file).
After uploading, the script waits until all documents reach READY status.

4. Generate a Benchmark
Generate a question-and-answer benchmark using your uploaded documents.
The example generates 20 samples containing questions and expected answers.
Once generation is complete, the script displays the total number of samples and previews the first three.

5. Create an Alignment Project
Retrieve the available base models and select one that supports both alignment and inference.

Set BASE_MODEL_ID to an available model ID:
const BASE_MODEL_ID = "Qwen/Qwen2.5-1.5B-Instruct";
The alignment project uses:
- Selected base model.
- Uploaded knowledge documents.
- Generated benchmark.
The alignment process may take 15--20 minutes. The script waits for completion and handles failures or timeouts.

Note: Larger models may require the Professional edition.
6. Deploy the Aligned Model
After alignment completes successfully:
- 1. Retrieve the aligned model ID.
- 2. Start model deployment.
- 3. Check deployment status.
- 4. Wait until the model reaches DEPLOYED status.
The script allows up to 30 minutes for deployment.

7. Evaluate Model Performance
Retrieve the evaluation results generated during alignment.

The script compares the aligned model with the baseline model and
displays:
- Model metrics.
- Baseline metrics.
- Improvement percentage for each metric.
- Average improvement.
- Maximum improvement.
- Minimum improvement.
Use these results to understand how alignment affects model performance.

8. Run a Chat Completion
Send a request to your deployed model.

Replace the sample question with a question related to your uploaded documents:
const QUESTION = "On what date did the Constitution come into effect?";


The script prints the generated answer and its confidence score.
Important Notes
- Keep all code sections in the same guide.ts file.
- Follow the steps in the specified order.
- Each knowledge document must contain at least 500 words.
- Wait for background jobs to reach READY before using their
  results.
- Keep your API key private.
- Check API responses and job statuses before proceeding.
Testing
The complete guide was type-checked against:

@nugen-in/sdk@2026.12.1

It was also tested end-to-end against a local mock of the Nugen API.

Important: It has not been tested against the live API. Run it with
your own API key before publishing or relying on it.
Resources
- [Nugen Documentation](https://docs.nugen.in/)
- [Nugen Platform](https://platform.nugen.in/)
- [Create a Nugen Account](https://nugen.in/signup)