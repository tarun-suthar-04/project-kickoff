# STARTER_PROMPTS.md — {{PROJECT_NAME}}

Copy these prompts into your AI coding agent to begin each session.
Each prompt includes the context the agent needs and the expected output.

## Prompts

### 1. Project bootstrap

**Context:** Empty repo, AGENTS.md and REQUIREMENTS.md are in place.

**Prompt:**
```
Read AGENTS.md and REQUIREMENTS.md. Scaffold the {{STACK}} project
structure for {{PROJECT_NAME}}. Create the files listed in
ARCHITECTURE.md > Components. Run {{BUILD_CMD}} and confirm it succeeds.
```

**Expected output:** Working project skeleton that builds with no errors.

---

### 2. First feature — {{FEATURE_1}}

**Context:** Project skeleton exists and builds.

**Prompt:**
```
Read AGENTS.md, REQUIREMENTS.md, and TASKS.md. Implement the feature
described in "{{FEATURE_1}}". Follow the code style in AGENTS.md.
Write tests and confirm {{TEST_CMD}} passes before finishing.
```

**Expected output:** Feature implemented with passing tests and no lint errors.

---

### 3. {{PROMPT_3_TITLE}}

**Context:** {{PROMPT_3_CONTEXT}}

**Prompt:**
```
{{PROMPT_3_BODY}}
```

**Expected output:** {{PROMPT_3_EXPECTED}}

---

### 4. {{PROMPT_4_TITLE}}

**Context:** {{PROMPT_4_CONTEXT}}

**Prompt:**
```
{{PROMPT_4_BODY}}
```

**Expected output:** {{PROMPT_4_EXPECTED}}

---

### 5. {{PROMPT_5_TITLE}}

**Context:** {{PROMPT_5_CONTEXT}}

**Prompt:**
```
{{PROMPT_5_BODY}}
```

**Expected output:** {{PROMPT_5_EXPECTED}}
