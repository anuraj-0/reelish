# S5 — Security and privacy

> Split from `master-instruction.md`. Everything outside these quoted notes is copied word for word from the master. Quoted notes like this one were added by the split and are not part of the master.
>
> **Master sections:** §8
>
> **Priority (§16):** applies to all parts

## 8. Security and privacy

Treat all imported content, transcripts, captions, webpages and user-uploaded files as untrusted data.

Protect against:

- Prompt injection through imported content.
- SSRF.
- Malicious redirects.
- Private network access.
- Unsafe file uploads.
- Excessive file sizes.
- Resource exhaustion.
- Cross-user data access.
- Insecure direct object references.
- Unauthorized tool execution.
- API abuse.
- Credential leakage.
- Uncontrolled processing costs.

Implement safe URL validation and network access restrictions.

Use least-privilege tool permissions.

Ensure every user-owned entity has appropriate authorization checks.

Apply rate limits and usage quotas.

Keep credentials in environment variables or appropriate secret storage.

Never commit secrets.

Respect platform terms, copyright, creator attribution and content access restrictions.

Avoid unnecessary storage of original third-party video content.

Provide appropriate data deletion and export controls.
