import Combine
import SwiftUI
import WebKit

/// Owns one long-lived web view per site, like browser tabs.
@MainActor
final class BrowserStore: ObservableObject {
    @Published var current: Site = .instagram
    @Published private(set) var opened: [Site] = [.instagram]
    @Published var toast: String?

    let settings: FilterSettings
    private var tabs: [Site: SiteTab] = [:]
    private var cancellable: AnyCancellable?

    init(settings: FilterSettings) {
        self.settings = settings
        cancellable = settings.$filters
            .dropFirst()
            .removeDuplicates()
            .debounce(for: .milliseconds(400), scheduler: RunLoop.main)
            .sink { [weak self] filters in
                self?.tabs.values.forEach { $0.update(filters: filters) }
            }
    }

    func tab(for site: Site) -> SiteTab {
        if let tab = tabs[site] { return tab }
        let tab = SiteTab(site: site, filters: settings.filters, store: self)
        tabs[site] = tab
        return tab
    }

    func show(_ site: Site, url: URL? = nil) {
        let tab = tab(for: site)
        if !opened.contains(site) { opened.append(site) }
        current = site
        if let url { tab.load(url) }
    }

    func reloadCurrent() {
        tab(for: current).webView.reload()
    }

    func goHome() {
        let site = current
        tab(for: site).load(site.homeURL(settings.filters))
    }

    func flash(_ message: String) {
        withAnimation { toast = message }
        Task { [weak self] in
            try? await Task.sleep(nanoseconds: 2_200_000_000)
            guard let self, self.toast == message else { return }
            withAnimation { self.toast = nil }
        }
    }
}
