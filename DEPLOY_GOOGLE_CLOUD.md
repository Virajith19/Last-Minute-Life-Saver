# 🚀 Deploy to Google Cloud Run

The hackathon requires a **publicly accessible app deployed on Google Cloud**.
This Next.js app deploys to **Cloud Run** (the target the AI Studio "deploying" guide
also uses). It's containerized via the included `Dockerfile`.

> 💡 **Easiest path: use [Google Cloud Shell](https://shell.cloud.google.com)** — `gcloud`
> and Docker are pre-installed in the browser, so you don't install anything locally.

---

## Prerequisites (one-time)
1. A Google Cloud project with **billing enabled** (Cloud Run has a generous free tier).
2. `gcloud` CLI installed and authenticated — or just use **Cloud Shell**.
3. Your **Gemini API key** from [Google AI Studio](https://aistudio.google.com/app/apikey).

```bash
# point gcloud at your project
gcloud config set project YOUR_PROJECT_ID

# enable the APIs we need
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com
```

---

## Option A — one command (recommended)
From inside the `lifesaver/` folder. Cloud Build picks up the `Dockerfile`, builds the
image, and deploys it to Cloud Run:

```bash
gcloud run deploy last-minute-life-saver \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=YOUR_GEMINI_KEY
```

When it finishes it prints a **Service URL** like
`https://last-minute-life-saver-xxxxxxxxxx-el.a.run.app` — **that is your submission link.**

> Pick the region nearest you (e.g. `asia-south1` Mumbai, `us-central1` Iowa, `europe-west1`).

---

## Option B — build then deploy (more control)
```bash
# build the container with Cloud Build
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/lifesaver

# deploy that image to Cloud Run
gcloud run deploy last-minute-life-saver \
  --image gcr.io/YOUR_PROJECT_ID/lifesaver \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=YOUR_GEMINI_KEY
```

---

## Keep the API key secret (recommended for the public repo)
Instead of `--set-env-vars`, store the key in **Secret Manager**:

```bash
echo -n "YOUR_GEMINI_KEY" | gcloud secrets create gemini-api-key --data-file=-

gcloud run deploy last-minute-life-saver \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-secrets GEMINI_API_KEY=gemini-api-key:latest
```

---

## Verify
- Open the printed Service URL — the dashboard should load.
- Because `GEMINI_API_KEY` is set on the service, the header reads **"Gemini connected"**
  and prioritization/planning/chat use real Gemini (not the fallback). Judges will see live AI.

## Update after code changes
Re-run the same `gcloud run deploy --source .` command — it redeploys a new revision with
zero downtime. The URL stays the same, so your submitted link keeps working through evaluation.

---

### Reference docs
- Deploying AI Studio / Gemini apps: https://ai.google.dev/gemini-api/docs/aistudio-deploying
- Google Cloud deploy docs: https://docs.cloud.google.com/deploy/docs
- Cloud Run quickstart: https://cloud.google.com/run/docs/quickstarts/deploy-container
