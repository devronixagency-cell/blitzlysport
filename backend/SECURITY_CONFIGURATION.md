# Backend security configuration

Set these variables in the backend process environment or its private `.env`
file. Never commit secrets or expose them through `VITE_` frontend variables.

| Variable | Purpose |
| --- | --- |
| `NODE_ENV` | Set to `production` for deployment. Development-only test routes and local CORS origins are disabled in production. |
| `CLIENT_URL` | Exact primary frontend origin, including scheme and hostname, with no path or trailing slash. |
| `CORS_ALLOWED_ORIGINS` | Optional comma-separated list of additional exact frontend origins. |
| `ALLOW_LOCAL_ORIGINS` | Set to `true` only when a production deployment intentionally needs localhost frontend access. |
| `TRUST_PROXY_HOPS` | Number of trusted reverse-proxy hops in front of Express. Set to the actual Hostinger/load-balancer topology; do not use an unrestricted trust-proxy setting. |
| `REDIS_URL` | Redis connection URL for shared rate-limit counters across processes. Keep credentials private. |
| `BACKEND_INSTANCE_COUNT` | Number of backend instances. When greater than one, `REDIS_URL` is required at startup. |
| `MONGODB_MAX_POOL_SIZE` | Maximum MongoDB connections per backend process; defaults to `20`. Check Atlas tier capacity multiplied by the number of instances before increasing it. |
| `MONGODB_MIN_POOL_SIZE` | Minimum warm connections per backend process; defaults to `2` and cannot exceed the maximum. |
| `STRIPE_SECRET_KEY` | Private Stripe server key used to create and verify USD payment intents. Never expose it through a `VITE_` variable. |
| `PAYPAL_CLIENT_ID` | PayPal server SDK client ID. The browser SDK client ID may be public, but must not be used as the server credential. |
| `PAYPAL_CLIENT_SECRET` | Private PayPal server SDK secret. |
| `PAYPAL_MODE` | `sandbox` or `live`; defaults to `sandbox`. Live payments require explicitly configured live credentials. |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Private credentials for motorcycle/e-commerce product uploads. |
| `CLOTHING_CLOUDINARY_CLOUD_NAME` / `CLOTHING_CLOUDINARY_API_KEY` / `CLOTHING_CLOUDINARY_API_SECRET` | Private credentials for clothing product uploads. |

Rate limiting uses process-local counters when Redis is not configured. This is
appropriate only for a single backend instance; configure Redis before running
multiple instances. In production, set `TRUST_PROXY_HOPS` accurately so IP-based
limits use the client address supplied through the trusted proxy chain.

Production MongoDB connections require TLS, use bounded connection pools, and
disable Mongoose automatic index creation. Schema index changes must be
reviewed against existing Atlas indexes and deployed deliberately during a
maintenance window. Check existing indexes and duplicate data before creating
unique indexes; do not use `syncIndexes()` blindly because it can drop indexes.
Restrict Atlas network access to the application origin and use a least-privilege
database user. Keep backups enabled and periodically test restores.

JSON request bodies are limited to 1 MiB and URL-encoded bodies to 100 KiB.
Public product listings and category responses use the shared Redis connection
when it is ready. Catalog cache entries have short TTLs, are version-invalidated
after product/category writes, and are limited to 1 MiB per response. Requests
with authentication/cookies or inactive-product filters bypass the cache.
Private customer, cart, order, and payment responses are not cached. Without
`REDIS_URL`, catalog caching is disabled and requests go directly to MongoDB.
Set a Redis memory limit and an eviction policy suitable for cache/rate-limit
keys, monitor Redis capacity, and retain sufficient headroom for rate-limit
counters.

Multipart uploads are limited per route. Product images are signature-checked
before they are forwarded to Cloudinary; temporary local files are removed
after processing. The accepted product formats are JPEG, PNG, GIF, and WebP;
SVG is deliberately rejected. Clothing CMS and motorcycle-section uploads
accept signature-checked images and supported video containers, with 10 MiB
image and 50 MiB video limits. Profile pictures are limited to 5 MiB, and
contact attachments to 10 MiB (common image types or PDF). File extensions and
client-supplied MIME types are not treated as proof of file content.

Cloudinary API credentials must remain backend-only. Uploads are performed by
the backend with its private Cloudinary credentials; there are no unsigned
browser uploads or exposed upload signatures. Restrict Cloudinary API keys to
the required account permissions and rotate any credentials that were ever
committed or otherwise exposed.

## Hostinger deployment notes

The repository does not identify the active Hostinger product or subscription,
so its support for always-on Node.js processes, Redis, worker processes, or
multiple app instances cannot be verified here. Confirm these capabilities in
hPanel or with Hostinger before choosing a topology. The backend requires Node.js
18 or newer; use a currently supported LTS release where the plan permits it.

- On shared or managed hosting, use only the Node.js app/runtime and process
  supervision features explicitly provided by that plan. If it cannot run
  Redis, keep one backend instance; do not set `BACKEND_INSTANCE_COUNT` above
  `1`. The in-process rate-limit fallback is not shared across instances.
