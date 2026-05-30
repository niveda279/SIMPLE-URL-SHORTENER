/* public/app.js - Frontend Application Controller */

document.addEventListener('DOMContentLoaded', () => {
  // --- Navigation & Tab Controls ---
  const tabShorten = document.getElementById('tab-shorten');
  const tabAnalytics = document.getElementById('tab-analytics');
  const panelShorten = document.getElementById('panel-shorten');
  const panelAnalytics = document.getElementById('panel-analytics');

  function switchTab(activeTab, activePanel, inactiveTab, inactivePanel) {
    activeTab.classList.add('active');
    activePanel.classList.add('active');
    inactiveTab.classList.remove('active');
    inactivePanel.classList.remove('active');
  }

  tabShorten.addEventListener('click', () => {
    switchTab(tabShorten, panelShorten, tabAnalytics, panelAnalytics);
  });

  tabAnalytics.addEventListener('click', () => {
    switchTab(tabAnalytics, panelAnalytics, tabShorten, panelShorten);
  });

  // --- URL Shortening Flow ---
  const shortenForm = document.getElementById('shorten-form');
  const longUrlInput = document.getElementById('long-url-input');
  const urlErrorMsg = document.getElementById('url-error-msg');
  const shortenLoading = document.getElementById('shorten-loading');
  const shortenResult = document.getElementById('shorten-result');
  const shortUrlOutput = document.getElementById('short-url-output');
  const resultBadgeExisting = document.getElementById('result-badge-existing');
  const linkVisit = document.getElementById('link-visit');
  const qrCodeImg = document.getElementById('qr-code-img');
  const btnViewResultAnalytics = document.getElementById('btn-view-result-analytics');
  
  let currentShortCode = '';

  shortenForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Clear previous states
    urlErrorMsg.textContent = '';
    shortenResult.classList.add('hidden');
    resultBadgeExisting.classList.add('hidden');
    
    const rawUrl = longUrlInput.value.trim();
    
    if (!rawUrl) {
      urlErrorMsg.textContent = 'Please enter a URL to shorten.';
      return;
    }

    // Client-side validation check
    try {
      const parsedUrl = new URL(rawUrl);
      if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
        urlErrorMsg.textContent = 'URL must begin with http:// or https://';
        return;
      }
    } catch (_) {
      urlErrorMsg.textContent = 'Please enter a valid absolute URL (e.g. https://google.com).';
      return;
    }

    // Display loader state
    shortenLoading.classList.remove('hidden');

    try {
      const response = await fetch('/api/shorten', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url: rawUrl })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to shorten URL');
      }

      // Populating the results
      currentShortCode = data.shortCode;
      shortUrlOutput.value = data.shortUrl;
      linkVisit.href = data.shortUrl;
      
      // QR Code generator using standard stable open API (qrserver)
      qrCodeImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=0d0f19&bgcolor=ffffff&data=${encodeURIComponent(data.shortUrl)}`;

      if (data.alreadyExisted) {
        resultBadgeExisting.classList.remove('hidden');
      }

      // Display result view
      shortenResult.classList.remove('hidden');
    } catch (error) {
      console.error(error);
      urlErrorMsg.textContent = error.message || 'An unexpected error occurred. Please try again.';
    } finally {
      shortenLoading.classList.add('hidden');
    }
  });

  // --- Copy to Clipboard Flow ---
  const btnCopyUrl = document.getElementById('btn-copy-url');
  const copyTextSpan = btnCopyUrl.querySelector('.copy-text');
  const copyIcon = btnCopyUrl.querySelector('.copy-icon');
  const successIcon = btnCopyUrl.querySelector('.success-icon');

  btnCopyUrl.addEventListener('click', async () => {
    const textToCopy = shortUrlOutput.value;
    if (!textToCopy) return;

    try {
      await navigator.clipboard.writeText(textToCopy);
      
      // Visual feedback states
      btnCopyUrl.classList.add('copied');
      copyTextSpan.textContent = 'Copied!';
      copyIcon.classList.add('hidden');
      successIcon.classList.remove('hidden');

      setTimeout(() => {
        btnCopyUrl.classList.remove('copied');
        copyTextSpan.textContent = 'Copy';
        copyIcon.classList.remove('hidden');
        successIcon.classList.add('hidden');
      }, 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  });

  // --- Analytics Search & Tracking Flow ---
  const analyticsSearchForm = document.getElementById('analytics-search-form');
  const analyticsCodeInput = document.getElementById('analytics-code-input');
  const analyticsErrorMsg = document.getElementById('analytics-error-msg');
  const analyticsLoading = document.getElementById('analytics-loading');
  const analyticsDashboard = document.getElementById('analytics-dashboard');

  const statClicksValue = document.getElementById('stat-clicks-value');
  const statCreatedValue = document.getElementById('stat-created-value');
  const statCreatedTime = document.getElementById('stat-created-time');
  const statClickedValue = document.getElementById('stat-clicked-value');
  const statClickedTime = document.getElementById('stat-clicked-time');
  const statLongUrl = document.getElementById('stat-long-url');
  const statShortUrl = document.getElementById('stat-short-url');

  // Trigger metrics from shortened results card
  btnViewResultAnalytics.addEventListener('click', () => {
    if (!currentShortCode) return;
    
    // Switch tab
    switchTab(tabAnalytics, panelAnalytics, tabShorten, panelShorten);
    
    // Populate code input and search
    analyticsCodeInput.value = currentShortCode;
    fetchAnalytics(currentShortCode);
  });

  analyticsSearchForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = analyticsCodeInput.value.trim();
    if (!code) {
      analyticsErrorMsg.textContent = 'Please enter a valid short code.';
      return;
    }
    fetchAnalytics(code);
  });

  async function fetchAnalytics(code) {
    analyticsErrorMsg.textContent = '';
    analyticsDashboard.classList.add('hidden');
    analyticsLoading.classList.remove('hidden');

    try {
      const response = await fetch(`/api/stats/${encodeURIComponent(code)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Short code statistics not found');
      }

      // Populate dashboard statistics
      statClicksValue.textContent = data.clicks;

      // Format created date
      const createdDateObj = new Date(data.createdAt);
      statCreatedValue.textContent = createdDateObj.toLocaleDateString(undefined, { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      });
      statCreatedTime.textContent = createdDateObj.toLocaleTimeString(undefined, { 
        hour: 'numeric', 
        minute: '2-digit' 
      });

      // Format last clicked
      if (data.lastClicked) {
        const lastClickedDateObj = new Date(data.lastClicked);
        statClickedValue.textContent = lastClickedDateObj.toLocaleDateString(undefined, { 
          month: 'short', 
          day: 'numeric', 
          year: 'numeric' 
        });
        statClickedTime.textContent = lastClickedDateObj.toLocaleTimeString(undefined, { 
          hour: 'numeric', 
          minute: '2-digit' 
        });
      } else {
        statClickedValue.textContent = '—';
        statClickedTime.textContent = 'No clicks recorded';
      }

      // Populate table details
      statLongUrl.textContent = data.longUrl;
      statLongUrl.href = data.longUrl;
      statShortUrl.textContent = data.shortUrl;
      statShortUrl.href = data.shortUrl;

      // Slide up dashboard
      analyticsDashboard.classList.remove('hidden');
    } catch (error) {
      console.error(error);
      analyticsErrorMsg.textContent = error.message || 'An error occurred fetching performance data.';
    } finally {
      analyticsLoading.classList.add('hidden');
    }
  }

  // --- Toast/Redirection Error Notification ---
  const toastError = document.getElementById('toast-error');
  const toastErrorText = document.getElementById('toast-error-text');
  const btnCloseToast = document.getElementById('btn-close-toast');

  // Check URL query parameters for redirectional errors
  const urlParams = new URLSearchParams(window.location.search);
  const errorType = urlParams.get('error');
  const errorCode = urlParams.get('code');

  if (errorType === 'notfound' && errorCode) {
    toastErrorText.textContent = `The short code "${escapeHtml(errorCode)}" does not exist in VoltLink database.`;
    toastError.classList.remove('hidden');
    
    // Clear URL query parameters cleanly
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  btnCloseToast.addEventListener('click', () => {
    toastError.classList.add('hidden');
  });

  // Simple HTML Escaper for security
  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
});
