import React, { useState } from 'react'
import PDFUploader from './components/PDFUploader'
import PDFViewer from './components/PDFViewer'
import './App.css'

function App() {
  const [pdfFile, setPdfFile] = useState(null)
  const [pdfUrl, setPdfUrl] = useState(null)

  const handleFileUpload = (file) => {
    setPdfFile(file)
    const url = URL.createObjectURL(file)
    setPdfUrl(url)
    console.log('PDF uploaded:', file.name, 'Size:', file.size, 'bytes')
  }

  const handleReset = () => {
    setPdfFile(null)
    if (pdfUrl) {
      URL.revokeObjectURL(pdfUrl)
      setPdfUrl(null)
    }
    console.log('PDF reset')
  }

  return (
    <div className="app">
      {/* Only show header when no PDF is loaded */}
      {!pdfFile && (
        <header className="app-header">
          <h1>Read with AI</h1>
          <p>Upload a PDF and select text for instant translation</p>
        </header>
      )}
      
      <main className={`app-main ${pdfFile ? 'fullscreen' : ''}`}>
        {!pdfFile ? (
          <PDFUploader onFileUpload={handleFileUpload} />
        ) : (
          <PDFViewer pdfUrl={pdfUrl} onReset={handleReset} />
        )}
      </main>
    </div>
  )
}

export default App
