// RevisionCHPS.swift — « Révision M1 CHPS » : le site de révision dans une vraie app Mac, 100 % hors ligne.
//
// Le dossier du site (Cours/) est copié dans l'app (Contents/Resources/site) par build_app.sh. L'app l'affiche dans une
// fenêtre WebKit, via un schéma d'URL privé « revision://site/… » : l'adresse reste stable d'un lancement à l'autre, donc
// la progression (sections lues, scores de QCM, cases cochées, taille du texte, thème) mémorisée par le site persiste.
//
// Compilation : voir build_app.sh (swiftc, aucun projet Xcode nécessaire).
import Cocoa
import WebKit

// MARK: - Constantes

let schemeName = "revision"
let homeURL = URL(string: "revision://site/index.html")!
let cours: [(String, String, String)] = [          // (touche, titre, fichier)
    ("1", "CHPS0701 · Programmation parallèle", "CHPS0701_Programmation_parallele.html"),
    ("2", "CHPS0703 · Traitement d'images", "CHPS0703_Traitement_images.html"),
    ("3", "CHPS0704 · Inférence statistique", "CHPS0704_Inference_statistique.html"),
    ("4", "CHPS0706 · Éléments finis", "CHPS0706_Elements_finis.html"),
]

func mimeType(_ ext: String) -> String {
    switch ext {
    case "html", "htm": return "text/html; charset=utf-8"
    case "css": return "text/css; charset=utf-8"
    case "js", "mjs": return "text/javascript; charset=utf-8"
    case "json": return "application/json; charset=utf-8"
    case "svg": return "image/svg+xml"
    case "png": return "image/png"
    case "jpg", "jpeg": return "image/jpeg"
    case "gif": return "image/gif"
    case "webp": return "image/webp"
    case "ico": return "image/x-icon"
    case "woff2": return "font/woff2"
    case "woff": return "font/woff"
    case "ttf": return "font/ttf"
    case "otf": return "font/otf"
    case "pdf": return "application/pdf"
    case "py", "txt", "md", "msh", "cpp", "csv", "sh": return "text/plain; charset=utf-8"
    default: return "application/octet-stream"
    }
}

// MARK: - Sert les fichiers du site depuis le bundle (schéma revision://)

final class SiteSchemeHandler: NSObject, WKURLSchemeHandler {
    let root: URL
    init(root: URL) { self.root = root.standardizedFileURL }

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { task.didFailWithError(URLError(.badURL)); return }
        var rel = url.path.removingPercentEncoding ?? url.path
        if rel.hasPrefix("/") { rel.removeFirst() }
        if rel.isEmpty || rel.hasSuffix("/") { rel += "index.html" }
        let file = root.appendingPathComponent(rel).standardizedFileURL
        // jamais en dehors du dossier du site (pas de « ../ »)
        guard file.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf: file) else {
            let r = HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": "text/plain; charset=utf-8"])!
            task.didReceive(r); task.didReceive(Data("Introuvable : \(rel)".utf8)); task.didFinish()
            return
        }
        let r = HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: [
            "Content-Type": mimeType(file.pathExtension.lowercased()),
            "Content-Length": String(data.count),
            "Cache-Control": "no-cache",
        ])!
        task.didReceive(r); task.didReceive(data); task.didFinish()
    }
    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}

// MARK: - Application

