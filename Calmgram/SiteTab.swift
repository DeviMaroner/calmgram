import UIKit
import WebKit

/// One site's web view plus the logic that keeps it filtered.
@MainActor
final class SiteTab: NSObject, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    let site: Site
    let webView: WKWebView
    private weak var store: BrowserStore?
    private var filters: Filters
    private let refreshControl = UIRefreshControl()

    init(site: Site, filters: Filters, store: BrowserStore) {
        self.site = site
        self.filters = filters
        self.store = store

        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()          // keeps you logged in between launches
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = .audio
        // Look like mobile Safari so sites serve their normal mobile pages.
        config.applicationNameForUserAgent = "Version/18.0 Mobile/15E148 Safari/604.1"
        config.userContentController = WKUserContentController()

        webView = WKWebView(frame: .zero, configuration: config)
        super.init()

        config.userContentController.add(WeakScriptHandler(self), name: "calm")
        installScripts()

        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.allowsBackForwardNavigationGestures = true
        webView.isOpaque = false
        webView.backgroundColor = .systemBackground
        if #available(iOS 16.4, *) {
            webView.isInspectable = true              // debug with Safari > Develop
        }
        refreshControl.addTarget(self, action: #selector(pullToRefresh), for: .valueChanged)
        webView.scrollView.refreshControl = refreshControl

        load(site.homeURL(filters))
    }

    func load(_ url: URL) {
        webView.load(URLRequest(url: url))
    }

    func update(filters: Filters) {
        let feedChanged = filters.igFeed != self.filters.igFeed
        self.filters = filters
        installScripts()
        if site == .instagram && feedChanged {
            load(site.homeURL(filters))
        } else {
            webView.reload()
        }
    }

    // MARK: Scripts

    private func installScripts() {
        let controller = webView.configuration.userContentController
        controller.removeAllUserScripts()
        let source = """
        window.__calmConfig = \(filters.scriptConfigJSON());
        \(Self.bundledScript("common"))
        \(Self.bundledScript(site.scriptName))
        """
        controller.addUserScript(WKUserScript(source: source,
                                              injectionTime: .atDocumentStart,
                                              forMainFrameOnly: true))
    }

    private static func bundledScript(_ name: String) -> String {
        guard let url = Bundle.main.url(forResource: name, withExtension: "js"),
              let text = try? String(contentsOf: url) else {
            assertionFailure("Missing script \(name).js")
            return ""
        }
        return text
    }

    @objc private func pullToRefresh() {
        webView.reload()
    }

    // MARK: WKNavigationDelegate

    func webView(_ webView: WKWebView,
                 decidePolicyFor navigationAction: WKNavigationAction) async -> WKNavigationActionPolicy {
        guard let url = navigationAction.request.url else { return .allow }
        let scheme = url.scheme?.lowercased() ?? ""

        if ["about", "blob", "data"].contains(scheme) { return .allow }
        // Never hand off to the native Instagram/YouTube apps (instagram://, youtube://, intent://).
        guard scheme == "http" || scheme == "https" else { return .cancel }

        // Sub-frames (embeds, iframes) load normally.
        if let frame = navigationAction.targetFrame, !frame.isMainFrame { return .allow }

        return route(url, userInitiated: navigationAction.navigationType == .linkActivated)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        refreshControl.endRefreshing()
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        refreshControl.endRefreshing()
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        refreshControl.endRefreshing()
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.reload()
    }

    // MARK: WKUIDelegate

    /// target="_blank" links and window.open().
    func webView(_ webView: WKWebView,
                 createWebViewWith configuration: WKWebViewConfiguration,
                 for navigationAction: WKNavigationAction,
                 windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url,
           route(url, userInitiated: true) == .allow {
            webView.load(navigationAction.request)
        }
        return nil
    }

    // MARK: WKScriptMessageHandler

    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage) {
        guard let body = message.body as? [String: Any],
              let type = body["type"] as? String else { return }
        if type == "blocked", let text = body["message"] as? String {
            store?.flash(text)
        }
    }

    // MARK: Routing

    /// Decides where a main-frame URL should open.
    private func route(_ url: URL, userInitiated: Bool) -> WKNavigationActionPolicy {
        if let target = Site.unwrapRedirect(url) {
            open(target)
            return .cancel
        }
        if let other = Site.site(for: url) {
            if other != site {
                store?.show(other, url: url)
                return .cancel
            }
            if let redirect = site.redirect(for: url, filters: filters) {
                if redirect.url != url { load(redirect.url) }
                if let text = redirect.message { store?.flash(text) }
                return .cancel
            }
            return .allow
        }
        if Site.isAuthHost(url) { return .allow }
        if userInitiated {
            UIApplication.shared.open(url)   // ordinary outside links go to Safari
            return .cancel
        }
        return .allow
    }

    private func open(_ url: URL) {
        if let other = Site.site(for: url) {
            store?.show(other, url: url)
        } else if url.scheme == "http" || url.scheme == "https" {
            UIApplication.shared.open(url)
        }
    }
}

/// Breaks the retain cycle between WKUserContentController and its handler.
final class WeakScriptHandler: NSObject, WKScriptMessageHandler {
    weak var target: WKScriptMessageHandler?
    init(_ target: WKScriptMessageHandler) { self.target = target }

    func userContentController(_ userContentController: WKUserContentController,
                               didReceive message: WKScriptMessage) {
        target?.userContentController(userContentController, didReceive: message)
    }
}
