// packages/web-components/index.js
// Framework-agnostic Custom Elements (<ui-button>, <ui-badge>) powered by semantic tokens

class UIButtonElement extends HTMLElement {
  static get observedAttributes() {
    return ['variant', 'loading', 'disabled'];
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    const variant = this.getAttribute('variant') || 'primary';
    const loading = this.hasAttribute('loading');
    const disabled = this.hasAttribute('disabled') || loading;

    const styles = {
      primary: 'background: var(--accent); color: var(--accent-fg); border-color: transparent;',
      secondary:
        'background: var(--surface-subtle); color: var(--fg-primary); border-color: var(--border-subtle);',
      ghost: 'background: transparent; color: var(--fg-secondary); border-color: transparent;',
      danger: 'background: var(--danger); color: #ffffff; border-color: transparent;',
    };

    this.shadowRoot.innerHTML = `
      <style>
        button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 36px;
          padding: 0 16px;
          border-radius: var(--radius-md, 8px);
          border: 1px solid transparent;
          font: inherit;
          font-weight: 600;
          line-height: 1.35;
          cursor: pointer;
          ${styles[variant] || styles.primary}
        }
        button:disabled { opacity: 0.55; cursor: not-allowed; }
        button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
      </style>
      <button part="button" ${disabled ? 'disabled' : ''} ${loading ? 'aria-busy="true"' : ''}>
        ${loading ? '<span>⏳</span>' : ''}
        <slot></slot>
      </button>
    `;
  }
}

class UIBadgeElement extends HTMLElement {
  static get observedAttributes() {
    return ['tone'];
  }

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    this.render();
  }

  render() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    const tone = this.getAttribute('tone') || 'neutral';
    const tones = {
      neutral: 'background: var(--surface-subtle); color: var(--fg-secondary); border-color: var(--border-subtle);',
      accent: 'background: var(--accent-subtle); color: var(--accent); border-color: transparent;',
      success: 'background: transparent; color: var(--success); border-color: var(--success);',
      warning: 'background: transparent; color: var(--warning); border-color: var(--warning);',
      danger: 'background: transparent; color: var(--danger); border-color: var(--danger);',
    };

    this.shadowRoot.innerHTML = `
      <style>
        span {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 2px 10px;
          border-radius: var(--radius-xs, 2px);
          border: 1px solid;
          font-family: var(--font-mono);
          font-size: 0.7rem;
          font-weight: 600;
          letter-spacing: 0.04em;
          text-transform: uppercase;
          line-height: 1.4;
          ${tones[tone] || tones.neutral}
        }
      </style>
      <span part="badge"><slot></slot></span>
    `;
  }
}

export function registerUICraftComponents() {
  if (typeof customElements === 'undefined') return;
  if (!customElements.get('ui-button')) customElements.define('ui-button', UIButtonElement);
  if (!customElements.get('ui-badge')) customElements.define('ui-badge', UIBadgeElement);
}
