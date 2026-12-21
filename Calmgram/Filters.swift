import Foundation

/// How a distracting section is treated.
enum ContentMode: String, Codable, CaseIterable, Identifiable {
    case show, blur, black, hide
    var id: String { rawValue }
    var label: String {
        switch self {
        case .show: return "Show"
        case .blur: return "Blur"
        case .black: return "Black out"
        case .hide: return "Hide"
        }
    }
}

/// How the Instagram home feed is treated.
enum FeedMode: String, Codable, CaseIterable, Identifiable {
    case show, following, blur, black, hide
    var id: String { rawValue }
    var label: String {
        switch self {
        case .show: return "Show"
        case .following: return "Following only"
        case .blur: return "Blur"
        case .black: return "Black out"
        case .hide: return "Hide"
        }
    }
}

/// Every filter option. Property names are passed 1:1 to the injected scripts as `window.__calmConfig`.
struct Filters: Codable, Equatable {
    // Instagram
    var igReels: ContentMode = .hide
    var igAllowSharedReels = true
    var igExplore: ContentMode = .blur
    var igFeed: FeedMode = .show
    var igHideSuggested = true
    var igFeedLimit = 0            // 0 = no limit

    // YouTube
    var ytShorts: ContentMode = .hide
    var ytHome: ContentMode = .blur
    var ytHideRelated = true

    // Everywhere
    var noAutoplay = true

    func scriptConfigJSON() -> String {
        guard let data = try? JSONEncoder().encode(self),
              let json = String(data: data, encoding: .utf8) else { return "{}" }
        return json
    }
}

enum Preset: String, CaseIterable, Identifiable {
    case light, focused, minimal, noFeed
    var id: String { rawValue }

    var title: String {
        switch self {
        case .light: return "Light"
        case .focused: return "Focused"
        case .minimal: return "Minimal"
        case .noFeed: return "No feed"
        }
    }

    var detail: String {
        switch self {
        case .light: return "Only Reels and Shorts are gone."
        case .focused: return "No Reels, Shorts, ads or suggestions. Explore and YouTube home are blurred."
        case .minimal: return "Following-only feed capped at 20 posts. Explore and YouTube home are hidden."
        case .noFeed: return "No feeds at all. Stories, DMs, search and profiles still work."
        }
    }

    var filters: Filters {
        var f = Filters()
        switch self {
        case .light:
            f.igExplore = .show
            f.igHideSuggested = false
            f.ytHome = .show
            f.ytHideRelated = false
            f.noAutoplay = false
        case .focused:
            break
        case .minimal:
            f.igExplore = .hide
            f.igFeed = .following
            f.igFeedLimit = 20
            f.ytHome = .hide
        case .noFeed:
            f.igExplore = .hide
            f.igFeed = .hide
            f.ytHome = .hide
        }
        return f
    }
}

final class FilterSettings: ObservableObject {
    private static let key = "calm.filters.v1"

    @Published var filters: Filters {
        didSet { save() }
    }

    init() {
        if let data = UserDefaults.standard.data(forKey: Self.key),
           let saved = try? JSONDecoder().decode(Filters.self, from: data) {
            filters = saved
        } else {
            filters = Filters()
        }
    }

    func apply(_ preset: Preset) {
        filters = preset.filters
    }

    var matchingPreset: Preset? {
        Preset.allCases.first { $0.filters == filters }
    }

    private func save() {
        if let data = try? JSONEncoder().encode(filters) {
            UserDefaults.standard.set(data, forKey: Self.key)
        }
    }
}
