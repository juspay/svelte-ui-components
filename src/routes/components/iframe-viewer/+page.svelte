<script lang="ts">
  import IframeViewer from '#lib/IframeViewer/IframeViewer.svelte';

  const demoDoc = `data:text/html;charset=utf-8,${encodeURIComponent(
    '<meta name="color-scheme" content="light dark">' +
      '<div style="font-family: sans-serif; padding: 24px; color: light-dark(#1a1a1a, #e5e7eb); background: light-dark(#fafafa, #1a1a26);">' +
      '<h2>Embedded content</h2>' +
      '<p>This document is rendered inside an IframeViewer.</p>' +
      '</div>'
  )}`;

  const messagingDoc = `data:text/html;charset=utf-8,${encodeURIComponent(
    '<meta name="color-scheme" content="light dark">' +
      '<div style="font-family: sans-serif; padding: 24px; color: light-dark(#1a1a1a, #e5e7eb); background: light-dark(#fafafa, #1a1a26);">' +
      '<h2>credentialless + postMessage</h2>' +
      '<p id="log">Waiting for a message…</p>' +
      '<script>' +
      'window.addEventListener("message", (event) => {' +
      'document.getElementById("log").textContent = "Received: " + JSON.stringify(event.data);' +
      '});' +
      '</scr' +
      'ipt>' +
      '</div>'
  )}`;

  let messagingFrame: IframeViewer | null = $state(null);

  const sendPing = (): void => {
    messagingFrame?.postMessage({ type: 'ping', at: Date.now() }, '*');
  };
</script>

<div class="page-header">
  <span class="category-badge">Layout &amp; Containers</span>
  <h1>IframeViewer</h1>
</div>

<h2 class="demo-examples-heading">Examples</h2>

<p class="intro">
  A security-conscious iframe embed. It renders an <code>&lt;iframe&gt;</code> for the given
  <code>src</code> and forwards <code>postMessage</code> events to <code>onMessage</code> only when
  the message origin is in <code>allowedOrigins</code> — an empty list (the default) processes nothing,
  so it is secure by default.
</p>

<div class="demo-row">
  <div class="frame-box">
    <IframeViewer src={demoDoc} title="Demo document" allow="fullscreen" />
  </div>
</div>

<h3>credentialless + outbound postMessage</h3>
<div class="demo-row" style="flex-direction: column; align-items: flex-start; gap: 12px;">
  <button
    class="toggle-btn"
    onclick={sendPing}
    data-pw="iframe-viewer-send-message"
    testID="iframe-viewer-send-message"
  >
    Send message to iframe
  </button>
  <div class="frame-box">
    <IframeViewer
      bind:this={messagingFrame}
      src={messagingDoc}
      title="Messaging demo"
      credentialless
      testId="iframe-viewer-messaging"
    />
  </div>
</div>

<style>
  .intro {
    max-width: 640px;
    color: var(--doc-text-secondary, #4b5563);
    line-height: 1.5;
  }

  .frame-box {
    width: min(600px, 100%);
    height: 320px;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    overflow: hidden;
  }
</style>