- Configure private environment variables in the hosting control panel, set
  `NODE_ENV=production`, `CLIENT_URL`, and `TRUST_PROXY_HOPS` to the verified
  proxy chain, and keep `BASE_UPLOAD_PATH` on persistent writable storage. Do
  not expose the Node port directly if the plan provides a reverse proxy.
- If the plan is a VPS, use a dedicated unprivileged application user, a
  supervisor such as systemd or PM2, and an HTTPS reverse proxy such as Nginx.
  Expose only SSH (restricted to trusted addresses where practical) and public
  HTTPS/HTTP ports; firewall the Node and Redis ports from public access. Set
  the supervisor stop timeout above the 10-second graceful-shutdown window.
- Use Hostinger backups for server configuration and persistent uploads, and
  Atlas backups for MongoDB. Test restoring both independently. Monitor process
  restarts, disk space, memory, and logs without recording credentials or
  customer/payment data.

The code does not prove that the current plan supports Redis, multiple backend
instances, or workers. A VPS migration is needed only if the selected plan
cannot provide required always-on processes, network access to MongoDB/Redis,
persistent uploads, or the required operational controls.

## Cloudflare setup

Replace the angle-bracketed targets below with the exact values supplied by
Hostinger. The actual domain and origin addresses are not present in this
repository.

1. In Cloudflare DNS, add the Hostinger-provided root (`@`) and `www` web
   records. If the API uses a separate hostname, add an `api` A or CNAME record
   targeting the Hostinger app/origin. Enable the orange-cloud proxy for public
   web/API records; keep mail and ownership-verification records DNS-only.
   Do not publish a direct Node.js port.
2. Under **SSL/TLS**, select **Full (strict)**, install a valid origin
   certificate on the Hostinger origin (Cloudflare Origin CA is suitable only
   when traffic always passes through Cloudflare), enable **Always Use HTTPS**,
   and set the minimum TLS version to 1.2. Enable HSTS only after HTTPS works
   for every covered hostname; add `includeSubDomains` or preload only when all
   subdomains are HTTPS-ready.
3. Enable Cloudflare managed WAF rules (including the available managed
   application/OWASP rules) and DDoS protections. Initially review security
   events and tune false positives against the storefront and admin workflows.
   Do not disable backend authentication or validation if Cloudflare blocks
   obvious attacks.
4. Add edge rate limits for POST requests to `/api/auth/login`,
   `/api/Clothingauth/login`, `/api/admin/login`, and
   `/api/clothing-admin/login`, plus OTP/password-reset and contact endpoints.
   Tune thresholds to the selected Cloudflare plan and real traffic; apply
   challenges carefully because interactive challenges can break JSON/API
   clients. Keep the existing backend IP/account limiters as the authoritative
   second layer.
5. Bypass Cloudflare caching for `/api/*` and all authenticated/admin traffic.
   Cache static frontend assets and public images according to their versioned
   URLs instead. The backend Redis catalog cache is separate and handles
   invalidation; Cloudflare edge caching is not enabled for API JSON here.
6. On a VPS, firewall the origin so HTTP(S) reaches it only from Cloudflare's
   published IPv4/IPv6 ranges, keep Node bound behind the local reverse proxy,
   and keep SSH restricted. Keep the Cloudflare allowlist updated. On managed
   hosting, use only origin restrictions or firewall controls the plan
   actually exposes; if the origin cannot be restricted, ask Hostinger about
   supported origin protection or move the origin to a controllable VPS.
7. Set `TRUST_PROXY_HOPS` to the verified number of trusted proxies between
   Cloudflare and Express. Do not guess this value: inspect the Hostinger proxy
   chain and confirm the origin is not directly reachable, otherwise client
   IPs and backend IP-based limits may be spoofable. CORS still needs the exact
   frontend origin in `CLIENT_URL`; Cloudflare is not a substitute for CORS.

Cloudflare provides edge filtering and traffic absorption, not application
authorization, request validation, payment verification, Redis-backed rate
limits, or protection from direct-origin access unless the origin is restricted.

Paid orders are finalized only after Stripe or PayPal provider verification. The
backend reloads prices and stock from MongoDB, binds provider payments to the
cart contents, and updates stock, order, and cart within a MongoDB transaction.
Use a MongoDB replica set (Atlas supports transactions) and verify this flow in
staging before deployment. Both order collections now declare a unique partial
index on provider payment IDs; check for legacy duplicate IDs and build these
indexes deliberately before enabling the revised checkout endpoints. Do not use
`syncIndexes()` blindly.

The old Checkout.com route is intentionally unavailable until it can verify a
server-priced cart; its former embedded credential must be rotated with the
provider if it was ever real or reused. It was not mounted by the application.
Public order-confirmation responses now omit shipping/contact details and
provider identifiers; admin order endpoints remain available behind admin
authentication.
