---
title: 'Harmony: A Local-First AI Coding Agent Built in Rust'
description: 'Explore Harmony, a fast terminal coding agent with a Rust TUI, safe development tools, multiple LLM providers, resumable sessions, SSH, MCP, GitLab helpers, and parallel agents.'
pubDate: 2026-12-31
author: 'Saurabh Ahuja'
tags:
  - harmony
  - ai-coding-agent
  - rust
  - terminal
  - local-llm
  - ollama
  - developer-tools
  - open-source
featured: true
draft: false
---

Modern coding assistants are often presented as a choice between two extremes: a convenient cloud service that knows little about your workflow, or a local model wrapped in a minimal chat interface. **Harmony** takes a more practical path. It is a local-first, production-oriented coding agent that lives in the terminal, understands development tools, and lets you choose where inference runs.

Written in Rust, Harmony combines a responsive `ratatui` interface with a streaming agent loop, controlled file and shell tools, resumable sessions, Git and GitLab support, SSH execution, Model Context Protocol (MCP) integrations, and parallel sub-agents. It is designed to help with real repositories rather than act as a detached chatbot.

The project is open source at [github.com/saurabhahuja71/harmony](https://github.com/saurabhahuja71/harmony).

## Why build another coding agent?

A useful coding agent needs more than a capable model. It also needs context, tools, safety boundaries, and a way to show its work.

Harmony brings those pieces together:

- **Local-first operation:** connect to Ollama or another service running on infrastructure you control.
- **Provider choice:** use OpenAI-compatible endpoints alongside hosted providers, with priority-based failover.
- **Terminal-native interaction:** work from a familiar TUI locally, over SSH, or beside an editor.
- **Tool-aware reasoning:** inspect and edit files, search code, run bounded shell commands, and review Git state.
- **Long-task continuity:** save sessions, summarize growing context, and resume work later.
- **Operational integrations:** investigate GitLab pipelines, call MCP tools, and execute approved work on remote hosts.
- **Parallel execution:** divide independent work among sub-agents using isolated Git worktrees.

The result is not “AI replacing the developer.” It is a tool that can investigate, implement, and verify while keeping the developer in control of the workspace and the final decision.

## A modular Rust architecture

Harmony is organized as a Rust workspace rather than one monolithic binary. Its crates separate the command-line application, configuration, agent loop, model providers, tools, safety controls, SSH, MCP, parallel execution, and terminal UI.

At a high level, the flow is straightforward:

1. You describe a task in the TUI or with a headless command.
2. The core agent sends the relevant conversation and tool definitions to the selected model.
3. The model may request file, search, shell, Git, GitLab, HTTP, MCP, or SSH tools.
4. Harmony validates and executes allowed calls, then returns their results to the model.
5. The loop continues until the task is answered or the configured turn limit is reached.
6. The session is saved so the work can be resumed.

This separation matters. Model routing can evolve independently of the TUI, and safety checks remain a distinct layer rather than being scattered throughout prompts.

## Install Harmony

The fastest installation path on Linux x86-64 is the prebuilt release binary:

```bash
curl -fsSL -o harmony \
  https://github.com/saurabhahuja71/harmony/releases/latest/download/harmony-linux-x86_64
chmod +x harmony
mkdir -p ~/.local/bin
mv harmony ~/.local/bin/harmony

harmony --version
```

Release checksums are published with the downloadable assets. After installing a recent release, use the built-in updater when a newer version is available:

```bash
harmony upgrade
```

To build from source, install a recent stable Rust toolchain and run:

```bash
git clone https://github.com/saurabhahuja71/harmony.git
cd harmony
cargo build --release -p harmony --bin harmony
install -m 755 target/release/harmony ~/.local/bin/harmony
```

Create a starter configuration with:

```bash
harmony init
```

Harmony stores its user configuration under `~/.harmony/`. The repository also contains example configurations for local and multi-provider setups.

## Start an interactive session

Run Harmony from the repository you want it to understand:

```bash
cd my-project
harmony --trust
```

Workspace trust is intentional: an agent that can read code and request commands should not silently gain access to an unfamiliar directory. Trust the project only after confirming that you opened the expected path.

A good first prompt is narrow and verifiable:

```text
Inspect this repository, explain its architecture, and identify the focused
test command for the API package. Do not modify files yet.
```

Then move to a concrete change:

```text
Reproduce the failing API validation test, find the root cause, implement the
smallest fix, rerun the focused test, and show the final Git diff.
```

These prompts specify the boundary, desired outcome, and verification. That gives the agent a much stronger definition of “done” than a vague request to fix everything.

## Use Harmony without the TUI

For automation or a one-off task, use headless execution:

```bash
harmony exec "list all Rust files and summarize the project structure"
```

Headless mode is useful in scripts and repeatable checks, but it should be scoped carefully. Run it in a dedicated workspace, avoid secrets in prompts, and request the smallest operation needed.

To continue previous work, resume a saved session:

```bash
harmony chat --session <session-id>
```

Harmony automatically saves sessions under `~/.harmony/sessions/` by default. When a conversation grows large, its context management can summarize earlier material so the agent retains decisions without carrying every token forever.

## Choose local or hosted models

Harmony supports a first-class Ollama provider and **any OpenAI-compatible Chat Completions API**. This makes it possible to use a local model, a self-hosted SGLang or vLLM endpoint, or many hosted providers with the same terminal workflow.

The included multi-provider configuration has presets for **OCI Generative AI, OpenRouter, OpenCode, OpenAI, xAI, Gemini, DeepSeek, Hugging Face, Groq, GitHub Models, Mistral, and Ollama**. You can also add another compatible service by supplying its base URL, model name, and API-key environment variable. A configured provider is only activated when its key is available; Ollama needs no API key. Harmony then tries ready providers in priority order and can automatically fail over when one is unavailable.

Keep keys out of TOML and source control. Export the environment variables required by the providers you want to use, for example:

```bash
export OPENAI_API_KEY="..."
export OPENROUTER_API_KEY="..."
export GEMINI_API_KEY="..."
export GROQ_API_KEY="..."
```

You do not need every key. Harmony ignores providers whose credentials are missing, so one configuration can describe your local and cloud options without breaking startup.

A minimal Ollama setup looks like this:

```bash
ollama pull qwen2.5-coder:32b
```

```toml
[agent]
model = "qwen2.5-coder:32b"
temperature = 0.2
max_tokens = 4096

[[providers]]
name = "ollama"
kind = "ollama"
base_url = "http://127.0.0.1:11434"
models = ["qwen2.5-coder:32b"]
enabled = true
priority = 10
```

For an OpenAI-compatible endpoint, use an environment variable rather than placing a credential directly in the file:

```toml
[[providers]]
name = "openai"
kind = "openai_compatible"
base_url = "https://api.openai.com"
api_key_env = "OPENAI_API_KEY"
models = ["gpt-4o"]
enabled = true
priority = 5
```

Enabled providers are ordered by priority, and ready providers can be used for failover. Inside the TUI, provider and model selectors make it easy to switch without rewriting the task.

## Tools that match engineering work

Harmony's tool layer covers the operations that repeatedly appear in software maintenance:

- targeted file reading, writing, and surgical editing;
- glob and content search, plus codebase indexing;
- bounded shell execution and test runs;
- Git status, diff, history, and commit helpers;
- GitLab merge-request and failed-pipeline investigation;
- HTTP requests;
- SSH-based remote inspection and execution;
- external tools exposed by MCP servers.

Tool results flow back into the agent loop, so the model can react to an actual compiler error or test failure instead of guessing. Independent calls can run concurrently, reducing the delay of repository exploration.

Parallel sub-agents go a step further. Harmony can isolate independent tasks in Git worktrees, allowing multiple investigations to proceed without several agents overwriting the same checkout. This is most useful when tasks are genuinely separable; a focused single-agent workflow remains better for tightly coupled changes.

## Safety is part of the design

Granting an AI tool access to source code and a shell creates real risk. Harmony addresses that risk with explicit workspace trust, path and command sandboxing, controlled tool access, and audit logging.

A sensible operating pattern is:

1. Start in a repository you recognize and review its status.
2. Ask for inspection before modification.
3. Keep credentials in environment variables or established secret stores.
4. Read proposed changes with `git diff`.
5. Run focused tests, then broader checks when the change warrants them.
6. Keep production deployment and destructive operations behind human review.

Local inference improves data control, but it does not make model output automatically correct. A local model can still misunderstand code, invent an API, or choose an unsafe command. Harmony's guardrails reduce exposure; engineering review remains essential.

## Where Harmony fits

Harmony is especially compelling for developers who:

- prefer keyboard-driven terminal workflows;
- work over SSH or on remote Linux development hosts;
- need a choice between local and hosted inference;
- want an auditable assistant that can run real verification;
- maintain GitLab CI pipelines or distributed environments;
- want an open Rust codebase they can inspect and extend.

It is also a useful reference architecture for agent builders. The project shows how provider abstraction, streaming, tools, persistence, context management, and safety controls can become one coherent application instead of a collection of demos.

## Try Harmony

Start with a small repository and a read-only request. Let Harmony map the project, ask it to identify one focused check, and only then give it a bounded implementation task. That progression makes it easier to understand both the agent's strengths and the review discipline required to use it well.

Explore the source, configuration examples, architecture notes, and current releases on the [Harmony GitHub repository](https://github.com/saurabhahuja71/harmony). If you want a terminal coding agent that can pair local model control with practical engineering tools, Harmony is worth trying.
