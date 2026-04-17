# VEIL — Confidential AI Negotiator

Private deal negotiation powered by NEAR AI Cloud TEE infrastructure.

Both parties submit sealed terms → AI analyzes inside a TEE → neither party sees the other's cards → cryptographic attestation proves secure computation.

## Quick Start

```bash
npm install
npm start
```

Frontend: http://localhost:3000  
Backend: http://localhost:3001

> Default is **Demo Mode** — no API key, wallet, or tokens needed.

## How It Works

1. **Sealed Input** — Party A (Seller) and Party B (Buyer) submit terms
2. **TEE Encryption** — Terms are encrypted and sent to NEAR AI Cloud
3. **Private Inference** — DeepSeek V3.1 analyzes both sides inside Intel TDX enclave
4. **Attestation** — ECDSA signature proves computation integrity
5. **Deal Zone** — Optimal proposals revealed to both parties

## Live Mode (optional)

To connect to the real NEAR AI Cloud API:

1. Get an API key at [near.ai](https://near.ai)
2. Run with:
   ```bash
   DEMO_MODE=false NEAR_AI_API_KEY=your_key npm start
   ```

## Tech Stack

- **Frontend:** React + Vite
- **Backend:** Express.js
- **AI:** NEAR AI Cloud (OpenAI-compatible API in TEE)
- **Model:** DeepSeek V3.1
- **Attestation:** ECDSA signatures via NEAR AI
