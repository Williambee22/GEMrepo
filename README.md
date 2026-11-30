# GEM Free Local Research Agent (Windows)

This package replaces the paid Tavily + OpenAI API dependency with locally run, free/open-source tools:

- SearXNG in Docker Desktop for metasearch (no paid search API key)
- Ollama running a local Qwen model for extraction (no per-request AI API charge)
- Python requests + BeautifulSoup for respectful public-page crawling
- Your existing Railway GEM API + PostgreSQL for staging candidates

There are no OpenAI or Tavily keys in this package. Local compute uses your PC, internet connection, electricity, disk and RAM. Railway hosting charges, if any, are unchanged.

## A. Install the free local tools

1. Install Docker Desktop for Windows: https://www.docker.com/products/docker-desktop/
2. Install Ollama for Windows: https://ollama.com/download
3. Open PowerShell in this folder and start SearXNG:

   ```powershell
   docker compose up -d
   ```

4. Test SearXNG in your browser: http://127.0.0.1:8080
5. In PowerShell, download the local extraction model:

   ```powershell
   ollama pull qwen2.5:7b-instruct
   ```

   This downloads several GB and uses your PC's RAM/CPU while extracting. It does not use a paid API.

## B. Configure GEM

1. Open `agent` in PowerShell.
2. Create a Python virtual environment and install the two free packages:

   ```powershell
   py -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```

3. Copy `.env.example` to `.env` and fill in:
   - `GEM_API_URL`: your Railway public server URL
   - `GEM_ADMIN_API_KEY`: the same private admin key configured in Railway
4. Do not share or commit `.env` or your admin key.
5. Load environment variables in PowerShell for this session (replace the values):

   ```powershell
   $env:GEM_API_URL="https://YOUR-GEM-SERVER.up.railway.app"
   $env:GEM_ADMIN_API_KEY="YOUR_ADMIN_KEY"
   $env:SEARXNG_URL="http://127.0.0.1:8080"
   $env:OLLAMA_URL="http://127.0.0.1:11434"
   $env:OLLAMA_MODEL="qwen2.5:7b-instruct"
   $env:GEM_MAX_SEARCHES="3"
   $env:GEM_MAX_PAGES="5"
   ```

6. Run a small test:

   ```powershell
   python .\gem_research.py
   ```

7. If successful, increase `GEM_MAX_SEARCHES` and `GEM_MAX_PAGES` in `.env` or your PowerShell variables for larger runs. Start small; large runs can take hours and consume local resources.

## C. Review the results

Open your Railway GEM Data Manager, connect with the admin key, and inspect the Review Queue. Candidates are staged for review, not published automatically. Each extracted candidate carries `source_url`, `evidence_quote`, `confidence` and activity metadata. A source is registered as `review_required` so an administrator can check its terms before enabling future crawling or publication.

## Important limitations

- SearXNG is self-hosted, but it relays queries to configured upstream search engines. Search results may be rate-limited, incomplete or unavailable; no search provider guarantees exhaustive coverage.
- The local model is a conservative extractor, not a source of truth. It can miss information or misread page layouts. Verify every career credit, season, score and placement against the cited page.
- This first local agent extracts text from public HTML pages. It does not bypass logins, paywalls, CAPTCHAs or access controls; it skips pages blocked by robots.txt, non-HTML files, unsafe redirects and private-network URLs.
- It does not yet OCR scanned programs or parse every competition PDF. PDF/OCR adapters can be added later for sources that permit this use.
- Keep the official DCI results source disabled until you have documented permission for the intended collection and reuse. Publicly viewable does not automatically mean freely reusable.
- The agent runs only while your PC, Docker, Ollama and script are running. It does not create a paid always-on cloud worker.
- The agent's source registration uses the current GEM `/api/admin/sources` and `/api/admin/import` endpoints. Existing domain records may be reused by keeping source URLs stable.

## Free software references

- SearXNG Docker install: https://docs.searxng.org/admin/installation-docker
- SearXNG search API: https://docs.searxng.org/dev/search_api.html
- Ollama: https://ollama.com/


## Wikipedia + DCI source integrations

### Wikipedia (enabled by default)
The agent now uses the free English Wikipedia MediaWiki Action API directly:
- Searches DCI and BOA organization and marching-arts articles.
- Retrieves plain-text extracts.
- Runs extracts through the local Ollama model.
- Stages factual candidates with article URLs and Wikipedia attribution.
- Keeps candidates in the GEM review queue; it does not auto-publish.

Wikipedia text is CC BY-SA. Provide attribution, link to the article and license, and comply with share-alike requirements for adapted text. Prefer concise factual fields and short evidence excerpts rather than copying article prose.

### DCI official scores (permission-gated)
A dedicated adapter can discover official DCI event score pages and parse result tables containing place, corps and score.

**Disabled by default.** DCI's copyright policy says event results, score reports and recaps may not be used without express written permission. Do not set `GEM_DCI_PERMISSION_CONFIRMED=true` unless you have written permission covering GEM's collection and intended reuse. The adapter does not bypass logins, CAPTCHAs, robots.txt or access restrictions.

When permission is documented, set:
`GEM_DCI_PERMISSION_CONFIRMED=true`

The independent DCI Archive and public corps websites can still be researched subject to their own terms and robots rules.

### Run
No paid API keys are required. Use the updated `agent/gem_research.py` and `.env.example`, then run:
`python .\gem_research.py`
