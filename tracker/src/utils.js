/**
 * Utility functions
 */

/**
 * Debounce function
 */
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

/**
 * Throttle function
 */
export const throttle = (func, limit) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};

/**
 * Get viewport dimensions
 */
export const getViewportDimensions = () => {
  return {
    viewport_width: window.innerWidth || document.documentElement.clientWidth,
    viewport_height: window.innerHeight || document.documentElement.clientHeight
  };
};

/**
 * Get screen dimensions
 */
export const getScreenDimensions = () => {
  return {
    screen_width: window.screen.width,
    screen_height: window.screen.height
  };
};

/**
 * Get element path (CSS selector)
 */
export const getElementPath = (element) => {
  if (!element) return '';

  const path = [];
  let current = element;

  while (current && current.nodeType === Node.ELEMENT_NODE) {
    let selector = current.nodeName.toLowerCase();

    if (current.id) {
      selector += `#${current.id}`;
      path.unshift(selector);
      break;
    } else if (current.className) {
      const classes = current.className.split(' ').filter(c => c).join('.');
      if (classes) {
        selector += `.${classes}`;
      }
    }

    path.unshift(selector);
    current = current.parentNode;

    // Limit path depth
    if (path.length >= 5) break;
  }

  return path.join(' > ');
};
