# Security Policy

## A note on your data

OfficeHQ is a **fully client-side** application. It has **no backend, no API, and no analytics**. All data you enter is stored only in your browser's `localStorage` on your own device and is never transmitted anywhere.

This means:

- Your office data never leaves your machine.
- Clearing your browser storage (or using a different browser/device) starts you fresh — use **Settings → Export JSON** to back up.
- Anyone with access to your physical device and browser profile can read the data. Treat it like any local file.

## Supported Versions

The latest version on the `main` branch is the supported version.

## Reporting a Vulnerability

If you discover a security issue (e.g., an XSS vector through unescaped input), please **do not open a public issue**. Instead, email:

📧 **aashish@marketdoctorsonline.com**

Please include:

- A description of the issue and its impact
- Steps to reproduce
- Any suggested fix

You can expect an acknowledgement within a few days. Thank you for helping keep OfficeHQ safe!
