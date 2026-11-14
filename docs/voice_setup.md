# Voice: official Microsoft Azure Speech (recommended)

The free `edge-tts` voice uses Microsoft Edge's read-aloud service unofficially and can stop working
(it did on 2026-11-14). Azure Speech is the official service with the **same voice**
(`en-US-AndrewNeural`), licensed for commercial use, and its free tier (F0: 0.5 million characters a
month) covers 3 videos a day (~45,000 characters a month).

## One-time setup (about 10 minutes)
1. Create a free Azure account: <https://azure.microsoft.com/free>.
2. In the Azure portal, **Create a resource → Speech** (part of "Azure AI services").
   - Pricing tier: **Free F0**. Region: e.g. **East US** (note the region name, like `eastus`).
3. Open the resource → **Keys and Endpoint** → copy **KEY 1**.
4. GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**:
   - `AZURE_SPEECH_KEY` = KEY 1
   - `AZURE_SPEECH_REGION` = the region, e.g. `eastus`

Never paste the key in a chat, issue or commit.

## How it's used
`config.yaml → voice.providers` is tried in order: `azure`, then `edge-tts`, then `elevenlabs`.
A provider without its key is skipped, so nothing changes until the secret exists.
