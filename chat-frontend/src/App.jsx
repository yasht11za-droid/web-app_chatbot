import { useState } from "react";

function App() {
  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState("");
  const [file, setFile] = useState(null);

  const sendMessage = async () => {
    if (!query) return;

    setMessages((prev) => [...prev, { sender: "user", text: query }]);

    const res = await fetch("http://localhost:3000/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    
    const data = await res.json();

    setMessages((prev) => [...prev, { sender: "bot", text: data.answer }]);
    setQuery("");
  };

  const uploadDoc = async () => {
    const form = new FormData();
    form.append("file", file);

    await fetch("http://localhost:3000/upload-doc", {
      method: "POST",
      body: form,
    });

    alert("Document Uploaded & Processed!");
  };

  return (
    <div style={{ padding: 20, width: "400px", margin: "auto" }}>
      <h2>📚 Document AI Chatbot</h2>

      {/* File Upload */}
      <input type="file" onChange={(e) => setFile(e.target.files[0])} />
      <button onClick={uploadDoc}>Upload Document</button>

      <div
        style={{
          height: "400px",
          overflow: "auto",
          border: "1px solid #ddd",
          padding: 10,
          marginTop: 20,
        }}
      >
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              textAlign: msg.sender === "user" ? "right" : "left",
              margin: "10px 0",
            }}
          >
            <div
              style={{
                display: "inline-block",
                padding: "8px 12px",
                background: msg.sender === "user" ? "#DCF8C6" : "#EEE",
                borderRadius: 8,
              }}
            >
              {msg.text}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", marginTop: 10 }}>
        <input
          style={{ flex: 1, padding: 8 }}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask something..."
        />
        <button onClick={sendMessage}>Send</button>
      </div>
    </div>
  );
}

export default App;
