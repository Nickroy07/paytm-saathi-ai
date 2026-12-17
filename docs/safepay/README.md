# SafePay AI

[Open the website](https://nickroy07.github.io/paytm-saathi-ai/safepay/) · [Review examples](https://nickroy07.github.io/paytm-saathi-ai/safepay/#review) · [Model notes and tests](../../safepay-model)

The landing page reads a single standard `upi://pay?` request from a camera frame, an image or pasted text. The jsQR 1.4.0 decoder is included locally under Apache 2.0 in vendor/. The moving pattern on the homepage is an illustration. The camera starts only after a click, stops after a scan, cancellation, tab change or timeout, and requests no audio.

A parsed request is **not** a verified identity. The tool compares text addresses and exact amounts in paise. It does not inspect signatures, check with a bank, follow links, pay anyone, or submit QR fields to a classifier. Extra fields are not checked. For security, unsupported formats, duplicate fields, control characters and invalid amounts fail closed. Use one QR per image. The decoder cannot tell which of several codes a person intended to scan.

Use the example to try a ₹250.00 request. Enter ₹251.00 and an address different from the example. Check that both warnings appear, select the refund option, and clear the details. Check camera denial and manual input on a secure origin. The AI review, session history and GAN lab are separate research tools. No private API credential belongs in this directory.

Publish the contents of this folder to `gh-pages:safepay/`, preserving the vendor subdirectory. Do not replace the root Saathi lesson.