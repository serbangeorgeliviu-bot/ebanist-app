import SwiftUI
import RoomPlan

struct ContentView: View {
    private enum Phase { case idle, scanning, processing, done }

    @State private var phase: Phase = .idle
    @State private var message: String?
    @State private var fileURL: URL?
    @State private var summary = ""
    @StateObject private var controller = ScanController()

    var body: some View {
        // Scanarea și procesarea sunt aceeași ramură: `ScanView` rămâne același, ca să nu pornească o a doua sesiune.
        Group {
            if phase == .scanning || phase == .processing {
                scanLayer
            } else if phase == .idle {
                idle
            } else {
                done
            }
        }
    }

    // MARK: ecrane

    private var idle: some View {
        VStack(spacing: 20) {
            Image(systemName: "cube.transparent")
                .font(.system(size: 64))
                .foregroundColor(.accentColor)
            Text("RoomScan").font(.largeTitle).bold()
            Text("Scanează camera cu LiDAR și trimite pereții, ușile și ferestrele în Ebanist (Releveu → Importă scan).")
                .multilineTextAlignment(.center)
                .foregroundColor(.secondary)
                .frame(maxWidth: 460)
            if RoomCaptureSession.isSupported {
                Button("Începe scanarea") { message = nil; phase = .scanning }
                    .buttonStyle(.borderedProminent)
                    .controlSize(.large)
            } else {
                Text("Acest dispozitiv nu are LiDAR. Folosește un iPad Pro sau un iPhone Pro.")
                    .foregroundColor(.red)
            }
            if let message = message { Text(message).foregroundColor(.red).font(.callout) }
            Text("Sfat: lumină bună, mergi încet pe lângă pereți, deschide ușile, ține telefonul sau tableta la înălțimea pieptului.")
                .font(.footnote).foregroundColor(.secondary).frame(maxWidth: 460)
        }
        .padding(32)
    }

    private var scanLayer: some View {
        ZStack(alignment: .bottom) {
            ScanView(controller: controller, onResult: handle, onError: fail)
                .ignoresSafeArea()
            if phase == .processing {
                VStack(spacing: 12) {
                    ProgressView()
                    Text("Se procesează scanul…")
                }
                .padding(20)
                .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 14))
                .frame(maxHeight: .infinity)
            } else {
                HStack(spacing: 16) {
                    Button("Renunță") { phase = .idle }
                        .buttonStyle(.bordered).controlSize(.large)
                    Button("Gata") { phase = .processing; controller.finish() }
                        .buttonStyle(.borderedProminent).controlSize(.large)
                }
                .padding(.bottom, 28)
            }
        }
    }

    private var done: some View {
        VStack(spacing: 18) {
            Image(systemName: "checkmark.circle.fill").font(.system(size: 56)).foregroundColor(.green)
            Text("Scan gata").font(.title).bold()
            Text(summary).multilineTextAlignment(.center)
            if let url = fileURL {
                ShareLink(item: url) {
                    Label("Trimite / Salvează în Fișiere", systemImage: "square.and.arrow.up")
                }
                .buttonStyle(.borderedProminent).controlSize(.large)
                Text("Alege „Salvează în Fișiere”, apoi în Ebanist: Releveu → Importă scan.")
                    .font(.footnote).foregroundColor(.secondary).multilineTextAlignment(.center)
            }
            Button("Scanează altă cameră") { fileURL = nil; phase = .idle }
        }
        .padding(32)
        .frame(maxWidth: 520)
    }

    // MARK: rezultat

    private func handle(_ room: CapturedRoom) {
        let scan = ScanExport.make(from: room)
        guard scan.walls.count >= 3 else {
            message = "Au fost găsiți \(scan.walls.count) pereți; sunt necesari cel puțin 3. Scanează din nou, mergând pe lângă toți pereții."
            phase = .idle
            return
        }
        do {
            fileURL = try ScanExport.writeFile(scan)
        } catch {
            fail(error.localizedDescription)
            return
        }
        let h = scan.walls.map { $0.h }.sorted()
        let height = h.isEmpty ? "—" : String(Int(h[h.count / 2].rounded()))
        summary = "\(scan.walls.count) pereți · \(scan.openings.count) goluri (uși, ferestre) · înălțime \(height) mm"
        phase = .done
    }

    private func fail(_ text: String) {
        message = "Scanarea a eșuat: \(text)"
        phase = .idle
    }
}
