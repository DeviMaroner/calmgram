import SwiftUI

@main
struct CalmgramApp: App {
    @StateObject private var settings: FilterSettings
    @StateObject private var browser: BrowserStore

    init() {
        let settings = FilterSettings()
        _settings = StateObject(wrappedValue: settings)
        _browser = StateObject(wrappedValue: BrowserStore(settings: settings))
    }

    var body: some Scene {
        WindowGroup {
            RootView()
                .environmentObject(settings)
                .environmentObject(browser)
        }
    }
}
