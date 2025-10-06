import React, { createContext, useContext, useState } from 'react'
import { TranslationContext } from '../contexts/TranslationContext'

const TranslationProvider = ({ children }) => {
  const [isTranslating, setIsTranslating] = useState(false)
  const [targetLanguage, setTargetLanguage] = useState('en') // Default to English

  const translate = async (text, language = targetLanguage) => {
    if (!text || text.trim().length === 0) {
      return ''
    }

    setIsTranslating(true)
    
    try {
      console.log('Translating via API:', text, 'to', language)
      
      const response = await fetch('http://localhost:3001/api/translate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: text.trim(),
          targetLanguage: language || targetLanguage
        })
      })

      if (!response.ok) {
        throw new Error(`Translation API request failed: ${response.status}`)
      }

      const data = await response.json()
      console.log('Translation result:', data)
      
      return data.translation || `[Translation failed: ${text}]`
      
    } catch (error) {
      console.error('Translation API error:', error)
      
      // Fallback to simple mock for demo if API fails
      const mockTranslations = {
        'turkish': {
          'hello': 'merhaba', 'world': 'dünya', 'book': 'kitap', 'page': 'sayfa',
          'text': 'metin', 'the': 'bu', 'and': 've', 'of': 'nin', 'in': 'de', 'to': 'e'
        },
        'russian': {
          'hello': 'привет', 'world': 'мир', 'book': 'книга', 'page': 'страница',
          'text': 'текст', 'the': 'это', 'and': 'и', 'of': 'из', 'in': 'в', 'to': 'к'
        },
        'turkmen': {
          'hello': 'salam', 'world': 'dünýä', 'book': 'kitap', 'page': 'sahypa',
          'text': 'tekst', 'the': 'şu', 'and': 'we', 'of': 'iň', 'in': 'de', 'to': 'a'
        }
      }
      
      // Simple fallback translation
      const words = text.toLowerCase().split(/\\s+/)
      const targetLang = language || targetLanguage
      const translations = mockTranslations[targetLang] || {}
      
      const translatedWords = words.map(word => {
        const cleanWord = word.replace(/[^a-zA-Z]/g, '')
        return translations[cleanWord] || `[${cleanWord}]`
      })
      
      return translatedWords.join(' ') || `[Fallback: ${text}]`
    } finally {
      setIsTranslating(false)
    }
  }

  const value = {
    translate,
    isTranslating,
    targetLanguage,
    setTargetLanguage
  }

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  )
}

export default TranslationProvider
