/**
 * Calculate the best position for a popup based on selection bounds and viewport
 * @param {DOMRect} selectionRect - Bounding rectangle of the selected text
 * @param {object} popupDimensions - {width, height} of the popup
 * @param {number} offset - Distance from selection (default: 10px)
 * @returns {object} - {x, y, placement, arrowPosition}
 */
export const calculatePopupPosition = (selectionRect, popupDimensions = { width: 320, height: 200 }, offset = 10) => {
  const viewport = {
    width: window.innerWidth,
    height: window.innerHeight,
    scrollX: window.scrollX,
    scrollY: window.scrollY
  }

  const { width: popupWidth, height: popupHeight } = popupDimensions

  // Calculate available space in each direction
  const spaceAbove = selectionRect.top - viewport.scrollY
  const spaceBelow = viewport.height - (selectionRect.bottom - viewport.scrollY)
  const spaceLeft = selectionRect.left - viewport.scrollX
  const spaceRight = viewport.width - (selectionRect.right - viewport.scrollX)

  let placement = 'below' // default
  let x = 0
  let y = 0
  let arrowPosition = 'top-center'

  // Determine best vertical position (above or below)
  if (spaceBelow >= popupHeight + offset) {
    // Prefer below if there's enough space
    placement = 'below'
    y = selectionRect.bottom + offset + viewport.scrollY
    arrowPosition = 'top-center'
  } else if (spaceAbove >= popupHeight + offset) {
    // Use above if not enough space below
    placement = 'above'
    y = selectionRect.top - popupHeight - offset + viewport.scrollY
    arrowPosition = 'bottom-center'
  } else {
    // Not enough space above or below, try beside
    if (spaceRight >= popupWidth + offset) {
      placement = 'right'
      x = selectionRect.right + offset + viewport.scrollX
      y = selectionRect.top + (selectionRect.height / 2) - (popupHeight / 2) + viewport.scrollY
      arrowPosition = 'left-center'
    } else if (spaceLeft >= popupWidth + offset) {
      placement = 'left'
      x = selectionRect.left - popupWidth - offset + viewport.scrollX
      y = selectionRect.top + (selectionRect.height / 2) - (popupHeight / 2) + viewport.scrollY
      arrowPosition = 'right-center'
    } else {
      // Fallback: below with adjusted position
      placement = 'below'
      y = selectionRect.bottom + offset + viewport.scrollY
      arrowPosition = 'top-center'
    }
  }

  // Calculate horizontal position for above/below placements
  if (placement === 'above' || placement === 'below') {
    // Try to center the popup on the selection
    const selectionCenter = selectionRect.left + (selectionRect.width / 2) + viewport.scrollX
    x = selectionCenter - (popupWidth / 2)

    // Adjust if popup would go off-screen
    if (x < offset) {
      x = offset
      arrowPosition = placement === 'above' ? 'bottom-left' : 'top-left'
    } else if (x + popupWidth > viewport.width - offset) {
      x = viewport.width - popupWidth - offset
      arrowPosition = placement === 'above' ? 'bottom-right' : 'top-right'
    }
  }

  // Ensure popup doesn't go off-screen vertically
  if (y < offset) {
    y = offset
  } else if (y + popupHeight > viewport.height + viewport.scrollY - offset) {
    y = viewport.height + viewport.scrollY - popupHeight - offset
  }

  return {
    x: Math.max(0, x),
    y: Math.max(0, y),
    placement,
    arrowPosition
  }
}

/**
 * Get the bounding rectangle of the current text selection
 * @returns {DOMRect|null} - Selection bounds or null if no selection
 */
export const getSelectionBounds = () => {
  const selection = window.getSelection()
  if (!selection || selection.rangeCount === 0) {
    return null
  }

  const range = selection.getRangeAt(0)
  return range.getBoundingClientRect()
}

/**
 * Calculate popup position for mobile devices (optimized for smaller screens)
 * @param {DOMRect} selectionRect - Bounding rectangle of the selected text
 * @param {object} popupDimensions - {width, height} of the popup
 * @returns {object} - {x, y, placement, arrowPosition}
 */
export const calculateMobilePopupPosition = (selectionRect, popupDimensions = { width: 280, height: 180 }) => {
  const viewport = {
    width: window.innerWidth,
    height: window.innerHeight,
    scrollX: window.scrollX,
    scrollY: window.scrollY
  }

  const { width: popupWidth, height: popupHeight } = popupDimensions
  const offset = 8 // Smaller offset for mobile

  // For mobile, prefer showing popup above selection to avoid keyboard overlap
  const spaceAbove = selectionRect.top - viewport.scrollY
  const spaceBelow = viewport.height - (selectionRect.bottom - viewport.scrollY)

  let placement = 'above'
  let y = selectionRect.top - popupHeight - offset + viewport.scrollY
  let arrowPosition = 'bottom-center'

  // If not enough space above, show below
  if (spaceAbove < popupHeight + offset && spaceBelow >= popupHeight + offset) {
    placement = 'below'
    y = selectionRect.bottom + offset + viewport.scrollY
    arrowPosition = 'top-center'
  }

  // Center horizontally with screen padding
  const padding = 16
  let x = (viewport.width - popupWidth) / 2

  // Ensure minimum padding from screen edges
  x = Math.max(padding, Math.min(x, viewport.width - popupWidth - padding))

  return {
    x,
    y: Math.max(padding, y),
    placement,
    arrowPosition
  }
}