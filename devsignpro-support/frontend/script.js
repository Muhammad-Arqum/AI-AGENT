document.addEventListener("DOMContentLoaded", () => {
  const supportBtn = document.getElementById("supportBtn");
  const chatBox = document.getElementById("chatBox");
  const closeBtn = document.getElementById("closeBtn");
  const sendBtn = document.getElementById("sendBtn");
  const userInput = document.getElementById("userInput");
  const messages = document.getElementById("messages");

  // Function to append messages
  function appendMessage(sender, text) {
    const div = document.createElement("div");
    div.className = sender;
    div.innerText = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  // Greeting message when chat opens
  supportBtn.addEventListener("click", () => {
    chatBox.classList.remove("hidden");
    messages.innerHTML = "";
    appendMessage(
      "bot",
      "👋 Hi! I’m DevSignPro Assistant. How can I help you today?\n\n📧 You can also reach us anytime at devsignpro@gmail.com"
    );
  });

  // Close chatbox
  closeBtn.addEventListener("click", () => {
    chatBox.classList.add("hidden");
  });

  // Function to send message
  async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    appendMessage("user", text);
    userInput.value = "";

    // ✅ Greeting handling (hi/hello/hey)
    const greetings = ["hy", "hi", "hello", "hey", "salam", "assalamualaikum"];
    if (greetings.includes(text.toLowerCase())) {
      appendMessage(
        "bot",
        "👋 Hello! How can I assist you today?\n\n📧 You can also reach us at devsignpro@gmail.com"
      );
      return;
    }

    try {
      const res = await fetch("/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text })
      });

      const data = await res.json();
      appendMessage("bot", data.reply);
    } catch (err) {
      appendMessage("bot", "⚠️ Sorry, something went wrong. Please try again.");
    }
  }

  // ✅ Send on button click
  sendBtn.addEventListener("click", sendMessage);

  // ✅ Send on Enter key press
  userInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      sendMessage();
    }
  });
});
