# Spotlight

Projects built with the Nugen API that we feature on the Nugen website. The list lives in [`spotlight.json`](spotlight.json).

## How to get featured

1. Fork this repo and edit `community/spotlight.json`: add your project as a new entry in the list.
2. Open a pull request. A check runs automatically and lists anything that needs fixing.
3. We review the project and merge it if it's a good fit.

Each entry uses only these fields:

| Field | Rule |
|-------|------|
| `name` | Project name as it should appear, 60 characters or fewer |
| `industry` | Industry or field, 40 characters or fewer. The site builds its filter tabs from these values, so reuse an existing one (e.g. `Healthcare`) when it fits. |
| `github_url` | Public repo, `https://github.com/<user-or-org>/<repo>`. Each repo can appear only once. |
| `type` | `application`, `plugin` or `integration` |
| `live_url` | Optional. `https://` link to the live app, demo, or listing; leave the key out if there is none |
| `description_short_100chars` | 120 characters or fewer |
| `description_long_50words` | 60 words or fewer |

```json
[
  {
    "name": "Your Project",
    "industry": "Healthcare",
    "github_url": "https://github.com/your-org/your-repo",
    "type": "application",
    "live_url": "https://your-app.example.com",
    "description_short_100chars": "One line on what it does.",
    "description_long_50words": "A few sentences on what it does, who it's for, and how it uses Nugen."
  }
]
```

To run the check yourself before opening the PR (Python 3.8+, no packages needed):

```bash
python .github/scripts/validate_spotlight.py
```
