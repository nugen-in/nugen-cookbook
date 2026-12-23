## **Nugen Intelligence**
<img src="https://nugen.in/logo.png" alt="Nugen Logo" width="200"/>

Domain-aligned foundational models at industry leading speeds and zero-data retention! To learn more, visit [Nugen](https://docs.nugen.in/introduction)

## **Create and use a Nugen aligned model with a coding agent**

Build your own expert model with Nugen, using the coding agent you already work in. This cookbook shows how to connect the agent, align a model on your own documents, check how it performs and use it in your application. To get started, see the [Nugen agent setup](https://nugen.in/agent-setup).

This guide uses the Cursor agent, but you can use another agent. Get its install command from the [Nugen agent toolkit](https://github.com/nugen-in/agent-toolkit). The alignment prompts in this guide stay the same.

## **Part 1: Set up Cursor**

The commands in this part are for Windows PowerShell. For other systems and the current commands, see the [Cursor setup page](https://nugen.in/agent-setup/cursor).

**Install Cursor on Windows**

Cursor was renamed Grok Build on 30 November 2026, so the app may appear under that name. This guide still calls it Cursor.

Open PowerShell from the Start menu and install it:

```powershell
winget install -e --id Anysphere.Cursor
```

**Step 1: Create an API key**

You need a Nugen API key. If you don't have a Nugen account, [sign up on Nugen Platform](https://nugen.in/signup) first, then create your API key from the [Nugen Platform](https://platform.nugen.in/).

**Step 2: Save the key and start Cursor**

Run these in PowerShell from your project folder. Starting Cursor from the same window lets it read the key.

```powershell
$env:NUGEN_API_KEY="your-api-key"
```

```powershell
cursor
```

**Step 3: Add the Nugen plugin and extension**

First, add the Nugen plugin. In Cursor, add the Nugen agent toolkit repository as a plugin, using this URL:

```text
https://github.com/nugen-in/agent-toolkit/tree/main/.cursor-plugin
```

The plugin adds the Nugen MCP servers that Step 4 describes. The [Cursor setup page](https://nugen.in/agent-setup/cursor) lists the plugin step.

Then install the Nugen extension. Download nugen.vsix from the [Cursor setup page](https://nugen.in/agent-setup/cursor), then install it from the folder that contains it. You can also choose Extensions: Install from VSIX in the Command Palette.

```powershell
cursor --install-extension nugen.vsix
```

**Step 4: Connect the MCP servers if needed**

Cursor needs a file named .cursor/mcp.json to reach Nugen. It lists two MCP servers, which are connections that give Cursor’s agent extra tools:
- mcp-exec (https://mcp.nugen.in/mcp) lets the agent do the work in your Nugen account: upload documents, create the alignment, deploy and ask the model. It needs your API key.
- mcp-docs (https://docs.nugen.in/mcp) lets the agent look things up in the Nugen documentation.
Without these, the agent cannot run the prompts in this guide. If the Nugen plugin has already added both servers, you can skip this step.

Copy the code from mcp.json into .cursor/mcp.json in your project and save it.

```json
{
  "mcpServers": {
    "mcp-exec": {
      "url": "https://mcp.nugen.in/mcp",
      "headers": {
        "Authorization": "Bearer ${env:NUGEN_API_KEY}"
      }
    },
    "mcp-docs": {
      "url": "https://docs.nugen.in/mcp"
    }
  }
}
```

**Step 5: Install the SDK**

The SDK is the Nugen library for Python. You use it in Step 14 to call your model from your own code. Run this in PowerShell:

```powershell
python -m pip install nugen-sdk==2026.12.1
```

**Step 6: Add the instructions file**

AGENTS.md tells Cursor’s agent how to work with Nugen. Run this in PowerShell from your project folder:

```powershell
curl.exe -o AGENTS.md https://nugen.in/AGENTS.md
```

**Step 7: Choose how to create your model**

You have two options. Use only one.

Option A, single prompt: one prompt does Steps 8 to 13 for you.

Option B, step by step: skip to Part 2 and paste the prompts one at a time.

**Option A: Single prompt**

1. Create a folder for your documents. Run this in PowerShell from your project folder:

   ```powershell
   mkdir docs -Force
   ```

2. You can use one of these domains (legal, finance or healthcare), or add your own documents or knowledge to the docs folder.
3. Copy your files into the docs folder. Use md, txt, json or csv files, max 10 MB, with at least 500 words each.
4. Create `my-model.json` in your project folder, not inside docs. Using a sample domain? Copy `legal-model.json`, `finance-model.json` or `healthcare-model.json` and save the copy as `my-model.json`. Using your own documents? Save this as `my-model.json` and change `name` and `test_question` to match them.

   ```json
   {
     "name": "my-expert",
     "docs": "docs",
     "benchmark_samples": 20,
     "test_question": "Your question here",
     "model_id": ""
   }
   ```

What is my-model.json?

It is a small settings file that the agent reads when you paste the single prompt.

- name: your model’s project name.
- docs: the folder with your documents.
- benchmark_samples: the number of test questions.
- test_question: a question to check your model. Change this.
- model_id: leave it empty. The agent fills it in.

**Copy this prompt and paste it into your agent’s chat:**

```text
Read https://nugen.in/skills/nugen/SKILL.md and my-model.json. Using the Nugen MCP tools, create the model described in my-model.json:

1. Upload to Nugen only the files in the docs folder named in my-model.json. Wait until each shows READY.
2. Create a benchmark with benchmark_samples samples from those documents. Wait until it is READY and show me 3 sample questions and answers.
3. List base models ready for alignment and inference and let me pick one.
4. Create an alignment project with the name in my-model.json, using those documents and that benchmark. Check the status until it is READY.
5. Save the model ID in my-model.json.
6. Deploy the model and wait until the status is DEPLOYED.
7. Show the evaluation results, comparing the aligned model with the base model.
8. Ask the deployed model the test_question. Show the answer and the confidence score.

Reuse anything already created for this model. If a step fails, stop and show the exact error. Never print my API key. Ask me before turning on inference capture.
```

## **Part 2: Create the alignment**

In this part you give Nugen your documents and create the aligned model. Paste the prompts into Cursor’s agent chat one at a time, and wait for each to finish.

**Step 8: Upload your documents**

1. Create a folder for your documents. Run this in PowerShell from your project folder:

   ```powershell
   mkdir docs -Force
   ```

2. Copy your files into the docs folder (md, txt, json or csv, max 10 MB, at least 500 words each). No files? Copy one sample: `sample-legal.md`, `sample-finance.md` or `sample-healthcare.md`. They are fictional and for testing only.
3. Copy this prompt, paste it into your agent’s chat and press Enter.

   ```text
   Read https://nugen.in/skills/nugen/SKILL.md. Upload to Nugen only the files I added to the docs folder. Do not upload any other file from the project. Wait until each shows READY and give me the document IDs. Never print my API key.
   ```

4. If Cursor asks to run a tool, check what it will do, then approve it.
5. Wait until every document shows READY.

**Step 9: Create a benchmark**

A benchmark is a set of test questions made from your documents. It is used to score the model.

**Copy this prompt and paste it into your agent’s chat:**

```text
Create a benchmark with 20 samples from those documents. Wait until it is READY, then show me 3 sample questions and answers.
```

**Step 10: Start the alignment**

**Copy this prompt and paste it into your agent’s chat:**

```text
List base models ready for alignment and inference and let me pick one. Then create an alignment project named my-expert using my documents and benchmark. Check the status until it is READY and give me the model ID.
```

**Step 11: Deploy the model**

**Copy this prompt and paste it into your agent’s chat:**

```text
Deploy the model and wait until the status is DEPLOYED.
```

## **Part 3: Use the model**

**Step 12: Compare it with the base model**

**Copy this prompt and paste it into your agent’s chat:**

```text
Show the evaluation results for this alignment, comparing the aligned model with the base model.
```

**Step 13: Ask a question**

**Copy this prompt, replace `<your question>` with your own question, and paste it into your agent’s chat:**

```text
Ask my deployed model: "<your question>". Show the answer and the confidence score.
```

The aligned model is built on your documents to give more accurate answers for your subject. The confidence score, from 0 to 100, shows how sure it is.

**Step 14: Call the model from your own code**

Your application can call the deployed model with the SDK from Step 5. First set the model ID in the same PowerShell window where you set your API key. Use the model ID your agent gave you. With the single prompt, it is saved as `model_id` in `my-model.json`.

```powershell
$env:NUGEN_MODEL_ID="your-model-id"
```

Save this as `call_model.py` in your project folder and replace `Your question here` with your own question:

```python
import os

from nugen import AuthenticatedClient
from nugen.api.inference import inference_chat_completions
from nugen.models import (
    ChatCompletionRequest,
    ChatCompletionRequestMessage,
    ChatCompletionRequestMessageRole,
)
from nugen.models.error_response import ErrorResponse

client = AuthenticatedClient(
    base_url="https://api.nugen.in",
    token=os.environ["NUGEN_API_KEY"],
    raise_on_unexpected_status=True,
)

response = inference_chat_completions.sync(
    client=client,
    body=ChatCompletionRequest(
        model=os.environ["NUGEN_MODEL_ID"],
        messages=[
            ChatCompletionRequestMessage(
                role=ChatCompletionRequestMessageRole.USER,
                content="Your question here",
            )
        ],
        stream=False,
    ),
)

if isinstance(response, ErrorResponse):
    raise RuntimeError(response.detail)

print(response.choices[0].message.content)
print("Confidence:", response.confidence_score)
```

Run it from the same PowerShell window:

```powershell
python call_model.py
```

It prints the answer and its confidence score, the same as in Step 13. The code reads your API key and model ID from the environment, so neither is written in the file.

## Conclusion

You have connected Cursor to Nugen, uploaded your documents and created an aligned model of your own. You then deployed it, compared it with the base model, asked it questions and called it from your own code.

To improve the model, add clearer and more complete documents, create a new alignment and compare the scores. Before relying on an answer, check it against your source documents, especially when the confidence score is low.