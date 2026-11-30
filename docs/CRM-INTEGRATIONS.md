# Cinder client CRM integrations

## Website to workspace

Owners can open **Settings → Connections → Website links**. Enabling the links creates a website key for the selected workspace. The hosted **Request a quote** form submits to `/api/intake?key=…`. The same endpoint accepts JSON or a form POST from an existing website. It accepts a phone number or email. Leads with a phone number attach to Jobs, and email-only requests enter Inbox for review. Website chat, booking, and lead email retain their existing connection paths. The Connections screen can test intake parsing without writing a lead.

## Reply provider

Set `CINDER_REPLY_PROVIDER_URL` and `CINDER_REPLY_PROVIDER_TOKEN` on the intended deployment. The URL must be a trusted HTTPS endpoint. Cinder sends the conversation prompt to it with an `Authorization: Bearer` header. The endpoint must return a successful JSON response within 20 seconds.

Request body

```json
{"version":1,"capability":"client.reply","system":"…","user":"…","maxTokens":600}
```

Return the model's reply decision as a JSON string in `text`. Follow the schema supplied in `system`.

```json
{"text":"{\"reply\":\"What type of fence are you looking for?\",\"stage\":\"new\",\"handoff\":false}"}
```

Cinder parses the decision and applies its existing workflow rules. The provider has no direct access to CRM records, messaging, or booking APIs. If the external provider is configured and unavailable, the existing handoff behavior applies. When it is unset, the existing Anthropic configuration remains supported. Configure only an endpoint authorized to process customer conversations.

Outbound workspace events use the existing webhook connection in the business setup. Events include new leads, stage changes, bookings, won jobs, and invoice payments. When `CINDER_WEBHOOK_SECRET` is configured, consumers can verify the raw body against `X-Cinder-Signature`. These events can feed another CRM, a workflow router, or a separate AI service.
