import SwiftUI

struct MenuView: View {
    @EnvironmentObject private var browser: BrowserStore
    @EnvironmentObject private var settings: FilterSettings
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    ForEach(Site.allCases) { site in
                        Button {
                            browser.show(site)
                            dismiss()
                        } label: {
                            HStack {
                                Label(site.title, systemImage: site.systemImage)
                                Spacer()
                                if browser.current == site {
                                    Image(systemName: "checkmark").foregroundStyle(.tint)
                                }
                            }
                        }
                        .foregroundStyle(.primary)
                    }
                    Button {
                        browser.goHome()
                        dismiss()
                    } label: {
                        Label("Go to start page", systemImage: "house")
                    }
                } header: {
                    Text("Open")
                }

                Section {
                    ForEach(Preset.allCases) { preset in
                        Button {
                            settings.apply(preset)
                        } label: {
                            HStack(alignment: .top) {
                                VStack(alignment: .leading, spacing: 2) {
                                    Text(preset.title).foregroundStyle(.primary)
                                    Text(preset.detail).font(.caption).foregroundStyle(.secondary)
                                }
                                Spacer()
                                if settings.matchingPreset == preset {
                                    Image(systemName: "checkmark").foregroundStyle(.tint)
                                }
                            }
                        }
                    }
                } header: {
                    Text("Strength")
                } footer: {
                    Text("Pick a starting point, then fine-tune below.")
                }

                Section("Instagram") {
                    Picker("Reels", selection: $settings.filters.igReels) {
                        ForEach(ContentMode.allCases) { Text($0.label).tag($0) }
                    }
                    if settings.filters.igReels != .show {
                        Toggle("Allow reels sent to me", isOn: $settings.filters.igAllowSharedReels)
                    }
                    Picker("Explore grid", selection: $settings.filters.igExplore) {
                        ForEach(ContentMode.allCases) { Text($0.label).tag($0) }
                    }
                    Picker("Home feed", selection: $settings.filters.igFeed) {
                        ForEach(FeedMode.allCases) { Text($0.label).tag($0) }
                    }
                    Toggle("Hide suggested posts & ads", isOn: $settings.filters.igHideSuggested)
                    Stepper(value: $settings.filters.igFeedLimit, in: 0...100, step: 5) {
                        HStack {
                            Text("Stop feed after")
                            Spacer()
                            Text(settings.filters.igFeedLimit == 0 ? "No limit" : "\(settings.filters.igFeedLimit) posts")
                                .foregroundStyle(.secondary)
                        }
                    }
                }

                Section("YouTube") {
                    Picker("Shorts", selection: $settings.filters.ytShorts) {
                        ForEach(ContentMode.allCases) { Text($0.label).tag($0) }
                    }
                    Picker("Home feed", selection: $settings.filters.ytHome) {
                        ForEach(ContentMode.allCases) { Text($0.label).tag($0) }
                    }
                    Toggle("Hide recommended videos", isOn: $settings.filters.ytHideRelated)
                }

                Section {
                    Toggle("Stop autoplay", isOn: $settings.filters.noAutoplay)
                } header: {
                    Text("Everywhere")
                } footer: {
                    Text("Videos only play after you tap them.")
                }

                Section {
                    Button("Reload page") {
                        browser.reloadCurrent()
                        dismiss()
                    }
                } footer: {
                    Text("Calmgram shows the sites' own mobile web pages and hides parts of them on your phone. Nothing is sent anywhere else.")
                }
            }
            .navigationTitle("Calmgram")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { dismiss() }
                }
            }
        }
    }
}
