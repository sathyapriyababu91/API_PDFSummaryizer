document.addEventListener("DOMContentLoaded", () => {
    const API_KEY = "AIzaSyDVroQErDDs4dMGli1RTC6MHTJHPYOhH2A";
    const button = document.getElementById("geminiSearch");

    const toBase64 = file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = error => reject(error);
    });

    button.addEventListener("click", async () => {
        const fileInput = document.getElementById("fileInput");
        const resultDiv = document.getElementById("result");
        const file = fileInput.files[0];

        if (!file) {
            resultDiv.innerHTML = `<div class="alert alert-warning">Please choose a PDF file first!</div>`;
            return;
        }

        resultDiv.innerHTML = `
            <div class="d-flex align-items-center">
                <div class="spinner-border text-primary me-2"></div>
                <span>Summarizing... Please wait.</span>
            </div>`;

        try {
            const base64Data = await toBase64(file);

            const requestBody = {
                contents: [{
                    parts: [
                        { text: "Summarize this PDF in simple English with bullet points." },
                        {
                            inline_data: {
                                mime_type: "application/pdf",
                                data: base64Data
                            }
                        }
                    ]
                }]
            };

            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-001:generateContent?key=${API_KEY}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(requestBody)
                }
            );

            if (!response.ok) {
                const errText = await response.text();
                resultDiv.innerHTML = `<div class="alert alert-danger">${errText}</div>`;
                return;
            }

            const data = await response.json();

            const output = data?.candidates?.[0]?.content?.parts?.[0]?.text;

            if (output) {
                resultDiv.style.whiteSpace = "pre-wrap";
                resultDiv.innerText = output;
            } else {
                resultDiv.innerHTML = `<div class="alert alert-info">No text found in response.</div>`;
            }

        } catch (err) {
            console.error(err);
            resultDiv.innerHTML = `<div class="alert alert-danger">Error occurred. Check console.</div>`;
        }
    });
});