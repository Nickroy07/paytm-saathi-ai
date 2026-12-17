# Paytm Saathi AI

HackMantra · Nikhil Mahale and Arohi Tyagi

An independent hackathon prototype for adults practising their first UPI purchase. It has no affiliation with Paytm, uses fictional scenarios and moves no money. The project builds on our earlier Pehla Scan practice flow.

**[Try the live demo](https://nickroy07.github.io/paytm-saathi-ai/)** · **[Compare two answers](https://nickroy07.github.io/paytm-saathi-ai/#compare)** · **[Watch the 61-second demo](https://nickroy07.github.io/paytm-saathi-ai/demo.html)**

Two people stop the same ₹500 refund call. One has never set a PIN. The other understands that receiving money never requires one. Saathi asks a different question for each reason.

The comparison view runs the same classifier and rules as the main exercise. Choose either example to continue the corresponding lesson.

## Open the demo

Download the raw [standalone HTML](docs/index.html) and open the local file in a current browser with JavaScript enabled. A file preview inside a chat or document viewer may suppress scripts. No package installation, server, paid API or credentials are needed for typed practice.

Choose Hinglish, Hindi or Marathi in the top right. Use the reset arrow for a new attempt. Use fictional answers only. Never provide a PIN, OTP, UPI ID or personal information.

## Try the adaptive lesson

1. Choose “Ruk kar call kaatunga” after the fake ₹500 refund call. Type “Mera PIN set hi nahi hua” and continue. Saathi asks what would happen if the learner knew their PIN tomorrow.
2. Expand “Saathi ne sawaal kaise chuna?” The rules baseline asks a general question. The model recognises an issue with PIN access. The combined method follows the model.
3. Reset. Stop the same call and choose “Refund lene ke liye PIN nahi lagta”. Saathi now asks who pays whom if a screen says “Pay ₹500”.
4. Choose the second, incorrect answer to trigger a new cashback scenario. Then try the ₹65 bill, wrong shop name and pending transaction. Only the final two questions count toward the end score. That score says nothing about authorisation or readiness to use real money.
5. To show a language difference, select Marathi and try the first two sample reasons separately. The same rules baseline asks a neutral question for both, while the model chooses different follow-ups.

## What works

- A small text classifier is fitted from a fixed set of 132 team-authored example phrases in the browser. It does not learn from users. It selects one of three educational questions for this refund scenario. A mistake later in practice inserts one fresh remedial problem of the relevant type.
- Every question, correct answer and feedback message is prewritten. The language switch changes the display while keeping progress. There is no bank connection, camera, QR reader, payment link, credential form, analytics, database or payment instruction sent to a service.
- Typed answers stay in page memory. Ordinary digit and identifier input is rejected, but the input filter is not a universal sensitive-data detector. A user could still type sensitive words. No draft is intentionally persisted. The app drops its draft on routing and retains the three route labels for comparison until reset. Browser and keyboard behaviour is outside the app.
- “Suniye” requests local speech synthesis in Hindi for Hinglish and Hindi, or in Marathi for Marathi. Only scripted text is spoken. A local system voice must be available and exposed by the browser. Otherwise a text fallback appears. Speech input is optional on supported HTTPS deployments with a local recognition pack and browser permission. The button is hidden when opening the local file. On HTTPS, the app checks for an installed speech pack when the user taps the microphone button. It never switches to cloud recognition. Audio quality, capture and language accuracy still need testing on actual devices.
- There is no live Paytm integration. Any future handoff would leave practice, use Paytm’s own app and require review. No merchant or user study has been run.

## Sources and tests

- page.html contains the interface, CSS and insertion point.
- coach.js contains fictional training phrases, feature extraction, classifier, baseline and hybrid question selection.
- lesson.js contains trilingual practice and fixed feedback.
- comparison.js runs both example answers through the local model in a comparison dialog.\n- app.js handles the local session, remedial routing, speech and per-answer route comparison.
- build.js assembles the standalone HTML with Node.js. No npm dependencies.
- test.js exercises 48 authored development prompts and checks safety boundaries. results.txt records the run.
- check.py exercises the local demo in Chromium using Playwright. Install Playwright and its Chromium build or set CHROMIUM_PATH to a compatible executable. Set SHOTS=1 to take screenshots in the parent folder.

GitHub Pages serves index.html from the root of the gh-pages branch. After editing the source, rebuild and commit docs/index.html on main. Copy the contents of docs/ to the root of gh-pages, keeping its .nojekyll marker. The video walkthrough uses demo.html and demo.mp4. The practice flow is fully contained in index.html. The build regenerates the script hash in the content security policy.

Run these commands from the repository root.

    node build.js
    node test.js
    python -m pip install playwright
    python -m playwright install chromium
    python check.py

## Algorithm and limitations

The model is a three-class softmax regression on L2-normalised word tokens, adjacent word pairs and character trigrams. Training runs 40 deterministic passes over the same 132 fictional phrases. It never trains on the learner’s response. The top softmax score and the squared feature mass already seen in training must reach 0.72 and 0.52 respectively for a specific ML route. These are uncalibrated prototype thresholds. A neutral ML result permits a specific rule to recover a familiar phrase. Two conflicting specific results fall back to a neutral question. The model cannot decide if a payment is safe.

| Development set | Rules | ML | Combined |
| --- | --- | --- | --- |
| Roman Hinglish and English | 23/24 | 21/24 | 23/24 |
| Devanagari Hindi and Marathi | 18/24 | 19/24 | 22/24 |
| Total matching the intended question | 41/48 | 40/48 | 45/48 |

One combined response chose the wrong specific question and two fell back to an unnecessary clarification. A neutral question can also be the correct target. The combined method recovered five specific routes that the rules missed and introduced one incorrect route. All development phrases were authored by the team and the hybrid design was informed by development outcomes. The tests contain no exact training sentences. They are small, related and unsuitable for claims of field accuracy, causal impact or model superiority. Neither native-speaker review nor human trials have occurred.

Chromium offline tests passed at 320, 390 and 1360 CSS pixels for all three languages, including wrong answers, language changes, numeric input rejection and the rules comparison. The test browser had no matching speech voice and exercised text fallback only. Real mobile voice support, language quality, low-literacy accessibility, latency on basic phones and the ability to transfer learning have yet to be established.

## Safety references

- https://paytm.com/support/money-transfers/paytm-safe-secure-money-transfer-tips
- https://paytm.com/blog/paytm-help/how-to-scan-a-qr-code-pay-at-shops/
- https://paytm.com/support/upi/money-sent-via-paytm-upi-but-the-receiver-didnt-get-it-know-what-to-do
