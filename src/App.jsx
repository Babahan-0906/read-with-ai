import React, { useState, useEffect } from 'react'
import PDFUploader from './components/PDFUploader'
import PDFViewer from './components/PDFViewer'
import useIsMobile from './hooks/useIsMobile'
import './App.css'

function App() {
  const [pdfFile, setPdfFile] = useState(null)
  const [pdfUrl, setPdfUrl] = useState(null)
  const [showControls, setShowControls] = useState(true)
  const isMobile = useIsMobile()

  // Set initial controls visibility based on device type
  useEffect(() => {
    setShowControls(!isMobile) // Hide controls on mobile by default
  }, [isMobile])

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

  const toggleControls = () => {
    if (isMobile) {
      setShowControls(prev => !prev)
      console.log('Controls toggled:', !showControls)
    }
  }

  const handleDocumentClick = (e) => {
    // Only handle clicks when PDF is loaded and on mobile
    if (!pdfFile || !isMobile) return
    
    // Don't toggle if clicking on controls, buttons, or popups
    if (e.target.closest('.pdf-controls') || 
        e.target.closest('.app-header') ||
        e.target.closest('.translation-popup') ||
        e.target.closest('.word-explanation-display') ||
        e.target.closest('.selected-text-display') ||
        e.target.closest('button')) {
      return
    }
    
    toggleControls()
  }

  return (
    <div className="app" onClick={handleDocumentClick}>
      {(!isMobile || showControls) && (
        <header className="app-header">
          <h1>PDF Text Selector</h1>
          <p>Upload a PDF and select text to see it in the console</p>
          {isMobile && pdfFile && (
            <div className="mobile-hint">
              <small>💡 Tap anywhere to hide/show controls</small>
            </div>
          )}
        </header>
      )}
      
      <main className={`app-main ${isMobile ? 'mobile' : ''} ${isMobile && !showControls ? 'full-screen' : ''}`}>
        {!pdfFile ? (
          <PDFUploader onFileUpload={handleFileUpload} />
        ) : (
          <div className="pdf-container">
            {(!isMobile || showControls) && (
              <div className="pdf-controls">
                <button onClick={handleReset} className="reset-button">
                  Upload New PDF
                </button>
              </div>
            )}
            <PDFViewer 
              pdfUrl={pdfUrl} 
              isMobile={isMobile}
              showControls={showControls}
              onToggleControls={toggleControls}
            />
          </div>
        )}
      </main>
    </div>
  )
}

export default App
