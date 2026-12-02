import { useState, useRef } from "react";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const validateAndSetFile = (selectedFile) => {
    if (selectedFile && selectedFile.type === "application/pdf") {
      setFile(selectedFile);
      setStatus({ type: "", message: "" });
    } else {
      setFile(null);
      setStatus({
        type: "error",
        message: "Please select a valid PDF file.",
      });
    }
  };

  const handleFileChange = (e) => validateAndSetFile(e.target.files[0]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleGenerate = async () => {
    if (!file)
      return setStatus({ type: "error", message: "No file selected." });

    setIsLoading(true);
    setStatus({
      type: "info",
      message:
        "💡 Reading document and generating flashcards...",
    });

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://localhost:8000/api/generate", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail || "Server communication error.",
        );
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = `Anki_${file.name.replace(".pdf", "")}.apkg`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);

      setStatus({
        type: "success",
        message: "✨ Deck successfully generated and downloaded!",
      });
    } catch (error) {
      console.error(error);
      setStatus({ type: "error", message: `❌ ${error.message}` });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-wrapper">
      <div className="glass-panel">
        <header className="header">
          <div className="logo-icon">🧠</div>
          <h1>Anki AI Generator</h1>
          <p>
            Instantly transform your notes and slides into flashcards
            for spaced repetition.
          </p>
        </header>

        <main className="main-content">
          <div
            className={`drop-zone ${isDragging ? "drag-active" : ""} ${file ? "file-selected" : ""}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
          >
            <input
              type="file"
              accept="application/pdf"
              ref={fileInputRef}
              onChange={handleFileChange}
              disabled={isLoading}
            />
            <div className="upload-content">
              <span className="upload-icon">{file ? "📄" : "📥"}</span>
              <h3>{file ? file.name : "Drag and drop your PDF here"}</h3>
              <p>
                {file
                  ? "Click to change file"
                  : "or click to browse files"}
              </p>
            </div>
          </div>

          {status.message && (
            <div
              className={`status-badge ${status.type} ${isLoading ? "pulse" : ""}`}
            >
              {status.message}
            </div>
          )}

          <button
            className={`generate-btn ${isLoading ? "loading" : ""}`}
            onClick={handleGenerate}
            disabled={!file || isLoading}
          >
            {isLoading ? <span className="loader"></span> : "Generate Anki Deck"}
          </button>
        </main>
      </div>
    </div>
  );
}

export default App;
