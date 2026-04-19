let highlightEnabled = false
const HIGHLIGHT_COLOR = '#c4ff76ff'

// Listen for toggle from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'toggleHighlight') {
    highlightEnabled = request.enabled

    if (!highlightEnabled) {
      // Optional: remove existing highlights when turning off
      document.querySelectorAll('.highlightly-mark').forEach((mark) => {
        const parent = mark.parentNode
        parent.replaceChild(document.createTextNode(mark.textContent), mark)
        parent.normalize()
      })
    }
  }
})

// Initial state from storage
chrome.storage.sync.get('highlightEnabled', (data) => {
  highlightEnabled = data.highlightEnabled || false
})

// Main logic: highlight on selection
function handleSelection() {
  if (!highlightEnabled) return

  const selection = window.getSelection()
  if (selection.rangeCount === 0 || selection.toString().trim().length === 0)
    return

  const range = selection.getRangeAt(0)

  // Avoid highlighting inside existing highlights
  if (range.commonAncestorContainer.closest?.('.highlightly-mark')) return

  // Create wrapper <mark> element
  const mark = document.createElement('mark')
  mark.className = 'highlightly-mark'
  mark.style.backgroundColor = HIGHLIGHT_COLOR
  mark.style.padding = '0 2px'
  mark.style.borderRadius = '2px'

  // Wrap the selection
  try {
    range.surroundContents(mark)
  } catch (e) {
    // Fallback if selection spans multiple elements (rare for simple text)
    console.log('Highlightly: Could not wrap complex selection')
  }

  // Clear selection after highlighting (optional, feels snappy)
  selection.removeAllRanges()
}

// Attach listeners
document.addEventListener('mouseup', () => {
  // Small delay to let browser finish selection
  setTimeout(handleSelection, 10)
})

// Also support keyboard selection (Shift + arrows, etc.)
document.addEventListener('selectionchange', () => {
  if (
    document.activeElement &&
    ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)
  )
    return
  setTimeout(handleSelection, 50)
})
