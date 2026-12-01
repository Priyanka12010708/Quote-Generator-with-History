const generateBtn = document.getElementById("generateBtn");
const clearBtn = document.getElementById("clearBtn");
const statusText = document.getElementById("status");
const historyList = document.getElementById("historyList");

async function generateQuote() {
    generateBtn.disabled = true;
    generateBtn.textContent = "Fetching Quote...";
    statusText.textContent = "Connecting to external quote API...";

    try {
        const response = await fetch("/api/quote");
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Unable to fetch quote.");
        }

        document.getElementById("quoteText").textContent =
            result.quote.quote;

        document.getElementById("quoteAuthor").textContent =
            "— " + result.quote.author;

        statusText.textContent = "New quote saved to your history!";
        await loadHistory();

    } catch (error) {
        statusText.textContent = error.message;
        statusText.style.color = "#c0392b";
    } finally {
        generateBtn.disabled = false;
        generateBtn.textContent = "✦ Generate New Quote";
    }
}

async function loadHistory() {
    try {
        const response = await fetch("/api/history");
        if (!response.ok) throw new Error("Could not load history.");

        const history = await response.json();
        historyList.replaceChildren();

        if (history.length === 0) {
            const empty = document.createElement("p");
            empty.className = "empty";
            empty.textContent = "No quotes saved yet. Generate your first quote!";
            historyList.appendChild(empty);
            return;
        }

        history.forEach(item => {
            const card = document.createElement("article");
            card.className = "history-card";

            const quote = document.createElement("p");
            quote.textContent = "“" + item.quote + "”";

            const author = document.createElement("h4");
            author.textContent = "— " + item.author;

            const date = document.createElement("small");
            date.textContent = "Saved on: " + item.created_at;

            card.append(quote, author, date);
            historyList.appendChild(card);
        });

    } catch (error) {
        historyList.textContent = error.message;
    }
}

async function clearHistory() {
    if (!confirm("Are you sure you want to clear all quote history?")) {
        return;
    }

    clearBtn.disabled = true;

    try {
        const response = await fetch("/api/history", {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) throw new Error(result.error || "Unable to clear history.");

        statusText.textContent = result.message;
        statusText.style.color = "green";
        await loadHistory();

    } catch (error) {
        statusText.textContent = error.message;
        statusText.style.color = "red";
    } finally {
        clearBtn.disabled = false;
    }
}

generateBtn.addEventListener("click", generateQuote);
clearBtn.addEventListener("click", clearHistory);

loadHistory();
