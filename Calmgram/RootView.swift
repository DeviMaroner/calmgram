import SwiftUI
import WebKit

struct RootView: View {
    @EnvironmentObject private var browser: BrowserStore
    @State private var showMenu = false

    var body: some View {
        ZStack(alignment: .leading) {
            Color(.systemBackground).ignoresSafeArea()

            ForEach(browser.opened) { site in
                WebViewContainer(webView: browser.tab(for: site).webView)
                    .opacity(browser.current == site ? 1 : 0)
                    .allowsHitTesting(browser.current == site)
            }

            PullTab { showMenu = true }
        }
        .overlay(alignment: .top) {
            if let text = browser.toast {
                Text(text)
                    .font(.footnote.weight(.semibold))
                    .padding(.horizontal, 14)
                    .padding(.vertical, 8)
                    .background(.ultraThinMaterial, in: Capsule())
                    .padding(.top, 8)
                    .transition(.move(edge: .top).combined(with: .opacity))
            }
        }
        .sheet(isPresented: $showMenu) {
            MenuView()
                .presentationDetents([.medium, .large])
                .presentationDragIndicator(.visible)
        }
    }
}

/// Hosts an existing WKWebView so the page survives SwiftUI view updates.
struct WebViewContainer: UIViewRepresentable {
    let webView: WKWebView

    func makeUIView(context: Context) -> UIView {
        let container = UIView()
        attach(to: container)
        return container
    }

    func updateUIView(_ container: UIView, context: Context) {
        if webView.superview !== container { attach(to: container) }
    }

    private func attach(to container: UIView) {
        webView.removeFromSuperview()
        webView.frame = container.bounds
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        container.addSubview(webView)
    }
}

/// Small handle on the left edge that opens the Calmgram menu.
struct PullTab: View {
    let action: () -> Void

    var body: some View {
        GeometryReader { geo in
            Capsule()
                .fill(.ultraThinMaterial)
                .overlay(Capsule().strokeBorder(Color.secondary.opacity(0.35), lineWidth: 0.5))
                .frame(width: 6, height: 52)
                .padding(.leading, 3)
                .frame(width: 22, height: 84, alignment: .leading)
                .contentShape(Rectangle())
                .onTapGesture {
                    UIImpactFeedbackGenerator(style: .light).impactOccurred()
                    action()
                }
                .position(x: 11, y: geo.size.height * 0.62)
                .accessibilityLabel("Open Calmgram menu")
                .accessibilityAddTraits(.isButton)
        }
    }
}
