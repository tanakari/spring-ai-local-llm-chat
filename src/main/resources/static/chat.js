'use strict';

customElements.whenDefined('deep-chat').then(() => {
  const chat = document.querySelector('#chat');

  // 既存 API に合わせ、今回の質問だけを送信する。
  chat.requestInterceptor = (request) => {
    if (request.body instanceof FormData) {
      const message = JSON.parse(request.body.get('message1') || '{}').text?.trim();
      const image = request.body.get('files');
      if (!(image instanceof File) || image.size > 5 * 1024 * 1024) {
        return { error: '画像は5MB以下にしてください。' };
      }
      request.body.delete('message1');
      request.body.set('message', message || 'この画像を説明してください。');
      return request;
    }
    const message = request.body.messages.at(-1)?.text?.trim();
    if (!message) return { error: '質問を入力してください。' };
    request.body = { message };
    return request;
  };

  chat.responseInterceptor = (response) => {
    if (typeof response.content !== 'string' || !response.content.trim()) {
      return { error: '回答を取得できませんでした。OVMS とアプリのログを確認してください。' };
    }
    return { text: response.content };
  };

  chat.connect = { url: '/api/chat', method: 'POST' };
  chat.requestBodyLimits = { maxMessages: 1 };
  const imageFiles = { maxNumberOfFiles: 1, acceptedFormats: '.png,.jpg,.jpeg' };

  // 見た目の設定はここにまとめる。
  const fontSize = '14px';
  const colors = { background: '#fff', ai: '#fafbfd', border: '#c9d0dc', text: '#202331', input: '#1d3f8f', user: '#3b6fd4' };
  // アイコンとクリック領域（container）は同じ大きさにそろえる。
  const imageIcon = { width: '2.2rem', height: '3rem' };
  const submitIcon = { width: '1.8rem', height: '2rem' };
  chat.chatStyle = { backgroundColor: colors.background };
  // 本文の太字は通常の太さにし、見出しだけ太字にする。最後のメッセージの下に余白を確保する。
  chat.auxiliaryStyle = `
    .message-bubble strong, .message-bubble b { font-weight: normal; }
    #messages .outer-message-container:last-child { margin-bottom: 24px; }
  `;
  chat.inputAreaStyle = { backgroundColor: colors.background };
  chat.images = {
    files: imageFiles,
    button: {
      styles: {
        container: { default: imageIcon },
        svg: { styles: { default: { ...imageIcon, insetInlineStart: '0', insetBlockEnd: '0' } } },
      },
    },
  };
  chat.messageStyles = {
    default: {
      shared: { bubble: { fontSize, lineHeight: '1.6', maxWidth: '75%', padding: '10px 14px', marginTop: '14px' } },
      ai: { bubble: { backgroundColor: colors.ai, border: `1px solid ${colors.border}`, color: colors.text } },
      user: { bubble: { backgroundColor: colors.user, color: '#fff' } },
    },
    loading: { message: { styles: { bubble: { padding: '1em 1.5em' } } } },
  };
  chat.submitButtonStyles = {
    submit: {
      container: { default: { ...submitIcon, margin: '4px', padding: '4px' } },
      svg: { styles: { default: submitIcon } },
    },
  };
  chat.textInput = {
    placeholder: { text: '質問を入力してください' },
    styles: { container: { marginBottom: '12px' }, text: { fontSize, padding: '8px' } },
  };
});
