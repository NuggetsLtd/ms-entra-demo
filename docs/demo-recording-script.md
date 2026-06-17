# Entra + Nuggets Agent Governance Demo — Recording Script

Total runtime: ~5–6 minutes

---

## PRE-RECORDING SETUP

- Browser open with two tabs ready:
  - Tab 1: accounts.nuggets.life (logged in to your org)
  - Tab 2: http://localhost:3030 (entra-demo, not logged in yet)
- jwt.io open in a third tab
- Public key PEM ready to paste (see below)
- Demo app running locally: `npm run dev`

**Public key PEM for jwt.io** — fetch the signing key from the JWKS endpoint of the environment you
are demoing (`https://accounts.nuggets.life/.well-known/jwks.json`) and convert the `n`/`e` values
to PEM. The block below is an **example only** and will not verify against a different environment's
proofs — replace it with the current key:
```
-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAosuVYeeZSMtcYD9+Wgja
mHpVa2qYPt7af2V5cAVJ3OTwimxvUzx858LlzIUXO/Y6eO+iBk1cEAKzoWDvJ4pq
oSetA6eKaWyNLnhaeTG+ShD2Pv0EFUvMO2RugnJymPWdHjBJnY3TFdnYxbDUJDLm
+zlTFPYihqh6C8uds4soKaIpu/ZhgnFkhMhVoClSXy/UG6xzFJuFn33MLaM38DHj
h2KniwSjKv3jMmCKTmTKOH589IC1xU8WE4JWkMikCXcVg9YJO+Tv0DZGdwaeQHEo
xIaM43jtEk5SUc9RP2YKid4JQ/IlP9hWO/MF/kRFAgkXpTL5pXwn+C23LGCsJzNB
HQIDAQAB
-----END PUBLIC KEY-----
```

---

## INTRO (30 seconds)

> "AI agents are being given increasing autonomy — making API calls, accessing data, acting on behalf of users and organisations. The question is: how do you govern that?
>
> Identity alone isn't enough. You need to know not just WHO the agent is, but WHAT it's allowed to do, WHO gave it permission, and have PROOF that it was authorised.
>
> This demo shows three layers working together: Microsoft Entra for identity, Microsoft's new open-source Agent Governance Toolkit for operational policy, and Nuggets for delegated authority with cryptographic proof."

---

## PART 1: ACCOUNTS PORTAL — Agent Setup (1.5 minutes)

### Create Agent

Switch to **Tab 1** (accounts portal).

Navigate to **AI > Agents**.

> "First, we register the AI agent in the Nuggets accounts portal. This is where organisations manage their verified identity — they've been through KYC and KYB checks, so we know who they are, not just that they can log in. The agent gets a decentralised identifier — a DID — and a signing key."

Click **Create Agent**. Name it "Entra Demo Agent". Show the DID that's generated.

> "The agent now has a cryptographic identity. We download the private key — the agent will use this to prove it is who it claims to be."

### Create Delegation

Navigate to **AI > Delegations**. Click **Create Delegation**.

> "Next, we create a delegation. This is where the organisation defines exactly what this agent is allowed to do."

Fill in the form. **Pause on the capabilities field**.

> "We're granting three capabilities: read data record, query data status, and validate data entry. Notice we're deliberately NOT including 'write data record'. That's an action this agent is not authorised to perform — even though operationally, it could."

Set invocation cap to 100, expiry 30 days. Submit.

> "The delegation also has constraints — a maximum number of invocations and an expiry. These are enforced at runtime, not just at configuration time."

---

## PART 2: DEMO APP — Login (30 seconds)

Switch to **Tab 2** (localhost:3030).

> "Now let's see this in action. The demo app uses Microsoft Entra for authentication."

Click **"Sign in with Microsoft Entra"**. Complete the login.

> "Entra has verified my identity — you can see my name, tenant, and object ID. This is layer zero: we know WHO is using the system. The agent's DID is shown alongside."

Point at the identity panel.

---

## PART 3: DEMO — ALLOW Scenario (1 minute)

Click **"Read Data Record"**. Wait for the decision panel.

> "This action passes through two runtime checks."

Point to Layer 1:

> "First, Microsoft's Agent Governance Toolkit. This is an in-process policy engine running a YAML capability sandbox. It checks: is this tool in the allowed list? Are rate limits respected? The toolkit says PASS."

Point to Layer 2:

> "Second, Nuggets authority evaluation. This is a server-side call that verifies the delegation we created earlier. Does this agent have a valid, non-expired, non-revoked delegation that includes 'read data record'? It does. Decision: ALLOW."

Point to the proof section:

