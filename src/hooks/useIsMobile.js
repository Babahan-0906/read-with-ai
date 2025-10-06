import { useState, useEffect } from 'react'

export const useIsMobile = (breakpoint = 768) => {
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkIsMobile = () => {
      const width = window.innerWidth
      const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0
      
      // Consider mobile if width is less than breakpoint OR if it's a touch device with small screen
      const mobileWidth = width < breakpoint
      const mobileTouch = isTouchDevice && width < 1024
      
      setIsMobile(mobileWidth || mobileTouch)
    }

    // Check on initial load
    checkIsMobile()

    // Add event listener for window resize
    window.addEventListener('resize', checkIsMobile)

    // Cleanup event listener on component unmount
    return () => {
      window.removeEventListener('resize', checkIsMobile)
    }
  }, [breakpoint])

  return isMobile
}

export default useIsMobile