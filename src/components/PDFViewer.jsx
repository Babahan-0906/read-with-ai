import React, { useState, useRef, useEffect } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import { ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Menu, Upload, Languages, X } from 'lucide-react'
import TranslationPopup from './TranslationPopup'

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`

const PDFViewer = ({ pdfUrl, onReset }) => {
  const [numPages, setNumPages] = useState(null)
  const [pageNumber, setPageNumber] = useState(1)
  const [scale, setScale] = useState(1.0)
  const [selectedText, setSelectedText] = useState('')
  const [selectionPosition, setSelectionPosition] = useState(null)
  const [showTranslation, setShowTranslation] = useState(false)
  const [showControls, setShowControls] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [secondaryLanguage, setSecondaryLanguage] = useState('russian')
  
  // Detect mobile device
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768)
  const [viewMode, setViewMode] = useState(window.innerWidth <= 768 ? 'scroll' : 'single')
  
  const containerRef = useRef(null)
  const pageRef = useRef(null)
  const hideControlsTimeoutRef = useRef(null)

  // Detect mobile and set responsive scale
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth <= 768
      setIsMobile(mobile)
      
      // Set appropriate scale for mobile
      if (mobile) {
        setViewMode('scroll')
        setScale(window.innerWidth / 600) // Responsive scale based on screen width
      } else {
        setScale(1.0)
      }
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  // Auto-hide controls after 3 seconds
  const resetHideControlsTimer = () => {
    if (hideControlsTimeoutRef.current) {
      clearTimeout(hideControlsTimeoutRef.current)
    }
    hideControlsTimeoutRef.current = setTimeout(() => {
      setShowControls(false)
      setShowMenu(false)
    }, 3000)
  }

  // Handle tap/click on PDF container to toggle controls
  const handleContainerTap = (e) => {
    // Don't toggle if clicking on controls themselves
    if (e.target.closest('.mobile-controls') || 
        e.target.closest('.mobile-menu') ||
        e.target.closest('.translation-popup')) {
      return
    }

    // Toggle controls visibility
    setShowControls(prev => {
      const newState = !prev
      if (newState) {
        resetHideControlsTimer()
      }
      return newState
    })
    
    // Close menu if open
    if (showMenu) {
      setShowMenu(false)
    }
  }

  // Reset timer when interacting with controls
  useEffect(() => {
    if (showControls || showMenu) {
      resetHideControlsTimer()
    }
    return () => {
      if (hideControlsTimeoutRef.current) {
        clearTimeout(hideControlsTimeoutRef.current)
      }
    }
  }, [showControls, showMenu])

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages)
    console.log(`PDF loaded successfully! Pages: ${numPages}`)
  }

  const handleTextSelection = (event) => {
    const selection = window.getSelection()
    const text = selection.toString().trim()
    
    if (text && text.length > 0) {
      const range = selection.getRangeAt(0)
      const rect = range.getBoundingClientRect()
      
      // Calculate position for popup with mobile-safe positioning
      const viewportHeight = window.innerHeight
      const viewportWidth = window.innerWidth
      const spaceAbove = rect.top
      const spaceBelow = viewportHeight - rect.bottom
      
      // Ensure popup stays within screen bounds
      let x = Math.max(50, Math.min(viewportWidth - 50, rect.left + (rect.width / 2)))
      let y = spaceBelow > 200 ? rect.bottom + 15 : rect.top - 15
      
      // On mobile, center horizontally and position safely
      if (isMobile) {
        x = viewportWidth / 2
        y = spaceBelow > 150 ? rect.bottom + 10 : rect.top - 10
      }
      
      const position = {
        x: x,
        y: y,
        positionAbove: spaceBelow <= 200
      }
      
      setSelectedText(text)
      setSelectionPosition(position)
      setShowTranslation(true)

      console.log('=== TEXT SELECTION ===')
      console.log('Selected text:', text)
      console.log('Position:', position)
      console.log('Mobile:', isMobile)
      console.log('====================')
    } else {
      setSelectedText('')
      setShowTranslation(false)
      setSelectionPosition(null)
    }
  }

  const handleMouseUp = (event) => {
    // Small delay to ensure selection is complete
    setTimeout(() => {
      handleTextSelection(event)
    }, 50)
  }

  const handleTouchEnd = (event) => {
    // Handle touch selection on mobile
    setTimeout(() => {
      handleTextSelection(event)
    }, 100)
  }

  const closeTranslation = () => {
    setShowTranslation(false)
    setSelectedText('')
    setSelectionPosition(null)
    window.getSelection().removeAllRanges()
  }

  // Simple text selection setup
  const onPageLoadSuccess = (page) => {
    console.log(`Page ${pageNumber} loaded successfully`)
    
    // Small delay to ensure text layer is rendered
    setTimeout(() => {
      const textLayerDiv = pageRef.current?.querySelector('.react-pdf__Page__textContent')
      
      if (textLayerDiv) {
        textLayerDiv.style.pointerEvents = 'auto'
        textLayerDiv.style.userSelect = 'text'
        console.log('Text layer enabled for selection')
      }
    }, 100)
  }

  const handleZoomIn = () => {
    setScale(prev => {
      const newScale = Math.min(prev + 0.2, 3.0)
      return newScale
    })
    resetHideControlsTimer()
  }

  const handleZoomOut = () => {
    setScale(prev => {
      const minScale = isMobile ? 0.3 : 0.5
      const newScale = Math.max(prev - 0.2, minScale)
      return newScale
    })
    resetHideControlsTimer()
  }

  const goToPreviousPage = () => {
    setPageNumber(prev => Math.max(prev - 1, 1))
    resetHideControlsTimer()
  }

  const goToNextPage = () => {
    setPageNumber(prev => Math.min(prev + 1, numPages))
    resetHideControlsTimer()
  }

  const toggleMenu = () => {
    setShowMenu(prev => !prev)
    resetHideControlsTimer()
  }

  // Render all pages for scroll mode
  const renderAllPages = () => {
    if (!numPages) return null
    
    const pages = []
    for (let i = 1; i <= numPages; i++) {
      pages.push(
        <div key={i} className="pdf-page-wrapper">
          <div className="page-number-indicator">Page {i}</div>
          <Page
            pageNumber={i}
            scale={scale}
            onLoadSuccess={(page) => {
              console.log(`Page ${i} loaded in scroll mode`)
              // Enable text selection for this page
              setTimeout(() => {
                const textLayerDiv = document.querySelector(`[data-page-number="${i}"] .react-pdf__Page__textContent`)
                if (textLayerDiv) {
                  textLayerDiv.style.pointerEvents = 'auto'
                  textLayerDiv.style.userSelect = 'text'
                }
              }, 100)
            }}
            onMouseUp={handleMouseUp}
            onTouchEnd={handleTouchEnd}
            className="pdf-page"
            renderTextLayer={true}
            renderAnnotationLayer={false}
            data-page-number={i}
            width={isMobile ? window.innerWidth - 20 : undefined}
          />
        </div>
      )
    }
    return pages
  }

  return (
    <div className="pdf-viewer-mobile" ref={containerRef} onClick={handleContainerTap}>
      {/* Translation Popup */}
      {showTranslation && selectionPosition && (
        <TranslationPopup
          text={selectedText}
          position={selectionPosition}
          onClose={closeTranslation}
          language={secondaryLanguage}
        />
      )}

      {/* PDF Document */}
      <div className={`pdf-container-mobile ${viewMode === 'scroll' ? 'scroll-mode' : 'single-mode'}`}>
        <Document
          file={pdfUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          onLoadError={(error) => {
            console.error('Error loading PDF:', error)
          }}
        >
          {viewMode === 'single' ? (
            // Single page mode
            <div ref={pageRef}>
              <Page
                pageNumber={pageNumber}
                scale={scale}
                onLoadSuccess={onPageLoadSuccess}
                onMouseUp={handleMouseUp}
                onTouchEnd={handleTouchEnd}
                className="pdf-page"
                renderTextLayer={true}
                renderAnnotationLayer={false}
                width={isMobile ? window.innerWidth - 20 : undefined}
              />
            </div>
          ) : (
            // Scroll mode - render all pages
            <div className="scroll-pages-container">
              {renderAllPages()}
            </div>
          )}
        </Document>
      </div>

      {/* Mobile Bottom Controls */}
      <div className={`mobile-controls ${showControls ? 'visible' : ''}`}>
        {/* Page Navigation */}
        <button 
          onClick={goToPreviousPage} 
          disabled={pageNumber <= 1}
          className="nav-button nav-left"
          aria-label="Previous page"
        >
          <ChevronLeft size={28} />
        </button>

        <button 
          onClick={goToNextPage} 
          disabled={pageNumber >= numPages}
          className="nav-button nav-right"
          aria-label="Next page"
        >
          <ChevronRight size={28} />
        </button>

        {/* Bottom Toolbar */}
        <div className="bottom-toolbar">
          <div className="page-indicator">
            Page {pageNumber} of {numPages}
          </div>
          
          <button 
            onClick={toggleMenu}
            className="menu-button"
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {showMenu && (
        <div className="mobile-menu">
          <div className="menu-header">
            <h3>Settings</h3>
            <button onClick={() => setShowMenu(false)} className="close-menu-button">
              <X size={20} />
            </button>
          </div>

          <div className="menu-content">
            {/* Zoom Controls */}
            <div className="menu-section">
              <label>Zoom</label>
              <div className="zoom-controls-menu">
                <button onClick={handleZoomOut} className="zoom-button">
                  <ZoomOut size={20} />
                </button>
                <span className="zoom-display">{Math.round(scale * 100)}%</span>
                <button onClick={handleZoomIn} className="zoom-button">
                  <ZoomIn size={20} />
                </button>
              </div>
            </div>

            {/* View Mode Toggle */}
            <div className="menu-section">
              <label>View Mode</label>
              <div className="view-mode-toggle">
                <button
                  onClick={() => {
                    setViewMode('scroll')
                    resetHideControlsTimer()
                  }}
                  className={`mode-button ${viewMode === 'scroll' ? 'active' : ''}`}
                >
                  📜 Scroll
                </button>
                <button
                  onClick={() => {
                    setViewMode('single')
                    resetHideControlsTimer()
                  }}
                  className={`mode-button ${viewMode === 'single' ? 'active' : ''}`}
                >
                  📄 Single
                </button>
              </div>
            </div>

            {/* Language Selection */}
            <div className="menu-section">
              <label>Translation Language</label>
              <select
                value={secondaryLanguage}
                onChange={(e) => {
                  setSecondaryLanguage(e.target.value)
                  resetHideControlsTimer()
                }}
                className="language-select-menu"
              >
                <option value="turkish">�� Turkish</option>
                <option value="russian">🇷🇺 Russian</option>
                <option value="turkmen">🇹🇲 Turkmen</option>
              </select>
            </div>

            {/* Upload New PDF */}
            <div className="menu-section">
              <button onClick={onReset} className="upload-new-button">
                <Upload size={20} />
                <span>Upload New PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default PDFViewer
