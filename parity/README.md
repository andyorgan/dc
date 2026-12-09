# Full Official Parity & Enhancement — acceptance

V4.3 supersedes the earlier candidate-only roadmap; existing productivity
modules are retained for review. V4.2 stays operational until approved release.

R0: exact upstream tracked tree and MIT license, verified by Git tree hash.
R1: build official engine in isolated environment; collect upstream native
tools/list, schema and test results. Cloud-dependent functions separately marked.
R2: reuse historical BYL signed Agent's stdio bridge, not a replacement server.
AICC reference agent-entry.mjs at 2e5ef4693885dc1529e21eaac45496ed0dcd63a4:
absolute configured MCP entry file, SDK Client/StdioClientTransport,
explicit allowedTools; it already supports an external local MCP executable.
Pin compatible upstream dist/index.js in a candidate private instance; preserve
existing independent official channel, operator authorization and device scopes.
Do not auto-allow discovered tools or treat source completeness as permission.
R3: compare tool names and complete input schemas against native upstream;
exercise permitted file/terminal/document/process features on synthetic fixtures.
Report intentionally restricted tools separately, not as parity successes.
R4: existing Chrome on actual Mac/Windows needs separately authorized browser
automation; upstream native tools/list alone cannot certify this. Verify exact
profile, tab and origin, read/click/type/upload/download/screenshot with safe
authorized targets, without changing user login state or restarting Chrome.
R5: regress existing BYL approved browser plan, receipts, health and routing.
R6: staged rollout with versioned rollback and separate live receipts from
both channels for each device. No silent permission expansion or re-enrollment.
R7: immutable upstream pin, repeatable tree comparison and CI. Updates are
reviewed, never automatic installation.

Status: candidate only; live R2–R6 gates remain open.