final class AppDelegate: NSObject, NSApplicationDelegate, NSWindowDelegate, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    var window: NSWindow!
    var web: WKWebView!
    let defaults = UserDefaults.standard
    let selfTest = CommandLine.arguments.contains("--selftest")
    var siteRoot: URL { Bundle.main.resourceURL!.appendingPathComponent("site") }

    func applicationDidFinishLaunching(_ note: Notification) {
        NSApp.setActivationPolicy(selfTest ? .accessory : .regular)

        let conf = WKWebViewConfiguration()
        conf.setURLSchemeHandler(SiteSchemeHandler(root: siteRoot), forURLScheme: schemeName)
        let ucc = WKUserContentController()
        // dans l'app, « Imprimer / PDF » (menu ⋯ du site) ouvre le PDF du cours dans Aperçu
        ucc.addUserScript(WKUserScript(source: "window.print = function () { window.webkit.messageHandlers.native.postMessage('pdf'); }; window.__appMac = true;",
                                       injectionTime: .atDocumentStart, forMainFrameOnly: true))
        ucc.add(self, name: "native")
        conf.userContentController = ucc

        web = WKWebView(frame: .zero, configuration: conf)
        web.navigationDelegate = self
        web.uiDelegate = self
        web.allowsBackForwardNavigationGestures = true
        web.setValue(false, forKey: "drawsBackground")                 // pas d'éclair blanc au démarrage en thème sombre
        let z = defaults.double(forKey: "zoom"); web.pageZoom = z >= 0.5 && z <= 3 ? z : 1.0

        window = NSWindow(contentRect: NSRect(x: 0, y: 0, width: 1320, height: 880),
                          styleMask: [.titled, .closable, .miniaturizable, .resizable],
                          backing: .buffered, defer: false)
        window.title = "Révision M1 CHPS"
        window.minSize = NSSize(width: 420, height: 360)
        window.contentView = web
        window.delegate = self
        if !window.setFrameUsingName("main") { window.center() }
        window.setFrameAutosaveName("main")
        if selfTest { window.alphaValue = 0 }
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)

        buildMenu()

        if selfTest {
            web.load(URLRequest(url: URL(string: "revision://site/CHPS0706_Elements_finis.html?partie=cours")!))
        } else {
            var start = homeURL
            if let s = defaults.string(forKey: "last"), let u = URL(string: s), u.scheme == schemeName { start = u }
            web.load(URLRequest(url: start))
        }
        web.addObserver(self, forKeyPath: "title", options: .new, context: nil)
    }

    override func observeValue(forKeyPath keyPath: String?, of object: Any?, change: [NSKeyValueChangeKey: Any]?, context: UnsafeMutableRawPointer?) {
        if keyPath == "title", let t = web.title, !t.isEmpty { window.title = t }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ app: NSApplication) -> Bool { true }
    func applicationSupportsSecureRestorableState(_ app: NSApplication) -> Bool { true }

    // MARK: navigation

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if !selfTest, let u = webView.url, u.scheme == schemeName { defaults.set(u.absoluteString, forKey: "last") }
        if selfTest { DispatchQueue.main.asyncAfter(deadline: .now() + 3.5) { self.runSelfTest() } }
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        if url.scheme == schemeName || url.scheme == "about" || url.scheme == "blob" || url.scheme == "data" { decisionHandler(.allow); return }
        if ["http", "https", "mailto"].contains(url.scheme ?? "") { NSWorkspace.shared.open(url) }   // liens externes : navigateur
        decisionHandler(.cancel)
    }

    // target="_blank" : on reste dans la fenêtre
    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for action: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = action.request.url {
            if url.scheme == schemeName { webView.load(URLRequest(url: url)) } else if ["http", "https", "mailto"].contains(url.scheme ?? "") { NSWorkspace.shared.open(url) }
        }
        return nil
    }

    // alert() / confirm() du site (ex. « Effacer mon suivi »)
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let a = NSAlert(); a.messageText = message; a.addButton(withTitle: "OK"); a.runModal(); completionHandler()
    }
    func webView(_ webView: WKWebView, runJavaScriptConfirmPanelWithMessage message: String, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (Bool) -> Void) {
        let a = NSAlert(); a.messageText = message; a.addButton(withTitle: "OK"); a.addButton(withTitle: "Annuler")
        completionHandler(a.runModal() == .alertFirstButtonReturn)
    }

    func userContentController(_ c: WKUserContentController, didReceive message: WKScriptMessage) {
        if let m = message.body as? String, m == "pdf" { ouvrePDF(nil) }
    }

    // MARK: actions du menu

    @objc func accueil(_ s: Any?) { web.load(URLRequest(url: homeURL)) }
    @objc func ouvreCours(_ s: NSMenuItem) { web.load(URLRequest(url: URL(string: "revision://site/\(cours[s.tag].2)?partie=cours")!)) }
    @objc func precedent(_ s: Any?) { if web.canGoBack { web.goBack() } }
    @objc func suivant(_ s: Any?) { if web.canGoForward { web.goForward() } }
    @objc func recharger(_ s: Any?) { web.reload() }
    @objc func rechercher(_ s: Any?) { web.evaluateJavaScript("window.ouvreRecherche && window.ouvreRecherche()", completionHandler: nil) }
    @objc func zoom(_ s: NSMenuItem) {
        let z = s.tag == 0 ? 1.0 : min(3.0, max(0.5, web.pageZoom + (s.tag > 0 ? 0.1 : -0.1)))
        web.pageZoom = z; defaults.set(z, forKey: "zoom")
    }
    @objc func imprimer(_ s: Any?) {
        let op = web.printOperation(with: NSPrintInfo.shared); op.view?.frame = web.bounds; op.runModal(for: window, delegate: nil, didRun: nil, contextInfo: nil)
    }
    /// ouvre dans Aperçu le PDF du cours affiché (ou le dossier des PDF depuis l'accueil)
    @objc func ouvrePDF(_ s: Any?) {
        let pdfs = siteRoot.appendingPathComponent("PDF")
        if let name = web.url?.lastPathComponent, name.hasPrefix("CHPS"), name.hasSuffix(".html") {
            let pdf = pdfs.appendingPathComponent(String(name.dropLast(5)) + ".pdf")
            if FileManager.default.fileExists(atPath: pdf.path) { NSWorkspace.shared.open(pdf); return }
        }
        NSWorkspace.shared.open(pdfs)
    }
    @objc func aPropos(_ s: Any?) {
        NSApp.orderFrontStandardAboutPanel(options: [
            .applicationName: "Révision M1 CHPS",
            .credits: NSAttributedString(string: "Les 4 cours (parallèle, images, statistique, éléments finis) avec formules décortiquées, QCM, TD et TP.\nFonctionne hors ligne ; ta progression est enregistrée sur ce Mac.", attributes: [.font: NSFont.systemFont(ofSize: 11)]),
        ])
    }

    func buildMenu() {
        let bar = NSMenu()
        /// chain: true = action envoyée à la chaîne des répondeurs (copier, coller, fermer…) ; sinon à cet objet (ou à `target`)
        func item(_ title: String, _ sel: Selector?, _ key: String = "", _ mods: NSEvent.ModifierFlags = [.command], tag: Int = 0, target: AnyObject? = nil, chain: Bool = false) -> NSMenuItem {
            let i = NSMenuItem(title: title, action: sel, keyEquivalent: key)
            i.keyEquivalentModifierMask = mods; i.tag = tag; i.target = chain ? nil : (target ?? self); return i
        }
        func menu(_ title: String, _ items: [NSMenuItem]) {
            let top = NSMenuItem(); let m = NSMenu(title: title); items.forEach { m.addItem($0) }; top.submenu = m; bar.addItem(top)
        }
        menu("Révision", [
            item("À propos de Révision M1 CHPS", #selector(aPropos(_:))), .separator(),
            item("Masquer Révision M1 CHPS", #selector(NSApplication.hide(_:)), "h", target: NSApp),
            item("Masquer les autres", #selector(NSApplication.hideOtherApplications(_:)), "h", [.command, .option], target: NSApp), .separator(),
            item("Quitter Révision M1 CHPS", #selector(NSApplication.terminate(_:)), "q", target: NSApp),
        ])
        menu("Fichier", [
            item("Ouvrir le PDF du cours dans Aperçu", #selector(ouvrePDF(_:)), "p", [.command, .shift]),
            item("Imprimer la page…", #selector(imprimer(_:)), "p"), .separator(),
            item("Fermer", #selector(NSWindow.performClose(_:)), "w", chain: true),
        ])
        menu("Édition", [
            item("Annuler", Selector(("undo:")), "z", chain: true), item("Rétablir", Selector(("redo:")), "z", [.command, .shift], chain: true), .separator(),
            item("Couper", #selector(NSText.cut(_:)), "x", chain: true), item("Copier", #selector(NSText.copy(_:)), "c", chain: true),
            item("Coller", #selector(NSText.paste(_:)), "v", chain: true), item("Tout sélectionner", #selector(NSText.selectAll(_:)), "a", chain: true), .separator(),
            item("Rechercher dans le cours…", #selector(rechercher(_:)), "f"),
        ])
        menu("Présentation", [
            item("Agrandir le texte", #selector(zoom(_:)), "+", tag: 1), item("Réduire le texte", #selector(zoom(_:)), "-", tag: -1), item("Taille réelle", #selector(zoom(_:)), "0", tag: 0), .separator(),
            item("Recharger la page", #selector(recharger(_:)), "r"),
            item("Plein écran", #selector(NSWindow.toggleFullScreen(_:)), "f", [.command, .control], chain: true),
        ])
        var aller: [NSMenuItem] = [
            item("Accueil", #selector(accueil(_:)), "h", [.command, .shift]),
            item("Page précédente", #selector(precedent(_:)), "[") , item("Page suivante", #selector(suivant(_:)), "]"), .separator(),
        ]
        for (i, c) in cours.enumerated() { aller.append(item(c.1, #selector(ouvreCours(_:)), c.0, tag: i)) }
        menu("Aller", aller)
        menu("Fenêtre", [item("Réduire", #selector(NSWindow.performMiniaturize(_:)), "m", chain: true), item("Zoom", #selector(NSWindow.performZoom(_:)), "", chain: true)])
        NSApp.mainMenu = bar
        NSApp.windowsMenu = bar.items.last?.submenu
    }

    // MARK: auto-test (build_app.sh le lance avec --selftest)

    func runSelfTest() {
        let js = """
        (() => { let ls; try { const k = 'selftest'; const prev = localStorage.getItem(k); localStorage.setItem(k, String(Date.now())); ls = { persisteDepuisLeLancementPrecedent: prev !== null }; } catch (e) { ls = 'ERREUR ' + e; }
        return JSON.stringify({ titre: document.title, partie: document.documentElement.dataset.part, katex: document.querySelectorAll('.katex').length,
          cartes: document.querySelectorAll('details.xf').length, terrainDeJeu: !!document.querySelector('#clplay svg'), solveur1D: typeof window.CL1D,
          symbolesSurvolables: document.querySelectorAll('.katex .gl').length, fenetreDeRecherche: typeof window.ouvreRecherche, localStorage: ls,
          debordement: document.documentElement.scrollWidth > innerWidth }); })()
        """
        web.evaluateJavaScript(js) { result, error in
            print(error.map { "ERREUR JS : \($0)" } ?? (result as? String ?? "pas de résultat"))
            NSApp.terminate(nil)
        }
    }
}

let app = NSApplication.shared
let delegate = AppDelegate()
app.delegate = delegate
app.run()