> "Critically, Nuggets generated a cryptographic proof — a signed JWT containing the proof ID, the agent and controller DIDs, the delegation ID, every constraint that was evaluated, and the decision. This is independently verifiable."

---

## PART 4: DEMO — Verify Proof on jwt.io (1 minute)

Copy the signature from the proof viewer. Switch to **jwt.io** tab.

Paste the JWT into the Encoded field.

> "Let's verify this isn't just a claim — it's cryptographically provable."

The decoded payload appears automatically. Point out the fields:

> "You can see the agent ID, controller ID, delegation ID, the decision, and the constraints that were checked — all signed by the Nuggets authority."

Now switch to **Tab 1** (accounts portal). Navigate to:

```
https://accounts.nuggets.life/.well-known/jwks.json
```

> "The signing public key is published at the portal's standard well-known JWKS endpoint. This is a public URL — anyone can access it."

Show the JSON response with the key. Copy the `n` and `e` values (or use the pre-converted PEM below). Switch back to **jwt.io**.

> "We take that public key and paste it into jwt.io."

Paste the PEM public key into the verification key field. Show **"Signature Verified"**.

> "Signature verified. Any relying party — a regulator, an auditor, a partner — can independently verify this proof using only the public endpoint. No need to contact Nuggets, no API keys, no special access. That's the difference between a policy decision and a verifiable proof."

**Pre-converted PEM** (example — must match the JWKS of the environment being demoed):
```
-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAosuVYeeZSMtcYD9+Wgja
mHpVa2qYPt7af2V5cAVJ3OTwimxvUzx858LlzIUXO/Y6eO+iBk1cEAKzoWDvJ4pq
oSetA6eKaWyNLnhaeTG+ShD2Pv0EFUvMO2RugnJymPWdHjBJnY3TFdnYxbDUJDLm
+zlTFPYihqh6C8uds4soKaIpu/ZhgnFkhMhVoClSXy/UG6xzFJuFn33MLaM38DHj
h2KniwSjKv3jMmCKTmTKOH589IC1xU8WE4JWkMikCXcVg9YJO+Tv0DZGdwaeQHEo
xIaM43jtEk5SUc9RP2YKid4JQ/IlP9hWO/MF/kRFAgkXpTL5pXwn+C23LGCsJzNB
HQIDAQAB
-----END PUBLIC KEY-----
```

---

## PART 5: DEMO — Nuggets DENY Scenario (45 seconds)

Switch back to the demo app. Click **"Write Data Record"**. Wait for the decision panel.

> "Now watch what happens with an action that's NOT in the delegation scope."

Point to Layer 1:

> "The Agent Governance Toolkit says PASS — operationally, this tool is fine. It's in the sandbox, rate limits aren't exceeded."

Point to Layer 2:

> "But Nuggets says DENY. The delegation we created earlier does not include 'write data record'. The agent doesn't have authority for this action."

> "This is the gap that existing solutions can't fill. The toolkit knows about operational boundaries — what tools exist, what rate limits apply. But it can't know about delegation scope, organisational authority, or consent. Nuggets can."

---

## PART 6: DEMO — Toolkit DENY Scenario (30 seconds)

Click **"Delete Data Records"**. Wait for the decision panel.

> "Finally, a destructive action."

Point to Layer 1:

> "The Agent Governance Toolkit blocks this immediately — 'delete data records' is explicitly excluded from the capability sandbox. Nuggets is never even consulted."

> "This is defence in depth. The toolkit catches operational violations. Nuggets catches authority violations. Together with Entra identity, you have three layers — each catching things the others can't."

---

## CLOSING (30 seconds)

> "To recap: three layers, three different types of trust.
>
> Entra proves authentication — you are who you claim to be. But authentication alone doesn't tell you whether that identity has been independently verified.
>
> In the Nuggets accounts portal, organisations go through KYC and KYB verification — that's verified identity backed by real-world checks, not just a login credential.
>
> Microsoft's Agent Governance Toolkit enforces operational boundaries — what tools are available, what rate limits apply.
>
> And Nuggets proves delegated authority — who gave permission, for what scope, with cryptographic evidence that any third party can independently verify.
>
> No single layer delivers all three. Together, they give enterprises complete, auditable, privacy-preserving governance for AI agents — from verified identity, through operational policy, to provable authority."

---

## TROUBLESHOOTING

| Issue | Fix |
|-------|-----|
| Session expired mid-recording | Sign out, sign back in |
| Slow authority response | Network/backend latency — pause briefly, it will resolve |
| jwt.io doesn't verify | Ensure the PEM matches the JWKS of the environment you're demoing |
| Rate limit hit | Restart app: `Ctrl+C` then `npm run dev` |
