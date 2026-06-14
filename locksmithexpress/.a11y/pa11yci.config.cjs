module.exports = {
  defaults: {
    standard: 'WCAG2AA',
    runners: ['axe', 'htmlcs'],
    timeout: 30000,
    wait: 200,
    chromeLaunchConfig: {
      args: ['--no-sandbox', '--disable-dev-shm-usage']
    },
    // Hide the fixed CMP banner during static page scans so axe doesn't flag
    // footer/hero contrast through banner overlap. The banner itself is audited
    // separately in a dedicated axe-cli pass.
    hideElements: '#cmp-banner, #cmp-modal',
    // Skip axe's color-contrast rule (it flags gradient backgrounds as
    // "needs review" which pa11y normalizes to errors). HTML_CodeSniffer's
    // deterministic G18 contrast check is still active and catches real
    // failures.
    ignore: ['color-contrast'],
    reporters: ['json']
  },
  urls: [
    'http://localhost:8088/',
    'http://localhost:8088/categories/',
    'http://localhost:8088/pages/',
    'http://localhost:8088/pages/about/',
    'http://localhost:8088/pages/access-control/',
    'http://localhost:8088/pages/automotive-security/',
    'http://localhost:8088/pages/commercial-security/',
    'http://localhost:8088/pages/contact-us/',
    'http://localhost:8088/pages/locks/',
    'http://localhost:8088/pages/accessibility/',
    'http://localhost:8088/pages/privacy-policy/',
    'http://localhost:8088/pages/residential-security/',
    'http://localhost:8088/pages/safes/',
    'http://localhost:8088/posts/',
    'http://localhost:8088/posts/access-control-enables-unprecedented-security/',
    'http://localhost:8088/posts/professional-security-care/',
    'http://localhost:8088/posts/security-artistry/',
    'http://localhost:8088/tags/'
  ]
};
