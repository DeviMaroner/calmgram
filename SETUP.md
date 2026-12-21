# Calmgram: cloud build setup

Calmgram gets built on GitHub's Mac machines and uploaded to TestFlight. You don't need Xcode or admin rights on your own Mac.

You'll do these steps once, in a web browser. Each step says where to click.

> Keep your API key (`.p8` file) to yourself: paste it only into GitHub's secrets page, never into a chat or a file in the repo.

---

## 1. Apple Developer Program

Join at **developer.apple.com/programs** ($99/year). Approval can take up to a day or two.

## 2. Pick a bundle ID and create the app record

1. **Choose a bundle ID.** It has to be unique worldwide, for example `com.<yourname>.calmgram`.
2. **Register it.** Go to **developer.apple.com/account → Certificates, IDs & Profiles → Identifiers → +**.
   - Choose **App IDs → App**.
   - Enter any description and your bundle ID (Explicit).
   - Click **Register**.
3. **Create the app record.** Go to **appstoreconnect.apple.com → Apps → + → New App**.
   - Platform: iOS
   - Name: any free name, for example "Calmgram Private". It's never published, but it can't use another company's brand.
   - Language: your choice
   - Bundle ID: the one you just registered
   - SKU: anything, for example `calmgram`
   - User access: Full access

## 3. App Store Connect API key

This key lets the cloud machine sign the app and upload it for you.

1. Go to **appstoreconnect.apple.com → Users and Access → Integrations → App Store Connect API → Team Keys → +**.
2. Name the key `GitHub build` and give it the **Admin** role. Admin is required so Apple can create the signing certificate in the cloud.
3. Note the **Issuer ID** shown above the list, and the key's **Key ID**.
4. Download the `.p8` file. Apple lets you download it **only once**, so keep it safe.

Your **Team ID** is at **developer.apple.com/account → Membership details**. It's 10 characters.

## 4. GitHub repository

Already done: the public repo is **github.com/DeviMaroner/calmgram**, and this folder is pushed to its `main` branch.

Open **github.com/DeviMaroner/calmgram/settings/secrets/actions** (Settings → Secrets and variables → Actions).

   Under **Secrets**, add:

   | Name | Value |
   |---|---|
   | `APPLE_TEAM_ID` | your 10-character Team ID |
   | `ASC_KEY_ID` | the Key ID |
   | `ASC_ISSUER_ID` | the Issuer ID |
   | `ASC_KEY_P8` | the whole content of the `.p8` file, including the `-----BEGIN PRIVATE KEY-----` lines |

   Under the **Variables** tab, add:

   | Name | Value |
   |---|---|
   | `BUNDLE_ID` | your bundle ID from step 2 |

## 5. Build and upload

- Every push runs a **compile check**, which doesn't need any secrets.
- To send a build to TestFlight:
  1. Go to **Actions → Build → Run workflow** and keep "Upload to TestFlight" ticked.
  2. The run takes about 10–15 minutes.
  3. Apple then processes the build for another 10–30 minutes before it appears in TestFlight.

## 6. Install on your phones (TestFlight)

1. Each person installs Apple's free **TestFlight** app from the App Store.
2. Add your friends as **internal testers**:
   - In **App Store Connect → Users and Access → +**, invite each friend by their Apple ID email, with the "Customer Support" role and access to this app.
   - Then go to **Apps → Calmgram → TestFlight → Internal Testing → +**, create a group, add them, and add the build.
3. Internal testing doesn't need Apple's review and allows up to 100 people.
4. Each person gets an email and opens it in TestFlight.

> Avoid *external* testing (public link). That needs Apple's beta review, which may reject an app that wraps other companies' websites.

TestFlight builds expire after **90 days**. Run the workflow again to get a fresh one.

## Updating

- To change the filter rules, edit the files in `Calmgram/Scripts/`.
- To change the settings screen, edit `MenuView.swift`.
- Then push and run the workflow. Testers get the update in TestFlight.
