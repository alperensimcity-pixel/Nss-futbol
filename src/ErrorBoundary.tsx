import { Component, type ReactNode } from 'react'

type State = { error: Error | null; copyStatus: string }

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null, copyStatus: '' }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error }
  }

  async copyError(detail: string) {
    try {
      await navigator.clipboard.writeText(detail)
      this.setState({ copyStatus: 'Hata kopyalandı.' })
    } catch {
      const field = document.querySelector<HTMLTextAreaElement>('#error-detail')
      field?.focus()
      field?.select()
      this.setState({ copyStatus: 'Metin seçildi. Telefonunun kopyalama seçeneğini kullanabilirsin.' })
    }
  }

  render() {
    const { error, copyStatus } = this.state
    if (!error) return this.props.children
    const detail = error.stack ?? String(error)
    return (
      <main className="shell error-screen">
        <h1>Oyun bir hatayla karşılaştı</h1>
        <p role="alert">{error.message}</p>
        <textarea id="error-detail" aria-label="Hata ayrıntısı" readOnly value={detail} rows={6} />
        <button className="primary" onClick={() => void this.copyError(detail)}>Hatayı Kopyala</button>
        <p role="status">{copyStatus}</p>
        <button className="secondary" onClick={() => window.location.reload()}>Yeniden Yükle</button>
      </main>
    )
  }
}
