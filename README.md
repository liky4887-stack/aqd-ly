# عقد (Aqd)
Static Arabic RTL web app: rental contract signed by landlord and tenant with ECDSA P-256 in the browser. Whole contract lives in the URL fragment; no backend.
Link format: `#c=<contract b64url JSON>.<landlordSig>.<landlordPub>[.<tenantSig>.<tenantPub>]`. Tenant signs `["T", contract, landlordSig]`.
Limits: identities are self-asserted, not a registered/notarized contract, legal validity in Libya unverified, clause text is a generic template.
Run: serve the folder with any static server. Fonts: IBM Plex Sans Arabic (OFL). QR: qrcode-generator (MIT), jsQR (Apache-2.0).
