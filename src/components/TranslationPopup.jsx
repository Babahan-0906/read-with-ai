import React, { useState, useEffect } from 'react'
import { X, Globe, Copy, Check, BookOpen, MessageCircle } from 'lucide-react'

const TranslationPopup = ({ 
  text, 
  position, 
  onClose, 
  wordExplanation, 
  isLoadingExplanation, 
  showContextual, 
  setShowContextual, 
  secondaryLanguage,
  isMobile = false 
}) => {
  const [copied, setCopied] = useState(false)

  // Helper functions for language display
  const getLanguageFlag = (lang) => {
    const flags = {
      turkish: '🇹🇷',
      russian: '🇷🇺',
      turkmen: '🇹🇲'
    }
    return flags[lang] || '🌐'
  }

  const getLanguageName = (lang) => {
    const names = {
      turkish: 'Turkish',
      russian: 'Russian',
      turkmen: 'Turkmen'
    }
    return names[lang] || lang
  }

  const handleCopy = async () => {
    try {
      const textToCopy = wordExplanation 
        ? (showContextual ? wordExplanation.contextualEnglish : wordExplanation.dictionaryEnglish)
        : text
      await navigator.clipboard.writeText(textToCopy)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy text:', error)
    }
  }

  const popupStyle = {
    position: 'fixed',
    left: `${position.x}px`,
    top: `${position.y}px`,
    zIndex: 1000,
    maxWidth: isMobile ? '90vw' : '400px',
    width: isMobile ? '280px' : '350px',
  }

  return (
    <div className={`translation-popup ${isMobile ? 'mobile' : ''}`} style={popupStyle}>
      <div className="popup-header">
        <div className="popup-title">
          <Globe size={16} />
          <span>{wordExplanation ? 'Word Explanation' : 'Translation'}</span>
        </div>
        <button onClick={onClose} className="close-button">
          <X size={16} />
        </button>
      </div>
      
      <div className="popup-content">
        {/* Original text */}
        <div className="original-text">
          <h4>Selected Text:</h4>
          <p>"{text}"</p>
        </div>
        
        {/* Word explanation or translation */}
        {wordExplanation ? (
          <div className="word-explanation">
            <div className="explanation-controls">
              <button
                onClick={() => setShowContextual(false)}
                className={`explanation-toggle ${!showContextual ? 'active' : ''}`}
              >
                <BookOpen size={14} />
                Dictionary
              </button>
              <button
                onClick={() => setShowContextual(true)}
                className={`explanation-toggle ${showContextual ? 'active' : ''}`}
              >
                <MessageCircle size={14} />
                Context
              </button>
            </div>
            
            <div className="explanation-content">
              {isLoadingExplanation ? (
                <div className="loading-explanation">
                  <div className="loading-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <p>Getting explanation...</p>
                </div>
              ) : (
                <div className="explanation-text">
                  {showContextual ? (
                    <div className="contextual-explanation">
                      <div className="language-explanations">
                        <div className="explanation-box primary">
                          <h6>🇺🇸 English</h6>
                          <p>{wordExplanation.contextualEnglish}</p>
                        </div>
                        <div className="explanation-box secondary">
                          <h6>{getLanguageFlag(wordExplanation.secondaryLanguage)} {getLanguageName(wordExplanation.secondaryLanguage)}</h6>
                          <p>{wordExplanation.contextualSecondary}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="dictionary-explanation">
                      <div className="language-explanations">
                        <div className="explanation-box primary">
                          <h6>🇺🇸 English</h6>
                          <p>{wordExplanation.dictionaryEnglish}</p>
                        </div>
                        <div className="explanation-box secondary">
                          <h6>{getLanguageFlag(wordExplanation.secondaryLanguage)} {getLanguageName(wordExplanation.secondaryLanguage)}</h6>
                          <p>{wordExplanation.dictionarySecondary}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Copy button */}
                  <button onClick={handleCopy} className="copy-button">
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="simple-translation">
            <h4>Context:</h4>
            <p>Select a single word to get AI explanation</p>
          </div>
        )}
      </div>
      
      {/* Arrow pointing to selection */}
      <div className={`popup-arrow ${position.arrowPosition}`}></div>
    </div>
  )
}

export default TranslationPopup
