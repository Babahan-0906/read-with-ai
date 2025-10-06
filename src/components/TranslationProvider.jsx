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
      // Mock translation for testing - replace with real API call
      await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate API delay
      
      const mockTranslations = {
        'turkish': {
          'hello': 'merhaba',
          'world': 'dünya',
          'book': 'kitap',
          'page': 'sayfa',
          'text': 'metin',
          'the': 'bu',
          'and': 've',
          'of': 'nin',
          'in': 'de',
          'to': 'e'
        },
        'russian': {
          'hello': 'привет',
          'world': 'мир',
          'book': 'книга',
          'page': 'страница',
          'text': 'текст',
          'the': 'это',
          'and': 'и',
          'of': 'из',
          'in': 'в',
          'to': 'к'
        },
        'turkmen': {
          'hello': 'salam',
          'world': 'dünýä',
          'book': 'kitap',
          'page': 'sahypa',
          'text': 'tekst',
          'the': 'şu',
          'and': 'we',
          'of': 'iň',
          'in': 'de',
          'to': 'a'
        }
      }
      
      // Simple word-by-word translation for demo
      const words = text.toLowerCase().split(/\\s+/)
      const targetLang = language || targetLanguage
      const translations = mockTranslations[targetLang] || {}
      
      const translatedWords = words.map(word => {
        const cleanWord = word.replace(/[^a-zA-Z]/g, '')
        return translations[cleanWord] || `[${cleanWord}]`
      })
      
      const mockResult = translatedWords.join(' ')
      console.log('Mock translation:', text, '->', mockResult)
      
      return mockResult || `[Mock translation: ${text}]`
      
    } catch (error) {
      console.error('Translation error:', error)
      return `[Translation error: ${text}]`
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
