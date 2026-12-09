# Self-hosted BYL DC / Windows — source reference only, RELEASE BLOCKED

007 production root: C:/ProgramData/BYL/007windows-dc. Current agent imports an approved browser relay and depends on a device-specific companion path. Supervisor and watchdog are device-specific and observed NotSigned (PowerShell Authenticode). This is distinct from the signed browser companion component. Do not copy production root, task XML, logs, configuration, or user-state.

Existing source archive: releases/interactive-desktop-7de2df6/agent-source.zip, SHA256 9B2977057651A2E5222B004D577DD069AB46D7D4D75DC83B48D5306522690698. Contains agent-entry.mjs, agent-core.mjs, browser-approved-agent-relay.mjs, package.json, BrowserCompanion.V1.cs; not a complete fresh-device installer. The later unified-sign-023be82 directory contains the companion binary, public certificate and signing verification record. Neither proves a portable signed installer.

Current observed hashes:
- dc-agent.mjs B77C35893FCEB08C23B884269B3A42782C530F7966776796235C033931C45F48
- supervisor-v2.ps1 759C58F61B1462FA92E1D7A52FC6E92FC8751A0B8E886E8A8D6171615BECF9B8
- watchdog-v2.ps1 022CF9490FCBD5DF34CD251F709FBA6A0141508AA1AF0144A2317AE9B01FD571
- start-dc-agent.ps1 AC46EE11FB969F2DCF8AF2CA4ED61C21506D30E4045515D9426D643C99E3435F

Release gates: locate the approved complete client release and enrollment workflow, reconcile current-user paths and dependency lock, verify publisher signatures/trust and allowed tool scope, enroll a new identity locally, verify signed requests, scheduled task, rollback and revocation. No new authorization protocol, credential transfer, or gateway changes. No executable install command is approved.
