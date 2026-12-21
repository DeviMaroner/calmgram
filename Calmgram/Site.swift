import Foundation

enum Site: String, CaseIterable, Identifiable {
    case instagram, youtube

    var id: String { rawValue }

    var title: String {
        switch self {
        case .instagram: return "Instagram"
        case .youtube: return "YouTube"
        }
    }

    var systemImage: String {
        switch self {
        case .instagram: return "photo.on.rectangle"
        case .youtube: return "play.rectangle"
        }
    }

    /// Bundled JS file (without extension) holding this site's filter rules.
    var scriptName: String { rawValue }

    private var hostSuffixes: [String] {
        switch self {
        case .instagram: return ["instagram.com"]
        case .youtube: return ["youtube.com", "youtu.be"]
        }
    }

    func homeURL(_ filters: Filters) -> URL {
        switch self {
        case .instagram:
            return URL(string: filters.igFeed == .following
                       ? "https://www.instagram.com/?variant=following"
                       : "https://www.instagram.com/")!
        case .youtube:
            return URL(string: "https://m.youtube.com/")!
        }
    }

    static func site(for url: URL) -> Site? {
        guard let host = url.host?.lowercased() else { return nil }
        return allCases.first { site in
            site.hostSuffixes.contains { host == $0 || host.hasSuffix("." + $0) }
        }
    }

    /// Hosts used during sign-in that must stay inside the web view.
    static func isAuthHost(_ url: URL) -> Bool {
        guard let host = url.host?.lowercased() else { return false }
        let suffixes = ["accounts.google.com", "accounts.youtube.com", "consent.youtube.com",
                        "consent.google.com", "google.com", "facebook.com", "fbcdn.net"]
        return suffixes.contains { host == $0 || host.hasSuffix("." + $0) }
    }

    /// Instagram wraps outgoing links as l.instagram.com/?u=<target>. Returns the real target.
    static func unwrapRedirect(_ url: URL) -> URL? {
        guard let host = url.host?.lowercased() else { return nil }
        let wrappers = ["l.instagram.com", "l.facebook.com", "lm.facebook.com"]
        if wrappers.contains(host),
           let target = URLComponents(url: url, resolvingAgainstBaseURL: false)?
               .queryItems?.first(where: { $0.name == "u" })?.value,
           let targetURL = URL(string: target) {
            return targetURL
        }
        if host == "www.youtube.com" || host == "m.youtube.com",
           url.path == "/redirect",
           let target = URLComponents(url: url, resolvingAgainstBaseURL: false)?
               .queryItems?.first(where: { $0.name == "q" })?.value,
           let targetURL = URL(string: target) {
            return targetURL
        }
        return nil
    }

    struct Redirect {
        let url: URL
        let message: String?
    }

    /// Native mirror of the JS blocking rules, for full page loads.
    func redirect(for url: URL, filters: Filters) -> Redirect? {
        let path = url.path
        switch self {
        case .instagram:
            if filters.igReels != .show {
                let isReelsTab = path == "/reels" || path == "/reels/"
                let isSingleReel = path.hasPrefix("/reel/") || (path.hasPrefix("/reels/") && !isReelsTab)
                if isReelsTab || (isSingleReel && !filters.igAllowSharedReels) {
                    return Redirect(url: homeURL(filters), message: "Reels are switched off")
                }
            }
            if filters.igFeed == .following, path == "/" || path.isEmpty,
               !(url.query ?? "").contains("variant=following") {
                return Redirect(url: homeURL(filters), message: nil)
            }
        case .youtube:
            if filters.ytShorts != .show, path.hasPrefix("/shorts") {
                let id = path.split(separator: "/").dropFirst().first.map(String.init)
                if let id, !id.isEmpty {
                    return Redirect(url: URL(string: "https://m.youtube.com/watch?v=\(id)")!,
                                    message: "Opened as a normal video")
                }
                return Redirect(url: homeURL(filters), message: "Shorts are switched off")
            }
        }
        return nil
    }
}
