const toggle = document.getElementById('highlightToggle')

// Load saved state
chrome.storage.sync.get('highlightEnabled', (data) => {
  toggle.checked = data.highlightEnabled || false
})

// Save toggle state and notify content script
toggle.addEventListener('change', () => {
  const enabled = toggle.checked
  chrome.storage.sync.set({ highlightEnabled: enabled })

  // Notify all tabs
  chrome.tabs.query({}, (tabs) => {
    tabs.forEach((tab) => {
      chrome.tabs
        .sendMessage(tab.id, { action: 'toggleHighlight', enabled: enabled })
        .catch(() => {}) // Ignore errors on pages that can't receive messages
    })
  })
})
