# Nugen Cookbook

<img src="https://nugen.in/logo.png" alt="Nugen Logo" width="200"/>

Nugen Intelligence develops domain-aligned foundation models and agentic workflows.

The Nugen Cookbook provides example code and guides for common tasks using the [Nugen API](https://docs.nugen.in). These examples demonstrate how to leverage Nugen's technology in various regulated industries.

## Prerequisites

To use these recipes, you'll need a Nugen API key. You can get one by [creating a free Nugen account](https://nugen.in/request-access?ref=githubcookbook).

While most code examples are in Python, the concepts can be applied to any language. For implementation examples in other languages (cURL, GO, JavaScript, PHP, and Java), refer to our [API reference](https://docs.nugen.in/api-reference/).

To get the most out of these recipes, we recommend starting with our [Getting Started guide](guides/getting_started/guide.ipynb) to familiarize yourself with key concepts.

## Table of Recipes

| Title | Description | Open in Colab |
|:---|:---|:---:|
| **Getting Started** | | |
| [Getting Started with Nugen](guides/getting_started/guide.ipynb) | Learn the basics of using Nugen API | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/getting_started/guide.ipynb) |
| [Understanding Nugen Models](guides/understanding_nugen/guide.ipynb) | Explore the different Nugen models and their capabilities | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/understanding_nugen/guide.ipynb) |
| **Framework Integrations** | | |
| [Nugen with LlamaIndex](guides/nugen_api_with_llamaindex/guide.ipynb) | Integrate Nugen API with LlamaIndex framework | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/nugen_api_with_llamaindex/guide.ipynb) |
| [Nugen with LangChain](guides/nugen_api_with_langchain/guide.ipynb) | Integrate Nugen API with LangChain framework | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/nugen_api_with_langchain/guide.ipynb) |
| **Advanced Capabilities** | | |
| [Using Reasoning for Routine Generation](guides/using_reasoning_for_routine_generation_with_nugen/guide.ipynb) | Leverage Nugen's reasoning capabilities for routine generation | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/using_reasoning_for_routine_generation_with_nugen/guide.ipynb) |
| **Embeddings and Search** | | |
| [How to Create Embeddings](guides/create_embeddings_with_nugen/guide.ipynb) | Learn how to create embeddings using Nugen API | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/create_embeddings_with_nugen/guide.ipynb) |
| [Embedding Wikipedia Articles for Search](guides/embedding_wikipedia_articles_for_search_with_nugen/guide.ipynb) | Build a semantic search system with Wikipedia articles | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/embedding_wikipedia_articles_for_search_with_nugen/guide.ipynb) |
| **Retrieval Augmented Generation (RAG)** | | |
| [Generate Responses from Documents](guides/generate_responses_from_document/guide.ipynb) | Extract information and generate responses from documents | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/generate_responses_from_document/guide.ipynb) |
| [Build Your RAG System](guides/build_your_RAG_with_nugen/guide.ipynb) | Implement a complete RAG system with Nugen | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/build_your_RAG_with_nugen/guide.ipynb) |
| [Retrieval Augmented Answers with Nugen SDK](guides/retrieval_augmented_answers_with_nugen_sdk/guide.ipynb) | Build a retrieval-augmented answer system using the Nugen SDK | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/retrieval_augmented_answers_with_nugen_sdk/guide.ipynb) |
| **Alignment Workflows** | | |
| [Alignment with the Nugen API](guides/alignment_with_nugen_api/guide.ipynb) | Build a domain-specific aligned model using the Nugen API through dataset upload, benchmark generation, benchmark editing, and aligning the model to your domain. | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/alignment_with_nugen_api/guide.ipynb) |
| [Alignment with Nugen SDK](guides/alignment_with_nugen_sdk/guide.ipynb) | Align a domain-specific model using the Nugen Python SDK. | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/alignment_with_nugen_sdk/guide.ipynb) |
| [Alignment with Nugen TypeScript SDK](guides/alignment_with_nugen_TypeScript_sdk) | Build a domain-specific aligned model using the Nugen TypeScript SDK. | N/A |
| [Compare Base and Aligned Models with Nugen](guides/compare_base_and_aligned_model_with_nugen/guide.ipynb) | Compare the performance of base and domain-aligned models using Nugen. | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/compare_base_and_aligned_model_with_nugen/guide.ipynb) |
| **Model Management** | | |
| [Import and Export Models](guides/import_and_export_models/guide.ipynb) | Learn how to import and export models using Nugen. | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/import_and_export_models/guide.ipynb) |
| **Agentic Workflows** | | |
| [Build Your Agents](guides/build_your_agents/guide.ipynb) | Create autonomous agents using Nugen's agentic capabilities. | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/build_your_agents/guide.ipynb) |
| [Build Multi-Agent Systems with Nugen](guides/build_multi_agent_systems_with_nugen/guide.ipynb) | Build multi-agent systems using Nugen's agentic capabilities. | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/build_multi_agent_systems_with_nugen/guide.ipynb) |
| [Create and Use an Aligned Model with an AI Agent](guides/build_with_agent_setup/guide.md) | Set up an AI agent to align a model using your own documents, evaluate its performance, and use the aligned model in your application. | N/A |
| **Build an Application Using Your Aligned Model** | | |
| [Build an Application Using Your Aligned Model](guides/build_with_nugen_api/guide.ipynb) | Follow the steps to use your aligned model with the Nugen Inference API to build your own application | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/build_with_nugen_api/guide.ipynb) |
| [Build a Legal Chatbot with an Aligned Model](guides/build_legal_chatbot_with_aligned_model) | Build a legal chatbot using a domain-aligned model. | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/build_legal_chatbot_with_aligned_model/guide.ipynb) |
| **Inference Workflows** | | |
| [Run Inference with Nugen API](guides/inference_with_nugen_api/guide.ipynb) | Learn how to run inference using an aligned model with the Nugen Inference API. | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/inference_with_nugen_api/guide.ipynb) |
| **Developer Tools** | | |
| [Building a GitHub Issue Analyzer with Nugen SDK](guides/building_github_issue_analyzer_with_nugen/guide.ipynb) | Analyze GitHub issues, identify possible root causes, and suggest solutions using a Nugen aligned model. | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/building_github_issue_analyzer_with_nugen/guide.ipynb) |
| **Vision Alignment** | | |
| [Vision Alignment with Nugen API](guides/Vision_alignment/guide.ipynb) | Create a Vision Alignment Model using your own image dataset for domain-specific applications | [![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)](https://colab.research.google.com/github/nugen-in/nugen-cookbook/blob/main/guides/Vision_alignment/guide.ipynb) |

## Explore Further

To learn more about Nugen and its capabilities:

- Visit our [Developer Documentation](https://docs.nugen.in)
- Join our community discussions
- Check out our [API reference](https://docs.nugen.in/api-reference/) for detailed endpoint documentation

## Community Contributions

The Nugen Cookbook is a community-driven resource. We welcome contributions such as:

- New ideas
- Typo fixes
- New guides
- Improvements to existing content

Before contributing:

1. Check existing issues and pull requests to avoid duplication.
2. Share ideas for new examples or guides on our [issues page](https://github.com/nugen-in/nugen-cookbook/issues).
3. Review our [contribution guidelines](/CONTRIBUTING.md) for new content submissions.

Your contributions help make this resource valuable for the entire developer community working with Nugen's domain-aligned foundation models and agentic workflows.